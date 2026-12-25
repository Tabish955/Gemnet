import { cn } from '@/lib/utils';

interface LogoProps {
  /** tailwind height class, e.g. "h-8" or "h-9 sm:h-10" */
  className?: string;
  /** hide the "ENTERPRISE SOLUTIONS" strip for compact spaces */
  compact?: boolean;
}

/**
 * Gemnet brand logo (genuine artwork from Gemnet Enterprise Solutions).
 * Light theme uses the original navy logo; dark theme uses the white knockout.
 */
export function Logo({ className = 'h-8 sm:h-9', compact = false }: LogoProps) {
  return (
    <span className={cn('inline-flex items-center', className)}>
      <img
        src="/gemnet-logo.png"
        alt="Gemnet Speed Test"
        className="block dark:hidden h-full w-auto"
        width={462}
        height={104}
      />
      <img
        src="/gemnet-logo-white.png"
        alt="Gemnet Speed Test"
        className="hidden dark:block h-full w-auto"
        width={462}
        height={104}
      />
    </span>
  );
}

/** Square brand mark (the "G" signal) — used on navy panels & favicons. */
export function LogoMark({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <img
      src="/gemnet-mark.png"
      alt=""
      aria-hidden="true"
      className={cn('w-auto', className)}
      width={102}
      height={104}
    />
  );
}
