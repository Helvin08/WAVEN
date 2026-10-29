import React from 'react';

interface GlassButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'primary' | 'subtle' | 'icon' | 'pill';
  size?: 'sm' | 'md' | 'lg';
  active?: boolean;
}

export const GlassButton: React.FC<GlassButtonProps> = ({
  children,
  variant = 'default',
  size = 'md',
  active = false,
  className = '',
  ...props
}) => {
  let sizeStyles = 'px-4 py-2 text-sm';
  if (size === 'sm') sizeStyles = 'px-3 py-1.5 text-xs';
  if (size === 'lg') sizeStyles = 'px-6 py-3 text-base';
  if (variant === 'icon') {
    if (size === 'sm') sizeStyles = 'p-1.5';
    else if (size === 'lg') sizeStyles = 'p-3.5';
    else sizeStyles = 'p-2.5';
  }

  let variantStyles = `bg-white/[0.07] hover:bg-white/[0.14] border border-white/[0.14] hover:border-white/25 text-[#F5F5F7] shadow-glass-sm`;

  if (variant === 'primary') {
    variantStyles = `bg-white text-[#08090C] font-semibold border border-white/40 shadow-[0_4px_16px_rgba(255,255,255,0.18)] hover:bg-[#F5F5F7] active:scale-95`;
  } else if (variant === 'subtle') {
    variantStyles = `bg-transparent hover:bg-white/[0.08] text-[#989AA3] hover:text-[#F5F5F7] border border-transparent`;
  } else if (variant === 'icon') {
    variantStyles = `bg-white/[0.06] hover:bg-white/[0.12] active:scale-90 border border-white/[0.12] rounded-full text-[#F5F5F7] shadow-glass-sm`;
  } else if (variant === 'pill') {
    variantStyles = `rounded-full border border-white/[0.12] ${
      active
        ? 'bg-white/[0.18] text-[#F5F5F7] border-white/30 shadow-[inset_0_1px_1px_rgba(255,255,255,0.4)]'
        : 'bg-white/[0.05] text-[#989AA3] hover:text-[#F5F5F7] hover:bg-white/[0.1]'
    }`;
  }

  return (
    <button
      className={`inline-flex items-center justify-center gap-2 font-medium transition-all duration-200 select-none backdrop-blur-md active:translate-y-0.5 rounded-xl ${sizeStyles} ${variantStyles} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};
