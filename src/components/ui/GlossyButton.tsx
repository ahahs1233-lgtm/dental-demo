import React from 'react';
import { motion, useReducedMotion } from 'motion/react';

interface GlossyButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: 'aqua' | 'mint' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
}

export const GlossyButton: React.FC<GlossyButtonProps> = ({
  children,
  variant = 'aqua',
  size = 'md',
  fullWidth = false,
  className = '',
  disabled,
  ...props
}) => {
  const prefersReduced = useReducedMotion();

  const sizeClasses =
    size === 'sm'
      ? 'px-4 py-2 text-sm min-h-[42px] rounded-2xl'
      : size === 'lg'
        ? 'px-7 py-3.5 text-base min-h-[52px] rounded-[22px]'
        : 'px-5 py-2.5 text-sm min-h-[46px] rounded-[20px]';

  const variantClasses =
    variant === 'aqua'
      ? [
          'bg-gradient-to-b from-[#3FD0D4] via-[#1CA9B6] to-[#0F7C8A]',
          'text-white font-bold',
          'border-b-[5px] border-[#095560]',
          'shadow-[0_12px_26px_-8px_rgba(15,124,138,0.48),inset_0_2px_2px_rgba(255,255,255,0.45)]',
          'hover:brightness-[1.04]',
        ].join(' ')
      : variant === 'mint'
        ? [
            'bg-gradient-to-b from-[#FFFFFF] to-[#E3F6F5]',
            'text-[#0F7C8A] font-bold',
            'border border-[#3FD0D4]/40 border-b-[4px] border-b-[#9ED9DC]',
            'shadow-[0_8px_20px_-8px_rgba(15,124,138,0.2)]',
            'hover:bg-[#E3F6F5]',
          ].join(' ')
        : [
            'bg-white/75 text-[#0B2B3A] font-semibold',
            'border border-[#0F7C8A]/15 border-b-[3px] border-b-[#0F7C8A]/25',
            'hover:bg-white',
          ].join(' ');

  return (
    <motion.button
      whileHover={prefersReduced || disabled ? undefined : { y: -1 }}
      whileTap={
        prefersReduced || disabled
          ? undefined
          : { y: 3, scale: 0.985, transition: { type: 'spring', stiffness: 520, damping: 24 } }
      }
      transition={{ type: 'spring', stiffness: 420, damping: 22 }}
      disabled={disabled}
      className={`relative inline-flex items-center justify-center gap-2 whitespace-nowrap select-none cursor-pointer transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3FD0D4] focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed ${sizeClasses} ${variantClasses} ${
        fullWidth ? 'w-full' : ''
      } ${className}`}
      {...(props as Record<string, unknown>)}
    >
      <span className="relative z-10 inline-flex items-center justify-center gap-2">
        {children}
      </span>
    </motion.button>
  );
};
