import React, { useState, useEffect } from 'react';
import { useI18n } from '../hooks/useI18n';
import { getProjectDocuments } from '../services/firestoreService';
import { useAuth } from '../hooks/useAuth';

import { Spinner } from './Spinner';
import { DocumentIcon } from './icons/DocumentIcon';
import { PlusIcon } from './icons/PlusIcon';
import { ArrowUturnLeftIcon } from './icons/ArrowUturnLeftIcon';

import type { Project, SavedDocument } from '../types';

const DocumentListItem: React.FC<{
    doc: SavedDocument;
    formatDate: (ts: number) => string;
    onSelect: (doc: SavedDocument) => void;
}> = ({ doc, formatDate, onSelect }) => {
    const { t } = useI18n();
    return (
        <button 
            onClick={() => onSelect(doc)}
            className="w-full text-left p-4 border border-slate-200 dark:border-slate-700/50 rounded-lg flex items-center gap-4 transition-all duration-200 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:border-blue-400 dark:hover:border-blue-600 hover:shadow-sm"
        >
            <DocumentIcon className="w-6 h-6 text-blue-500 flex-shrink-0" />
            <div className="flex-grow">
                <p className="font-semibold text-slate-800 dark:text-slate-100">{doc.title}</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">{formatDate(doc.timestamp)}</p>
            </div>
             <span className="text-sm font-medium text-blue-600 dark:text-blue-400 group-hover:underline flex-shrink-0">
                {t('dashboard_view_document')}
            </span>
        </button>
    );
}

interface ProjectDetailViewProps {
    project: Project;
    onBack: () => void;
    onAddNewDocument: () => void;
    onSelectDocument: (doc: SavedDocument) => void;
}

export const ProjectDetailView: React.FC<ProjectDetailViewProps> = ({ project, onBack, onAddNewDocument, onSelectDocument }) => {
    const { t, language } = useI18n();
    const { user } = useAuth();
    const [documents, setDocuments] = useState<SavedDocument[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (user) {
            setIsLoading(true);
            getProjectDocuments(user.uid, project.id)
                .then(setDocuments)
                .catch(console.error)
                .finally(() => setIsLoading(false));
        } else {
            // Should not happen for guests, but as a fallback
            setDocuments([]);
            setIsLoading(false);
        }
    }, [project.id, user]);

    const formatDate = (timestamp: number) => {
        return new Intl.DateTimeFormat(language, { dateStyle: 'long', timeStyle: 'short' }).format(new Date(timestamp));
    };

    return (
        <div className="animate-fade-in">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <button onClick={onBack} className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors mb-2">
                        <ArrowUturnLeftIcon className="w-4 h-4" />
                        <span>{t('back_to_projects_button')}</span>
                    </button>
                    <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-800 dark:text-white tracking-tight">{project.name}</h1>
                </div>
            </div>
            
            <div className="bg-white dark:bg-slate-900/50 p-6 sm:p-8 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-800">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-slate-700 dark:text-slate-100">{t('project_documents_title')}</h2>
                    <button
                        onClick={onAddNewDocument}
                        className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors shadow-sm"
                    >
                        <PlusIcon className="w-4 h-4" />
                        <span>{t('add_document_button')}</span>
                    </button>
                </div>
                
                {isLoading ? (
                    <div className="flex justify-center py-10"><Spinner /></div>
                ) : documents.length > 0 ? (
                    <div className="space-y-3">
                        {documents.map(doc => (
                            <DocumentListItem 
                                key={doc.id}
                                doc={doc}
                                formatDate={formatDate}
                                onSelect={onSelectDocument}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-10 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-lg">
                        <DocumentIcon className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-600" />
                        <p className="mt-2 text-sm font-semibold text-slate-600 dark:text-slate-300">{t('project_empty_state')}</p>
                    </div>
                )}
            </div>
        </div>
    )
}