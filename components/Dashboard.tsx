import React from 'react';
import { useI18n } from '../hooks/useI18n.ts';
import { FeatureSelector } from './FeatureSelector.tsx';
import { DeadlineCard } from './DeadlineCard.tsx';
import type { Feature, SavedDocument } from '../types.ts';

interface DashboardProps {
    onFeatureSelect: (feature: Feature) => void;
    activeFeature: Feature | null;
    history: SavedDocument[];
    onSelectHistoryItem: (item: SavedDocument) => void;
}

const DashboardComponent: React.FC<DashboardProps> = ({ onFeatureSelect, activeFeature, history, onSelectHistoryItem }) => {
    const { t } = useI18n();

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const upcomingDeadlines = history
        .filter(item => {
            if (!item.metadata?.deadline) return false;
            // Parse date as UTC to avoid timezone issues
            const deadlineDate = new Date(`${item.metadata.deadline}T12:00:00Z`);
            return deadlineDate >= today;
        })
        .sort((a, b) => {
            // We know deadline exists from the filter
            const dateA = new Date(a.metadata!.deadline!).getTime();
            const dateB = new Date(b.metadata!.deadline!).getTime();
            return dateA - dateB;
        });

    return (
        <section className="pt-8 pb-8 sm:pt-12 sm:pb-12">
            <div className="text-center">
                 <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-800 dark:text-white tracking-tight">
                    {t('hero_title')}
                </h1>
                <h2 className="mt-3 text-lg font-medium text-blue-600 dark:text-blue-500 tracking-wide">
                    {t('hero_subtitle')}
                </h2>
                <p className="mt-4 max-w-2xl mx-auto text-base sm:text-lg text-slate-500 dark:text-slate-400 leading-relaxed">
                    {t('hero_description')}
                </p>
            </div>
            
            {!activeFeature && (
                <div className="mt-12 animate-fade-in">
                     <div className="bg-white dark:bg-slate-900/50 p-6 sm:p-8 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-800 mb-8">
                        <h2 className="text-xl font-bold text-slate-700 dark:text-slate-100 mb-4">{t('dashboard_deadlines_title')}</h2>
                        {upcomingDeadlines.length > 0 ? (
                            <div className="space-y-3">
                                {upcomingDeadlines.map(item => (
                                    <DeadlineCard key={item.id} item={item} onSelect={onSelectHistoryItem} />
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-lg">
                                <p className="text-sm text-slate-500 dark:text-slate-400">{t('dashboard_deadlines_empty')}</p>
                            </div>
                        )}
                    </div>
                    <FeatureSelector onSelect={onFeatureSelect} />
                </div>
            )}
        </section>
    );
};

export const Dashboard = React.memo(DashboardComponent);