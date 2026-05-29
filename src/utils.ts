import { TiltValues } from './types';

export interface DistanceFromEdge {
  top: number;
  left: number;
}

export const getDistanceFromEdge = (elem: HTMLElement): DistanceFromEdge => {
  const box = elem.getBoundingClientRect();
  const body = document.body;
  const docEl = document.documentElement;

  const scrollTop = window.scrollY || docEl.scrollTop || body.scrollTop;
  const scrollLeft = window.scrollX || docEl.scrollLeft || body.scrollLeft;

  const clientTop = docEl.clientTop || body.clientTop || 0;
  const clientLeft = docEl.clientLeft || body.clientLeft || 0;

  const top = box.top + scrollTop - clientTop;
  const left = box.left + scrollLeft - clientLeft;

  return { top: Math.round(top), left: Math.round(left) };
};

export const calculateTiltOnAxis = (
  axis: 'x' | 'y',
  position: number,
  domNode: HTMLElement,
  options: {
    maxTilt: number;
    offset: number;
    lockAxis: boolean;
  }
) => {
  if (options.lockAxis) return { degrees: 0, exceedsLimit: false };

  const { top, left } = getDistanceFromEdge(domNode);
  const distanceFromEdge = axis === 'x' ? left : top;
  const nodeOffset = axis === 'x' ? domNode.offsetWidth : domNode.offsetHeight;

  const absoluteCenter = distanceFromEdge + nodeOffset / 2;
  const distanceFromCenter = position - absoluteCenter;
  const distanceAtMaxTilt = nodeOffset / 2 + options.offset;

  const tilt =
    (distanceFromCenter / distanceAtMaxTilt) *
    options.maxTilt *
    (axis === 'y' ? -1 : 1);

  const exceedsLimit = Math.abs(distanceFromCenter) > Math.abs(distanceAtMaxTilt);

  if (exceedsLimit) {
    const tiltDirection = tilt < 0 ? -1 : 1;
    return {
      degrees: tiltDirection * options.maxTilt,
      exceedsLimit,
    };
  }

  return {
    degrees: Math.round(tilt * 100) / 100,
    exceedsLimit,
  };
};

export const calculateTilt = (
  cursorX: number,
  cursorY: number,
  domNode: HTMLElement,
  options: {
    maxTilt: number;
    offset: number;
    lockAxisX: boolean;
    lockAxisY: boolean;
    resetTiltOnOutOfBounds: boolean;
    resetTiltOnHover: boolean;
    trackGlobal?: boolean | string;
  }
): TiltValues => {
  // If resetTiltOnHover is true and mouse is directly hovering, return flat
  if (options.resetTiltOnHover && domNode.matches(':hover')) {
    return { x: 0, y: 0 };
  }

  if (options.trackGlobal) {
    const box = domNode.getBoundingClientRect();
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const scrollLeft = window.scrollX || document.documentElement.scrollLeft;

    const cardCenterX = box.left + scrollLeft + box.width / 2;
    const cardCenterY = box.top + scrollTop + box.height / 2;

    const dx = cursorX - cardCenterX;
    const dy = cursorY - cardCenterY;

    let limitX = window.innerWidth / 2;
    let limitY = window.innerHeight / 2;

    if (typeof options.trackGlobal === 'string') {
      const container = document.querySelector(options.trackGlobal);
      if (container) {
        const containerBox = container.getBoundingClientRect();
        const containerCenterX = containerBox.left + scrollLeft + containerBox.width / 2;
        const containerCenterY = containerBox.top + scrollTop + containerBox.height / 2;

        const cdx = cursorX - containerCenterX;
        const cdy = cursorY - containerCenterY;

        limitX = containerBox.width / 2;
        limitY = containerBox.height / 2;

        const pctX = Math.min(Math.max(cdx / (limitX || 1), -1), 1);
        const pctY = Math.min(Math.max(cdy / (limitY || 1), -1), 1);

        return {
          x: options.lockAxisX ? 0 : Math.round(pctX * options.maxTilt * 100) / 100,
          y: options.lockAxisY ? 0 : Math.round(pctY * options.maxTilt * -1 * 100) / 100,
        };
      }
    }

    const pctX = Math.min(Math.max(dx / (limitX || 1), -1), 1);
    const pctY = Math.min(Math.max(dy / (limitY || 1), -1), 1);

    return {
      x: options.lockAxisX ? 0 : Math.round(pctX * options.maxTilt * 100) / 100,
      y: options.lockAxisY ? 0 : Math.round(pctY * options.maxTilt * -1 * 100) / 100,
    };
  }

  const tiltX = calculateTiltOnAxis('x', cursorX, domNode, {
    maxTilt: options.maxTilt,
    offset: options.offset,
    lockAxis: options.lockAxisX,
  });
  const tiltY = calculateTiltOnAxis('y', cursorY, domNode, {
    maxTilt: options.maxTilt,
    offset: options.offset,
    lockAxis: options.lockAxisY,
  });

  const isOutOfBounds = tiltX.exceedsLimit || tiltY.exceedsLimit;

  if (isOutOfBounds && options.resetTiltOnOutOfBounds) {
    return { x: 0, y: 0 };
  }

  return {
    x: tiltX.degrees,
    y: tiltY.degrees,
  };
};

// Gyroscope tracking state
const initialOrientation = { beta: null as null | number, gamma: null as null | number };
const REGISTRATION_THRESHOLD = 1000;
let lastRegistered = { beta: null as null | number, gamma: null as null | number, time: 0 };
const THRESHOLD = 3;

const isWithinThreshold = (a: number, b: number) => Math.abs(Math.abs(a) - Math.abs(b)) < THRESHOLD;

const saveInitialOrientation = (beta: number, gamma: number) => {
  const now = Date.now();
  if (initialOrientation.beta === null) {
    initialOrientation.beta = beta;
    initialOrientation.gamma = gamma;
    lastRegistered = { beta, gamma, time: now };
    return;
  }

  const mustRegisterAgain = now - lastRegistered.time > REGISTRATION_THRESHOLD;
  const stoppedMoving =
    mustRegisterAgain &&
    isWithinThreshold(lastRegistered.beta!, beta) &&
    isWithinThreshold(lastRegistered.gamma!, gamma);

  if (stoppedMoving) {
    initialOrientation.beta = beta;
    initialOrientation.gamma = gamma;
  }

  if (mustRegisterAgain) {
    lastRegistered = { beta, gamma, time: now };
  }
};

export const calculateTiltFromGyro = (
  beta: number | null,
  gamma: number | null,
  maxTilt: number
): TiltValues => {
  if (beta === null || gamma === null) {
    return { x: 0, y: 0 };
  }

  const roundedBeta = Math.round(beta * 100) / 100;
  const roundedGamma = Math.round(gamma * 100) / 100;

  saveInitialOrientation(roundedBeta, roundedGamma);

  const x = (roundedGamma - (initialOrientation.gamma || 0)) * -1;
  const y = roundedBeta - (initialOrientation.beta || 0);

  const limitTilt = (tilt: number) => {
    if (Math.abs(tilt) > maxTilt) {
      return tilt > 0 ? maxTilt : -maxTilt;
    }
    return tilt;
  };

  return {
    x: limitTilt(x),
    y: limitTilt(y),
  };
};
