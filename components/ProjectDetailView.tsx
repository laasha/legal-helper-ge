import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useI18n } from '../hooks/useI18n';
import { getProjectDocuments } from '../services/firestoreService';
import { useAuth } from '../hooks/useAuth';

import { Spinner } from './Spinner';
import { DocumentIcon } from './icons/DocumentIcon';
import { PlusIcon } from './icons/PlusIcon';
import { ArrowUturnLeftIcon } from './icons/ArrowUturnLeftIcon';
import { TrashIcon } from './icons/TrashIcon';
import { MoveIcon } from './icons/MoveIcon';

import type { Project, SavedDocument } from '../types';

const MagnifyingGlassIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
    </svg>
);

const DocumentListItem = React.memo(({
    doc,
    formatDate,
    onSelect,
    onDelete,
    onMove,
}: {
    doc: SavedDocument;
    formatDate: (ts: number) => string;
    onSelect: (doc: SavedDocument) => void;
    onDelete: (doc: SavedDocument) => void;
    onMove: (doc: SavedDocument) => void;
}) => {
    const { t } = useI18n();
    return (
        <div className="group relative">
            <button 
                onClick={() => onSelect(doc)}
                className="w-full text-left p-4 pr-28 border border-slate-200 dark:border-slate-700 rounded-lg flex items-center justify-between gap-4 transition-all duration-200 bg-white dark:bg-slate-800/50 hover:border-blue-500 dark:hover:border-blue-600 hover:shadow-sm"
            >
                <div className="flex items-center gap-4 overflow-hidden">
                    <DocumentIcon className="w-6 h-6 text-blue-600 dark:text-blue-500 flex-shrink-0" />
                    <div className="flex-grow overflow-hidden">
                        <p className="font-semibold text-slate-800 dark:text-slate-100 truncate">{doc.title}</p>
                        <p className="text-sm text-slate-500 dark:text-slate-400">{formatDate(doc.timestamp)}</p>
                    </div>
                </div>
                 <span className="text-sm font-medium text-blue-600 dark:text-blue-400 group-hover:underline flex-shrink-0">
                    {t('dashboard_view_document')}
                </span>
            </button>
            <div className="absolute top-1/2 right-2 -translate-y-1/2 flex items-center">
                 <button
                    onClick={(e) => {
                        e.stopPropagation();
                        onMove(doc);
                    }}
                    className="p-2 rounded-full text-slate-500 dark:text-slate-400 opacity-0 group-hover:opacity-100 focus:opacity-100 hover:bg-blue-100 dark:hover:bg-blue-900/50 hover:text-blue-600 dark:hover:text-blue-400 transition-all focus:outline-none focus:ring-2 focus:ring-blue-500"
                    title={t('move_doc_button_label')}
                >
                    <MoveIcon className="w-5 h-5" />
                </button>
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        onDelete(doc);
                    }}
                    className="p-2 rounded-full text-slate-500 dark:text-slate-400 opacity-0 group-hover:opacity-100 focus:opacity-100 hover:bg-red-100 dark:hover:bg-red-900/30 hover:text-red-600 dark:hover:text-red-400 transition-all focus:outline-none focus:ring-2 focus:ring-red-500"
                    title={t('delete_button_label')}
                >
                    <TrashIcon className="w-5 h-5" />
                </button>
            </div>
        </div>
    );
});

const SkeletonLoader: React.FC = () => (
    <div className="space-y-3 animate-pulse">
        {[...Array(3)].map((_, i) => (
             <div key={i} className="w-full p-4 border border-slate-200 dark:border-slate-700 rounded-lg flex items-center gap-4">
                <div className="w-6 h-6 bg-slate-200 dark:bg-slate-700 rounded-md"></div>
                <div className="flex-grow space-y-2">
                    <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-3/4"></div>
                    <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-1/2"></div>
                </div>
            </div>
        ))}
    </div>
);


interface ProjectDetailViewProps {
    project: Project;
    onBack: () => void;
    onAddNewDocument: () => void;
    onSelectDocument: (doc: SavedDocument) => void;
    onDeleteDocument: (doc: SavedDocument) => void;
    onMoveDocument: (doc: SavedDocument) => void;
}

const ProjectDetailView: React.FC<ProjectDetailViewProps> = ({ project, onBack, onAddNewDocument, onSelectDocument, onDeleteDocument, onMoveDocument }) => {
    const { t, language } = useI18n();
    const { user } = useAuth();
    const [documents, setDocuments] = useState<SavedDocument[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        if (user) {
            setIsLoading(true);
            getProjectDocuments(user.uid, project.id)
                .then(setDocuments)
                .catch(console.error)
                .finally(() => setIsLoading(false));
        } else {
            setDocuments([]);
            setIsLoading(false);
        }
    }, [project.id, user]);

    const filteredDocuments = useMemo(() => {
        return documents.filter(doc =>
            doc.title.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [documents, searchTerm]);

    const formatDate = useCallback((timestamp: number) => {
        return new Intl.DateTimeFormat(language, { dateStyle: 'long', timeStyle: 'short' }).format(new Date(timestamp));
    }, [language]);

    return (
        <div className="animate-fade-in">
            <div className="flex justify-between items-start mb-8">
                <div>
                    <button onClick={onBack} className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors mb-2">
                        <ArrowUturnLeftIcon className="w-4 h-4" />
                        <span>{t('back_to_projects_button')}</span>
                    </button>
                    <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">{project.name}</h1>
                </div>
                <button
                    onClick={onAddNewDocument}
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-500 transition-colors shadow-sm"
                >
                    <PlusIcon className="w-4 h-4" />
                    <span>{t('add_document_button')}</span>
                </button>
            </div>
            
            <div className="bg-white/50 dark:bg-slate-900/50 p-6 sm:p-8 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-800">
                <div className="relative mb-6">
                    <input
                        type="text"
                        placeholder={t('search_placeholder')}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800 focus:ring-blue-500 focus:border-blue-500 text-slate-800 dark:text-slate-100"
                    />
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <MagnifyingGlassIcon className="w-5 h-5 text-slate-400" />
                    </div>
                </div>
                
                {isLoading ? (
                    <SkeletonLoader />
                ) : documents.length > 0 ? (
                    <div className="space-y-3">
                        {filteredDocuments.length > 0 ? (
                            filteredDocuments.map(doc => (
                                <DocumentListItem 
                                    key={doc.id}
                                    doc={doc}
                                    formatDate={formatDate}
                                    onSelect={onSelectDocument}
                                    onDelete={onDeleteDocument}
                                    onMove={onMoveDocument}
                                />
                            ))
                        ) : (
                             <div className="text-center py-10 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-lg">
                                <MagnifyingGlassIcon className="w-10 h-10 mx-auto text-slate-400 dark:text-slate-600" />
                                <p className="mt-2 text-sm font-semibold text-slate-500 dark:text-slate-400">{t('no_search_results')}</p>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="text-center py-10 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-lg">
                        <DocumentIcon className="w-10 h-10 mx-auto text-slate-400 dark:text-slate-600" />
                        <p className="mt-2 text-sm font-semibold text-slate-600 dark:text-slate-300">{t('project_empty_state')}</p>
                    </div>
                )}
            </div>
        </div>
    )
};

export default React.memo(ProjectDetailView);