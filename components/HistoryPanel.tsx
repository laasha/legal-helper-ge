import React, { useState, useMemo } from 'react';
import { useI18n } from '../hooks/useI18n.ts';
import { XMarkIcon } from './icons/XMarkIcon.tsx';
import { DocumentIcon } from './icons/DocumentIcon.tsx';
import { TrashIcon } from './icons/TrashIcon.tsx';
import { MoveIcon } from './icons/MoveIcon.tsx';
import { FolderIcon } from './icons/FolderIcon.tsx';
import type { SavedDocument, Project } from '../types.ts';

const MagnifyingGlassIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
    </svg>
);

interface HistoryPanelProps {
    isOpen: boolean;
    onClose: () => void;
    documents: SavedDocument[];
    projects: Project[];
    onSelect: (item: SavedDocument) => void;
    onClear: () => void;
    onDelete: (item: SavedDocument) => void;
    onMove: (item: SavedDocument) => void;
}

const HistoryListItem = React.memo(({
    item,
    getProjectName,
    formatDate,
    onSelect,
    onMove,
    onDelete,
}: {
    item: SavedDocument;
    getProjectName: (id: string) => string;
    formatDate: (ts: number) => string;
    onSelect: (item: SavedDocument) => void;
    onMove: (item: SavedDocument) => void;
    onDelete: (item: SavedDocument) => void;
}) => {
    const { t } = useI18n();

    return (
        <li className="group relative">
            <button onClick={() => onSelect(item)} className="w-full text-left flex items-start gap-4 p-4 pr-24 hover:bg-slate-700 dark:hover:bg-slate-800/50 transition-colors">
                <div className="flex-shrink-0 mt-1">
                    <DocumentIcon className="w-6 h-6 text-blue-500"/>
                </div>
                <div className="flex-grow overflow-hidden">
                    <p className="font-semibold text-slate-100 truncate">{item.title}</p>
                    <p className="text-xs text-slate-500 mt-1">
                        {t('project_label')} <span className="font-medium text-slate-400">{getProjectName(item.projectId)}</span>
                    </p>
                    <p className="text-sm text-slate-400 mt-1">{formatDate(item.timestamp)}</p>
                </div>
            </button>
             <div className="absolute top-1/2 right-2 -translate-y-1/2 flex items-center">
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        onMove(item);
                    }}
                    className="p-2 rounded-full text-slate-400 opacity-0 group-hover:opacity-100 focus:opacity-100 hover:bg-blue-900/50 hover:text-blue-400 transition-all focus:outline-none focus:ring-2 focus:ring-blue-500"
                    aria-label={`${t('move_doc_button_label')} - ${item.title}`}
                >
                    <MoveIcon className="w-5 h-5" />
                </button>
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        onDelete(item);
                    }}
                    className="p-2 rounded-full text-slate-400 opacity-0 group-hover:opacity-100 focus:opacity-100 hover:bg-red-900/30 hover:text-red-400 transition-all focus:outline-none focus:ring-2 focus:ring-red-500"
                    aria-label={`${t('delete_button_label')} - ${item.title}`}
                >
                    <TrashIcon className="w-5 h-5" />
                </button>
            </div>
        </li>
    );
});


