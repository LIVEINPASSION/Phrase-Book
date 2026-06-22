export interface Theme {
  accent: string;
  accentLight: string;
  accentDark: string;
  text: string;
  textSecondary: string;
  textTertiary: string;
  background: string;
  card: string;
  border: string;
  placeholder: string;
  buttonText: string;
}

const THEME: Theme = {
  accent: '#2E5C50',
  accentLight: '#3A7268',
  accentDark: '#1E4038',
  text: '#2C2C2C',
  textSecondary: '#666666',
  textTertiary: '#999999',
  background: '#F9F9F6',
  card: '#FFFFFF',
  border: '#E3E3E0',
  placeholder: '#BBBBBB',
  buttonText: '#F9F9F6',
};

let themeListeners: Array<() => void> = [];

export function getTheme(): Theme {
  return THEME;
}

export function subscribeToTheme(listener: () => void): () => void {
  themeListeners.push(listener);
  return () => {
    themeListeners = themeListeners.filter((l) => l !== listener);
  };
}