import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth.tsx';
import { useI18n } from '../hooks/useI18n.ts';
import { Spinner } from './Spinner.tsx';
import { DocumentIcon } from './icons/DocumentIcon.tsx';
import { XMarkIcon } from './icons/XMarkIcon.tsx';
import { GoogleIcon } from './icons/GoogleIcon.tsx';
import { FacebookIcon } from './icons/FacebookIcon.tsx';

interface AuthProps {
    onLoginSuccess: () => void;
    onClose: () => void;
}

type AuthMode = 'login' | 'signup';

const AuthComponent: React.FC<AuthProps> = ({ onLoginSuccess, onClose }) => {
    const { t } = useI18n();
    const { login, signup, loginWithGoogle, loginWithFacebook } = useAuth();
    const [mode, setMode] = useState<AuthMode>('login');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);
        try {
            if (mode === 'login') {
                await login(email, password);
            } else {
                await signup(email, password);
            }
            onLoginSuccess();
        } catch (err: unknown) {
            let message = 'An unknown error occurred.';
            if (err instanceof Error) {
                message = err.message;
            } else if (typeof err === 'object' && err !== null && 'message' in err) {
                message = (err as { message: string }).message;
            }
            setError(message);
        } finally {
            setIsLoading(false);
        }
    };

    const handleGoogleLogin = async () => {
        setIsLoading(true);
        setError(null);
        try {
            await loginWithGoogle();
            onLoginSuccess();
        } catch (err: unknown) {
            let message = 'An unknown error occurred.';
            if (err instanceof Error) {
                message = err.message;
            } else if (typeof err === 'object' && err !== null && 'message' in err) {
                message = (err as { message: string }).message;
            }
            setError(message);
        } finally {
            setIsLoading(false);
        }
    };

    const handleFacebookLogin = async () => {
        setIsLoading(true);
        setError(null);
        try {
            await loginWithFacebook();
            onLoginSuccess();
        } catch (err: unknown) {
            let message = 'An unknown error occurred.';
            if (err instanceof Error) {
                message = err.message;
            } else if (typeof err === 'object' && err !== null && 'message' in err) {
                message = (err as { message: string }).message;
            }
            setError(message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl transform transition-all sm:max-w-sm w-full m-4 animate-scale-in" onClick={e => e.stopPropagation()}>
            <div className="relative p-6">
                <button onClick={onClose} className="absolute top-3 right-3 p-1 rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-slate-900">
                    <span className="sr-only">{t('close_button')}</span>
                    <XMarkIcon className="w-5 h-5" />
                </button>
                <div className="flex flex-col items-center">
                    <DocumentIcon className="w-10 h-10 text-blue-600 dark:text-blue-500 mb-2" />
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-1">{mode === 'login' ? t('auth_login_title') : t('auth_signup_title')}</h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">{t('auth_subtitle')}</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    {error && <div className="p-3 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded-md text-sm">{error}</div>}
                    <div>
                        <label htmlFor="email" className="sr-only">{t('auth_email_placeholder')}</label>
                        <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={t('auth_email_placeholder')} required className="w-full px-4 py-2 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    </div>
                    <div>
                        <label htmlFor="password" className="sr-only">{t('auth_password_placeholder')}</label>
                        <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder={t('auth_password_placeholder')} required className="w-full px-4 py-2 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    </div>
                    <button type="submit" disabled={isLoading} className="w-full inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-400 dark:disabled:bg-blue-800 disabled:cursor-not-allowed">
                        {isLoading ? <Spinner size="h-5 w-5" /> : (mode === 'login' ? t('auth_login_button') : t('auth_signup_button'))}
                    </button>
                </form>

                <div className="relative my-6">
                    <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-300 dark:border-slate-600"></div></div>
                    <div className="relative flex justify-center text-sm"><span className="px-2 bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400">{t('auth_or_continue_with')}</span></div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <button onClick={handleGoogleLogin} disabled={isLoading} className="inline-flex items-center justify-center w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm bg-white dark:bg-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-600">
                        <GoogleIcon className="w-5 h-5 mr-2" /> Google
                    </button>
                    <button onClick={handleFacebookLogin} disabled={isLoading} className="inline-flex items-center justify-center w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm bg-white dark:bg-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-600">
                        <FacebookIcon className="w-5 h-5 mr-2" /> Facebook
                    </button>
                </div>

                <div className="mt-6 text-center text-sm">
                    <button onClick={() => setMode(mode === 'login' ? 'signup' : 'login')} className="font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300">
                        {mode === 'login' ? t('auth_switch_to_signup') : t('auth_switch_to_login')}
                    </button>
                </div>
            </div>
        </div>
    );
};

export const Auth = React.memo(AuthComponent);
