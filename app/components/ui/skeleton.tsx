import * as React from 'react';
import { cn } from './utils';

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-2xl bg-gradient-to-br from-gray-200/60 via-gray-100/50 to-gray-200/60', className)} />;
}
