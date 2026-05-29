import React from 'react';
import { CardFaceProps } from '../types';

export const CardFront = ({ children, className, style }: CardFaceProps) => {
  const frontStyle: React.CSSProperties = {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backfaceVisibility: 'hidden',
    WebkitBackfaceVisibility: 'hidden',
    transformStyle: 'preserve-3d',
    ...style,
  };

  return (
    <div className={className} style={frontStyle}>
      {children}
    </div>
  );
};
