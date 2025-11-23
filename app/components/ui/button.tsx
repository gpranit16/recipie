import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from './utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none rounded-2xl',
  {
    variants: {
      variant: {
        primary: 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow hover:shadow-lg hover:scale-[1.02] active:scale-100',
        outline: 'border border-orange-300 text-orange-700 bg-white/60 backdrop-blur hover:bg-white',
        subtle: 'bg-orange-50 text-orange-700 hover:bg-orange-100',
        ghost: 'text-gray-600 hover:bg-orange-50',
        destructive: 'bg-red-500 text-white hover:bg-red-600 shadow'
      },
      size: {
        sm: 'h-8 px-3 text-xs rounded-xl',
        md: 'h-11 px-5 text-sm',
        lg: 'h-14 px-7 text-base',
        icon: 'h-11 w-11 p-0'
      }
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md'
    }
  }
);

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant, size, ...props }, ref) => {
  return <button ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />;
});
Button.displayName = 'Button';

export { buttonVariants };
