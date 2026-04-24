'use client';

import * as React from 'react';
import { LucideIcon } from 'lucide-react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  icon?: LucideIcon;
  error?: string;
  wrapperStyle?: React.CSSProperties;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, icon: Icon, error, wrapperStyle, id, style, ...props }, ref) => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', width: '100%', ...wrapperStyle }}>
        {label && (
          <label htmlFor={id} style={{ fontSize: '12px', fontWeight: '500', color: '#374151' }}>
            {label}
          </label>
        )}
        <div style={{ position: 'relative' }}>
          {Icon && (
            <div style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }}>
              <Icon size={14} />
            </div>
          )}
          <input
            id={id}
            ref={ref}
            style={{
              width: '100%', height: '40px',
              padding: Icon ? '0 12px 0 36px' : '0 12px',
              border: error ? '1px solid #dc2626' : '1px solid #d1d5db',
              borderRadius: '6px', fontSize: '13px', color: '#111827',
              outline: 'none', boxSizing: 'border-box', background: '#ffffff',
              ...style,
            }}
            {...props}
          />
        </div>
        {error && (
          <span style={{ fontSize: '11px', color: '#dc2626' }}>{error}</span>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
export default Input;
