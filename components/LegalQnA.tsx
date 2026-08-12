import React, { useState, useRef, useEffect } from 'react';
import { useI18n } from '../hooks/useI18n.ts';
import { askGeneralQuestion } from '../services/geminiService.ts';
import type { QnAResponse, UserProfileData } from '../types.ts';
import { PaperAirplaneIcon } from './icons/PaperAirplaneIcon.tsx';
import { MicrophoneIcon } from './icons/MicrophoneIcon.tsx';
import { Spinner } from './Spinner.tsx';
import { LinkIcon } from './icons/LinkIcon.tsx';

interface QnAMessage {
    id: number;
    role: 'user' | 'model';
    text: string;
    sources?: QnAResponse['sources'];
}

const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

interface LegalQnAProps {
    userProfile: Partial<UserProfileData>; // For future context
}

const LegalQnAComponent: React.FC<LegalQnAProps> = ({ userProfile }) => {
    const { t, language } = useI18n();
    const [messages, setMessages] = useState<QnAMessage[]>([]);
    const [userInput, setUserInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const recognitionRef = useRef<any>(null);
    const chatContainerRef = useRef<HTMLDivElement>(null);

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


    useEffect(() => {
        chatContainerRef.current?.scrollTo({ top: chatContainerRef.current.scrollHeight, behavior: 'smooth' });
    }, [messages, isLoading]);

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!userInput.trim() || isLoading) return;

        const newUserMessage: QnAMessage = { id: Date.now(), role: 'user', text: userInput };
        setMessages(prev => [...prev, newUserMessage]);
        setUserInput('');
        setIsLoading(true);

        try {
            const systemInstruction = t('gemini_qna_instruction');
            const aiResponse = await askGeneralQuestion(userInput, systemInstruction);
            const newModelMessage: QnAMessage = {
                id: Date.now() + 1,
                role: 'model',
                text: aiResponse.text,
                sources: aiResponse.sources,
            };
            setMessages(prev => [...prev, newModelMessage]);
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'An error occurred';
            const newErrorMessage: QnAMessage = { id: Date.now() + 1, role: 'model', text: errorMessage };
            setMessages(prev => [...prev, newErrorMessage]);
        } finally {
            setIsLoading(false);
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
        <div className="flex flex-col h-[60vh] max-h-[700px] border border-slate-600 dark:border-slate-700/50 rounded-lg overflow-hidden">
            <div ref={chatContainerRef} className="flex-1 p-4 overflow-y-auto space-y-6 bg-slate-700/50 dark:bg-slate-800/50">
                {messages.map((msg) => (
                     <div key={msg.id} className={`flex w-full animate-fade-in ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        {msg.role === 'user' ? (
                            <div className="max-w-xs md:max-w-md lg:max-w-lg px-4 py-2 rounded-2xl bg-gradient-to-br from-blue-600 to-blue-500 text-white rounded-br-none">
                                <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
                            </div>
                        ) : (
                            <div className="w-full max-w-2xl">
                                <div className="px-4 py-3 rounded-2xl bg-slate-600 dark:bg-slate-700/80 text-slate-200 dark:text-slate-200 rounded-bl-none border border-slate-500 dark:border-slate-700">
                                    <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
                                </div>
                                {msg.sources && msg.sources.length > 0 && (
                                     <div className="mt-3 text-xs pl-2">
                                        <h4 className="font-semibold text-slate-300 dark:text-slate-400 mb-2">{t('qna_sources_title')}</h4>
                                        <p className="text-slate-400 dark:text-slate-500 mb-2">{t('qna_sources_description')}</p>
                                        <ul className="space-y-1.5">
                                            {msg.sources.map(source => (
                                                <li key={source.uri} className="flex items-start gap-2">
                                                    <LinkIcon className="w-3 h-3 text-slate-400 mt-0.5 flex-shrink-0" />
                                                    <a href={source.uri} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline dark:text-blue-400 break-all">
                                                        {source.title || new URL(source.uri).hostname}
                                                    </a>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                ))}
                {isLoading && <div className="flex justify-start" role="status" aria-live="polite"><Spinner /></div>}
            </div>
            <div className="p-4 border-t border-slate-600 dark:border-slate-700/50 bg-slate-800 dark:bg-slate-900">
                <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                    <div className="relative flex-grow">
                        <label htmlFor="qna-input" className="sr-only">{t('qna_placeholder')}</label>
                        <input
                            type="text"
                            id="qna-input"
                            value={userInput}
                            onChange={(e) => setUserInput(e.target.value)}
                            placeholder={isListening ? t('chat_voice_listening') : t('qna_placeholder')}
                            disabled={isLoading || isListening}
                            className="flex-1 block w-full px-4 py-2 bg-slate-700 dark:bg-slate-800 border border-slate-500 dark:border-slate-700 rounded-full shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-100"
                        />
                         {SpeechRecognition && (
                            <button 
                                type="button" 
                                onClick={toggleListening} 
                                aria-label={t('chat_voice_start')}
                                className={`absolute inset-y-0 right-0 flex items-center pr-3 ${isListening ? 'text-red-500' : 'text-slate-400 hover:text-blue-500'}`}
                            >
                                <MicrophoneIcon className="w-5 h-5"/>
                            </button>
                        )}
                    </div>
                    <button type="submit" disabled={isLoading || !userInput.trim()} className="p-2 rounded-full text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-400">
                        <PaperAirplaneIcon className="w-5 h-5"/>
                    </button>
                </form>
                 <p className="text-center text-xs text-slate-400 dark:text-slate-400 mt-3 px-4">
                    {t('qna_disclaimer')}
                </p>
            </div>
        </div>
    );
};

export default React.memo(LegalQnAComponent);