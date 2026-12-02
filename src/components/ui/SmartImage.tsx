import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  loading?: 'lazy' | 'eager';
}

export const SmartImage: React.FC<SmartImageProps> = ({
  src,
  alt,
  className = '',
  fallbackLabel,
  loading = 'lazy',
}) => {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#E3F6F5] via-[#F7FBFC] to-[#3FD0D4]/25 text-[#0F7C8A] p-4 text-center ${className}`}
      >
        <div className="w-11 h-11 rounded-2xl bg-white/80 flex items-center justify-center shadow-sm mb-2">
          <Sparkles className="w-5 h-5 text-[#0F7C8A]" />
        </div>
        <span className="text-xs font-medium text-[#0B2B3A]/80 line-clamp-2">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#E3F6F5]/60 ${className}`}>
      {!loaded && (
        <div className="absolute inset-0 bg-gradient-to-br from-[#E3F6F5] to-[#F7FBFC]" />
      )}
      <img
        src={src}
        alt={alt}
        loading={loading}
        referrerPolicy="no-referrer"
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        className={`w-full h-full object-cover transition-opacity duration-300 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
};
