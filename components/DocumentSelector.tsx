import React from 'react';
import { SUPPORTED_DOC_TYPES } from '../constants.ts';
import { useI18n } from '../hooks/useI18n.ts';
import type { SupportedDocType } from '../types.ts';
import { ShieldCheckIcon } from './icons/ShieldCheckIcon.tsx';
import { PlusIcon } from './icons/PlusIcon.tsx';

interface DocumentSelectorProps {
    selectedDocType: SupportedDocType | null;
    onDocTypeChange: (docType: SupportedDocType) => void;
    onRequestNew: () => void;
}

const DocumentSelectorComponent: React.FC<DocumentSelectorProps> = ({ selectedDocType, onDocTypeChange, onRequestNew }) => {
    const { t } = useI18n();
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {SUPPORTED_DOC_TYPES.map(doc => {
                const isSelected = selectedDocType === doc.value;
                const Icon = doc.icon;
                return (
                    <button
                        key={doc.value}
                        onClick={() => onDocTypeChange(doc.value)}
                        className={`relative text-left p-4 border rounded-xl shadow-sm transition-all duration-300 hover:shadow-md hover:-translate-y-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-500 dark:focus-visible:ring-offset-slate-950 ${
                            isSelected
                                ? 'bg-blue-50 dark:bg-blue-900/30 border-blue-500 ring-2 ring-blue-500'
                                : 'bg-white dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 hover:border-blue-500 dark:hover:border-blue-600'
                        }`}
                        aria-pressed={isSelected}
                    >
                        <div className="flex items-start gap-4">
                            <div className="flex-shrink-0 w-12 h-12 mt-0.5 bg-blue-100 dark:bg-blue-900/50 rounded-lg flex items-center justify-center">
                                <Icon className="w-6 h-6 text-blue-600 dark:text-blue-500" />
                            </div>
                            <div className="flex-grow">
                                <div className="flex items-center gap-2">
                                    <h3 className="font-bold text-slate-800 dark:text-slate-100">{t(doc.labelKey)}</h3>
                                    {doc.isVerified && (
                                        <div className="group relative flex-shrink-0" title={t('doc_verified_badge')}>
                                            <ShieldCheckIcon className="w-5 h-5 text-green-500" />
                                        </div>
                                    )}
                                </div>
                                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 pr-16">{t(doc.descriptionKey)}</p>
                            </div>
                        </div>
                        <div className="absolute top-3 right-3 flex items-center bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300 text-xs font-bold px-2.5 py-1 rounded-full">
                            {doc.price} GEL
                        </div>
                    </button>
                );
            })}
             <button
                onClick={onRequestNew}
                className="relative text-left p-4 border-2 border-dashed rounded-xl transition-all duration-300 hover:shadow-md hover:-translate-y-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-500 dark:focus-visible:ring-offset-slate-950 border-slate-300 dark:border-slate-600 hover:border-blue-500 dark:hover:border-blue-600 flex flex-col items-center justify-center text-center bg-slate-100/50 dark:bg-slate-800/50"
            >
                <div className="flex-shrink-0 w-12 h-12 mb-2 bg-slate-200 dark:bg-slate-800 rounded-full flex items-center justify-center">
                    <PlusIcon className="w-6 h-6 text-slate-500 dark:text-slate-400" />
                </div>
                <h3 className="font-bold text-slate-800 dark:text-slate-100">{t('request_doc_title')}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{t('request_doc_desc')}</p>
            </button>
        </div>
    );
};

export const DocumentSelector = React.memo(DocumentSelectorComponent);