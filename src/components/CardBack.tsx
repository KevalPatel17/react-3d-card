import React from 'react';
import { CardFaceProps } from '../types';

export const CardBack = ({ children, className, style }: CardFaceProps) => {
  const backStyle: React.CSSProperties = {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backfaceVisibility: 'hidden',
    WebkitBackfaceVisibility: 'hidden',
    transformStyle: 'preserve-3d',
    transform: 'rotateY(180deg)',
    ...style,
  };

  return (
    <div className={className} style={backStyle}>
      {children}
    </div>
  );
};