const HistoryPanelComponent: React.FC<HistoryPanelProps> = ({ isOpen, onClose, documents, projects, onSelect, onClear, onDelete, onMove }) => {
    const { t, language } = useI18n();
    const [searchTerm, setSearchTerm] = useState('');
    const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'alpha'>('newest');

    const filteredAndSortedDocuments = useMemo(() => {
        const result = documents.filter(doc => 
            doc.title.toLowerCase().includes(searchTerm.toLowerCase())
        );

        switch (sortBy) {
            case 'oldest':
                result.sort((a, b) => a.timestamp - b.timestamp);
                break;
            case 'alpha':
                result.sort((a, b) => a.title.localeCompare(b.title));
                break;
            case 'newest':
            default:
                // The original list is already sorted by newest
                break;
        }

        return result;
    }, [documents, searchTerm, sortBy]);


    const formatDate = (timestamp: number) => {
        return new Intl.DateTimeFormat(language, {
            dateStyle: 'medium',
            timeStyle: 'short',
        }).format(new Date(timestamp));
    };

    const getProjectName = (projectId: string) => {
        const project = projects.find(p => p.id === projectId);
        return project ? project.name : 'Unknown Project';
    };


    return (
        <>
            {/* Overlay */}
            <div 
                className={`fixed inset-0 bg-black/30 z-40 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                onClick={onClose}
            />

            {/* Panel */}
            <aside 
                className={`fixed top-0 right-0 h-full w-full max-w-md bg-slate-800 dark:bg-slate-900 shadow-2xl z-50 transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
                aria-labelledby="history-panel-title"
            >
                <div className="flex flex-col h-full">
                    {/* Header */}
                    <div className="flex items-center justify-between p-4 border-b border-slate-700 dark:border-slate-800 flex-shrink-0">
                        <h2 id="history-panel-title" className="text-lg font-semibold text-slate-100">
                            {t('history_panel_title_v2')}
                        </h2>
                        <button 
                            onClick={onClose}
                            className="p-2 rounded-full text-slate-400 hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-slate-900"
                            aria-label="Close"
                        >
                            <XMarkIcon className="w-6 h-6" />
                        </button>
                    </div>

                     {/* Search and Sort Controls */}
                    <div className="p-4 border-b border-slate-700 dark:border-slate-800 flex-shrink-0 space-y-3">
                        <div className="relative">
                            <label htmlFor="history-search" className="sr-only">{t('search_documents_label')}</label>
                            <input
                                type="text"
                                id="history-search"
                                placeholder={t('search_placeholder')}
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 text-sm border border-slate-600 dark:border-slate-700 rounded-md bg-slate-700 dark:bg-slate-800 focus:ring-blue-500 focus:border-blue-500 text-slate-100"
                            />
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <MagnifyingGlassIcon className="w-5 h-5 text-slate-400" />
                            </div>
                        </div>
                         <div className="flex items-center gap-2">
                            <label htmlFor="sort-by" className="text-sm font-medium text-slate-300 flex-shrink-0">{t('sort_by_label')}</label>
                            <select
                                id="sort-by"
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value as 'newest' | 'oldest' | 'alpha')}
                                className="w-full text-sm border border-slate-600 dark:border-slate-700 rounded-md bg-slate-700 dark:bg-slate-800 focus:ring-blue-500 focus:border-blue-500 text-slate-100"
                            >
                                <option value="newest">{t('sort_newest')}</option>
                                <option value="oldest">{t('sort_oldest')}</option>
                                <option value="alpha">{t('sort_alpha')}</option>
                            </select>
                        </div>
                    </div>
                    
                    {/* Content */}
                    <div className="flex-grow overflow-y-auto">
                        {documents.length === 0 ? (
                            <div className="flex items-center justify-center h-full text-center p-6">
                                <div>
                                    <FolderIcon className="w-12 h-12 mx-auto text-slate-600" />
                                    <p className="mt-2 text-sm font-semibold text-slate-400">{t('history_panel_empty')}</p>
                                </div>
                            </div>
                        ) : filteredAndSortedDocuments.length === 0 ? (
                            <div className="flex items-center justify-center h-full text-center p-6">
                                <div>
                                     <MagnifyingGlassIcon className="w-12 h-12 mx-auto text-slate-600" />
                                     <p className="mt-2 text-sm font-semibold text-slate-400">{t('no_search_results')}</p>
                                </div>
                            </div>
                        ) : (
                            <ul className="divide-y divide-slate-700 dark:divide-slate-800">
                                {filteredAndSortedDocuments.map(item => (
                                    <HistoryListItem
                                        key={item.id}
                                        item={item}
                                        getProjectName={getProjectName}
                                        formatDate={formatDate}
                                        onSelect={onSelect}
                                        onMove={onMove}
                                        onDelete={onDelete}
                                    />
                                ))}
                            </ul>
                        )}
                    </div>
                     {/* Footer */}
                     {documents.length > 0 && (
                        <div className="p-4 border-t border-slate-700 dark:border-slate-800 flex-shrink-0">
                            <button 
                                onClick={onClear} 
                                className="w-full text-sm text-red-500 hover:text-red-400 text-center rounded-md p-2 hover:bg-red-900/20 focus:outline-none focus:ring-2 focus:ring-red-500 transition-colors"
                            >
                                {t('history_panel_clear')}
                            </button>
                        </div>
                     )}
                </div>
            </aside>
        </>
    );
};

export const HistoryPanel = React.memo(HistoryPanelComponent);