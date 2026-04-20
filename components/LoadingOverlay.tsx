'use client';

import Image from 'next/image';
import cartoonKids from '@/public/assets/cartoon-kids-group.png';

interface Props {
  show: boolean;
}

export function LoadingOverlay({ show }: Props) {
  if (!show) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-background/80 backdrop-blur-sm pointer-events-all">
      <Image
        src={cartoonKids}
        alt="Loading..."
        width={160}
        height={160}
        className="object-contain animate-glow-pulse select-none"
        draggable={false}
      />
      <p className="mt-4 text-sm text-muted-foreground animate-pulse">Loading...</p>
    </div>
  );
}
