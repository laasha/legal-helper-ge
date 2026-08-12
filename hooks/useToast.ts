import { useState, useCallback } from 'react';
import type { ToastMessage } from '../types.ts';

let toastId = 0;

export const useToast = () => {
    const [toasts, setToasts] = useState<ToastMessage[]>([]);

    const showToast = useCallback((message: string, type: 'success' | 'error' = 'success', duration = 3000) => {
        const id = toastId++;
        setToasts(currentToasts => [...currentToasts, { id, message, type }]);

        setTimeout(() => {
            setToasts(currentToasts => currentToasts.filter(toast => toast.id !== id));
        }, duration);
    }, []);
    
    const removeToast = useCallback((id: number) => {
        setToasts(currentToasts => currentToasts.filter(toast => toast.id !== id));
    }, []);

    return { toasts, showToast, removeToast };
};