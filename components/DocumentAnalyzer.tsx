import React, { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import * as mammoth from 'mammoth';
import * as pdfjs from 'pdfjs-dist';
import { useI18n } from '../hooks/useI18n.ts';
import { analyzeDocumentFromText, performRiskAnalysis } from '../services/geminiService.ts';
import { UploadIcon } from './icons/UploadIcon.tsx';
import { MicrophoneIcon } from './icons/MicrophoneIcon.tsx';
import { PaperAirplaneIcon } from './icons/PaperAirplaneIcon.tsx';
import { Spinner } from './Spinner.tsx';
import { RiskAnalysisResult } from './RiskAnalysisResult.tsx';
import { CpuChipIcon } from './icons/CpuChipIcon.tsx';
import type { ChatMessage, UserProfileData, RiskAnalysisReport, RiskItem } from '../types.ts';

pdfjs.GlobalWorkerOptions.workerSrc = 'https://esm.sh/pdfjs-dist/build/pdf.worker.mjs';

const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

// Helper component to render HTML and highlight specific text
const HighlightedContent: React.FC<{ html: string; textToHighlight: string | null; }> = React.memo(({ html, textToHighlight }) => {
    const highlightedHtml = useMemo(() => {
        if (!textToHighlight || !html) return html;
        
        // This is a simple but effective way to highlight. It might fail if the clause contains HTML tags.
        // A more robust solution would involve traversing the DOM tree, but this is sufficient for most text-based documents.
        const escapedText = textToHighlight.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
        // We look for the text *between* html tags to avoid breaking the structure.
        const regex = new RegExp(`(>${escapedText.split(' ').join('[\\s\\n]+')})`, 'gi');

        let matchFound = false;
        const result = html.replace(regex, (match) => {
            if (!matchFound) {
                matchFound = true; // Highlight only the first occurrence for clarity
                return `><mark id="highlighted-risk" class="bg-yellow-300 dark:bg-yellow-600/70 rounded px-1 transition-colors duration-300 scroll-mt-24">${match.slice(1)}</mark>`;
            }
            return match;
        });

        return result;

    }, [html, textToHighlight]);
    
    return (
        <div 
            className="prose prose-sm sm:prose-base dark:prose-invert max-w-none prose-p:leading-relaxed"
            dangerouslySetInnerHTML={{ __html: highlightedHtml }}
        />
    );
});


interface DocumentAnalyzerProps {
    userProfile: Partial<UserProfileData>; // For future context
}

// FIX: Changed to a const for default export below to support React.lazy()
const DocumentAnalyzerComponent: React.FC<DocumentAnalyzerProps> = ({ userProfile }) => {
    const { t, language } = useI18n();
    const [documentText, setDocumentText] = useState<string | null>(null);
    const [documentContent, setDocumentContent] = useState<string | null>(null);
    const [fileName, setFileName] = useState<string>('');
    const [docCategory, setDocCategory] = useState<string>('');
    const [error, setError] = useState<string | null>(null);
    const [isProcessingFile, setIsProcessingFile] = useState<boolean>(false);
    const [isAiTyping, setIsAiTyping] = useState<boolean>(false);
    const [userInput, setUserInput] = useState('');
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [isListening, setIsListening] = useState(false);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [riskReport, setRiskReport] = useState<RiskAnalysisReport | null>(null);
    const [selectedRisk, setSelectedRisk] = useState<RiskItem | null>(null);
    const [isDragging, setIsDragging] = useState<boolean>(false);


    const recognitionRef = useRef<any>(null);
    const chatContainerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (selectedRisk) {
            const element = document.getElementById('highlighted-risk');
            element?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }, [selectedRisk]);

    useEffect(() => {
        chatContainerRef.current?.scrollTo({ top: chatContainerRef.current.scrollHeight, behavior: 'smooth' });
    }, [messages, isAiTyping]);

    useEffect(() => {
        if (SpeechRecognition) {
            recognitionRef.current = new SpeechRecognition();
            recognitionRef.current.continuous = false;
            recognitionRef.current.lang = language;
            recognitionRef.current.interimResults = false;

            recognitionRef.current.onresult = (event: any) => {
                setUserInput(event.results[0][0].transcript);
                setIsListening(false);
            };
            recognitionRef.current.onerror = () => setIsListening(false);
            recognitionRef.current.onend = () => setIsListening(false);
        }
    }, [language]);

    const processFile = useCallback(async (file: File) => {
        setIsProcessingFile(true);
        setError(null);
        setDocumentText(null);
        setDocumentContent(null);
        setFileName('');
        setMessages([]);
        setRiskReport(null);
        setSelectedRisk(null);
        setDocCategory('');

        try {
            const arrayBuffer = await file.arrayBuffer();
            let text = '';
            let htmlContent = '';

            if (file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" || file.name.endsWith('.docx')) {
                const textResult = await mammoth.extractRawText({ arrayBuffer });
                text = textResult.value;
                const htmlResult = await mammoth.convertToHtml({ arrayBuffer });
                htmlContent = htmlResult.value;

            } else if (file.type === "application/pdf" || file.name.endsWith('.pdf')) {
                const pdf = await pdfjs.getDocument({ data: new Uint8Array(arrayBuffer) }).promise;
                const numPages = pdf.numPages;
                const pageTexts = [];
                for (let i = 1; i <= numPages; i++) {
                    const page = await pdf.getPage(i);
                    const textContent = await page.getTextContent();
                    const pageText = textContent.items.map((item: any) => item.str).join(' ');
                    pageTexts.push(pageText);
                }
                text = pageTexts.join('\n\n');
                const escapedText = text.replace(/</g, "&lt;").replace(/>/g, "&gt;");
                htmlContent = `<pre style="white-space: pre-wrap; font-family: inherit;">${escapedText}</pre>`;

            } else {
                throw new Error("Unsupported file type. Please upload a .docx or .pdf file.");
            }
            setDocumentText(text);
            setDocumentContent(htmlContent);
            setFileName(file.name);
        } catch (err) {
            setError(err instanceof Error ? err.message : t('analyzer_upload_error'));
        } finally {
            setIsProcessingFile(false);
        }
    }, [t]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            processFile(file);
        }
    };
    
    const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        const file = e.dataTransfer.files?.[0];
        if (file) {
            processFile(file);
        }
    };

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!userInput.trim() || !documentText || isAiTyping) return;

        const userMessage: ChatMessage = { role: 'user', content: userInput };
        setMessages(prev => [...prev, userMessage]);
        setUserInput('');
        setIsAiTyping(true);
        setError(null);

        try {
            const systemInstruction = t('gemini_analyze_instruction');
            const aiResponse = await analyzeDocumentFromText(documentText, userInput, systemInstruction);
            const modelMessage: ChatMessage = { role: 'model', content: aiResponse };
            setMessages(prev => [...prev, modelMessage]);
        } catch (err) {
             const errorMessageText = err instanceof Error ? err.message : 'An error occurred';
             setError(errorMessageText);
             const modelMessage: ChatMessage = { role: 'model', content: `Error: ${errorMessageText}` };
             setMessages(prev => [...prev, modelMessage]);
        } finally {
            setIsAiTyping(false);
        }
    };

    const handleRiskAnalysis = async () => {
        if (!documentText || !docCategory || isAnalyzing) return;
        setIsAnalyzing(true);
        setError(null);
        setRiskReport(null);
        setSelectedRisk(null);
        try {
            const systemInstruction = t('gemini_risk_analysis_instruction');
            const report = await performRiskAnalysis(documentText, docCategory, systemInstruction);
            setRiskReport(report);
        } catch(err) {
            const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred';
            setError(errorMessage);
        } finally {
            setIsAnalyzing(false);
        }
    };
    
    const toggleListening = () => {
        if (!recognitionRef.current) return;
        if (isListening) {
            recognitionRef.current.stop();
        } else {
            recognitionRef.current.start();
        }
        setIsListening(!isListening);
    };

    return (
        <div>
            {!documentContent && (
                <div 
                    onDrop={handleDrop}
                    onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); }}
                    onDragEnter={handleDragEnter}
                    onDragLeave={handleDragLeave}
                    className={`flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-lg text-center cursor-pointer transition-colors ${
                        isDragging 
                            ? 'bg-blue-900/50 border-blue-500' 
                            : 'border-slate-600 dark:border-slate-600 hover:bg-slate-800/50'
                    }`}
                >
                    <input type="file" id="file-upload" className="hidden" onChange={handleFileChange} accept=".docx,.pdf" />
                    <label htmlFor="file-upload" className="cursor-pointer">
                        <UploadIcon className="w-12 h-12 mx-auto text-slate-500 dark:text-slate-500" />
                        <p className="mt-2 text-sm font-semibold text-slate-200 dark:text-slate-200">{t('analyzer_upload_cta')}</p>
                    </label>
                    {isProcessingFile && <div className="mt-4"><Spinner /></div>}
                    {error && <p className="mt-2 text-sm text-red-500">{error}</p>}
                </div>
            )}

            {documentContent && (
                 <div className="animate-fade-in space-y-6">
                    <p className="text-sm text-green-700 dark:text-green-400 bg-green-900/30 p-3 rounded-md">{t('analyzer_upload_ready')}<strong>{fileName}</strong></p>
                    
                     <div className="mb-6">
                        <h3 className="text-xl font-bold text-slate-100 dark:text-slate-100 mb-2">{t('analyzer_doc_preview_title')}</h3>
                         <div className="max-h-[400px] overflow-y-auto p-4 border rounded-md bg-slate-800/50">
                            <HighlightedContent html={documentContent} textToHighlight={selectedRisk?.clause || null} />
                        </div>
                    </div>

                    {error && (
                        <div className="bg-red-900/20 border border-red-600/50 text-red-300 px-4 py-3 rounded-lg" role="alert">
                            <strong className="font-bold">{t('error_alert_title')} </strong>
                            <span className="block sm:inline">{error}</span>
                        </div>
                    )}
                    
                    {!riskReport && !isAnalyzing && (
                        <div className="p-4 bg-blue-900/30 border border-blue-800/50 rounded-lg space-y-4">
                             <div className="flex items-center gap-3">
                                <CpuChipIcon className="w-6 h-6 text-blue-400" />
                                <div>
                                    <h4 className="font-bold text-blue-200">{t('analyzer_risk_cta_title')}</h4>
                                    <p className="text-sm text-blue-300">{t('analyzer_risk_cta_desc_v2')}</p>
                                </div>
                            </div>
                            <div className="flex flex-col sm:flex-row items-center gap-3">
                                <div className="w-full sm:w-1/2">
                                     <label htmlFor="doc-category" className="sr-only">{t('analyzer_doc_category_title')}</label>
                                      <select
                                        id="doc-category"
                                        value={docCategory}
                                        onChange={(e) => setDocCategory(e.target.value)}
                                        className="block w-full px-3 py-2 bg-slate-700 dark:bg-slate-800 border border-slate-500 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-100"
                                      >
                                        <option value="" disabled>{t('analyzer_doc_category_placeholder')}</option>
                                        <option value="Rental Agreement">{t('doc_rental_lease_label')}</option>
                                        <option value="Service Agreement">{t('doc_cooperation_agreement_label')}</option>
                                        <option value="NDA">{t('doc_nda_label')}</option>
                                        <option value="Loan Agreement">{t('doc_loan_agreement_label')}</option>
                                        <option value="Other">{t('analyzer_doc_category_other')}</option>
                                      </select>
                                </div>
                                <button
                                    onClick={handleRiskAnalysis}
                                    disabled={isAnalyzing || !docCategory}
                                    className="w-full sm:w-auto inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-slate-500 dark:disabled:bg-slate-600 disabled:cursor-not-allowed"
                                >
                                    {t('analyzer_risk_button')}
                                </button>
                            </div>
                        </div>
                    )}

                    {isAnalyzing && (
                        <div className="text-center p-6">
                            <Spinner />
                            <p className="mt-2 text-sm font-semibold text-slate-300 dark:text-slate-300">{t('analyzer_risk_loading')}</p>
                        </div>
                    )}
                    
                    {riskReport && <RiskAnalysisResult report={riskReport} onSelectRisk={setSelectedRisk} selectedRisk={selectedRisk} />}
                    
                    <div className="flex flex-col h-[60vh] max-h-[700px] border border-slate-600 dark:border-slate-700/50 rounded-lg overflow-hidden">
                        <div ref={chatContainerRef} className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-700/50 dark:bg-slate-800/50">
                             {messages.map((msg, index) => (
                                <div key={index} className={`flex items-end gap-2 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-xs md:max-w-md lg:max-w-lg px-4 py-2 rounded-2xl animate-fade-in ${msg.role === 'user' ? 'bg-gradient-to-br from-blue-600 to-blue-500 text-white rounded-br-none' : 'bg-slate-600 dark:bg-slate-700 text-slate-200 dark:text-slate-200 rounded-bl-none'}`}>
                                    <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                                    </div>
                                </div>
                            ))}
                            {isAiTyping && <div className="flex justify-start"><Spinner /></div>}
                        </div>
                         <div className="p-4 border-t border-slate-600 dark:border-slate-700/50 bg-slate-800 dark:bg-slate-900">
                             <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                                <div className="relative flex-grow">
                                    <input
                                        type="text"
                                        value={userInput}
                                        onChange={(e) => setUserInput(e.target.value)}
                                        placeholder={isListening ? t('chat_voice_listening') : t('analyzer_placeholder')}
                                        disabled={isAiTyping || isListening}
                                        className="flex-1 block w-full px-4 py-2 bg-slate-700 dark:bg-slate-800 border border-slate-500 dark:border-slate-700 rounded-full shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-100"
                                    />
                                    {SpeechRecognition && (
                                        <button type="button" onClick={toggleListening} title={t('chat_voice_start')} className={`absolute inset-y-0 right-0 flex items-center pr-3 ${isListening ? 'text-red-500' : 'text-slate-400 hover:text-blue-500'}`}>
                                            <MicrophoneIcon className="w-5 h-5"/>
                                        </button>
                                    )}
                                </div>
                                <button type="submit" disabled={isAiTyping || !userInput.trim()} className="p-2 rounded-full text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-400">
                                    <PaperAirplaneIcon className="w-5 h-5"/>
                                </button>
                            </form>
                         </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default React.memo(DocumentAnalyzerComponent);