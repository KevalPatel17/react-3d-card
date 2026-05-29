import React from 'react';

export interface TiltValues {
  x: number; // horizontal tilt in degrees
  y: number; // vertical tilt in degrees
}

export interface Card3DProps {
  children?: React.ReactNode;
  maxTilt?: number;                 // Maximum tilt rotation (degrees)
  perspective?: number;             // Transform perspective (px)
  scale?: number;                   // Scale on hover
  glare?: boolean;                  // Enable glare effect
  glareMaxOpacity?: number;         // Max opacity of glare
  shadow?: boolean;                 // Enable dynamic shadow
  lockAxisX?: boolean;              // Lock horizontal rotation
  lockAxisY?: boolean;              // Lock vertical rotation
  resetTiltOnOutOfBounds?: boolean; // Reset rotation on mouse leave
  resetTiltOnHover?: boolean;       // Reset tilt when directly hovering card
  trackGlobal?: boolean | string;   // Track mouse movements globally or inside selector
  actionOffset?: number;            // Outer bounding box offset to trigger tilt
  transition?: string;              // CSS transition function (e.g., ease-out)
  enableGyro?: boolean;             // Enable device orientation / gyro tilt
  disabled?: boolean;               // Disable all effects (bypass)
  tiltOnClick?: boolean;             // Only tilt when mouse is held down (click & drag)
  onTiltStart?: () => void;
  onTiltEnd?: () => void;
  onTiltChange?: (coords: TiltValues) => void;
  className?: string;
  style?: React.CSSProperties;
}

export interface CardLayerProps {
  children?: React.ReactNode;
  depth?: number;                   // 3D depth translation (px)
  className?: string;
  style?: React.CSSProperties;
}

export interface CardFaceProps {
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}
