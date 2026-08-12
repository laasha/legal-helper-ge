import React from 'react';
import { SunIcon } from './icons/SunIcon.tsx';
import { MoonIcon } from './icons/MoonIcon.tsx';
import { useI18n } from '../hooks/useI18n.ts';
import type { Theme } from '../types.ts';

interface ThemeToggleProps {
    theme: Theme;
    toggleTheme: () => void;
}

const ThemeToggleComponent: React.FC<ThemeToggleProps> = ({ theme, toggleTheme }) => {
    const { t } = useI18n();
    const isDark = theme === 'dark';
    const label = isDark ? t('theme_toggle_light') : t('theme_toggle_dark');
    return (
        <button
            onClick={toggleTheme}
            className="p-2 rounded-full text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-500 dark:focus-visible:ring-offset-slate-900 transition-colors"
            aria-label={label}
            title={label}
        >
            <div className="relative w-5 h-5 overflow-hidden">
                <div className={`absolute inset-0 transition-transform duration-500 ease-in-out ${isDark ? 'transform -translate-y-full rotate-180' : 'transform translate-y-0 rotate-0'}`}>
                    <MoonIcon className="w-5 h-5" />
                </div>
                <div className={`absolute inset-0 transition-transform duration-500 ease-in-out ${isDark ? 'transform translate-y-0 rotate-0' : 'transform translate-y-full -rotate-180'}`}>
                    <SunIcon className="w-5 h-5" />
                </div>
            </div>
        </button>
    );
};

export const ThemeToggle = React.memo(ThemeToggleComponent);