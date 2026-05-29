import React from 'react';
import { CardLayerProps } from '../types';

export const CardLayer = ({ children, depth = 0, className, style }: CardLayerProps) => {
  const layerStyle: React.CSSProperties = {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    pointerEvents: 'none',
    transformStyle: 'preserve-3d',
    // Hardware accelerated 3D transform combining translateZ and XY translation driven by CSS variables
    transform: `translate3d(calc(var(--tilt-x) * ${depth * 0.1} * 1px), calc(var(--tilt-y) * ${depth * -0.1} * 1px), ${depth}px)`,
    ...style,
  };

  return (
    <div className={className} style={layerStyle}>
      {children}
    </div>
  );
};
