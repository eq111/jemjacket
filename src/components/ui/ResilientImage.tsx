import React, { useState } from 'react';
import { Shirt } from 'lucide-react';

interface ResilientImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  aspectClassName?: string;
  priority?: boolean;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  aspectClassName = '',
  priority = false,
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);
  const validSrc = src && src.trim().length > 0 && !failed ? src : null;

  if (!validSrc) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[var(--jj-surface-muted)] text-[var(--jj-ink-soft)] select-none ${aspectClassName} ${className}`}
        role="img"
        aria-label={alt}
      >
        <Shirt className="w-8 h-8 stroke-[1.25] mb-2 opacity-60" />
        <span className="text-xs tracking-wide px-4 text-center line-clamp-2 opacity-80">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={validSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      loading={priority ? 'eager' : 'lazy'}
      onError={() => setFailed(true)}
      className={`${className}`}
    />
  );
}
