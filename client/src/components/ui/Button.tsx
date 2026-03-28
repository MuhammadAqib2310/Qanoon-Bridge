'use client';

import * as React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
import { cn } from '@/utils/cn';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends HTMLMotionProps<'button'> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg' | 'icon';
  isLoading?: boolean;
  children?: React.ReactNode;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', isLoading, disabled, children, ...props }, ref) => {
    const variants = {
      primary: 'bg-pak-green text-white shadow-xl shadow-green-100/50 hover:bg-pak-green-light border border-white/10',
      secondary: 'bg-white text-pak-green-dark border border-green-50 shadow-sm hover:bg-green-50 font-black',
      outline: 'bg-transparent border-2 border-pak-green text-pak-green hover:bg-green-50',
      ghost: 'bg-transparent text-gray-500 hover:bg-green-50 hover:text-pak-green',
      danger: 'bg-red-600 text-white shadow-lg shadow-red-100 hover:bg-red-700',
    };

    const sizes = {
      sm: 'px-6 py-2.5 text-xs font-black uppercase tracking-widest rounded-xl',
      md: 'px-8 py-4 text-sm font-black uppercase tracking-[0.1em] rounded-2xl',
      lg: 'px-12 py-6 text-xl font-black rounded-[2rem]',
      icon: 'p-4 rounded-2xl',
    };

    return (
      <motion.button
        ref={ref as any}
        whileHover={!disabled && !isLoading ? { scale: 1.01, y: -2 } : {}}
        whileTap={!disabled && !isLoading ? { scale: 0.98 } : {}}
        disabled={disabled || isLoading}
        className={cn(
          'inline-flex items-center justify-center gap-3 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed select-none',
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      >
        {isLoading && <Loader2 className="h-5 w-5 animate-spin" />}
        {children as React.ReactNode}
      </motion.button>
    );
  }
);

Button.displayName = 'Button';

export default Button;
