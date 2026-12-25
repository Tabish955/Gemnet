import { motion } from 'framer-motion';
import { Globe, MapPin, Server, Wifi, Signal, Cable, EyeOff } from 'lucide-react';
import type { ConnectionType } from '@/types/speedtest';

interface NetworkProviderProps {
  isp: string;
  location?: string;
  ip?: string;
  connectionType?: ConnectionType;
  hideIp?: boolean;
}

const getConnectionLabel = (type: ConnectionType): string => {
  switch (type) {
    case 'wifi': return 'WiFi';
    case '5g': return '5G';
    case '4g': return '4G LTE';
    case '3g': return '3G';
    case '2g': return '2G';
    case 'ethernet': return 'Ethernet';
    default: return 'Unknown';
  }
};

const ConnectionIcon = ({ type }: { type: ConnectionType }) => {
  switch (type) {
    case 'wifi':
      return <Wifi className="w-3.5 h-3.5 text-speed-download" />;
    case 'ethernet':
      return <Cable className="w-3.5 h-3.5 text-primary" />;
    default:
      return <Signal className="w-3.5 h-3.5 text-speed-upload" />;
  }
};

export function NetworkProvider({ isp, location, ip, connectionType, hideIp = false }: NetworkProviderProps) {
  const maskedIp = ip && hideIp ? ip.replace(/\d+\.\d+$/, '•••.•••') : ip;

  return (
    <motion.div
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15 }}
      className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 p-3 sm:p-4 bg-muted/30 rounded-xl border border-border/50"
    >
      {connectionType && connectionType !== 'unknown' && (
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-speed-download/10">
            <ConnectionIcon type={connectionType} />
          </div>
          <span className="text-foreground font-semibold text-xs sm:text-sm">{getConnectionLabel(connectionType)}</span>
        </div>
      )}
      <div className="flex items-center gap-2">
        <div className="p-1.5 rounded-lg bg-primary/10">
          <Server className="w-3.5 h-3.5 text-primary" />
        </div>
        <span className="text-foreground font-semibold text-xs sm:text-sm">{isp}</span>
      </div>
      {location && (
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-accent/10">
            <MapPin className="w-3.5 h-3.5 text-accent" />
          </div>
          <span className="text-muted-foreground text-xs sm:text-sm">{location}</span>
        </div>
      )}
      {ip && (
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-muted">
            {hideIp ? (
              <EyeOff className="w-3.5 h-3.5 text-muted-foreground" />
            ) : (
              <Globe className="w-3.5 h-3.5 text-muted-foreground" />
            )}
          </div>
          <span className="text-[10px] sm:text-xs text-muted-foreground font-mono">{maskedIp}</span>
        </div>
      )}
    </motion.div>
  );
}
