import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/hooks/use-auth';
import { AppProvider } from '@/lib/app-context';
import { LoadingProvider } from '@/lib/loading-context';
import { Toaster } from '@/components/ui/sonner';
import { FloatingThemeToggle } from '@/components/FloatingThemeToggle';

export const metadata: Metadata = {
  title: 'SafePickup — Smart School Dismissal Management',
  description: 'Real-time school pickup & dismissal management for parents, teachers, and administrators.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Syne:wght@600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet" />
      </head>
      <body>
        <AuthProvider>
          <AppProvider>
            <LoadingProvider>
              {children}
              <FloatingThemeToggle />
              <Toaster />
            </LoadingProvider>
          </AppProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
