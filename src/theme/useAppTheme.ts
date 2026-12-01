import { useColorScheme } from 'react-native';
import { PastelTheme, type PastelThemePalette } from './theme';
import { useAmeliaStore } from '../store/useAmeliaStore';

export function useAppTheme(): {
  theme: PastelThemePalette;
  isDark: boolean;
} {
  const systemScheme = useColorScheme();
  const themePreference = useAmeliaStore((s) => s.themePreference);

  const isDark =
    themePreference === 'dark' ||
    (themePreference === 'system' && systemScheme === 'dark');

  return {
    theme: isDark ? PastelTheme.dark : PastelTheme.light,
    isDark,
  };
}
