import { useState, useCallback, useRef } from 'react';
import { SpeedTestResult, TestProgress, SpeedDataPoint, ConnectionType } from '@/types/speedtest';
import { safeParseLocalStorage, SpeedTestHistorySchema } from '@/lib/localStorage';
import { getEndpointConfig } from '@/config/endpoints';

const generateId = () => Math.random().toString(36).substring(2, 12);

/**
 * The measurement API's /meta endpoint returns some fields as plain strings
 * and others as nested objects (e.g. colo: { iata, city, cca2, lat, lon }).
 * This helper safely extracts a display string from either shape so the UI
 * never renders "[object Object]".
 */
const cfText = (value: unknown, keys: string[] = ['iata', 'code', 'city', 'name']): string => {
  if (typeof value === 'string') return value.trim();
  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>;
    for (const key of keys) {
      const candidate = record[key];
      if (typeof candidate === 'string' && candidate.trim()) return candidate.trim();
    }
  }
  return '';
};

const initialProgress: TestProgress = {
  phase: 'idle',
  progress: 0,
  currentSpeed: 0,
};

// Get current connection type
const getConnectionType = (): ConnectionType => {
  const connection = (navigator as any).connection;
  if (!connection) return 'unknown';
  
  if (connection.type === 'wifi') return 'wifi';
  if (connection.type === 'ethernet') return 'ethernet';
  if (connection.type === 'cellular') {
    if (connection.effectiveType === '4g') {
      return connection.downlink && connection.downlink > 50 ? '5g' : '4g';
    }
    if (connection.effectiveType === '3g') return '3g';
    if (connection.effectiveType === '2g' || connection.effectiveType === 'slow-2g') return '2g';
    return '4g';
  }
  if (connection.effectiveType === '4g') return 'wifi';
  return 'unknown';
};

