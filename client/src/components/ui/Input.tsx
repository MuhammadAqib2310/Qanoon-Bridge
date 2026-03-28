'use client';

import * as React from 'react';
import { cn } from '@/utils/cn';
import { LucideIcon } from 'lucide-react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  icon?: LucideIcon;
  error?: string;
  className?: string;
  wrapperClassName?: string;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, icon: Icon, error, className, wrapperClassName, id, ...props }, ref) => {
    return (
      <div className={cn('flex flex-col gap-3 w-full', wrapperClassName)}>
        {label && (
          <label htmlFor={id} className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] px-1 select-none">
            {label}
          </label>
        )}
        <div className="relative group">
          {Icon && (
            <div className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-pak-green transition-colors">
              <Icon size={18} />
            </div>
          )}
          <input
            id={id}
            autoComplete="off"
            ref={ref}
            className={cn(
              'w-full px-6 py-4 bg-green-50/20 border-2 border-green-50/50 transition-all duration-300 rounded-2xl text-pak-green-dark font-bold placeholder:text-gray-300 focus:bg-white focus:border-pak-green focus:outline-none focus:shadow-[0_10px_40px_rgba(1,65,28,0.04)]',
              Icon && 'pl-14',
              error && 'border-red-500/20 bg-red-50 focus:border-red-500/30 focus:shadow-red-500/10',
              className
            )}
            {...props}
          />
        </div>
        {error && (
          <span className="text-[10px] font-black text-red-500 px-1 uppercase tracking-widest animate-in fade-in slide-in-from-top-1 duration-200">
            {error}
          </span>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

export default Input;
