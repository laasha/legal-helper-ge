import React from 'react';
import type { RiskAnalysisReport, RiskItem, RiskLevel } from '../types';
import { useI18n } from '../hooks/useI18n';
import { ShieldExclamationIcon } from './icons/ShieldExclamationIcon';
import { ExclamationTriangleIcon } from './icons/ExclamationTriangleIcon';
import { LightBulbIcon } from './icons/LightBulbIcon';
import { LinkIcon } from './icons/LinkIcon';

interface RiskAnalysisResultProps {
    report: RiskAnalysisReport;
    selectedRisk: RiskItem | null;
    onSelectRisk: (risk: RiskItem | null) => void;
}

const RiskCard: React.FC<{
    item: RiskItem;
    isSelected: boolean;
    onSelect: () => void;
}> = React.memo(({ item, isSelected, onSelect }) => {
    const { t } = useI18n();

    const levelConfig: { [key in RiskLevel]: {
        labelKey: string;
        bgColor: string;
        borderColor: string;
        textColor: string;
        icon: React.FC<React.SVGProps<SVGSVGElement>>;
    } } = {
        Critical: {
            labelKey: 'analyzer_risk_level_critical',
            bgColor: 'bg-red-50 dark:bg-red-900/30',
            borderColor: 'border-red-500',
            textColor: 'text-red-800 dark:text-red-200',
            icon: ShieldExclamationIcon,
        },
        Warning: {
            labelKey: 'analyzer_risk_level_warning',
            bgColor: 'bg-amber-50 dark:bg-amber-900/30',
            borderColor: 'border-amber-500',
            textColor: 'text-amber-800 dark:text-amber-200',
            icon: ExclamationTriangleIcon,
        },
        Recommendation: {
            labelKey: 'analyzer_risk_level_recommendation',
            bgColor: 'bg-blue-50 dark:bg-blue-900/30',
            borderColor: 'border-blue-500',
            textColor: 'text-blue-800 dark:text-blue-200',
            icon: LightBulbIcon,
        },
    };

    const config = levelConfig[item.level];
    const Icon = config.icon;

    const Section: React.FC<{title: string, children: React.ReactNode}> = ({title, children}) => (
        <div>
            <h4 className="text-sm font-semibold text-slate-600 dark:text-slate-400 mb-1">{title}</h4>
            {children}
        </div>
    );

    return (
        <div 
            onClick={onSelect}
            className={`p-4 rounded-lg border-l-4 cursor-pointer transition-all duration-300 ${config.bgColor} ${config.borderColor} ${isSelected ? 'ring-2 ring-blue-500 shadow-lg' : 'hover:shadow-md'}`}
        >
            <div className="flex items-center gap-3 mb-4">
                <Icon className={`w-6 h-6 ${config.textColor}`} />
                <h3 className={`text-lg font-bold ${config.textColor}`}>{t(config.labelKey)}</h3>
            </div>
            <div className="space-y-4">
                <Section title={t('analyzer_risk_card_clause')}>
                    <p className="text-sm text-slate-700 dark:text-slate-300 font-mono bg-slate-100 dark:bg-slate-800 p-2 rounded-md italic">"{item.clause}"</p>
                </Section>
                <Section title={t('analyzer_risk_card_explanation')}>
                    <p className="text-sm text-slate-700 dark:text-slate-300">{item.explanation}</p>
                </Section>
                 <Section title={t('analyzer_risk_card_suggestion')}>
                    <p className="text-sm text-slate-700 dark:text-slate-300">{item.suggestion}</p>
                </Section>
                 {item.sources && item.sources.length > 0 && (
                    <Section title={t('analyzer_risk_sources_title')}>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">{t('analyzer_risk_sources_desc')}</p>
                        <ul className="space-y-1.5 text-xs">
                           {item.sources.map(source => (
                                <li key={source.uri} className="flex items-start gap-2">
                                    <LinkIcon className="w-3 h-3 text-slate-400 mt-0.5 flex-shrink-0" />
                                    <a href={source.uri} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline dark:text-blue-400 break-all">
                                        {source.title || new URL(source.uri).hostname}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </Section>
                )}
            </div>
        </div>
    );
});

const RiskAnalysisResultComponent: React.FC<RiskAnalysisResultProps> = ({ report, selectedRisk, onSelectRisk }) => {
    const { t } = useI18n();

    return (
        <div className="animate-fade-in">
            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-4">{t('analyzer_risk_results_title')}</h2>
            <div className="space-y-4">
                {report.length > 0 ? (
                    report.map((item, index) => (
                        <RiskCard
                            key={index}
                            item={item}
                            isSelected={selectedRisk === item}
                            onSelect={() => onSelectRisk(selectedRisk === item ? null : item)}
                        />
                    ))
                ) : (
                    <div className="text-center py-8 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-lg">
                        <p className="text-sm text-slate-500 dark:text-slate-400">No significant risks were found in this document.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export const RiskAnalysisResult = React.memo(RiskAnalysisResultComponent);