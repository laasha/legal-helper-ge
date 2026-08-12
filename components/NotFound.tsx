import React from 'react';
import { useI18n } from '../hooks/useI18n';
import { QuestionMarkCircleIcon } from './icons/QuestionMarkCircleIcon';
import { ArrowUturnLeftIcon } from './icons/ArrowUturnLeftIcon';

interface NotFoundProps {
    onGoHome: () => void;
}

const NotFoundComponent: React.FC<NotFoundProps> = ({ onGoHome }) => {
    const { t } = useI18n();

    return (
        <div className="flex items-center justify-center py-16 animate-fade-in">
            <div className="bg-white dark:bg-slate-900/50 p-8 sm:p-12 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-800 text-center">
                <QuestionMarkCircleIcon className="w-24 h-24 text-slate-300 dark:text-slate-600 mb-4 mx-auto" />
                <h1 className="text-6xl font-extrabold text-slate-800 dark:text-slate-100">404</h1>
                <h2 className="mt-2 text-2xl font-bold text-slate-700 dark:text-slate-200">{t('not_found_title')}</h2>
                <p className="mt-2 max-w-sm text-slate-500 dark:text-slate-400">{t('not_found_description')}</p>
                <button
                    onClick={onGoHome}
                    className="mt-8 inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors shadow-sm"
                >
                    <ArrowUturnLeftIcon className="w-4 h-4" />
                    <span>{t('not_found_go_home_button')}</span>
                </button>
            </div>
        </div>
    );
};

export const NotFound = React.memo(NotFoundComponent);