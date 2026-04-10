import { type ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
  holographic?: boolean;
  glow?: boolean;
  onClick?: () => void;
}

export function Card({ children, className = '', holographic, glow, onClick }: CardProps) {
  const baseStyles = 'bg-bg-secondary border border-border rounded-xl p-6 transition-all duration-300';
  const holographicStyles = holographic ? 'holographic' : '';
  const glowStyles = glow ? 'glow-cyan' : '';
  const clickableStyles = onClick ? 'cursor-pointer hover:border-accent-primary hover:shadow-[0_0_20px_rgba(0,240,255,0.2)]' : '';

  return (
    <div
      className={`${baseStyles} ${holographicStyles} ${glowStyles} ${clickableStyles} ${className}`}
      onClick={onClick}
    >
      {children}
    </div>
  );
}