export function useSpeedTest() {
  const [isRunning, setIsRunning] = useState(false);
  const [progress, setProgress] = useState<TestProgress>(initialProgress);
  const [result, setResult] = useState<SpeedTestResult | null>(null);
  const [liveData, setLiveData] = useState<{ downloadData: SpeedDataPoint[]; uploadData: SpeedDataPoint[] }>({
    downloadData: [],
    uploadData: [],
  });
  const abortRef = useRef(false);

  const startTest = useCallback(async () => {
    abortRef.current = false;
    setIsRunning(true);
    setResult(null);
    setLiveData({ downloadData: [], uploadData: [] });
    
    const downloadData: SpeedDataPoint[] = [];
    const uploadData: SpeedDataPoint[] = [];
    
    try {
      // Resolve external endpoints from environment variables (never hardcoded)
      const { speedTestApi, ipInfoApi } = getEndpointConfig();

      // === CONNECTING ===
      setProgress({ phase: 'connecting', progress: 0, currentSpeed: 0 });
      
      let serverInfo = {
        colo: 'Edge',
        coloCity: '',
        coloCountry: '',
        city: '',
        country: '',
        clientCountry: '',
        clientCity: '',
        isp: 'Unknown',
        ip: '',
      };
      try {
        // Primary: Use the measurement API for basic info.
        // NOTE: `colo` may be an object ({ iata, city, cca2, region, ... }) —
        // parse both shapes so we can display the server's full location.
        const meta = await fetch(`${speedTestApi}/meta`);
        const cfData = await meta.json();
        const rawColo: unknown = cfData.colo;
        const coloObj = rawColo && typeof rawColo === 'object'
          ? (rawColo as Record<string, unknown>)
          : null;
        serverInfo = {
          colo: cfText(rawColo) || 'Edge',
          coloCity: coloObj ? cfText(coloObj.city, ['city', 'name']) : '',
          coloCountry: coloObj ? cfText(coloObj.cca2, ['cca2', 'country']) : '',
          city: cfText(cfData.city),
          country: cfText(cfData.country),
          clientCountry: cfText(cfData.country),
          clientCity: cfText(cfData.city),
          isp: cfText(cfData.asOrganization) || 'Unknown',
          ip: cfText(cfData.clientIp),
        };
        
        // Secondary: Use the IP info service for more accurate ISP detection
        try {
          const ipInfoRes = await fetch(ipInfoApi);
          const ipData = await ipInfoRes.json();
          if (ipData.org) {
            // IP info service format is "AS12345 ISP Name", extract just the name
            serverInfo.isp = ipData.org.replace(/^AS\d+\s*/, '') || serverInfo.isp;
          }
          if (ipData.city && ipData.region) {
            serverInfo.city = ipData.city;
            serverInfo.country = ipData.region;
            serverInfo.clientCity = ipData.city;
          }
          if (ipData.country) {
            serverInfo.clientCountry = ipData.country;
          }
        } catch {}
      } catch {}
      
      await new Promise(r => setTimeout(r, 500));
      if (abortRef.current) return;

      // === PING TEST (10 samples) ===
      setProgress({ phase: 'ping', progress: 0, currentSpeed: 0 });
      
      const pingSamples: number[] = [];
      const pingCount = 10;
      
      for (let i = 0; i < pingCount; i++) {
        if (abortRef.current) return;
        
        const start = performance.now();
        try {
          const res = await fetch(`${speedTestApi}/__down?bytes=0&r=${Math.random()}`, { cache: 'no-store' });
          // The response carries the authoritative connected colo as a header
          // (plain string — immune to any /meta shape changes).
          const headerColo = res.headers.get('cf-meta-colo');
          if (headerColo && headerColo.trim()) {
            serverInfo.colo = headerColo.trim();
          }
          const latency = performance.now() - start;
          pingSamples.push(latency);
          
          setProgress(prev => ({
            ...prev,
            progress: ((i + 1) / pingCount) * 100,
            currentSpeed: latency,
          }));
        } catch {}
        
        await new Promise(r => setTimeout(r, 100));
      }
      
      // Calculate latency statistics:
      // - Discard the first sample (TCP/TLS warm-up always inflates it)
      // - Ping = median of remaining samples (robust against outliers)
      // - Jitter = mean absolute difference between consecutive RTTs
      //   (RFC 3550 style — the standard way network engineers express jitter)
      const keptSamples = pingSamples.slice(1);
      const medianPing = keptSamples.length > 0
        ? (() => {
            const sorted = [...keptSamples].sort((a, b) => a - b);
            const mid = Math.floor(sorted.length / 2);
            return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
          })()
        : (pingSamples[0] ?? 0);
      let consecutiveDiff = 0;
      for (let i = 1; i < keptSamples.length; i++) {
        consecutiveDiff += Math.abs(keptSamples[i] - keptSamples[i - 1]);
      }
      const jitter = keptSamples.length > 1 ? consecutiveDiff / (keptSamples.length - 1) : 0;
      
      const ping = Math.round(medianPing);
      const jitterRounded = Math.round(jitter * 10) / 10;
      
      setProgress(prev => ({ ...prev, ping, jitter: jitterRounded }));
      
      if (abortRef.current) return;

      // === DOWNLOAD TEST (8 streams, 10 seconds) ===
      setProgress(prev => ({ ...prev, phase: 'download', progress: 0, currentSpeed: 0 }));
      
      let totalDownloadBytes = 0;
      const downloadDuration = 10000;
      const downloadStartTime = performance.now();
      const downloadControllers: AbortController[] = [];
      
      const runDownloadStream = async () => {
        while (performance.now() - downloadStartTime < downloadDuration && !abortRef.current) {
          const controller = new AbortController();
          downloadControllers.push(controller);
          
          try {
            const size = totalDownloadBytes < 5000000 ? 1000000 : 25000000;
            const response = await fetch(
              `${speedTestApi}/__down?bytes=${size}&r=${Math.random()}`,
              { signal: controller.signal, cache: 'no-store' }
            );
            
            const reader = response.body?.getReader();
            if (!reader) continue;
            
            while (true) {
              const { done, value } = await reader.read();
              if (done || abortRef.current) break;
              totalDownloadBytes += value.length;
            }
          } catch {}
        }
      };
      
      // Start 8 parallel streams
      const downloadPromises = Array(8).fill(null).map(() => runDownloadStream());
      
      // Cumulative byte snapshots for the sustained-throughput calculation
      const downloadSnapshots: Array<{ elapsed: number; bytes: number }> = [];

      // SMOOTH LIVE READOUT: after a short 300 ms warm-up baseline the gauge
      // shows the cumulative average over the remaining window. A cumulative
      // average is the ratio of two monotonically growing quantities, so it
      // CANNOT swing up and down like per-tick deltas, and skipping the first
      // ~300 ms keeps the initial TCP/edge-cache burst out of the gauge while
      // keeping the start-of-measurement delay imperceptible.
      const DISPLAY_WARMUP_MS = 300;
      const dlBase = { set: false, time: 0, bytes: 0 };

      // Update progress every 200ms
      while (performance.now() - downloadStartTime < downloadDuration && !abortRef.current) {
        const elapsed = performance.now() - downloadStartTime;
        const elapsedSec = elapsed / 1000;
        if (!dlBase.set && elapsed >= DISPLAY_WARMUP_MS) {
          dlBase.set = true;
          dlBase.time = elapsed;
          dlBase.bytes = totalDownloadBytes;
        }
        const dlBaseMs = dlBase.set ? elapsed - dlBase.time : 0;
        const speedMbps = dlBase.set && dlBaseMs > 0
          ? ((totalDownloadBytes - dlBase.bytes) * 8) / (dlBaseMs / 1000) / 1000000
          : 0;
        
        downloadSnapshots.push({ elapsed, bytes: totalDownloadBytes });
        downloadData.push({ time: elapsedSec, speed: speedMbps });
        setLiveData(prev => ({ ...prev, downloadData: [...downloadData] }));
        
        setProgress(prev => ({
          ...prev,
          progress: (elapsed / downloadDuration) * 100,
          currentSpeed: speedMbps,
        }));
        
        await new Promise(r => setTimeout(r, 200));
      }
      
      downloadControllers.forEach(c => c.abort());
      await Promise.allSettled(downloadPromises);
      
      // ACCURACY: TCP slow-start makes the first seconds unrepresentative.
      // Report the SUSTAINED throughput over the measurement window that
      // excludes the 2-second warm-up (falls back to the full window when
      // the connection never ramped past it).
      const WARMUP_S = 2;
      const warmupSnapshot = downloadSnapshots.find(s => s.elapsed >= WARMUP_S * 1000);
      const downloadEnd = downloadSnapshots[downloadSnapshots.length - 1];
      let download = 0;
      if (downloadEnd && downloadEnd.bytes > 0) {
        if (warmupSnapshot && downloadEnd.elapsed - warmupSnapshot.elapsed >= 2000) {
          download = Math.round(((downloadEnd.bytes - warmupSnapshot.bytes) * 8) / ((downloadEnd.elapsed - warmupSnapshot.elapsed) / 1000) / 1000000 * 100) / 100;
        } else {
          download = Math.round((downloadEnd.bytes * 8) / (downloadEnd.elapsed / 1000) / 1000000 * 100) / 100;
        }
      }
      
      setProgress(prev => ({ ...prev, download }));
      
      if (abortRef.current) return;

      // === UPLOAD TEST (6 streams, 10 seconds) - FIXED: Start measuring immediately ===
      setProgress(prev => ({ ...prev, phase: 'upload', progress: 0, currentSpeed: 0 }));
      
      // Pre-create upload chunks of varying sizes for better measurement
      const smallChunkSize = 256 * 1024; // 256KB for initial warmup
      const mediumChunkSize = 1024 * 1024; // 1MB
      const largeChunkSize = 2 * 1024 * 1024; // 2MB
      
      // Create Blobs directly (avoid TypeScript ArrayBuffer issues)
      const createRandomBlob = (size: number): Blob => {
        const buffer = new ArrayBuffer(size);
        const view = new Uint8Array(buffer);
        // Fill first 64KB with random data (enough for uniqueness)
        crypto.getRandomValues(view.subarray(0, Math.min(65536, size)));
        return new Blob([buffer]);
      };
      
      const smallBlob = createRandomBlob(smallChunkSize);
      const mediumBlob = createRandomBlob(mediumChunkSize);
      const largeBlob = createRandomBlob(largeChunkSize);
      
      let totalUploadBytes = 0;
      const uploadBytesRef = { current: 0 };
      const uploadDuration = 10000;
      const uploadStartTime = performance.now();
      const uploadControllers: AbortController[] = [];
      
      const runUploadStream = async (streamId: number) => {
        let requestCount = 0;
        
        while (performance.now() - uploadStartTime < uploadDuration && !abortRef.current) {
          const controller = new AbortController();
          uploadControllers.push(controller);
          
          try {
            // Use smaller chunks initially for faster first measurements
            // Then switch to larger chunks for more accurate sustained speed
            const elapsed = performance.now() - uploadStartTime;
            let blob: Blob;
            let chunkSize: number;
            
            if (elapsed < 1000) {
              blob = smallBlob; // First second: smaller chunks for quick feedback
              chunkSize = smallChunkSize;
            } else if (elapsed < 3000) {
              blob = mediumBlob; // Next 2 seconds: medium chunks
              chunkSize = mediumChunkSize;
            } else {
              blob = largeBlob; // Rest: large chunks for accuracy
              chunkSize = largeChunkSize;
            }
            
            const requestStart = performance.now();
            
            await fetch(`${speedTestApi}/__up`, {
              method: 'POST',
              body: blob,
              signal: controller.signal,
              cache: 'no-store',
            });
            
            const requestEnd = performance.now();
            const requestTime = requestEnd - requestStart;
            
            // Count bytes immediately after successful upload
            // Only skip if request was too fast (likely cached/failed)
            if (requestTime > 10) {
              uploadBytesRef.current += chunkSize;
              totalUploadBytes = uploadBytesRef.current;
            }
            
            requestCount++;
          } catch (e) {
            // Ignore aborted requests
          }
        }
      };
      
      // Start 6 parallel upload streams
      const uploadPromises = Array(6).fill(null).map((_, i) => runUploadStream(i));
      
      // Cumulative byte snapshots for the sustained-throughput calculation
      const uploadSnapshots: Array<{ elapsed: number; bytes: number }> = [];
      
      // SMOOTH LIVE READOUT (same 300 ms-baseline cumulative average as
      // download). Upload byte counts arrive in bursts when chunks finish, so
      // raw cumulative or per-tick figures jump around; a baseline cumulative
      // average glides smoothly and cannot oscillate.
      const UP_DISPLAY_WARMUP_MS = 300;
      const ulBase = { set: false, time: 0, bytes: 0 };

      // Update progress every 150ms for smoother UI during upload
      while (performance.now() - uploadStartTime < uploadDuration && !abortRef.current) {
        const elapsed = performance.now() - uploadStartTime;
        const elapsedSec = Math.max(elapsed / 1000, 0.1); // Prevent division issues
        
        // Use the ref value for most up-to-date bytes
        const currentBytes = uploadBytesRef.current;
        if (!ulBase.set && elapsed >= UP_DISPLAY_WARMUP_MS) {
          ulBase.set = true;
          ulBase.time = elapsed;
          ulBase.bytes = currentBytes;
        }
        const ulBaseMs = ulBase.set ? elapsed - ulBase.time : 0;
        const speedMbps = ulBase.set && ulBaseMs > 0
          ? ((currentBytes - ulBase.bytes) * 8) / (ulBaseMs / 1000) / 1000000
          : 0;
        
        uploadSnapshots.push({ elapsed, bytes: currentBytes });
        
        if (speedMbps > 0 || elapsed > 500) {
          uploadData.push({ time: elapsedSec, speed: speedMbps });
          setLiveData(prev => ({ ...prev, uploadData: [...uploadData] }));
        }
        
        setProgress(prev => ({
          ...prev,
          progress: (elapsed / uploadDuration) * 100,
          currentSpeed: speedMbps,
        }));
        
        await new Promise(r => setTimeout(r, 150));
      }
      
      // Abort remaining streams
      uploadControllers.forEach(c => c.abort());
      await Promise.allSettled(uploadPromises);
      
      // ACCURACY: same sustained-throughput logic as the download phase —
      // exclude the first 2 seconds (chunk ramp-up) from the final figure.
      const UP_WARMUP_S = 2;
      const upWarmupSnapshot = uploadSnapshots.find(s => s.elapsed >= UP_WARMUP_S * 1000);
      const uploadEnd = uploadSnapshots[uploadSnapshots.length - 1];
      let upload = 0;
      if (uploadEnd && uploadEnd.bytes > 0) {
        if (upWarmupSnapshot && uploadEnd.elapsed - upWarmupSnapshot.elapsed >= 2000) {
          upload = Math.round(((uploadEnd.bytes - upWarmupSnapshot.bytes) * 8) / ((uploadEnd.elapsed - upWarmupSnapshot.elapsed) / 1000) / 1000000 * 100) / 100;
        } else {
          upload = Math.round((uploadEnd.bytes * 8) / (uploadEnd.elapsed / 1000) / 1000000 * 100) / 100;
        }
      }

      if (abortRef.current) return;

      // === COMPLETE ===
      const connectionType = getConnectionType();
      
      // Full server identity: "Cloudflare <city> (<IATA code>)".
      // `colo` is now a nested object on /meta — its city gives the
      // human-readable server location; the cf-meta-colo header (or iata
      // key) supplies the airport code.
      const coloCityName = serverInfo.coloCity;
      const serverName = coloCityName && coloCityName.toLowerCase() !== serverInfo.colo.toLowerCase()
        ? `Cloudflare ${coloCityName} (${serverInfo.colo})`
        : `Cloudflare ${serverInfo.colo}`;
      
      const testResult: SpeedTestResult = {
        id: generateId(),
        timestamp: Date.now(),
        download,
        upload,
        ping,
        jitter: jitterRounded,
        connectionType,
        server: {
          name: serverName,
          location: [serverInfo.coloCity, serverInfo.coloCountry].filter(Boolean).join(', '),
        },
        client: {
          isp: serverInfo.isp,
          ip: serverInfo.ip || undefined,
          country: serverInfo.clientCountry || undefined,
          city: serverInfo.clientCity || undefined,
        },
        downloadData,
        uploadData,
      };
      
      setResult(testResult);
      setProgress({
        phase: 'complete',
        progress: 100,
        currentSpeed: 0,
        ping,
        jitter: jitterRounded,
        download,
        upload,
      });
      
      // Save to history with validation
      const history = safeParseLocalStorage('speedtest-history', SpeedTestHistorySchema, []);
      history.unshift(testResult);
      localStorage.setItem('speedtest-history', JSON.stringify(history.slice(0, 50)));
      
    } catch (error) {
      console.error('Speed test error:', error);
    } finally {
      setIsRunning(false);
    }
  }, []);

  const stopTest = useCallback(() => {
    abortRef.current = true;
    setIsRunning(false);
    setProgress(initialProgress);
  }, []);

  const resetTest = useCallback(() => {
    setResult(null);
    setProgress(initialProgress);
    setLiveData({ downloadData: [], uploadData: [] });
  }, []);

  return { isRunning, progress, result, liveData, startTest, stopTest, resetTest };
}
