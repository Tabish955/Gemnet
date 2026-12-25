import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Logo } from '@/components/Logo';

const NotFound = () => {
  useEffect(() => {
    // No action needed; kept for parity with previous behaviour.
  }, []);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background bg-gradient-mesh px-4 text-center">
      <Logo className="h-9 mb-8" />
      <h1 className="text-6xl sm:text-7xl font-extrabold tracking-tight text-gradient-primary mb-4">404</h1>
      <p className="text-lg sm:text-xl text-muted-foreground mb-8">
        Oops! Page not found
      </p>
      <Link
        to="/"
        className="btn-primary inline-flex items-center gap-2 px-6 py-3 text-sm sm:text-base"
      >
        <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
        Back to Speed Test
      </Link>
    </div>
  );
};

export default NotFound;
