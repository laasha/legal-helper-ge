import React, { useState, useEffect } from 'react';
import { useI18n } from '../hooks/useI18n';
import { Spinner } from './Spinner';
import type { SavedDocument, Project } from '../types';
import { FolderArrowRightIcon } from './icons/FolderArrowRightIcon';

interface MoveDocumentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (destinationProjectId: string) => void;
  isMoving: boolean;
  document: SavedDocument | null;
  projects: Project[];
}

const MoveDocumentModalComponent: React.FC<MoveDocumentModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  isMoving,
  document,
  projects,
}) => {
  const { t } = useI18n();
  const [destinationProjectId, setDestinationProjectId] = useState('');

  const availableProjects = projects.filter(p => p.id !== document?.projectId);

  useEffect(() => {
    if (isOpen) {
      // Reset destination when modal opens and pre-select if possible
      setDestinationProjectId(availableProjects.length > 0 ? availableProjects[0].id : '');
    }
  }, [isOpen, document, projects]);


  if (!isOpen || !document) return null;

  const handleConfirm = () => {
    if (destinationProjectId && !isMoving) {
      onConfirm(destinationProjectId);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 transition-opacity p-4"
      aria-labelledby="modal-title"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-slate-800 rounded-lg shadow-xl transform transition-all sm:max-w-lg w-full">
        <div className="px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
          <div className="sm:flex sm:items-start">
            <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-blue-900/30 sm:mx-0 sm:h-10 sm:w-10">
              <FolderArrowRightIcon className="h-6 w-6 text-blue-400" aria-hidden="true" />
            </div>
            <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
              <h3 className="text-lg leading-6 font-bold text-slate-100" id="modal-title">
                {t('move_doc_modal_title')}
              </h3>
              <div className="mt-2">
                <p className="text-sm text-slate-400">
                  {t('move_doc_modal_desc', { docTitle: document.title })}
                </p>
              </div>
              <div className="mt-4">
                <label htmlFor="project-select" className="block text-sm font-medium text-slate-300">
                  {t('move_doc_select_project_label')}
                </label>
                <select
                  id="project-select"
                  value={destinationProjectId}
                  onChange={(e) => setDestinationProjectId(e.target.value)}
                  disabled={isMoving || availableProjects.length === 0}
                  className="mt-1 block w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-slate-100"
                >
                  {availableProjects.length > 0 ? (
                    availableProjects.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))
                  ) : (
                    <option disabled>No other projects available</option>
                  )}
                </select>
              </div>
            </div>
          </div>
        </div>
        <div className="bg-slate-800/50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse rounded-b-lg">
          <button
            type="button"
            onClick={handleConfirm}
            disabled={isMoving || !destinationProjectId}
            className="w-full inline-flex items-center justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm disabled:bg-blue-400 disabled:cursor-not-allowed"
          >
            {isMoving ? <Spinner size="h-5 w-5" /> : t('move_doc_confirm_button')}
          </button>
          <button
            type="button"
            onClick={onClose}
            disabled={isMoving}
            className="mt-3 w-full inline-flex justify-center rounded-md border border-slate-600 shadow-sm px-4 py-2 bg-slate-700 text-base font-medium text-slate-200 hover:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:mt-0 sm:w-auto sm:text-sm"
          >
            {t('payment_modal_cancel')}
          </button>
        </div>
      </div>
    </div>
  );
};

export const MoveDocumentModal = React.memo(MoveDocumentModalComponent);