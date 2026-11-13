import Image from 'next/image';
import { cn } from '@/lib/utils';

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn('flex items-center gap-2.5', className)}>
      <Image src="/brand/mark-on-dark.png" alt="" width={465} height={597} className="h-9 w-auto" priority />
      <span className="text-[1.3125rem] font-bold tracking-[0.01em] [font-stretch:125%]">NEXVECT</span>
    </span>
  );
}
