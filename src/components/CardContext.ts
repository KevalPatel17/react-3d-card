import { createContext } from 'react';
import { SharedValue } from 'react-native-reanimated';

export interface CardContextType {
  tiltX: SharedValue<number>;
  tiltY: SharedValue<number>;
}

export const CardContext = createContext<CardContextType | null>(null);
