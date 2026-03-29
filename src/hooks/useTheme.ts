import useAppStore from '../stores/useAppStore';
import {lightTheme, darkTheme} from '../theme';
import type {Theme} from '../theme';

const useTheme = (): Theme => {
  const isDarkMode = useAppStore(state => state.isDarkMode);
  return isDarkMode ? darkTheme : lightTheme;
};

export default useTheme;
