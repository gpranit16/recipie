import * as React from 'react';
import { cn } from './utils';

export function Badge({ className, children, ...props }: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn('inline-flex items-center rounded-full border border-orange-200 bg-gradient-to-r from-orange-50 to-amber-50 px-3 py-1 text-xs font-medium text-orange-700 shadow-sm', className)}
      {...props}
    >
      {children}
    </span>
  );
}
