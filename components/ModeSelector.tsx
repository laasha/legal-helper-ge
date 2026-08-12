import React from 'react';
import { useI18n } from '../hooks/useI18n.ts';
import type { GenerationMode } from '../types.ts';
import { ChatBubbleLeftRightIcon } from './icons/ChatBubbleLeftRightIcon.tsx';
import { DocumentTextIcon } from './icons/DocumentTextIcon.tsx';

interface ModeSelectorProps {
    onSelectMode: (mode: GenerationMode) => void;
    isFormModeAvailable: boolean;
}

const ModeSelectorComponent: React.FC<ModeSelectorProps> = ({ onSelectMode, isFormModeAvailable }) => {
    const { t } = useI18n();

    return (
        <div className="animate-fade-in mt-8">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-200 dark:text-slate-100 mb-1">{t('mode_selection_title')}</h2>
            <p className="text-slate-400 dark:text-slate-400 mb-6 text-sm sm:text-base">{t('mode_selection_desc')}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button
                    onClick={() => onSelectMode('chat')}
                    className="group text-left p-6 bg-slate-700 dark:bg-slate-800/50 border border-slate-600 dark:border-slate-700 rounded-xl shadow-sm hover:shadow-md hover:-translate-y-1 hover:border-blue-500 dark:hover:border-blue-500 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-slate-950"
                >
                    <div className="flex items-center gap-4">
                        <div className="flex-shrink-0 w-12 h-12 bg-blue-900/50 rounded-lg flex items-center justify-center">
                            <ChatBubbleLeftRightIcon className="w-6 h-6 text-blue-400 dark:text-blue-400" />
                        </div>
                        <div>
                            <h3 className="font-bold text-slate-100 dark:text-slate-100">{t('mode_chat_label')}</h3>
                            <p className="text-sm text-slate-400 dark:text-slate-400 mt-1">{t('mode_chat_desc')}</p>
                        </div>
                    </div>
                </button>
                <button
                    onClick={() => onSelectMode('form')}
                    disabled={!isFormModeAvailable}
                    title={!isFormModeAvailable ? t('mode_form_desc_disabled') : ''}
                    className="group text-left p-6 bg-slate-700 dark:bg-slate-800/50 border border-slate-600 dark:border-slate-700 rounded-xl shadow-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-slate-950 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:-translate-y-0 disabled:hover:shadow-sm enabled:hover:shadow-md enabled:hover:-translate-y-1 enabled:hover:border-blue-500 enabled:dark:hover:border-blue-500"
                >
                    <div className="flex items-center gap-4">
                        <div className="flex-shrink-0 w-12 h-12 bg-blue-900/50 rounded-lg flex items-center justify-center">
                            <DocumentTextIcon className="w-6 h-6 text-blue-400 dark:text-blue-400" />
                        </div>
                        <div>
                            <h3 className="font-bold text-slate-100 dark:text-slate-100">{t('mode_form_label')}</h3>
                            <p className="text-sm text-slate-400 dark:text-slate-400 mt-1">
                                {isFormModeAvailable ? t('mode_form_desc') : t('mode_form_desc_disabled')}
                            </p>
                        </div>
                    </div>
                </button>
            </div>
        </div>
    );
};

export const ModeSelector = React.memo(ModeSelectorComponent);