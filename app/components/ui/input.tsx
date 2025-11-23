import * as React from 'react';
import { cn } from './utils';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(({ className, ...props }, ref) => {
  return (
    <input
      ref={ref}
      className={cn('flex h-11 w-full rounded-2xl border border-gray-300 bg-white/70 backdrop-blur px-4 py-2 text-sm text-gray-900 placeholder-gray-500 shadow-sm focus:border-orange-500 focus:ring-2 focus:ring-orange-400/30 outline-none transition', className)}
      {...props}
    />
  );
});
Input.displayName = 'Input';
