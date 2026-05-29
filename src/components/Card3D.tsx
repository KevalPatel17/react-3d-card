import React, { useEffect, useRef, useState } from 'react';
import { Card3DProps } from '../types';
import { calculateTilt, calculateTiltFromGyro } from '../utils';
import { CardLayer } from './CardLayer';
import { CardFront } from './CardFront';
import { CardBack } from './CardBack';

export const Card3D = ({
  children,
  maxTilt = 20,
  perspective = 800,
  scale = 1.05,
  glare = true,
  glareMaxOpacity = 0.3,
  shadow = true,
  lockAxisX = false,
  lockAxisY = false,
  resetTiltOnOutOfBounds = true,
  resetTiltOnHover = false,
  trackGlobal = false,
  actionOffset = 0,
  transition = 'ease-out',
  enableGyro = false,
  disabled = false,
  tiltOnClick = false,
  onTiltStart,
  onTiltEnd,
  onTiltChange,
  className,
  style,
}: Card3DProps) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);
  const [isGyroAvailable, setIsGyroAvailable] = useState(false);

  // Check gyroscope availability
  useEffect(() => {
    if (disabled || !enableGyro) return;
    
    const checkGyro = (e: DeviceOrientationEvent) => {
      if (e.beta !== null || e.gamma !== null) {
        setIsGyroAvailable(true);
      }
      window.removeEventListener('deviceorientation', checkGyro);
    };

    window.addEventListener('deviceorientation', checkGyro);
    return () => {
      window.removeEventListener('deviceorientation', checkGyro);
    };
  }, [enableGyro, disabled]);

  // Handle tilt calculations and style changes
  useEffect(() => {
    if (disabled) return;

    const card = cardRef.current;
    if (!card) return;

    let isTilted = false;
    let isMouseDown = false;

    const resetTilt = () => {
      if (isTilted) {
        onTiltEnd?.();
        isTilted = false;
      }

      card.style.transform = `perspective(${perspective}px) rotateX(0deg) rotateY(0deg) scale(1)`;
      card.style.transition = `transform 0.3s ${transition}, box-shadow 0.3s ${transition}`;
      card.style.setProperty('--tilt-x', '0');
      card.style.setProperty('--tilt-y', '0');

      if (shadow) {
        card.style.boxShadow = style?.boxShadow || '0px 8px 16px rgba(0, 0, 0, 0.15)';
      }

      if (glare && glareRef.current) {
        glareRef.current.style.opacity = '0';
        glareRef.current.style.transition = `opacity 0.3s ${transition}`;
      }
    };

    const updateStyles = (tiltX: number, tiltY: number) => {
      const willTilt = tiltX !== 0 || tiltY !== 0;

      if (!isTilted && willTilt) {
        onTiltStart?.();
        isTilted = true;
      } else if (isTilted && !willTilt) {
        onTiltEnd?.();
        isTilted = false;
      }

      onTiltChange?.({ x: tiltX, y: tiltY });

      // Apply transform & snappy transitions
      card.style.transform = `perspective(${perspective}px) rotateX(${tiltY}deg) rotateY(${tiltX}deg) scale(${scale})`;
      card.style.transition = 'transform 0.08s ease-out, box-shadow 0.08s ease-out';
      
      // Publish CSS custom properties for hardware-accelerated child parallax
      card.style.setProperty('--tilt-x', `${tiltX}`);
      card.style.setProperty('--tilt-y', `${tiltY}`);

      // dynamic lift shadow
      if (shadow) {
        const radX = (tiltX * Math.PI) / 180;
        const radY = (tiltY * Math.PI) / 180;
        const offsetMultiplier = 0.65;
        const shadowX = -Math.sin(radX) * maxTilt * offsetMultiplier;
        const shadowY = Math.sin(radY) * maxTilt * offsetMultiplier;
        const magnitude = Math.sqrt(tiltX * tiltX + tiltY * tiltY);
        
        const shadowRadius = 8 + (magnitude / maxTilt) * 16;
        const shadowOpacity = 0.15 + (magnitude / maxTilt) * 0.2;
        card.style.boxShadow = `${shadowX}px ${shadowY}px ${shadowRadius}px rgba(0, 0, 0, ${shadowOpacity})`;
      }

      // reflective glare position
      if (glare && glareRef.current) {
        glareRef.current.style.transition = 'opacity 0.08s ease-out';
        
        // Normalize coordinates to percentage (from 0 to 1)
        const percentX = (tiltX / (maxTilt || 1) + 1) / 2;
        const percentY = (tiltY / (maxTilt || 1) + 1) / 2;
        
        const magnitude = Math.sqrt(tiltX * tiltX + tiltY * tiltY);
        let opacity = (magnitude / (maxTilt || 1)) * glareMaxOpacity;
        
        // Hide glare completely if the card is flipped (rotated past 90 degrees)
        const absoluteRotX = Math.abs(tiltY) % 360;
        const absoluteRotY = Math.abs(tiltX) % 360;
        const isFlipped = (absoluteRotX > 90 && absoluteRotX < 270) || (absoluteRotY > 90 && absoluteRotY < 270);
        
        if (isFlipped) {
          opacity = 0;
        }
        
        glareRef.current.style.opacity = `${opacity}`;
        glareRef.current.style.background = `radial-gradient(circle at ${percentX * 100}% ${percentY * 100}%, rgba(255, 255, 255, 0.85) 0%, rgba(255, 255, 255, 0) 80%)`;
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (tiltOnClick && !isMouseDown) return;
      const tilt = calculateTilt(e.pageX, e.pageY, card, {
        maxTilt,
        offset: actionOffset,
        lockAxisX,
        lockAxisY,
        resetTiltOnOutOfBounds,
        resetTiltOnHover,
        trackGlobal,
      });
      updateStyles(tilt.x, tilt.y);
    };

    const handleMouseDown = () => {
      isMouseDown = true;
    };

    const handleMouseUp = () => {
      isMouseDown = false;
      if (tiltOnClick) {
        resetTilt();
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        const touch = e.touches[0];
        const tilt = calculateTilt(touch.pageX, touch.pageY, card, {
          maxTilt,
          offset: actionOffset,
          lockAxisX,
          lockAxisY,
          resetTiltOnOutOfBounds,
          resetTiltOnHover,
          trackGlobal,
        });
        updateStyles(tilt.x, tilt.y);
      }
    };

    const handleGyroscope = (e: DeviceOrientationEvent) => {
      const tilt = calculateTiltFromGyro(e.beta, e.gamma, maxTilt);
      updateStyles(tilt.x, tilt.y);
    };

    const targetElement = typeof trackGlobal === 'string'
      ? (document.querySelector(trackGlobal) as HTMLElement)
      : null;

    if (enableGyro && isGyroAvailable) {
      window.addEventListener('deviceorientation', handleGyroscope);
    } else {
      // mouseup must always be on document so releasing outside the target still resets
      if (tiltOnClick) {
        document.addEventListener('mouseup', handleMouseUp);
      }

      if (trackGlobal === true) {
        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mousedown', handleMouseDown);
        document.addEventListener('touchmove', handleTouchMove);
        document.addEventListener('touchend', resetTilt);
        if (resetTiltOnOutOfBounds) {
          document.addEventListener('mouseleave', resetTilt);
        }
      } else if (targetElement) {
        targetElement.addEventListener('mousemove', handleMouseMove);
        targetElement.addEventListener('mousedown', handleMouseDown);
        targetElement.addEventListener('touchmove', handleTouchMove);
        targetElement.addEventListener('touchend', resetTilt);
        if (resetTiltOnOutOfBounds) {
          targetElement.addEventListener('mouseleave', resetTilt);
        }
      } else {
        card.addEventListener('mousemove', handleMouseMove);
        card.addEventListener('mousedown', handleMouseDown);
        card.addEventListener('touchmove', handleTouchMove);
        card.addEventListener('touchend', resetTilt);
        if (resetTiltOnOutOfBounds) {
          card.addEventListener('mouseleave', resetTilt);
        }
      }
    }

    return () => {
      window.removeEventListener('deviceorientation', handleGyroscope);
      document.removeEventListener('mouseup', handleMouseUp);

      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('touchmove', handleTouchMove);
      document.removeEventListener('touchend', resetTilt);
      document.removeEventListener('mouseleave', resetTilt);

      if (targetElement) {
        targetElement.removeEventListener('mousemove', handleMouseMove);
        targetElement.removeEventListener('mousedown', handleMouseDown);
        targetElement.removeEventListener('touchmove', handleTouchMove);
        targetElement.removeEventListener('touchend', resetTilt);
        targetElement.removeEventListener('mouseleave', resetTilt);
      }

      card.removeEventListener('mousemove', handleMouseMove);
      card.removeEventListener('mousedown', handleMouseDown);
      card.removeEventListener('touchmove', handleTouchMove);
      card.removeEventListener('touchend', resetTilt);
      card.removeEventListener('mouseleave', resetTilt);
    };
  }, [
    disabled,
    maxTilt,
    perspective,
    scale,
    glare,
    glareMaxOpacity,
    shadow,
    lockAxisX,
    lockAxisY,
    resetTiltOnOutOfBounds,
    resetTiltOnHover,
    trackGlobal,
    actionOffset,
    transition,
    enableGyro,
    isGyroAvailable,
    onTiltStart,
    onTiltEnd,
    onTiltChange,
    style,
    tiltOnClick,
  ]);

  const defaultCardStyle: React.CSSProperties = {
    position: 'relative',
    transformStyle: 'preserve-3d',
    overflow: 'visible',
    transition: disabled ? undefined : `transform 0.3s ${transition}, box-shadow 0.3s ${transition}`,
    ...style,
  };

  const glareStyle: React.CSSProperties = {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    pointerEvents: 'none',
    zIndex: 99,
    opacity: 0,
    borderRadius: style?.borderRadius || 'inherit',
  };

  return (
    <div ref={cardRef} className={className} style={defaultCardStyle}>
      {children}
      {glare && <div ref={glareRef} style={glareStyle} />}
    </div>
  );
};

// Static attach
Card3D.Layer = CardLayer;
Card3D.Front = CardFront;
Card3D.Back = CardBack;
