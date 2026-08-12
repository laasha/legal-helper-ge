import React from 'react';
import { useI18n } from '../hooks/useI18n.ts';
import type { SavedDocument } from '../types.ts';
import { CalendarDaysIcon } from './icons/CalendarDaysIcon.tsx';

interface DeadlineCardProps {
    item: SavedDocument;
    onSelect: (item: SavedDocument) => void;
}

const getRelativeDate = (deadline: string, t: (key: string, replacements?: Record<string, string | number>) => string): string => {
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Normalize today to the start of the day
    
    // The deadline string is YYYY-MM-DD. We parse it as UTC noon to avoid timezone issues.
    const deadlineDate = new Date(`${deadline}T12:00:00Z`);

    const diffTime = deadlineDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
        return t('dashboard_deadline_today');
    }
    if (diffDays === 1) {
        return t('dashboard_deadline_tomorrow');
    }
    if (diffDays > 1) {
        return t('dashboard_deadline_in_days', { days: diffDays });
    }
    return ''; // Should not happen if we filter for future dates
};


const DeadlineCardComponent: React.FC<DeadlineCardProps> = ({ item, onSelect }) => {
    const { t, language } = useI18n();

    if (!item.metadata?.deadline) return null;

    const formattedDate = new Intl.DateTimeFormat(language, {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    }).format(new Date(`${item.metadata.deadline}T12:00:00Z`));
    
    const relativeDate = getRelativeDate(item.metadata.deadline, t);

    return (
        <div className="bg-slate-700 dark:bg-slate-800/50 p-4 rounded-lg shadow-sm border border-slate-600 dark:border-slate-700/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-10 h-10 bg-yellow-900/50 rounded-full flex items-center justify-center">
                    <CalendarDaysIcon className="w-5 h-5 text-yellow-400" />
                </div>
                <div>
                    <p className="font-semibold text-slate-100 dark:text-slate-100">{item.title}</p>
                    <p className="text-sm text-slate-300 dark:text-slate-300">
                        {formattedDate}
                        <span className="text-yellow-500 dark:text-yellow-500 font-medium ml-2">({relativeDate})</span>
                    </p>
                </div>
            </div>
            <button
                onClick={() => onSelect(item)}
                className="w-full sm:w-auto text-sm font-medium text-blue-400 dark:text-blue-400 hover:underline flex-shrink-0 text-left sm:text-right"
            >
                {t('dashboard_view_document')}
            </button>
        </div>
    );
};

export const DeadlineCard = React.memo(DeadlineCardComponent);