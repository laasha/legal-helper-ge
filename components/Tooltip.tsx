import React from 'react';
import { QuestionMarkCircleIcon } from './icons/QuestionMarkCircleIcon';

interface TooltipProps {
    title: string;
    content: string;
}

export const Tooltip: React.FC<TooltipProps> = React.memo(({ title, content }) => {
    return (
        <div className="group relative inline-flex ml-1.5 align-middle">
            <QuestionMarkCircleIcon className="w-4 h-4 text-slate-400 dark:text-slate-500" />
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-3 bg-slate-800 dark:bg-slate-900 text-white text-xs rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10">
                <h4 className="font-bold mb-1">{title}</h4>
                <p className="leading-relaxed">{content}</p>
                <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-x-4 border-x-transparent border-t-4 border-t-slate-800 dark:border-t-slate-900"></div>
            </div>
        </div>
    );
});
