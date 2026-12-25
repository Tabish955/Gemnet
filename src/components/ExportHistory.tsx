import { Download, FileJson, FileSpreadsheet, FileText } from 'lucide-react';
import { SpeedTestResult } from '@/types/speedtest';
import { useLanguage } from '@/i18n/LanguageContext';
import { toast } from 'sonner';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';

interface ExportHistoryProps {
  history: SpeedTestResult[];
}

export function ExportHistory({ history }: ExportHistoryProps) {
  const { t } = useLanguage();
  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString();
  };

  const exportAsJSON = () => {
    const data = history.map(result => ({
      date: formatDate(result.timestamp),
      download_mbps: result.download,
      upload_mbps: result.upload,
      ping_ms: result.ping,
      jitter_ms: result.jitter,
      connection_type: result.connectionType || 'unknown',
      server: result.server.name,
      location: result.server.location,
      isp: result.client.isp,
    }));

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    downloadFile(blob, 'speedtest-history.json');
    toast.success(t('exportedJson'));
  };

  const exportAsCSV = () => {
    const headers = ['Date', 'Download (Mbps)', 'Upload (Mbps)', 'Ping (ms)', 'Jitter (ms)', 'Connection', 'Server', 'Location', 'ISP'];
    const rows = history.map(result => [
      formatDate(result.timestamp),
      result.download,
      result.upload,
      result.ping,
      result.jitter,
      result.connectionType || 'unknown',
      result.server.name,
      result.server.location,
      result.client.isp,
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    downloadFile(blob, 'speedtest-history.csv');
    toast.success(t('exportedCsv'));
  };

  const exportAsText = () => {
    const lines = history.map(result => (
      `Date: ${formatDate(result.timestamp)}\n` +
      `Download: ${result.download} Mbps\n` +
      `Upload: ${result.upload} Mbps\n` +
      `Ping: ${result.ping} ms | Jitter: ${result.jitter} ms\n` +
      `Connection: ${result.connectionType || 'Unknown'}\n` +
      `Server: ${result.server.name} (${result.server.location})\n` +
      `ISP: ${result.client.isp}\n` +
      `${'─'.repeat(40)}`
    ));

    const header = `SpeedTest Pro - History Export\nExported: ${new Date().toLocaleString()}\nTotal Tests: ${history.length}\n${'═'.repeat(40)}\n\n`;
    const content = header + lines.join('\n\n');

    const blob = new Blob([content], { type: 'text/plain' });
    downloadFile(blob, 'speedtest-history.txt');
    toast.success(t('exportedText'));
  };

  const downloadFile = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (history.length === 0) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
          <Download className="w-4 h-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuItem onClick={exportAsJSON} className="gap-2">
          <FileJson className="w-4 h-4" />
          {t('exportAsJson')}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={exportAsCSV} className="gap-2">
          <FileSpreadsheet className="w-4 h-4" />
          {t('exportAsCsv')}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={exportAsText} className="gap-2">
          <FileText className="w-4 h-4" />
          {t('exportAsText')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
