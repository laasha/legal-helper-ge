import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { GoogleGenAI, Chat } from "@google/genai";
import { useI18n } from '../hooks/useI18n.ts';
import type { SupportedDocType, ChatMessage, UserProfileData } from '../types.ts';
import { PaperAirplaneIcon } from './icons/PaperAirplaneIcon.tsx';
import { MicrophoneIcon } from './icons/MicrophoneIcon.tsx';
import { DocumentIcon } from './icons/DocumentIcon.tsx';

interface ChatInterfaceProps {
    docType: SupportedDocType;
    initialQuestion: string;
    onComplete: (chatHistory: ChatMessage[]) => void;
    isProcessing: boolean;
    userProfile: Partial<UserProfileData>;
}

const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_API_KEY });

interface SpeechRecognitionEvent extends Event {
    results: {
        [key: number]: {
            [key: number]: {
                transcript: string;
            };
        };
    };
}

interface SpeechRecognitionErrorEvent extends Event {
    error: string;
}

// Extend Window interface to include SpeechRecognition
declare global {
    interface Window {
        SpeechRecognition: any;
        webkitSpeechRecognition: any;
    }
}

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

const ChatInterfaceComponent: React.FC<ChatInterfaceProps> = ({ docType, initialQuestion, onComplete, isProcessing, userProfile }) => {
    const { t, language } = useI18n();
    const [chat, setChat] = useState<Chat | null>(null);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [userInput, setUserInput] = useState('');
    const [isAiTyping, setIsAiTyping] = useState(true);
    const [isComplete, setIsComplete] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const recognitionRef = useRef<any>(null);
    const chatContainerRef = useRef<HTMLDivElement>(null);
    const END_PHRASE = t('chat_end_phrase');

    useEffect(() => {
        if (SpeechRecognition) {
            recognitionRef.current = new SpeechRecognition();
            recognitionRef.current.continuous = false;
            recognitionRef.current.lang = language;
            recognitionRef.current.interimResults = false;

            recognitionRef.current.onresult = (event: SpeechRecognitionEvent) => {
                const transcript = event.results[0][0].transcript;
                setUserInput(transcript);
                setIsListening(false);
            };
            recognitionRef.current.onerror = (event: SpeechRecognitionErrorEvent) => {
                console.error("Speech recognition error", event.error);
                setIsListening(false);
            };
            recognitionRef.current.onend = () => {
                setIsListening(false);
            };
        }

        return () => {
            if (recognitionRef.current) {
                recognitionRef.current.abort();
            }
        };
    }, [language]);


    useEffect(() => {
        const initChat = async () => {
            setIsAiTyping(true);
            setMessages([]);
            setIsComplete(false);

            const chatSystemInstruction = t('gemini_chat_assistant_instruction');

            const chatSession = ai.chats.create({
                model: 'gemini-2.5-flash',
                config: { systemInstruction: chatSystemInstruction },
            });
            setChat(chatSession);

            const profileContext = Object.keys(userProfile).length > 0
                ? `Here is the user's profile data, use it to ask smarter questions: ${JSON.stringify(userProfile)}.`
                : '';

            const firstMessage = `${profileContext} Start the conversation for doc_type "${docType}" with this question: "${initialQuestion}"`;
            try {
                const response = await chatSession.sendMessage({ message: firstMessage });
                if (isMounted) {
                    const initialMessage: ChatMessage = { role: 'model', content: response.text.trim() };
                    setMessages([initialMessage]);
                    setIsAiTyping(false);
                }
            } catch (error) {
                console.error("Error initializing chat:", error);
                if (isMounted) {
                    setIsAiTyping(false);
                }
            }
        };

        let isMounted = true;
        initChat();

        return () => {
            isMounted = false;
        };
    }, [docType, initialQuestion, userProfile, t, language]);

    useEffect(() => {
        chatContainerRef.current?.scrollTo({ top: chatContainerRef.current.scrollHeight, behavior: 'smooth' });
    }, [messages, isAiTyping]);

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!userInput.trim() || !chat || isAiTyping || isComplete) return;

        const userMessage: ChatMessage = { role: 'user', content: userInput };
        setMessages(prev => [...prev, userMessage]);
        setUserInput('');
        setIsAiTyping(true);

        try {
            const result = await chat.sendMessage({ message: userInput });
            const aiResponse = result.text.trim();

            if (aiResponse === END_PHRASE) {
                setIsComplete(true);
            }

            const modelMessage: ChatMessage = { role: 'model', content: aiResponse };
            setMessages(prev => [...prev, modelMessage]);

        } catch (error) {
            console.error("Error sending message:", error);
            const errorMessage: ChatMessage = { role: 'model', content: t('error_chat_send') };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsAiTyping(false);
        }
    };

    const handleGenerate = () => {
        const history = messages.filter(m => m.role === 'user' || (m.role === 'model' && m.content !== END_PHRASE));
        onComplete(history);
    }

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
        <div className="flex flex-col h-[calc(100vh-14rem)] md:h-[600px] border border-slate-600 dark:border-slate-700/50 rounded-lg overflow-hidden shadow-lg bg-slate-800/30 backdrop-blur-sm">
            <div ref={chatContainerRef} className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-700/50 dark:bg-slate-800/50 scroll-smooth">
                {messages.map((msg, index) => (
                    <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ duration: 0.3 }}
                        className={`flex items-end gap-2 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                        {msg.role === 'model' && (
                            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-900/50 flex items-center justify-center">
                                <DocumentIcon className="w-5 h-5 text-blue-400" />
                            </div>
                        )}
                        <div className={`max-w-[85%] md:max-w-md lg:max-w-lg px-4 py-2 rounded-2xl shadow-sm ${msg.role === 'user' ? 'bg-gradient-to-br from-blue-600 to-blue-500 text-white rounded-br-none' : 'bg-slate-600 dark:bg-slate-700 text-slate-200 dark:text-slate-200 rounded-bl-none'}`}>
                            <p className="text-sm whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                        </div>
                    </motion.div>
                ))}
                {isAiTyping && (
                    <div className="flex items-end gap-2 justify-start" role="status" aria-live="polite">
                        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-900/50 flex items-center justify-center">
                            <DocumentIcon className="w-5 h-5 text-blue-400" />
                        </div>
                        <div className="max-w-xs px-4 py-3 rounded-2xl bg-slate-600 dark:bg-slate-700 rounded-bl-none">
                            <div className="flex items-center space-x-1">
                                <span className="h-1.5 w-1.5 bg-slate-400 rounded-full animate-pulse [animation-delay:-0.3s]"></span>
                                <span className="h-1.5 w-1.5 bg-slate-400 rounded-full animate-pulse [animation-delay:-0.15s]"></span>
                                <span className="h-1.5 w-1.5 bg-slate-400 rounded-full animate-pulse"></span>
                            </div>
                        </div>
                    </div>
                )}
            </div>
            <div className="p-4 border-t border-slate-600 dark:border-slate-700/50 bg-slate-800 dark:bg-slate-900">
                {isComplete ? (
                    <button
                        onClick={handleGenerate}
                        disabled={isProcessing}
                        className="w-full inline-flex justify-center py-3 px-6 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-400 dark:disabled:bg-blue-800 disabled:cursor-not-allowed transition-colors"
                    >
                        {t('chat_generate_button')}
                    </button>
                ) : (
                    <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                        <div className="relative flex-grow">
                            <label htmlFor="chat-input" className="sr-only">{t('chat_input_label')}</label>
                            <input
                                type="text"
                                id="chat-input"
                                value={userInput}
                                onChange={(e) => setUserInput(e.target.value)}
                                placeholder={isListening ? t('chat_voice_listening') : t('chat_placeholder')}
                                disabled={isAiTyping || isListening}
                                className="flex-1 block w-full px-4 py-2 bg-slate-700 dark:bg-slate-800 border border-slate-500 dark:border-slate-700 rounded-full shadow-sm placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 sm:text-sm disabled:opacity-60 text-slate-100"
                                autoComplete="off"
                            />
                            {SpeechRecognition && (
                                <button
                                    type="button"
                                    onClick={toggleListening}
                                    aria-label={t('chat_voice_start')}
                                    className={`absolute inset-y-0 right-0 flex items-center pr-3 ${isListening ? 'text-red-500' : 'text-slate-400 hover:text-blue-500'}`}
                                >
                                    <MicrophoneIcon className="w-5 h-5" />
                                </button>
                            )}
                        </div>
                        <button type="submit" disabled={isAiTyping || !userInput.trim()} className="p-2 rounded-full text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-400 dark:disabled:bg-blue-800 disabled:cursor-not-allowed">
                            <PaperAirplaneIcon className="w-5 h-5" />
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
};

export const ChatInterface = React.memo(ChatInterfaceComponent);