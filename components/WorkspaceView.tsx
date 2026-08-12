import React, { useMemo } from 'react';
import { useI18n } from '../hooks/useI18n';
import { DeadlineCard } from './DeadlineCard';
import { FolderIcon } from './icons/FolderIcon';
import { PlusIcon } from './icons/PlusIcon';
import { SparklesIcon } from './icons/SparklesIcon';
import { FeatureSelector } from './FeatureSelector';
import type { Project, SavedDocument, Feature } from '../types';

interface WorkspaceViewProps {
    isGuest: boolean;
    projects: Project[];
    documents: SavedDocument[];
    onSelectProject: (project: Project) => void;
    onCreateProject: () => void;
    onSelectDocument: (document: SavedDocument) => void;
    onAuthRequest: () => void;
    onFeatureSelect: (feature: Feature) => void;
    isFirstDocFree: boolean;
}

const WorkspaceViewComponent: React.FC<WorkspaceViewProps> = (props) => {
    const { 
        isGuest, projects, documents, onSelectProject, onCreateProject, 
        onSelectDocument, onAuthRequest, onFeatureSelect, isFirstDocFree
    } = props;
    const { t } = useI18n();

    const upcomingDeadlines = useMemo(() => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        return documents
            .filter(item => {
                if (!item.metadata?.deadline) return false;
                const deadlineDate = new Date(`${item.metadata.deadline}T12:00:00Z`);
                return deadlineDate >= today;
            })
            .sort((a, b) => {
                const dateA = new Date(a.metadata!.deadline!).getTime();
                const dateB = new Date(b.metadata!.deadline!).getTime();
                return dateA - dateB;
            });
    }, [documents]);


    return (
        <section className="animate-fade-in">
            <div className="text-center pt-8 pb-8 sm:pt-12 sm:pb-12">
                 <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
                    {t('hero_title_part1')} <span className="text-blue-600 dark:text-blue-500">{t('hero_title_part2_highlight')}</span>
                </h1>
                <p className="mt-4 max-w-3xl mx-auto text-lg text-slate-600 dark:text-slate-400">
                    {t('hero_description_v3')}
                </p>
            </div>

            {isFirstDocFree && (
                <div className="mb-12 p-5 bg-gradient-to-r from-green-500 to-blue-500 text-white rounded-2xl flex items-center gap-4 shadow-lg">
                    <SparklesIcon className="w-8 h-8 flex-shrink-0"/>
                    <div>
                        <h4 className="font-bold text-lg">{t('freemium_banner_title')}</h4>
                        <p className="text-sm opacity-90">{t('freemium_banner_desc')}</p>
                    </div>
                </div>
            )}

            <FeatureSelector onSelect={onFeatureSelect} />
            
            {isGuest && (
                 <div className="mt-12 p-6 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg">
                    <div className="flex items-center gap-4">
                        <SparklesIcon className="w-8 h-8 flex-shrink-0"/>
                        <div>
                            <h4 className="font-bold text-lg">{t('guest_workspace_cta_title')}</h4>
                            <p className="text-sm opacity-90">{t('guest_workspace_cta_desc')}</p>
                        </div>
                    </div>
                    <button 
                        onClick={onAuthRequest}
                        className="bg-white text-blue-600 font-semibold px-5 py-2.5 rounded-md shadow-md hover:bg-blue-50 transition-colors w-full sm:w-auto flex-shrink-0 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-white"
                    >
                        {t('auth_signup_button')}
                    </button>
                </div>
            )}
            
            {!isGuest && (
                <>
                    <div className="bg-white dark:bg-slate-900/50 p-6 sm:p-8 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-800 mt-12">
                        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-4">{t('dashboard_deadlines_title')}</h2>
                        {upcomingDeadlines.length > 0 ? (
                            <div className="space-y-3">
                                {upcomingDeadlines.map(item => (
                                    <DeadlineCard key={item.id} item={item} onSelect={onSelectDocument} />
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-lg">
                                <p className="text-sm text-slate-500 dark:text-slate-400">{t('dashboard_deadlines_empty')}</p>
                            </div>
                        )}
                    </div>

                    <div className="bg-white dark:bg-slate-900/50 p-6 sm:p-8 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-800 mt-8">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">{t('projects_title')}</h2>
                            <button
                                onClick={onCreateProject}
                                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-500 dark:focus-visible:ring-offset-slate-900 transition-colors shadow-sm"
                            >
                                <PlusIcon className="w-4 h-4" />
                                <span>{t('create_project_button')}</span>
                            </button>
                        </div>
                        {projects.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {projects.map(project => (
                                    <button
                                        key={project.id}
                                        onClick={() => onSelectProject(project)}
                                        className="group text-left p-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl shadow-sm hover:shadow-md hover:-translate-y-1 hover:border-blue-500 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-500 dark:focus-visible:ring-offset-slate-950"
                                    >
                                        <div className="flex items-center gap-3">
                                            <FolderIcon className="w-6 h-6 text-blue-600 dark:text-blue-400"/>
                                            <h3 className="font-bold text-slate-800 dark:text-slate-100">{project.name}</h3>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-10 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-lg">
                                <FolderIcon className="w-12 h-12 mx-auto text-slate-400 dark:text-slate-600" />
                                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{t('projects_empty')}</p>
                            </div>
                        )}
                    </div>
                </>
            )}
        </section>
    );
};

export const WorkspaceView = React.memo(WorkspaceViewComponent);