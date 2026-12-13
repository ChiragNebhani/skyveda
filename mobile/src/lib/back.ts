import { useEffect, useRef } from 'react';
import { BackHandler } from 'react-native';

/** While `active`, the Android back button/gesture runs `onBack` (e.g. go to the previous step) instead of leaving the screen. */
export function useBackStep(active: boolean, onBack: () => void) {
  const cb = useRef(onBack);
  cb.current = onBack;
  useEffect(() => {
    if (!active) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { cb.current(); return true; });
    return () => sub.remove();
  }, [active]);
}
