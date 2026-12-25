import { useState, useEffect } from 'react';

export type ConnectionType = 'wifi' | '4g' | '5g' | '3g' | '2g' | 'ethernet' | 'unknown';

interface NetworkInfo {
  type: ConnectionType;
  effectiveType?: string;
  downlink?: number;
  rtt?: number;
}

// Extend Navigator interface for Network Information API
declare global {
  interface Navigator {
    connection?: {
      type?: string;
      effectiveType?: string;
      downlink?: number;
      rtt?: number;
      addEventListener?: (type: string, listener: () => void) => void;
      removeEventListener?: (type: string, listener: () => void) => void;
    };
  }
}

export function useConnectionType() {
  const [networkInfo, setNetworkInfo] = useState<NetworkInfo>({ type: 'unknown' });

  useEffect(() => {
    const updateConnectionInfo = () => {
      const connection = navigator.connection;
      
      if (!connection) {
        // Fallback: try to detect based on user agent or other heuristics
        setNetworkInfo({ type: 'unknown' });
        return;
      }

      let type: ConnectionType = 'unknown';
      
      // Check physical connection type first
      if (connection.type) {
        switch (connection.type) {
          case 'wifi':
            type = 'wifi';
            break;
          case 'ethernet':
            type = 'ethernet';
            break;
          case 'cellular':
            // Use effective type for cellular connections
            if (connection.effectiveType === '4g') {
              // Check if it might be 5G based on speed
              if (connection.downlink && connection.downlink > 50) {
                type = '5g';
              } else {
                type = '4g';
              }
            } else if (connection.effectiveType === '3g') {
              type = '3g';
            } else if (connection.effectiveType === '2g' || connection.effectiveType === 'slow-2g') {
              type = '2g';
            } else {
              type = '4g'; // Default for cellular
            }
            break;
          case 'none':
          case 'unknown':
          default:
            // Try to infer from effective type
            if (connection.effectiveType === '4g') {
              type = 'wifi'; // Likely WiFi if effective type is 4g but no cellular
            } else {
              type = 'unknown';
            }
        }
      } else if (connection.effectiveType) {
        // If no type but we have effective type, make educated guess
        switch (connection.effectiveType) {
          case '4g':
            type = 'wifi'; // Could be WiFi or good cellular
            break;
          case '3g':
            type = '3g';
            break;
          case '2g':
          case 'slow-2g':
            type = '2g';
            break;
        }
      }

      setNetworkInfo({
        type,
        effectiveType: connection.effectiveType,
        downlink: connection.downlink,
        rtt: connection.rtt,
      });
    };

    // Initial update
    updateConnectionInfo();

    // Listen for changes
    const connection = navigator.connection;
    if (connection?.addEventListener) {
      connection.addEventListener('change', updateConnectionInfo);
      return () => {
        connection.removeEventListener?.('change', updateConnectionInfo);
      };
    }
  }, []);

  const getConnectionLabel = (): string => {
    switch (networkInfo.type) {
      case 'wifi':
        return 'WiFi';
      case '5g':
        return '5G';
      case '4g':
        return '4G LTE';
      case '3g':
        return '3G';
      case '2g':
        return '2G';
      case 'ethernet':
        return 'Ethernet';
      default:
        return 'Unknown';
    }
  };

  const getConnectionIcon = (): 'wifi' | 'signal' | 'ethernet' => {
    switch (networkInfo.type) {
      case 'wifi':
        return 'wifi';
      case 'ethernet':
        return 'ethernet';
      default:
        return 'signal';
    }
  };

  return {
    ...networkInfo,
    label: getConnectionLabel(),
    icon: getConnectionIcon(),
  };
}
