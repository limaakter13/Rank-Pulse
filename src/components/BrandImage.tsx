import React, { useEffect, useState } from 'react';

interface BrandImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackType?: 'logo' | 'avatar' | 'hero';
}

function isSafeImageSrc(url: string): boolean {
  const trimmed = url.trim();
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/')
  );
}

export const BrandImage: React.FC<BrandImageProps> = ({
  src,
  alt,
  className = '',
  fallbackType = 'logo',
}) => {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (hasError || !src || !isSafeImageSrc(src)) {
    if (fallbackType === 'logo') {
      return (
        <div
          className={`flex items-center justify-center rounded-lg bg-[#0b1c30] text-white font-display font-extrabold text-sm tracking-tight ${className}`}
          aria-label={alt}
        >
          RP
        </div>
      );
    }

    if (fallbackType === 'avatar') {
      return (
        <div
          className={`flex items-center justify-center rounded-full bg-[#dce9ff] text-[#0b1c30] font-display font-bold text-xs ${className}`}
          aria-label={alt}
        >
          RP
        </div>
      );
    }

    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#eff4ff] via-[#e5eeff] to-[#dce9ff] text-[#0b1c30] p-6 ${className}`}
        role="img"
        aria-label={alt}
      >
        <span className="material-symbols-outlined text-[40px] text-accent mb-2">
          query_stats
        </span>
        <span className="font-display font-bold text-sm text-center text-[#0b1c30]">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
};
