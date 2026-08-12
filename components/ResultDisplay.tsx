import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Interweave, Matcher, MatchResponse, Node, ChildrenNode } from 'interweave';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import type { SavedDocument } from '../types.ts';
import { generateDocxFromHtml } from '../services/docxGenerator.ts';
import { refineText } from '../services/geminiService.ts';
import { useI18n } from '../hooks/useI18n.ts';
import { MagicWandIcon } from './icons/MagicWandIcon.tsx';
import { ChevronUpDownIcon } from './icons/ChevronUpDownIcon.tsx';
import { Spinner } from './Spinner.tsx';
import { DownloadIcon } from './icons/DownloadIcon.tsx';
import { ClipboardIcon } from './icons/ClipboardIcon.tsx';
import { ArrowUturnLeftIcon } from './icons/ArrowUturnLeftIcon.tsx';
import { SparklesIcon } from './icons/SparklesIcon.tsx';
import { PencilIcon } from './icons/PencilIcon.tsx';
import { TrashIcon } from './icons/TrashIcon.tsx';
import { MoveIcon } from './icons/MoveIcon.tsx';
import { CheckCircleIcon } from './icons/CheckCircleIcon.tsx';
import { DocumentIcon } from './icons/DocumentIcon.tsx';

type Tab = 'preview' | 'text' | 'sections';
type AiAction = 'improve' | 'shorter' | 'expand';

interface ResultDisplayProps {
    documentData: SavedDocument;
    showToast: (message: string, type: 'success' | 'error', duration?: number) => void;
    orderDetails: {
        docName: string;
        price: number;
    };
    onBack: () => void;
    isGuest: boolean;
    onAuthRequest: () => void;
    onSave: (originalDoc: SavedDocument, newHtml: string) => void;
    isSaving: boolean;
    onDelete: (doc: SavedDocument) => void;
    onMove: (doc: SavedDocument) => void;
}

const TabButton: React.FC<{
    active: boolean;
    onClick: () => void;
    children: React.ReactNode;
    controls: string;
    id: string;
}> = React.memo(({ active, onClick, children, controls, id }) => (
    <button
        onClick={onClick}
        role="tab"
        id={id}
        aria-controls={controls}
        aria-selected={active}
        className={`px-4 py-2 text-sm font-medium rounded-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-slate-900 ${active
            ? 'bg-blue-600 text-white shadow'
            : 'text-slate-300 hover:bg-slate-700'
            }`}
    >
        {children}
    </button>
));

const AiToolbar: React.FC<{
    position: { top: number; left: number };
    onAction: (action: AiAction) => void;
    isLoading: boolean;
}> = React.memo(({ position, onAction, isLoading }) => (
    <div
        className="absolute z-10 flex items-center space-x-1 p-1 bg-slate-900 border border-slate-700 rounded-lg shadow-2xl animate-scale-in"
        style={{ top: position.top, left: position.left, transform: 'translate(-50%, -110%)' }}
    >
        {isLoading ? (
            <div className="p-2"><Spinner size="h-4 w-4" /></div>
        ) : (
            <>
                <button title="Improve" onClick={() => onAction('improve')} className="p-2 text-white/80 hover:bg-slate-800 rounded-md transition-colors"><MagicWandIcon className="w-4 h-4" /></button>
                <button title="Shorter" onClick={() => onAction('shorter')} className="p-2 text-white/80 hover:bg-slate-800 rounded-md transition-colors"><ChevronUpDownIcon className="w-4 h-4 transform -rotate-90" /></button>
                <button title="Expand" onClick={() => onAction('expand')} className="p-2 text-white/80 hover:bg-slate-800 rounded-md transition-colors"><ChevronUpDownIcon className="w-4 h-4 transform rotate-90" /></button>
            </>
        )}
    </div>
));

const Placeholder: React.FC<{
    label: string;
    value: string;
    onChange: (label: string, value: string) => void;
}> = React.memo(({ label, value, onChange }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [inputValue, setInputValue] = useState(value);
    const inputRef = useRef<HTMLInputElement>(null);

    const innerLabel = label.replace(/^\[\[|]]$/g, '').trim();

    useEffect(() => {
        if (isEditing) {
            inputRef.current?.focus();
            inputRef.current?.select();
        }
    }, [isEditing]);

    const handleSave = () => {
        onChange(label, inputValue);
        setIsEditing(false);
    }

    if (isEditing) {
        return (
            <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onBlur={handleSave}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleSave(); } }}
                className="bg-blue-900 border border-blue-500 rounded px-1 py-0 text-sm focus:outline-none ring-2 ring-blue-500 transition-all text-slate-100"
                style={{ width: `${Math.max(inputValue.length, innerLabel.length)}ch`, minWidth: '100px' }}
            />
        );
    }

    return (
        <span
            onClick={() => setIsEditing(true)}
            className={`cursor-pointer rounded px-1 py-0 transition-colors ${value
                ? 'bg-green-900/50 text-green-300'
                : 'bg-yellow-800/50 text-yellow-400 border-b border-dashed border-yellow-500'
                }`}
        >
            {value || innerLabel}
        </span>
    );
});


