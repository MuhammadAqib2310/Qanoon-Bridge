'use client';

import * as React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
}

const variantStyles: Record<string, React.CSSProperties> = {
  primary: {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
    padding: '10px 20px', background: 'linear-gradient(135deg, #01411C 0%, #006b2d 100%)',
    color: '#ffffff', borderRadius: '8px', fontSize: '14px', fontWeight: '600',
    border: 'none', cursor: 'pointer', transition: 'all 0.2s',
    boxShadow: '0 1px 3px rgba(1,65,28,0.3)', whiteSpace: 'nowrap' as const,
  },
  secondary: {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
    padding: '10px 20px', background: '#ffffff', color: '#374151',
    borderRadius: '8px', fontSize: '14px', fontWeight: '600',
    border: '1px solid #e5e7eb', cursor: 'pointer', transition: 'all 0.2s',
    whiteSpace: 'nowrap' as const,
  },
  ghost: {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
    padding: '8px 14px', background: 'transparent', color: '#64748b',
    borderRadius: '6px', fontSize: '13px', fontWeight: '500',
    border: 'none', cursor: 'pointer', transition: 'all 0.15s',
  },
  danger: {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
    padding: '8px 16px', background: '#fef2f2', color: '#dc2626',
    borderRadius: '6px', fontSize: '13px', fontWeight: '600',
    border: '1px solid #fecaca', cursor: 'pointer', transition: 'all 0.15s',
  },
};

const sizeOverrides: Record<string, React.CSSProperties> = {
  sm: { padding: '6px 14px', fontSize: '12px' },
  md: {},
  lg: { padding: '14px 28px', fontSize: '15px' },
};

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', isLoading, disabled, children, style, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        style={{
          ...variantStyles[variant],
          ...sizeOverrides[size],
          ...(disabled || isLoading ? { opacity: 0.6, cursor: 'not-allowed' } : {}),
          ...style,
        }}
        {...props}
      >
        {isLoading && (
          <span style={{
            width: '14px', height: '14px', border: '2px solid rgba(255,255,255,0.3)',
            borderTopColor: '#fff', borderRadius: '50%',
            display: 'inline-block', animation: 'spin 0.7s linear infinite',
          }} />
        )}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
export default Button;
