import React, { useState, useEffect } from 'react';
import { useI18n } from '../hooks/useI18n';
import { Spinner } from './Spinner';

interface CreateProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (projectName: string) => Promise<void>;
  isSaving: boolean;
}

const CreateProjectModalComponent: React.FC<CreateProjectModalProps> = ({ isOpen, onClose, onSave, isSaving }) => {
  const { t } = useI18n();
  const [projectName, setProjectName] = useState('');

  useEffect(() => {
    if (!isOpen) {
      setProjectName('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectName.trim() || isSaving) return;
    await onSave(projectName);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 transition-opacity p-4" aria-labelledby="modal-title" role="dialog" aria-modal="true">
      <div className="bg-slate-800 rounded-lg shadow-xl transform transition-all sm:max-w-lg w-full">
        <form onSubmit={handleSave}>
          <div className="px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <h3 className="text-lg leading-6 font-bold text-slate-100" id="modal-title">
              {t('create_project_modal_title')}
            </h3>
            <div className="mt-4">
              <label htmlFor="project-name" className="block text-sm font-medium text-slate-300">
                {t('project_name_label')}
              </label>
              <input
                type="text"
                id="project-name"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                placeholder={t('project_name_placeholder')}
                className="mt-1 block w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-slate-100"
                autoFocus
                disabled={isSaving}
              />
            </div>
          </div>
          <div className="bg-slate-800/50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse rounded-b-lg">
            <button
              type="submit"
              disabled={isSaving || !projectName.trim()}
              className="w-full inline-flex items-center justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm disabled:bg-blue-400 disabled:cursor-not-allowed"
            >
              {isSaving ? <Spinner size="h-5 w-5" /> : t('save_project_button')}
            </button>
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="mt-3 w-full inline-flex justify-center rounded-md border border-slate-600 shadow-sm px-4 py-2 bg-slate-700 text-base font-medium text-slate-200 hover:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:mt-0 sm:w-auto sm:text-sm"
            >
              {t('payment_modal_cancel')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export const CreateProjectModal = React.memo(CreateProjectModalComponent);