const PlaceholderRenderer: React.FC<{
    label: string;
    values: { [key: string]: string };
    onChange: (label: string, value: string) => void;
}> = ({ label, values, onChange }) => (
    <Placeholder
        label={label}
        value={values[label] || ''}
        onChange={onChange}
    />
);

class PlaceholderMatcher extends Matcher<{
    onChange: (label: string, value: string) => void;
    values: { [key: string]: string };
}> {
    constructor(name: string) {
        super(name);
    }

    replaceWith(children: ChildrenNode, props: {
        onChange: (label: string, value: string) => void;
        values: { [key: string]: string; };
        [key: string]: any;
    }): Node {
        const { label, ...otherProps } = props;
        return (
            <PlaceholderRenderer
                label={label as string}
                values={otherProps.values}
                onChange={otherProps.onChange}
            />
        );
    }

    asTag(): 'span' {
        return 'span';
    }

    match(value: string): MatchResponse<{ label: string }> | null {
        const result = value.match(/(\[\[.*?]])/);
        if (!result) return null;

        return {
            index: result.index!,
            length: result[0].length,
            match: result[0],
            valid: true,
            label: result[0],
        };
    }
}

const placeholderMatcher = new PlaceholderMatcher('placeholder');


const ResultDisplay: React.FC<ResultDisplayProps> = ({ documentData, showToast, orderDetails, onBack, isGuest, onAuthRequest, onSave, isSaving, onDelete, onMove }) => {
    const { t } = useI18n();
    const [activeTab, setActiveTab] = useState<Tab>('preview');
    const [isEditing, setIsEditing] = useState(false);
    const [editedHtml, setEditedHtml] = useState(documentData.response.preview_html);
    const [toolbarState, setToolbarState] = useState<{ visible: boolean; top: number; left: number }>({ visible: false, top: 0, left: 0 });
    const [aiLoading, setAiLoading] = useState(false);
    const [placeholderValues, setPlaceholderValues] = useState<{ [key: string]: string }>({});
    const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
    const [isDownloadingDocx, setIsDownloadingDocx] = useState(false);

    const editorRef = useRef<HTMLDivElement>(null);
    const selectionRef = useRef<Range | null>(null);
    const pdfPreviewRef = useRef<HTMLDivElement>(null);
    const interweaveContainerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        setEditedHtml(documentData.response.preview_html);
        setIsEditing(false);
        const matches = documentData.response.preview_html.match(/\[\[.*?]]/g);
        if (matches) {
            const initialPlaceholders: { [key: string]: string } = {};
            matches.forEach(match => {
                initialPlaceholders[match] = '';
            });
            setPlaceholderValues(initialPlaceholders);
        } else {
            setPlaceholderValues({});
        }
    }, [documentData]);

    const handlePdfDownload = useCallback(async () => {
        const contentNode = editorRef.current ?? interweaveContainerRef.current;
        if (!contentNode || isDownloadingPdf) return;

        setIsDownloadingPdf(true);
        showToast(t('result_toast_pdf_start'), 'success', 2000);

        try {
            const clone = contentNode.cloneNode(true) as HTMLElement;
            window.document.body.appendChild(clone);

            clone.style.width = '210mm';
            clone.style.padding = '20mm';
            clone.style.backgroundColor = 'white';
            clone.style.color = 'black';
            clone.classList.remove('dark:prose-invert');

            const canvas = await html2canvas(clone, { scale: 2 });
            window.document.body.removeChild(clone);

            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF('p', 'mm', 'a4');
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const imgWidth = canvas.width;
            const imgHeight = canvas.height;
            const ratio = imgWidth / imgHeight;
            const imgHeightOnPdf = pdfWidth / ratio;
            let heightLeft = imgHeightOnPdf;
            let position = 0;

            pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeightOnPdf);
            heightLeft -= pdf.internal.pageSize.getHeight();

            while (heightLeft > 0) {
                position = heightLeft - imgHeightOnPdf;
                pdf.addPage();
                pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeightOnPdf);
                heightLeft -= pdf.internal.pageSize.getHeight();
            }

            pdf.save(`${orderDetails.docName}.pdf`);
        } catch (error) {
            console.error('Error generating PDF:', error);
            showToast(t('error_unknown'), 'error');
        } finally {
            setIsDownloadingPdf(false);
        }
    }, [orderDetails.docName, showToast, t, isDownloadingPdf]);

    const handleDocxDownload = useCallback(async () => {
        const contentNode = editorRef.current ?? interweaveContainerRef.current;
        if (!contentNode || isDownloadingDocx) {
            showToast(t('error_alert_title'), 'error');
            return;
        }

        setIsDownloadingDocx(true);
        try {
            const blob = await generateDocxFromHtml(contentNode.innerHTML, documentData.title, documentData.response.disclaimer);
            const link = window.document.createElement('a');
            link.href = URL.createObjectURL(blob);
            link.download = `${documentData.title}.docx`;
            window.document.body.appendChild(link);
            link.click();
            window.document.body.removeChild(link);
            showToast(t('result_toast_docx_success'), 'success');
        } catch (error) {
            console.error('Error generating DOCX:', error);
            showToast(t('error_docx_generation'), 'error');
        } finally {
            setIsDownloadingDocx(false);
        }
    }, [documentData.title, documentData.response.disclaimer, showToast, t, isDownloadingDocx]);

    const handleCopyText = useCallback(() => {
        const nodeToCopy = editorRef.current ?? interweaveContainerRef.current;
        if (nodeToCopy?.textContent) {
            navigator.clipboard.writeText(nodeToCopy.textContent);
            showToast(t('result_toast_copy_success'), 'success');
        }
    }, [showToast, t]);

    const handleAiAction = useCallback(async (action: AiAction) => {
        if (!selectionRef.current || !isEditing) return;
        setAiLoading(true);

        const range = selectionRef.current;
        const selectedText = range.toString();

        try {
            const systemInstruction = t('gemini_refine_instruction');
            const refinedText = await refineText(selectedText, action, systemInstruction);

            range.deleteContents();
            range.insertNode(window.document.createTextNode(refinedText));

            if (editorRef.current) {
                setEditedHtml(editorRef.current.innerHTML);
            }
            showToast(t('result_toast_edit_success'), 'success');
        } catch (error) {
            const message = error instanceof Error ? error.message : t('error_unknown');
            showToast(message, 'error');
        } finally {
            setAiLoading(false);
            setToolbarState({ visible: false, top: 0, left: 0 });
            window.getSelection()?.removeAllRanges();
        }
    }, [isEditing, showToast, t]);

    const handleMouseUp = useCallback(() => {
        if (!isEditing) return;

        setTimeout(() => {
            const selection = window.getSelection();
            if (selection && !selection.isCollapsed && selection.rangeCount > 0) {
                const range = selection.getRangeAt(0);
                selectionRef.current = range;
                const rect = range.getBoundingClientRect();

                setToolbarState({
                    visible: true,
                    top: rect.top + window.scrollY,
                    left: rect.left + window.scrollX + rect.width / 2,
                });
            } else {
                setToolbarState({ visible: false, top: 0, left: 0 });
            }
        }, 10);
    }, [isEditing]);

    const handleEditorBlur = useCallback(() => {
        setTimeout(() => {
            const selection = window.getSelection();
            if (!selection || selection.isCollapsed) {
                if (!aiLoading) {
                    setToolbarState(prev => ({ ...prev, visible: false }));
                }
            }
        }, 200);
    }, [aiLoading]);

    const handlePlaceholderChange = useCallback((label: string, value: string) => {
        setPlaceholderValues(prev => ({ ...prev, [label]: value }));
    }, []);

    const handleCancelEdit = () => {
        setIsEditing(false);
        setEditedHtml(documentData.response.preview_html);
    };

    const handleSaveEdit = () => {
        if (isSaving) return;
        onSave(documentData, editedHtml);
        setIsEditing(false);
    };

    const NextStepItem: React.FC<{ children: React.ReactNode }> = ({ children }) => (
        <li className="flex items-start gap-3">
            <CheckCircleIcon className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
            <span className="text-slate-300">{children}</span>
        </li>
    );

    const isDownloading = isDownloadingDocx || isDownloadingPdf;

    return (
        <div className="bg-slate-800/90 rounded-2xl shadow-lg border border-slate-800 overflow-hidden">
            {toolbarState.visible && (
                <AiToolbar
                    position={{ top: toolbarState.top, left: toolbarState.left }}
                    onAction={handleAiAction}
                    isLoading={aiLoading}
                />
            )}
            <div className="p-4 sm:p-6 border-b border-slate-800">
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                    <div className="flex items-center gap-3">
                        <button onClick={onBack} className="p-2 rounded-full text-slate-400 hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-slate-900" aria-label={t('back_button')}>
                            <ArrowUturnLeftIcon className="w-5 h-5" />
                        </button>
                        <div>
                            <h3 className="text-xl font-bold text-slate-100">{documentData.title}</h3>
                            <p className="text-sm text-slate-400">{orderDetails.docName}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 self-end sm:self-center">
                        {isEditing ? (
                            <div className="flex items-center gap-2 flex-wrap justify-end">
                                <button onClick={handleSaveEdit} disabled={isSaving} className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md shadow-sm hover:bg-blue-700 disabled:bg-blue-400">
                                    {isSaving ? <Spinner size="h-5 w-5" /> : t('result_save_edited_doc_button')}
                                </button>
                                <button onClick={handleCancelEdit} className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-slate-200 bg-slate-700 rounded-md shadow-sm hover:bg-slate-600">
                                    {t('result_cancel_edit_button')}
                                </button>
                            </div>
                        ) : (
                            <div className="flex items-center gap-2 flex-wrap justify-end">
                                <button onClick={() => setIsEditing(true)} disabled={isDownloading} className="inline-flex items-center justify-center px-3 py-2 text-sm font-medium transition-colors border rounded-md shadow-sm group text-slate-200 bg-slate-700 border-slate-600 hover:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-slate-900 disabled:opacity-50" aria-label={t('result_edit_doc_button')}>
                                    <PencilIcon className="w-5 h-5 mr-2" /> {t('result_edit_doc_button')}
                                </button>
                                <button onClick={handleDocxDownload} disabled={isDownloading} className="inline-flex items-center justify-center p-2.5 text-sm font-medium transition-colors border rounded-md shadow-sm group text-slate-200 bg-slate-700 border-slate-600 hover:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-slate-900 disabled:opacity-50" aria-label={t('result_download_docx_button')}>
                                    {isDownloadingDocx ? <Spinner size="h-5 w-5" /> : <DownloadIcon className="w-5 h-5" />}
                                </button>
                                <button onClick={handlePdfDownload} disabled={isDownloading} className="inline-flex items-center justify-center p-2.5 text-sm font-medium transition-colors border rounded-md shadow-sm group text-slate-200 bg-slate-700 border-slate-600 hover:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-slate-900 disabled:opacity-50" aria-label={t('result_download_pdf_button')}>
                                    {isDownloadingPdf ? <Spinner size="h-5 w-5" /> : <DocumentIcon className="w-5 h-5" />}
                                </button>
                                <button onClick={handleCopyText} disabled={isDownloading} className="inline-flex items-center justify-center p-2.5 text-sm font-medium transition-colors border rounded-md shadow-sm group text-slate-200 bg-slate-700 border-slate-600 hover:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-slate-900 disabled:opacity-50" aria-label={t('result_copy_text_button')}>
                                    <ClipboardIcon className="w-5 h-5" />
                                </button>
                                {!isGuest && (
                                    <>
                                        <button
                                            onClick={() => onMove(documentData)}
                                            disabled={isDownloading}
                                            className="inline-flex items-center justify-center p-2.5 text-sm font-medium transition-colors border rounded-md shadow-sm group text-slate-200 bg-slate-700 border-slate-600 hover:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-slate-900 disabled:opacity-50"
                                            aria-label={`${t('move_doc_button_label')} - ${documentData.title}`}
                                        >
                                            <MoveIcon className="w-5 h-5" />
                                        </button>
                                        <button
                                            onClick={() => onDelete(documentData)}
                                            disabled={isDownloading}
                                            className="inline-flex items-center justify-center p-2.5 text-sm font-medium transition-colors border rounded-md shadow-sm group text-slate-200 bg-slate-700 border-slate-600 hover:bg-red-900/30 hover:text-red-400 hover:border-red-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 dark:focus:ring-offset-slate-900 disabled:opacity-50"
                                            aria-label={`${t('delete_button_label')} - ${documentData.title}`}
                                        >
                                            <TrashIcon className="w-5 h-5" />
                                        </button>
                                    </>
                                )}
                            </div>
                        )}

                    </div>
                </div>
                {isGuest && (
                    <div className="mt-4 p-3 bg-blue-900/30 text-blue-200 rounded-lg text-sm flex items-center gap-3">
                        <SparklesIcon className="w-5 h-5 flex-shrink-0" />
                        <span>
                            {t('result_guest_cta_part1')} <button onClick={onAuthRequest} className="font-bold underline hover:no-underline">{t('result_guest_cta_link')}</button> {t('result_guest_cta_part2')}
                            {isEditing && ` ${t('result_save_guest_cta')}`}
                        </span>
                    </div>
                )}
            </div>

            <div className="p-4 sm:p-6 bg-slate-900">
                <div className="flex items-center gap-2" role="tablist" aria-label="Document content views">
                    <TabButton id="tab-preview" active={activeTab === 'preview'} onClick={() => setActiveTab('preview')} controls="tabpanel-preview">{t('result_tab_preview')}</TabButton>
                    <TabButton id="tab-text" active={activeTab === 'text'} onClick={() => setActiveTab('text')} controls="tabpanel-text">{t('result_tab_text')}</TabButton>
                    <TabButton id="tab-sections" active={activeTab === 'sections'} onClick={() => setActiveTab('sections')} controls="tabpanel-sections">{t('result_tab_sections')}</TabButton>
                </div>
            </div>

            <div className="p-4 sm:p-8">
                <div id="tabpanel-preview" role="tabpanel" aria-labelledby="tab-preview" hidden={activeTab !== 'preview'}>
                    {isEditing ? (
                        <div
                            ref={editorRef}
                            contentEditable={true}
                            suppressContentEditableWarning={true}
                            onInput={(e) => setEditedHtml(e.currentTarget.innerHTML)}
                            onMouseUp={handleMouseUp}
                            onBlur={handleEditorBlur}
                            className="prose prose-sm sm:prose-base dark:prose-invert max-w-none prose-h1:text-2xl prose-h2:text-xl prose-p:leading-relaxed ring-2 ring-blue-500 focus:outline-none p-4 rounded-md bg-slate-800"
                            dangerouslySetInnerHTML={{ __html: editedHtml }}
                        />
                    ) : (
                        <div ref={interweaveContainerRef}>
                            <Interweave
                                content={editedHtml}
                                matchers={[placeholderMatcher]}
                                newWindow={true}
                                className="prose prose-sm sm:prose-base dark:prose-invert max-w-none prose-h1:text-2xl prose-h2:text-xl prose-p:leading-relaxed"
                                onChange={handlePlaceholderChange}
                                values={placeholderValues}
                            />
                        </div>
                    )}
                </div>
                <div id="tabpanel-text" role="tabpanel" aria-labelledby="tab-text" hidden={activeTab !== 'text'} className="overflow-x-auto">
                    <pre className="text-sm whitespace-pre-wrap font-sans text-slate-300 p-2">{documentData.response.plain_text}</pre>
                </div>
                <div id="tabpanel-sections" role="tabpanel" aria-labelledby="tab-sections" hidden={activeTab !== 'sections'}>
                    <dl className="space-y-4">
                        {documentData.response.sections.map((section, index) => (
                            <div key={index} className="bg-slate-800/50 p-4 rounded-lg">
                                <dt className="font-bold text-slate-100">{section.heading}</dt>
                                <dd className="mt-1 text-sm text-slate-300 whitespace-pre-wrap">{section.body}</dd>
                            </div>
                        ))}
                    </dl>
                </div>

                <div className="mt-8 pt-6 border-t border-slate-700">
                    <h4 className="text-lg font-bold text-slate-200 mb-4">{t('result_next_steps_title')}</h4>
                    <ul className="space-y-3 text-sm">
                        <NextStepItem>{t('result_next_steps_1')}</NextStepItem>
                        <NextStepItem>{t('result_next_steps_2')}</NextStepItem>
                        <NextStepItem>{t('result_next_steps_3')}</NextStepItem>
                        <NextStepItem>{t('result_next_steps_4')}</NextStepItem>
                    </ul>
                </div>

                {documentData.response.disclaimer && (
                    <div className="mt-8 pt-6 border-t border-dashed border-slate-700">
                        <p className="text-xs text-slate-400 italic">{documentData.response.disclaimer}</p>
                    </div>
                )}
            </div>

            <div id="pdf-container" className="absolute -left-[9999px] top-0" aria-hidden="true">
                <div ref={pdfPreviewRef} className="bg-white p-12" style={{ width: '210mm' }}>
                    {/* Content will be injected here before printing */}
                </div>
            </div>

        </div>
    );
};

export default React.memo(ResultDisplay);