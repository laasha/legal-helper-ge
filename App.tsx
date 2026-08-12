

import React, { useState, useCallback, useRef, useEffect, Suspense, lazy } from 'react';
import { Header } from './components/Header.tsx';
import { WorkspaceView } from './components/WorkspaceView.tsx';
import { Spinner } from './components/Spinner.tsx';
import { Toast } from './components/Toast.tsx';
import { PaymentModal } from './components/PaymentModal.tsx';
import { HistoryPanel } from './components/HistoryPanel.tsx';
import { UserProfilePanel } from './components/UserProfilePanel.tsx';
import { LegalModal } from './components/LegalModal.tsx';
import { FaqModal } from './components/FaqModal.tsx';
import { Auth } from './components/Auth.tsx';
import { CreateProjectModal } from './components/CreateProjectModal.tsx';
import { ConfirmationModal } from './components/ConfirmationModal.tsx';
import { MoveDocumentModal } from './components/MoveDocumentModal.tsx';
import { RequestDocumentModal } from './components/RequestDocumentModal.tsx';
import { generateDocumentFromChat, generateDocumentFromForm, extractDeadlineFromText } from './services/geminiService.ts';
import * as firestoreService from './services/firestoreService.ts';
import { htmlToText } from './services/htmlToText.ts';
import { useTheme } from './hooks/useTheme.ts';
import { useToast } from './hooks/useToast.ts';
import { useI18n } from './hooks/useI18n.ts';
import { useAuth } from './hooks/useAuth.tsx';
import { SUPPORTED_DOC_TYPES } from './constants.ts';
import { DocumentSelector } from './components/DocumentSelector.tsx';
import { ModeSelector } from './components/ModeSelector.tsx';
import { NotFound } from './components/NotFound.tsx';
import { ChatInterface } from './components/ChatInterface.tsx';
import { DocumentForm } from './components/DocumentForm.tsx';
import DocumentAnalyzer from './components/DocumentAnalyzer.tsx';
import LegalQnA from './components/LegalQnA.tsx';

import type { SupportedDocType, GeminiResponse, ChatMessage, Feature, SavedDocument, UserProfileData, GenerationMode, Contractor, LegalModalContent, Project, AllFormData } from './types.ts';

// Lazy load components that are not needed on initial render or are secondary views
const ProjectDetailView = lazy(() => import('./components/ProjectDetailView.tsx'));
const ResultDisplay = lazy(() => import('./components/ResultDisplay.tsx'));


type PaymentPayload = { type: 'chat'; data: ChatMessage[] } | { type: 'form'; data: AllFormData };

const GUEST_PROJECT_ID = 'guest-project';
const DEFAULT_PROJECT_NAME_KA = "ჩემი დოკუმენტები";
const DEFAULT_PROJECT_NAME_EN = "My Documents";


