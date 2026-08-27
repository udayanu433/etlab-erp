import { useState, useEffect, createContext, useContext } from 'react';
import { Box, Group, Tooltip, ActionIcon } from '@mantine/core';
import { IconPalette } from '@tabler/icons-react';

const THEMES = {
  grey: {
    name: 'Grey',
    headerBg: '#3c8dbc',
    sidebarBg: '#222d32',
    bodyBg: '#ecf0f5',
    cardBg: '#ffffff',
    accentColor: '#3c8dbc',
    textPrimary: '#333333',
    textSecondary: '#666666',
    border: '#d2d6de',
    linkColor: '#3c8dbc',
    buttonPrimary: '#3c8dbc',
    buttonSuccess: '#00a65a',
    buttonWarning: '#f39c12',
    buttonDanger: '#d9534f',
  },
  blue: {
    name: 'Blue',
    headerBg: '#2D2F57',
    sidebarBg: '#1a1d3a',
    bodyBg: '#e8ecf4',
    cardBg: '#ffffff',
    accentColor: '#4a6cf7',
    textPrimary: '#333333',
    textSecondary: '#666666',
    border: '#c5cbe3',
    linkColor: '#4a6cf7',
    buttonPrimary: '#4a6cf7',
    buttonSuccess: '#00a65a',
    buttonWarning: '#f39c12',
    buttonDanger: '#d9534f',
  },
  red: {
    name: 'Red',
    headerBg: '#673232',
    sidebarBg: '#4a2020',
    bodyBg: '#f4eaea',
    cardBg: '#ffffff',
    accentColor: '#c0392b',
    textPrimary: '#333333',
    textSecondary: '#666666',
    border: '#d4b5b5',
    linkColor: '#c0392b',
    buttonPrimary: '#c0392b',
    buttonSuccess: '#00a65a',
    buttonWarning: '#f39c12',
    buttonDanger: '#d9534f',
  },
};

const ThemeContext = createContext();

export function useTheme() {
  return useContext(ThemeContext);
}

export function ThemeProvider({ children }) {
  const [themeKey, setThemeKey] = useState(() => {
    return localStorage.getItem('etlab-theme') || 'grey';
  });

  const theme = THEMES[themeKey] || THEMES.grey;

  useEffect(() => {
    localStorage.setItem('etlab-theme', themeKey);
    // Apply theme CSS variables to document
    const root = document.documentElement;
    Object.entries(theme).forEach(([key, value]) => {
      if (key !== 'name') {
        root.style.setProperty(`--etlab-${key}`, value);
      }
    });
  }, [themeKey, theme]);

  return (
    <ThemeContext.Provider value={{ theme, themeKey, setThemeKey, themes: THEMES }}>
      {children}
    </ThemeContext.Provider>
  );
}

export default function ThemeSwitcher() {
  const { themeKey, setThemeKey, themes } = useContext(ThemeContext);

  const themeColors = {
    grey: '#555555',
    blue: '#2D2F57',
    red: '#673232',
  };

  return (
    <Group spacing={4}>
      {Object.entries(themeColors).map(([key, color]) => (
        <Tooltip key={key} label={`${themes[key].name} Theme`} position="bottom" withinPortal>
          <ActionIcon
            variant="subtle"
            size="sm"
            onClick={() => setThemeKey(key)}
            style={{
              backgroundColor: color,
              width: 20,
              height: 20,
              borderRadius: '50%',
              border: themeKey === key ? '2px solid #fff' : '2px solid transparent',
              boxShadow: themeKey === key ? `0 0 0 2px ${color}` : 'none',
              transition: 'all 0.2s',
            }}
          />
        </Tooltip>
      ))}
    </Group>
  );
}
