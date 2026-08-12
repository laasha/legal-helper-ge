import React from 'react';
import { Logo } from './icons/Logo.tsx';
import { ClockIcon } from './icons/ClockIcon.tsx';
import { UserCircleIcon } from './icons/UserCircleIcon.tsx';
import { ArrowRightStartOnRectangleIcon } from './icons/ArrowRightStartOnRectangleIcon.tsx';
import { ThemeToggle } from './ThemeToggle.tsx';
import { LanguageSwitcher } from './LanguageSwitcher.tsx';
import { useI18n } from '../hooks/useI18n.ts';
import { useAuth } from '../hooks/useAuth.tsx';
import { QuestionMarkCircleIcon } from './icons/QuestionMarkCircleIcon.tsx';
import type { Theme } from '../types.ts';

interface HeaderProps {
    theme: Theme;
    toggleTheme: () => void;
    onHistoryClick: () => void;
    onProfileClick: () => void;
    onLoginClick: () => void;
    onGoHome: () => void;
    onFaqClick: () => void;
}

const HeaderComponent: React.FC<HeaderProps> = ({ theme, toggleTheme, onHistoryClick, onProfileClick, onLoginClick, onGoHome, onFaqClick }) => {
    const { t } = useI18n();
    const { user, logout } = useAuth();

    return (
        <header className="bg-white/80 dark:bg-slate-900/80 shadow-sm backdrop-blur-md sticky top-0 z-40 border-b border-slate-200 dark:border-slate-800">
            <div className="container mx-auto px-4 md:px-8">
                <div className="flex items-center justify-between h-16">
                    <button onClick={onGoHome} className="flex items-center space-x-3 group focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-sm" aria-label="Go to homepage">
                        <Logo className="w-9 h-9 text-blue-600 dark:text-blue-500 transition-transform group-hover:scale-105" />
                        <div className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
                            {t('header_title')}
                            <span className="ml-1.5 inline-block bg-blue-600 text-white dark:bg-blue-500 dark:text-slate-900 text-xs font-bold px-1.5 py-0.5 rounded-md align-middle">
                                {t('header_subtitle')}
                            </span>
                        </div>
                    </button>
                    <nav aria-label={t('main_navigation_label')} className="flex items-center space-x-1 sm:space-x-2">
                        {user ? (
                            <>
                                <button
                                    onClick={onHistoryClick}
                                    className="p-2 rounded-full text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-500 dark:focus-visible:ring-offset-slate-900 transition-colors group"
                                    aria-label={t('history_button_title')}
                                >
                                <ClockIcon className="w-5 h-5 transition-transform group-hover:scale-110" />
                                </button>
                                <button
                                    onClick={onProfileClick}
                                    className="p-2 rounded-full text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-500 dark:focus-visible:ring-offset-slate-900 transition-colors group"
                                    aria-label={t('profile_button_title_v2')}
                                >
                                <UserCircleIcon className="w-5 h-5 transition-transform group-hover:scale-110" />
                                </button>
                                <button
                                    onClick={logout}
                                    className="p-2 rounded-full text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-500 dark:focus-visible:ring-offset-slate-900 transition-colors group"
                                    aria-label={t('logout_button')}
                                >
                                <ArrowRightStartOnRectangleIcon className="w-5 h-5 transition-transform group-hover:scale-110" />
                                </button>
                            </>
                        ) : (
                             <button
                                onClick={onLoginClick}
                                className="px-4 py-1.5 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-500 dark:focus-visible:ring-offset-slate-900 transition-colors shadow-sm"
                            >
                                {t('auth_login_button')}
                            </button>
                        )}
                        <button
                            onClick={onFaqClick}
                            className="p-2 rounded-full text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-500 dark:focus-visible:ring-offset-slate-900 transition-colors"
                            aria-label={t('faq_header_button')}
                        >
                            <QuestionMarkCircleIcon className="w-5 h-5" />
                        </button>
                        <LanguageSwitcher />
                        <ThemeToggle theme={theme} toggleTheme={toggleTheme} />
                    </nav>
                </div>
            </div>
        </header>
    );
};

export const Header = React.memo(HeaderComponent);