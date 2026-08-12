import React, { createContext, useState, useEffect, useContext, useCallback } from 'react';
import type { Language } from '../types.ts';

interface I18nContextType {
    language: Language;
    setLanguage: (lang: Language) => void;
    t: (key: string, replacements?: Record<string, string | number>) => string;
}

const I18nContext = createContext<I18nContextType | undefined>(undefined);

const translations: Record<Language, any> = {
    ka: null,
    en: null,
};

// Simple utility to get nested values from an object using a dot-notation key
const getNestedValue = (obj: any, key: string): string => {
    return key.split('.').reduce((acc, part) => acc && acc[part], obj);
};


export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [language, setLanguageState] = useState<Language>('ka');
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        const storedLang = localStorage.getItem('language') as Language | null;
        const browserLang = navigator.language.split('-')[0];
        const initialLang = storedLang || (browserLang === 'ka' ? 'ka' : 'en');
        setLanguageState(initialLang);
    }, []);

    useEffect(() => {
        const loadTranslations = async () => {
            if (!translations[language]) {
                try {
                    const response = await fetch(`/i18n/${language}.json`);
                    if (!response.ok) throw new Error('Failed to load translations');
                    translations[language] = await response.json();
                } catch (error) {
                    console.error(`Could not load translations for ${language}:`, error);
                    // Fallback to English if Georgian fails
                    if (language !== 'en') {
                         setLanguageState('en');
                    }
                    return;
                }
            }
            setIsLoaded(true);
        };
        loadTranslations();
    }, [language]);

    const setLanguage = useCallback((lang: Language) => {
        localStorage.setItem('language', lang);
        document.documentElement.lang = lang;
        setLanguageState(lang);
    }, []);

    const t = useCallback((key: string, replacements: Record<string, string | number> = {}): string => {
        if (!isLoaded || !translations[language]) {
            return key; // Return key as fallback
        }
        let translation = getNestedValue(translations[language], key) || key;
        
        Object.keys(replacements).forEach(placeholder => {
            const regex = new RegExp(`{${placeholder}}`, 'g');
            translation = translation.replace(regex, String(replacements[placeholder]));
        });

        return translation;
    }, [language, isLoaded]);

    if (!isLoaded) {
        return null; // or a loading spinner
    }

    const value = { language, setLanguage, t };

    return React.createElement(I18nContext.Provider, { value }, children);
};

export const useI18n = (): I18nContextType => {
    const context = useContext(I18nContext);
    if (context === undefined) {
        throw new Error('useI18n must be used within an I18nProvider');
    }
    return context;
};