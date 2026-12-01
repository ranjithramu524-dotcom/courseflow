import React, { useState } from 'react';
import { getInitials, getPhotoUrl } from '../services/constants';

const SIZE_CLASSES = {
  sm: 'h-9 w-9 text-xs',
  md: 'h-11 w-11 text-sm',
  lg: 'h-16 w-16 text-lg',
  xl: 'h-24 w-24 text-2xl',
};

export default function Avatar({ name, src, size = 'md', className = '' }) {
  const [imgError, setImgError] = useState(false);
  const resolvedSrc = getPhotoUrl(src);
  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  if (resolvedSrc && !imgError) {
    return (
      <img
        src={resolvedSrc}
        alt={name || 'Student'}
        onError={() => setImgError(true)}
        className={`${sizeClass} shrink-0 rounded-2xl object-cover ring-2 ring-crimson-500/20 shadow-sm ${className}`}
      />
    );
  }

  return (
    <div
      className={`${sizeClass} flex shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-obsidian-800 via-rose-700 to-crimson-600 font-bold text-white ring-2 ring-crimson-500/20 shadow-sm ${className}`}
    >
      {getInitials(name)}
    </div>
  );
}
