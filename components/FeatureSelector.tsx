import React from 'react';
import type { Feature } from '../types.ts';
import { useI18n } from '../hooks/useI18n.ts';
import { DocumentIcon } from './icons/DocumentIcon.tsx';
import { UploadIcon } from './icons/UploadIcon.tsx';
import { SparklesIcon } from './icons/SparklesIcon.tsx';

interface FeatureSelectorProps {
    onSelect: (feature: Feature) => void;
}

const features: { type: Feature; labelKey: string; descKey: string; icon: React.FC<React.SVGProps<SVGSVGElement>> }[] = [
    { type: 'generate', labelKey: 'feature_generate_label', descKey: 'feature_generate_desc', icon: DocumentIcon },
    { type: 'analyze', labelKey: 'feature_analyze_label', descKey: 'feature_analyze_desc', icon: UploadIcon },
    { type: 'qna', labelKey: 'feature_qna_label', descKey: 'feature_qna_desc', icon: SparklesIcon },
];

const FeatureSelectorComponent: React.FC<FeatureSelectorProps> = ({ onSelect }) => {
    const { t } = useI18n();

    return (
        <section className="mb-8">
            <h2 className="text-2xl font-bold text-center text-slate-800 dark:text-slate-100 mb-2">{t('feature_selector_title')}</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
                {features.map(({ type, labelKey, descKey, icon: Icon }) => (
                    <button
                        key={type}
                        onClick={() => onSelect(type)}
                        className="group text-left p-6 bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-lg shadow-slate-200/50 dark:shadow-none hover:shadow-xl hover:shadow-slate-300/50 dark:hover:bg-slate-800/80 hover:-translate-y-1 transition-[transform,box-shadow,background-color] duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-500 dark:focus-visible:ring-offset-slate-950"
                    >
                        <div className="flex items-center justify-center w-12 h-12 bg-blue-100 dark:bg-blue-900/50 rounded-lg mb-4 group-hover:bg-blue-200 dark:group-hover:bg-blue-900 transition-colors">
                           <Icon className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                        </div>
                        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">{t(labelKey)}</h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{t(descKey)}</p>
                    </button>
                ))}
            </div>
        </section>
    );
};

export const FeatureSelector = React.memo(FeatureSelectorComponent);