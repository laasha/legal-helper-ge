import React, { useState, useEffect } from 'react';
import { useI18n } from '../hooks/useI18n';
import { Spinner } from './Spinner';

interface RequestDocumentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (requestText: string) => Promise<void>;
  isSaving: boolean;
}

const RequestDocumentModalComponent: React.FC<RequestDocumentModalProps> = ({ isOpen, onClose, onSave, isSaving }) => {
  const { t } = useI18n();
  const [requestText, setRequestText] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) {
      setRequestText('');
      setError('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestText.trim()) {
        setError(t('validation_required'));
        return;
    }
    setError('');
    if (isSaving) return;
    await onSave(requestText);
  };
  
  const hasError = !!error;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 transition-opacity p-4" aria-labelledby="modal-title" role="dialog" aria-modal="true">
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl transform transition-all sm:max-w-lg w-full">
        <form onSubmit={handleSave}>
          <div className="px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <h3 className="text-lg leading-6 font-bold text-slate-900 dark:text-slate-100" id="modal-title">
              {t('request_doc_modal_title')}
            </h3>
            <div className="mt-2">
                <p className="text-sm text-slate-500 dark:text-slate-400">{t('request_doc_modal_desc')}</p>
            </div>
            <div className="mt-4">
              <textarea
                value={requestText}
                onChange={(e) => setRequestText(e.target.value)}
                placeholder={t('request_doc_placeholder')}
                className={`mt-1 block w-full px-3 py-2 bg-slate-100 dark:bg-slate-700 border rounded-md shadow-sm focus:outline-none h-28 text-slate-900 dark:text-slate-100 ${hasError ? 'border-red-500 ring-1 ring-red-500' : 'border-slate-300 dark:border-slate-600 focus:ring-blue-500 focus:border-blue-500'}`}
                autoFocus
                disabled={isSaving}
                aria-invalid={hasError}
                aria-describedby={hasError ? "request-error" : undefined}
              />
              {hasError && <p id="request-error" className="mt-1 text-sm text-red-500 dark:text-red-400">{error}</p>}
            </div>
          </div>
          <div className="bg-slate-50 dark:bg-slate-800/50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse rounded-b-lg">
            <button
              type="submit"
              disabled={isSaving || !requestText.trim()}
              className="w-full inline-flex items-center justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm disabled:bg-blue-400 dark:disabled:bg-blue-800 disabled:cursor-not-allowed"
            >
              {isSaving ? <Spinner size="h-5 w-5" /> : t('request_doc_submit_button')}
            </button>
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="mt-3 w-full inline-flex justify-center rounded-md border border-slate-300 dark:border-slate-600 shadow-sm px-4 py-2 bg-white dark:bg-slate-700 text-base font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:mt-0 sm:w-auto sm:text-sm"
            >
              {t('payment_modal_cancel')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export const RequestDocumentModal = React.memo(RequestDocumentModalComponent);