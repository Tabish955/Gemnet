export type ConnectionType = 'wifi' | '4g' | '5g' | '3g' | '2g' | 'ethernet' | 'unknown';

export interface SpeedTestResult {
  id: string;
  timestamp: number;
  download: number; // Mbps
  upload: number; // Mbps
  ping: number; // ms
  jitter: number; // ms
  connectionType?: ConnectionType;
  server: {
    name: string;
    location: string;
  };
  client: {
    isp: string;
    ip?: string;
    /** ISO-3166 alpha-2 country of the client (from the meta endpoint) */
    country?: string;
    /** Client city (from the meta / IP info endpoints) */
    city?: string;
  };
  downloadData: SpeedDataPoint[];
  uploadData: SpeedDataPoint[];
}

export interface SpeedDataPoint {
  time: number;
  speed: number;
}

export type TestPhase = 'idle' | 'connecting' | 'ping' | 'download' | 'upload' | 'complete';

export interface TestProgress {
  phase: TestPhase;
  progress: number;
  currentSpeed: number;
  ping?: number;
  jitter?: number;
  download?: number;
  upload?: number;
}
