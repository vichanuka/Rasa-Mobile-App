import { HeaderHeightContext } from '@react-navigation/elements';
import { useContext } from 'react';

/**
 * Height of the navigation header above this screen (0 if there is none).
 * Pass it to KeyboardAvoidingView's `keyboardVerticalOffset`: the view measures
 * itself below the header, so without it the keyboard would still cover the
 * bottom of the screen.
 * (Like React Navigation's useHeaderHeight, but returns 0 instead of throwing
 * when there's no header – e.g. in component tests.)
 */
export function useHeaderOffset(): number {
  return useContext(HeaderHeightContext) ?? 0;
}
