import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer, CartesianGrid, Tooltip } from 'recharts';
import { SpeedDataPoint } from '@/types/speedtest';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/i18n/LanguageContext';

interface LiveSpeedGraphProps {
  data: SpeedDataPoint[];
  currentSpeed: number;
  phase: 'download' | 'upload';
  className?: string;
}

export function LiveSpeedGraph({ data, currentSpeed, phase, className }: LiveSpeedGraphProps) {
  const { t } = useLanguage();
  const chartData = useMemo(() => {
    const points = [...data];
    if (points.length === 0) {
      points.push({ time: 0, speed: 0 });
    }
    return points.slice(-40).map(p => ({
      ...p,
      speed: Math.round(p.speed * 100) / 100
    }));
  }, [data]);

  const maxSpeed = useMemo(() => {
    const max = Math.max(...chartData.map(d => d.speed), currentSpeed);
    return Math.ceil(max * 1.2 / 10) * 10 || 10;
  }, [chartData, currentSpeed]);

  const avgSpeed = useMemo(() => {
    if (chartData.length === 0) return 0;
    const sum = chartData.reduce((acc, d) => acc + d.speed, 0);
    return Math.round(sum / chartData.length * 10) / 10;
  }, [chartData]);

  const gradientId = `speedGradient-${phase}`;
  const lineColor = phase === 'download' ? 'hsl(188, 100%, 45%)' : 'hsl(152, 75%, 42%)';
  const gradientStart = phase === 'download' ? 'hsl(188, 100%, 45%)' : 'hsl(152, 75%, 42%)';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn("relative w-full", className)}
    >
      {/* Stats bar */}
      <div className="flex items-center justify-between px-1 mb-2">
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="flex items-center gap-1.5">
            <div className={cn(
              "w-2 h-2 rounded-full animate-pulse",
              phase === 'download' ? 'bg-speed-download' : 'bg-speed-upload'
            )} />
            <span className="text-[10px] sm:text-xs font-medium text-muted-foreground uppercase tracking-wide">{t('liveBadge')}</span>
          </div>
          <div className="text-[10px] sm:text-xs text-muted-foreground">
            Avg: <span className="font-mono font-medium text-foreground">{avgSpeed}</span> Mbps
          </div>
        </div>
        <div className="text-[10px] sm:text-xs text-muted-foreground">
          Peak: <span className="font-mono font-medium text-foreground">{Math.max(...chartData.map(d => d.speed)).toFixed(1)}</span> Mbps
        </div>
      </div>
      
      {/* Chart container */}
      <div className="relative bg-card/50 border border-border/50 rounded-xl p-2 sm:p-3">
        <div className="h-28 sm:h-36 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={gradientStart} stopOpacity={0.35} />
                  <stop offset="50%" stopColor={gradientStart} stopOpacity={0.15} />
                  <stop offset="100%" stopColor={gradientStart} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid 
                strokeDasharray="3 3" 
                stroke="hsl(var(--border))" 
                strokeOpacity={0.5}
                horizontal={true}
                vertical={false}
              />
              <XAxis 
                dataKey="time" 
                hide 
                domain={['dataMin', 'dataMax']}
              />
              <YAxis 
                domain={[0, maxSpeed]}
                tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `${value}`}
                width={30}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="bg-card border border-border rounded-lg px-2.5 py-1.5 shadow-lg">
                        <p className="text-xs font-mono font-semibold text-foreground">
                          {payload[0].value} Mbps
                        </p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Area
                type="monotone"
                dataKey="speed"
                stroke={lineColor}
                strokeWidth={2.5}
                fill={`url(#${gradientId})`}
                isAnimationActive={false}
                dot={false}
                activeDot={{ r: 4, fill: lineColor, stroke: 'white', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Speed scale indicator */}
        <div className="absolute right-2 sm:right-3 top-2 sm:top-3 text-[9px] sm:text-[10px] text-muted-foreground/70 font-mono">
          {maxSpeed} Mbps
        </div>
      </div>
    </motion.div>
  );
}