const App: React.FC = () => {
    const { t, language } = useI18n();
    const { user, loading: authLoading } = useAuth();

    // App Structure State
    const [selectedProject, setSelectedProject] = useState<Project | null>(null);
    const [activeDocument, setActiveDocument] = useState<SavedDocument | null>(null);

    // Document Generation Flow State
    const [activeFeature, setActiveFeature] = useState<Feature | null>(null);
    const [docType, setDocType] = useState<SupportedDocType | null>(null);
    const [generationMode, setGenerationMode] = useState<GenerationMode | null>(null);

    // Global State
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [theme, toggleTheme] = useTheme();
    const { toasts, showToast, removeToast } = useToast();
    const [isNotFound, setIsNotFound] = useState<boolean>(false);
    const [currentLoadingMessageKey, setCurrentLoadingMessageKey] = useState('loading_spinner_text_default');


    // Modal & Panel State
    const [paymentPendingPayload, setPaymentPendingPayload] = useState<PaymentPayload | null>(null);
    const [isPaymentProcessing, setIsPaymentProcessing] = useState<boolean>(false);
    const [isHistoryOpen, setIsHistoryOpen] = useState<boolean>(false);
    const [isProfileOpen, setIsProfileOpen] = useState<boolean>(false);
    const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
    const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
    const [legalModalContent, setLegalModalContent] = useState<LegalModalContent | null>(null);
    const [isFaqModalOpen, setIsFaqModalOpen] = useState(false);
    const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
    const [docToDelete, setDocToDelete] = useState<SavedDocument | null>(null);
    const [docToMove, setDocToMove] = useState<SavedDocument | null>(null);

    // User & Guest Data State
    const [projects, setProjects] = useState<Project[]>([]);
    const [allDocuments, setAllDocuments] = useState<SavedDocument[]>([]);
    const [userProfile, setUserProfile] = useState<Partial<UserProfileData>>({});
    const [contractors, setContractors] = useState<Contractor[]>([]);
    const [isDataLoading, setIsDataLoading] = useState(true);
    const [guestDocument, setGuestDocument] = useState<SavedDocument | null>(null);

    const mainContentRef = useRef<HTMLDivElement>(null);
    const isFirstDocFree = user && !userProfile.freeDocumentUsed;

    useEffect(() => {
        // Focus management for accessibility
        const timer = setTimeout(() => {
            if (mainContentRef.current) {
                const heading = mainContentRef.current.querySelector('h1, h2, h3');
                if (heading instanceof HTMLElement) {
                    heading.setAttribute('tabindex', '-1');
                    heading.focus();
                } else {
                    mainContentRef.current.setAttribute('tabindex', '-1');
                    mainContentRef.current.focus();
                }
            }
        }, 100);
        return () => clearTimeout(timer);
    }, [selectedProject, activeDocument, activeFeature, isNotFound]);


    useEffect(() => {
        const loadingSteps = [
            'loading_step_1',
            'loading_step_2',
            'loading_step_3',
            'loading_step_4',
            'loading_step_5',
            'loading_step_6',
        ];
        let intervalId: ReturnType<typeof setInterval>;
        if (isLoading) {
            let currentIndex = 0;
            setCurrentLoadingMessageKey(loadingSteps[currentIndex]);

            intervalId = setInterval(() => {
                currentIndex++;
                if (currentIndex < loadingSteps.length) {
                    setCurrentLoadingMessageKey(loadingSteps[currentIndex]);
                } else {
                    clearInterval(intervalId);
                }
            }, 2500);
        }

        return () => {
            if (intervalId) {
                clearInterval(intervalId);
            }
        };
    }, [isLoading]);


    const resetGenerationState = useCallback(() => {
        setActiveFeature(null);
        setDocType(null);
        setGenerationMode(null);
        setActiveDocument(null);
        setError(null);
        setIsLoading(false);
        setPaymentPendingPayload(null);
        setSelectedProject(null);
        setIsNotFound(false);
    }, []);

    useEffect(() => {
        if (user) {
            const fetchData = async () => {
                setIsDataLoading(true);
                try {
                    const [profile, contractors, documents, projects] = await Promise.all([
                        firestoreService.getProfile(user.uid),
                        firestoreService.getContractors(user.uid),
                        firestoreService.getAllDocuments(user.uid),
                        firestoreService.getProjects(user.uid),
                    ]);
                    setUserProfile(profile || {});
                    setContractors(contractors);
                    setAllDocuments(documents);
                    setProjects(projects);
                } catch (err) {
                    console.error("Failed to fetch user data:", err);
                    showToast(t('error_fetching_data'), 'error');
                } finally {
                    setIsDataLoading(false);
                }
            };
            fetchData();
        } else {
            setUserProfile({});
            setContractors([]);
            setAllDocuments([]);
            setProjects([]);
            setSelectedProject(null);
            setGuestDocument(null);
            setIsDataLoading(false);
            resetGenerationState();
        }
    }, [user, showToast, t, resetGenerationState]);

    const handleGoHome = useCallback(() => {
        resetGenerationState();
        setGuestDocument(null);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, [resetGenerationState]);

    const executeGeneration = useCallback(async (payload: PaymentPayload) => {
        const currentDocType = docType;
        if (!currentDocType) return;

        let projectIdForSaving = selectedProject?.id;

        if (user && !projectIdForSaving) {
            const defaultProjectName = language === 'ka' ? DEFAULT_PROJECT_NAME_KA : DEFAULT_PROJECT_NAME_EN;
            let defaultProject = projects.find(p => p.name === defaultProjectName);

            if (!defaultProject) {
                try {
                    const newProjectId = await firestoreService.addProject(user.uid, defaultProjectName);
                    const newProject: Project = { id: newProjectId, uid: user.uid, name: defaultProjectName, timestamp: Date.now() };
                    setProjects(prev => [newProject, ...prev]);
                    defaultProject = newProject;
                } catch (err) {
                    showToast(t('error_alert_title'), 'error');
                    setIsLoading(false);
                    return;
                }
            }
            projectIdForSaving = defaultProject.id;
        }


        setIsLoading(true);
        setError(null);
        setActiveDocument(null);
        try {
            const systemInstruction = payload.type === 'chat'
                ? t('gemini_chat_generation_instruction')
                : t('gemini_form_generation_instruction');

            const response = payload.type === 'chat'
                ? await generateDocumentFromChat(currentDocType, payload.data as ChatMessage[], systemInstruction)
                : await generateDocumentFromForm(currentDocType, payload.data as AllFormData, systemInstruction);

            const newDocItem: Omit<SavedDocument, 'id' | 'projectId'> = {
                timestamp: Date.now(),
                docType: currentDocType,
                title: response.title,
                response,
            };

            if (user && projectIdForSaving) {
                const deadline = await extractDeadlineFromText(response.plain_text, t('gemini_deadline_extraction_instruction'));
                if (deadline) {
                    newDocItem.metadata = { deadline };
                }
                const savedDocId = await firestoreService.addHistoryItem(user.uid, newDocItem, projectIdForSaving);
                const newDocWithId: SavedDocument = { ...newDocItem, id: savedDocId, projectId: projectIdForSaving };
                setAllDocuments(prev => [newDocWithId, ...prev]);
                setActiveDocument(newDocWithId);
                if (isFirstDocFree) {
                    const updatedProfile = { ...userProfile, freeDocumentUsed: true };
                    await firestoreService.saveProfile(user.uid, updatedProfile);
                    setUserProfile(updatedProfile);
                }

            } else if (!user) {
                const guestDoc: SavedDocument = { ...newDocItem, id: `guest_${Date.now()}`, projectId: GUEST_PROJECT_ID };
                setGuestDocument(guestDoc);
                setActiveDocument(guestDoc);
            }

            setActiveFeature(null);
            setDocType(null);
            setGenerationMode(null);

            showToast(t('result_toast_success'), 'success');
            setTimeout(() => {
                mainContentRef.current?.scrollIntoView({ behavior: 'smooth' });
            }, 100);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred.';
            setError(errorMessage);
            showToast(errorMessage, 'error', 5000);
        } finally {
            setIsLoading(false);
        }
    }, [showToast, t, docType, user, selectedProject, projects, language, userProfile, isFirstDocFree]);

    const handleChatComplete = useCallback((chatHistory: ChatMessage[]) => {
        setError(null);
        if (isFirstDocFree) {
            executeGeneration({ type: 'chat', data: chatHistory });
        } else {
            setPaymentPendingPayload({ type: 'chat', data: chatHistory });
        }
    }, [isFirstDocFree, executeGeneration]);

    const handleFormSubmit = useCallback((formData: AllFormData) => {
        setError(null);
        if (isFirstDocFree) {
            executeGeneration({ type: 'form', data: formData });
        } else {
            setPaymentPendingPayload({ type: 'form', data: formData });
        }
    }, [isFirstDocFree, executeGeneration]);

    const handleConfirmPayment = useCallback(() => {
        if (!paymentPendingPayload) return;
        setIsPaymentProcessing(true);
        setTimeout(() => {
            setIsPaymentProcessing(false);
            executeGeneration(paymentPendingPayload);
            setPaymentPendingPayload(null);
        }, 1500);
    }, [paymentPendingPayload, executeGeneration]);

    const handleCloseModal = useCallback(() => {
        if (!isPaymentProcessing) setPaymentPendingPayload(null);
    }, [isPaymentProcessing]);

    const handleCreateProject = useCallback(async (projectName: string) => {
        if (!user || !projectName.trim()) return;
        setIsLoading(true);
        try {
            const newProjectId = await firestoreService.addProject(user.uid, projectName.trim());
            const newProject: Project = {
                id: newProjectId,
                uid: user.uid,
                name: projectName.trim(),
                timestamp: Date.now(),
            };
            setProjects(prev => [newProject, ...prev]);
            setSelectedProject(newProject);
            setIsProjectModalOpen(false);
        } catch (err) {
            showToast(t('error_alert_title'), 'error');
        } finally {
            setIsLoading(false);
        }
    }, [user, showToast, t]);

    const handleDocumentRequest = useCallback(async (requestText: string) => {
        if (!requestText.trim()) return;
        setIsLoading(true);
        try {
            await firestoreService.addDocumentRequest(user?.uid || null, requestText.trim());
            showToast(t('request_doc_toast_success'), 'success');
            setIsRequestModalOpen(false);
        } catch (err) {
            showToast(t('error_alert_title'), 'error');
        } finally {
            setIsLoading(false);
        }
    }, [user, showToast, t]);

    const onAuthRequest = useCallback(() => setIsAuthModalOpen(true), []);

    const handleSaveEditedDocument = useCallback(async (originalDoc: SavedDocument, newHtml: string) => {
        if (!user) {
            showToast(t('result_save_guest_cta'), 'error');
            onAuthRequest();
            return;
        }

        setIsLoading(true);
        try {
            const newPlainText = htmlToText(newHtml);
            const newResponse: GeminiResponse = {
                ...originalDoc.response,
                preview_html: newHtml,
                plain_text: newPlainText,
            };

            const newDocItem: Omit<SavedDocument, 'id' | 'projectId'> = {
                timestamp: Date.now(),
                docType: originalDoc.docType,
                title: `${t('result_edited_doc_title_prefix')}${originalDoc.title}`,
                response: newResponse,
                metadata: originalDoc.metadata,
            };

            const savedDocId = await firestoreService.addHistoryItem(user.uid, newDocItem, originalDoc.projectId);
            const newDocWithId: SavedDocument = { ...newDocItem, id: savedDocId, projectId: originalDoc.projectId };

            setAllDocuments(prev => [newDocWithId, ...prev]);
            setActiveDocument(newDocWithId);
            showToast(t('result_toast_save_success'), 'success');

        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred.';
            showToast(errorMessage, 'error');
        } finally {
            setIsLoading(false);
        }
    }, [user, showToast, t, onAuthRequest]);

    const handleDeleteRequest = useCallback((doc: SavedDocument) => {
        setDocToDelete(doc);
    }, []);

    const handleConfirmDelete = useCallback(async () => {
        if (!docToDelete || !user) return;
        setIsLoading(true);
        try {
            await firestoreService.deleteDocument(docToDelete.id);
            setAllDocuments(prev => prev.filter(d => d.id !== docToDelete.id));

            if (activeDocument?.id === docToDelete.id) {
                setActiveDocument(null);
            }
            showToast(t('delete_toast_success'), 'success');
        } catch (err) {
            showToast(t('error_alert_title'), 'error');
        } finally {
            setIsLoading(false);
            setDocToDelete(null);
        }
    }, [docToDelete, user, activeDocument, showToast, t]);

    const handleMoveRequest = useCallback((doc: SavedDocument) => {
        setDocToMove(doc);
    }, []);

    const handleConfirmMove = useCallback(async (destinationProjectId: string) => {
        if (!docToMove || !user) return;
        setIsLoading(true);
        try {
            await firestoreService.moveDocument(docToMove.id, destinationProjectId);

            setAllDocuments(prev => prev.map(d =>
                d.id === docToMove.id ? { ...d, projectId: destinationProjectId } : d
            ));

            if (activeDocument?.id === docToMove.id) {
                setActiveDocument(prev => prev ? { ...prev, projectId: destinationProjectId } : null);
            }

            showToast(t('move_doc_toast_success'), 'success');
        } catch (err) {
            showToast(t('error_alert_title'), 'error');
        } finally {
            setIsLoading(false);
            setDocToMove(null);
        }
    }, [docToMove, user, activeDocument, showToast, t]);


    const handleSelectHistoryItem = useCallback((item: SavedDocument) => {
        const projectOfItem = projects.find(p => p.id === item.projectId);

        if (!projectOfItem) {
            setIsHistoryOpen(false);
            resetGenerationState();
            setIsNotFound(true);
            return;
        }

        setActiveFeature(null);
        setDocType(null);
        setGenerationMode(null);
        setError(null);
        setIsLoading(false);
        setPaymentPendingPayload(null);
        setIsNotFound(false);

        setSelectedProject(projectOfItem);
        setActiveDocument(item);
        setIsHistoryOpen(false);

        setTimeout(() => {
            mainContentRef.current?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
    }, [projects, resetGenerationState]);


    const handleSaveProfile = useCallback(async (profile: Partial<UserProfileData>) => {
        if (!user) return;
        await firestoreService.saveProfile(user.uid, profile);
        setUserProfile(profile);
    }, [user]);

    const handleSaveContractors = useCallback(async (updatedContractors: Contractor[]) => {
        if (!user) return;
        const finalContractors = await firestoreService.saveContractors(user.uid, updatedContractors);
        setContractors(finalContractors);
    }, [user]);

    const handleClearHistory = useCallback(async () => {
        if (!user) return;
        await firestoreService.clearHistory(user.uid);
        setAllDocuments([]);
    }, [user]);

    const handleFeatureSelect = useCallback((feature: Feature) => {
        resetGenerationState();
        setActiveFeature(feature);
    }, [resetGenerationState]);

    const selectedDocInfo = docType ? SUPPORTED_DOC_TYPES.find(d => d.value === docType) : null;
    const price = selectedDocInfo?.price ?? 0;

    const LoadingFallback = () => (
        <div className="flex flex-col items-center justify-center h-full min-h-[60vh]">
            <Spinner />
            <p className="mt-4 text-slate-500 dark:text-slate-400">{t(currentLoadingMessageKey)}</p>
        </div>
    );

    const renderCreatorView = () => {
        let content: React.ReactNode = null;
        switch (activeFeature) {
            case 'generate':
                content = (
                    <>
                        <DocumentSelector
                            selectedDocType={docType}
                            onDocTypeChange={(dt) => { setDocType(dt); setGenerationMode(null); }}
                            onRequestNew={() => setIsRequestModalOpen(true)}
                        />
                        {docType && selectedDocInfo && !generationMode && (
                            <ModeSelector
                                onSelectMode={setGenerationMode}
                                isFormModeAvailable={selectedDocInfo.hasForm}
                            />
                        )}
                        {docType && selectedDocInfo && generationMode && (
                            <div className="animate-fade-in mt-8">
                                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 mb-1">{t('step2_title')}</h2>
                                <p className="text-slate-500 dark:text-slate-400 mb-6 text-sm sm:text-base">{t('step2_description')}</p>
                                {generationMode === 'chat' ? (
                                    <ChatInterface
                                        key={docType}
                                        docType={docType}
                                        initialQuestion={t(selectedDocInfo.initialQuestionKey)}
                                        onComplete={handleChatComplete}
                                        isProcessing={isLoading}
                                        userProfile={userProfile}
                                    />
                                ) : (
                                    <DocumentForm
                                        docType={docType}
                                        onGenerate={handleFormSubmit}
                                        isLoading={isLoading}
                                        userProfile={userProfile}
                                        contractors={contractors}
                                        isFree={!!isFirstDocFree}
                                    />
                                )}
                            </div>
                        )}
                    </>
                );
                break;
            case 'analyze':
                content = <DocumentAnalyzer userProfile={userProfile} />;
                break;
            case 'qna':
                content = <LegalQnA userProfile={userProfile} />;
                break;
        }

        return (
            <section className="bg-white/50 dark:bg-slate-900/50 p-6 sm:p-8 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-800 mt-8 animate-fade-in">
                {content}
            </section>
        );
    }

    const renderMainContent = () => {
        if (isNotFound) {
            return <NotFound onGoHome={handleGoHome} />;
        }

        if (activeDocument) {
            const activeDocInfo = SUPPORTED_DOC_TYPES.find(d => d.value === activeDocument.docType);
            const activeDocPrice = activeDocInfo?.price ?? 0;
            return (
                <section id="result-section" className="mt-8 animate-fade-in">
                    <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 text-center">{t('step3_title')}</h2>
                    <p className="text-slate-500 dark:text-slate-400 mb-6 text-center text-sm sm:text-base">{t('step3_description')}</p>
                    <Suspense fallback={<LoadingFallback />}>
                        <ResultDisplay
                            documentData={activeDocument}
                            showToast={showToast}
                            orderDetails={{ docName: activeDocInfo ? t(activeDocInfo.labelKey) : 'Document', price: activeDocPrice }}
                            onBack={() => {
                                if (!user) {
                                    handleGoHome();
                                } else {
                                    setActiveDocument(null);
                                    if (selectedProject) {
                                        setActiveFeature(null);
                                        setDocType(null);
                                        setGenerationMode(null);
                                    } else {
                                        handleGoHome();
                                    }
                                }
                            }}
                            isGuest={!user}
                            onAuthRequest={onAuthRequest}
                            onSave={handleSaveEditedDocument}
                            isSaving={isLoading}
                            onDelete={handleDeleteRequest}
                            onMove={handleMoveRequest}
                        />
                    </Suspense>
                </section>
            );
        }

        if (activeFeature) {
            return renderCreatorView();
        }

        if (selectedProject) {
            return (
                <Suspense fallback={<LoadingFallback />}>
                    <ProjectDetailView
                        key={selectedProject.id}
                        project={selectedProject}
                        onBack={() => setSelectedProject(null)}
                        onAddNewDocument={() => {
                            setActiveFeature('generate');
                        }}
                        onSelectDocument={handleSelectHistoryItem}
                        onDeleteDocument={handleDeleteRequest}
                        onMoveDocument={handleMoveRequest}
                    />
                </Suspense>
            )
        }

        return (
            <WorkspaceView
                isGuest={!user}
                projects={projects}
                documents={allDocuments}
                onSelectProject={setSelectedProject}
                onCreateProject={() => setIsProjectModalOpen(true)}
                onSelectDocument={handleSelectHistoryItem}
                onAuthRequest={onAuthRequest}
                onFeatureSelect={handleFeatureSelect}
                isFirstDocFree={!!isFirstDocFree}
            />
        );
    }

    return (
        <div className={`flex flex-col min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors duration-300`}>
            <Header
                theme={theme}
                toggleTheme={toggleTheme}
                onHistoryClick={() => setIsHistoryOpen(true)}
                onProfileClick={() => setIsProfileOpen(true)}
                onLoginClick={() => setIsAuthModalOpen(true)}
                onGoHome={handleGoHome}
                onFaqClick={() => setIsFaqModalOpen(true)}
            />

            <main ref={mainContentRef} id="main-content" className="container mx-auto px-4 md:px-8 flex-grow w-full">
                {(authLoading || isDataLoading) ? (
                    <div className="flex flex-col items-center justify-center h-full min-h-[60vh]">
                        <Spinner />
                        <p className="mt-4 text-slate-500 dark:text-slate-400">{t('loading_spinner_text_default')}</p>
                    </div>
                ) : isLoading ? (
                    <LoadingFallback />
                ) : (
                    renderMainContent()
                )}
            </main>

            {/* Modals and Panels */}
            {isAuthModalOpen && (
                <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={() => setIsAuthModalOpen(false)}>
                    <Auth onLoginSuccess={() => setIsAuthModalOpen(false)} onClose={() => setIsAuthModalOpen(false)} />
                </div>
            )}
            {paymentPendingPayload && (
                <PaymentModal
                    isOpen={!!paymentPendingPayload}
                    onClose={handleCloseModal}
                    onConfirm={handleConfirmPayment}
                    price={price}
                    isProcessing={isPaymentProcessing}
                    onOpenTerms={() => setLegalModalContent('terms')}
                />
            )}
            <HistoryPanel
                isOpen={isHistoryOpen}
                onClose={() => setIsHistoryOpen(false)}
                documents={allDocuments}
                projects={projects}
                onSelect={handleSelectHistoryItem}
                onClear={handleClearHistory}
                onDelete={handleDeleteRequest}
                onMove={handleMoveRequest}
            />
            <UserProfilePanel
                isOpen={isProfileOpen}
                onClose={() => setIsProfileOpen(false)}
                profileData={userProfile}
                onSaveProfile={handleSaveProfile}
                contractors={contractors}
                onSaveContractors={handleSaveContractors}
            />
            <LegalModal isOpen={!!legalModalContent} onClose={() => setLegalModalContent(null)} content={legalModalContent} />
            <FaqModal isOpen={isFaqModalOpen} onClose={() => setIsFaqModalOpen(false)} />
            <CreateProjectModal isOpen={isProjectModalOpen} onClose={() => setIsProjectModalOpen(false)} onSave={handleCreateProject} isSaving={isLoading} />
            <RequestDocumentModal isOpen={isRequestModalOpen} onClose={() => setIsRequestModalOpen(false)} onSave={handleDocumentRequest} isSaving={isLoading} />
            {docToDelete && (
                <ConfirmationModal
                    isOpen={!!docToDelete}
                    onClose={() => setDocToDelete(null)}
                    onConfirm={handleConfirmDelete}
                    title={t('delete_confirm_title')}
                    message={t('delete_confirm_message', { docTitle: docToDelete.title })}
                    confirmText={t('delete_confirm_button')}
                    isConfirming={isLoading}
                />
            )}
            {docToMove && (
                <MoveDocumentModal
                    isOpen={!!docToMove}
                    onClose={() => setDocToMove(null)}
                    onConfirm={handleConfirmMove}
                    isMoving={isLoading}
                    document={docToMove}
                    projects={projects}
                />
            )}
            <Toast toasts={toasts} removeToast={removeToast} />
        </div>
    );
};

export default App;
