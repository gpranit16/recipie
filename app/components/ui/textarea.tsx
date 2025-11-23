import * as React from 'react';
import { cn } from './utils';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(({ className, ...props }, ref) => {
  return (
    <textarea
      ref={ref}
      className={cn('flex w-full rounded-2xl border border-orange-200 bg-white/70 backdrop-blur px-4 py-3 text-sm text-gray-900 placeholder-gray-500 shadow-sm focus:border-orange-500 focus:ring-2 focus:ring-orange-400/30 outline-none transition resize-none', className)}
      {...props}
    />
  );
});
Textarea.displayName = 'Textarea';
