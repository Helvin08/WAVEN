import React from 'react';

interface GlassPanelProps {
  children: React.ReactNode;
  className?: string;
  elevated?: boolean;
  glowColor?: string;
  onClick?: () => void;
  hoverEffect?: boolean;
}

export const GlassPanel: React.FC<GlassPanelProps> = ({
  children,
  className = '',
  elevated = false,
  glowColor,
  onClick,
  hoverEffect = false,
}) => {
  return (
    <div
      onClick={onClick}
      style={{
        boxShadow: elevated 
          ? '0 20px 60px 0 rgba(0, 0, 0, 0.6), inset 0 1px 1.5px 0 rgba(255, 255, 255, 0.28), inset 0 -1px 1px 0 rgba(0, 0, 0, 0.35)'
          : '0 12px 40px 0 rgba(0, 0, 0, 0.45), inset 0 1px 1px 0 rgba(255, 255, 255, 0.18)',
        borderColor: 'rgba(255, 255, 255, 0.12)',
      }}
      className={`relative backdrop-blur-[28px] saturate-[180%] border transition-all duration-300 ${
        elevated ? 'bg-white/[0.09]' : 'bg-white/[0.05]'
      } ${
        hoverEffect
          ? 'hover:bg-white/[0.08] hover:border-white/25 hover:shadow-ambient hover:-translate-y-0.5 cursor-pointer'
          : ''
      } ${className}`}
    >
      {/* Dynamic ambient highlight glow */}
      {glowColor && (
        <div
          className="absolute -top-12 -left-12 w-44 h-44 rounded-full pointer-events-none opacity-20 filter blur-3xl"
          style={{ backgroundColor: glowColor }}
        />
      )}
      {children}
    </div>
  );
};
