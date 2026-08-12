import React from 'react';
import { useI18n } from '../hooks/useI18n';
import { XMarkIcon } from './icons/XMarkIcon';
import type { LegalModalContent } from '../types';

interface LegalModalProps {
  isOpen: boolean;
  onClose: () => void;
  content: LegalModalContent | null;
}

const LegalSection = React.memo(({ title, content }: { title: string; content: string }) => (
    <div>
        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-2">{title}</h3>
        <p className="text-sm text-slate-600 dark:text-slate-400 whitespace-pre-wrap">{content.replace(/\\n/g, '\n')}</p>
    </div>
));

const LegalModalComponent: React.FC<LegalModalProps> = ({ isOpen, onClose, content }) => {
    const { t } = useI18n();

    if (!isOpen || !content) return null;

    const renderContent = () => {
        if (content === 'terms') {
            return (
                <div className="space-y-6">
                    <LegalSection title={t('terms_section_1_title')} content={t('terms_section_1_content')} />
                    <LegalSection title={t('terms_section_2_title')} content={t('terms_section_2_content')} />
                    <LegalSection title={t('terms_section_3_title')} content={t('terms_section_3_content')} />
                    <LegalSection title={t('terms_section_4_title')} content={t('terms_section_4_content')} />
                    <LegalSection title={t('terms_section_5_title')} content={t('terms_section_5_content')} />
                </div>
            );
        }
        if (content === 'privacy') {
             return (
                <div className="space-y-6">
                    <LegalSection title={t('privacy_intro_title')} content={t('privacy_intro_content')} />
                    <LegalSection title={t('privacy_data_collected_title')} content={t('privacy_data_collected_content')} />
                    <LegalSection title={t('privacy_data_use_title')} content={t('privacy_data_use_content')} />
                    <LegalSection title={t('privacy_data_sharing_title')} content={t('privacy_data_sharing_content')} />
                    <LegalSection title={t('privacy_data_security_title')} content={t('privacy_data_security_content')} />
                    <LegalSection title={t('privacy_user_rights_title')} content={t('privacy_user_rights_content')} />
                    <LegalSection title={t('privacy_policy_changes_title')} content={t('privacy_policy_changes_content')} />
                    <LegalSection title={t('privacy_contact_title')} content={t('privacy_contact_content')} />
                </div>
            );
        }
        return null;
    }

    const title = content === 'terms' ? t('terms_of_service_title') : t('privacy_policy_title');

    return (
        <div 
            className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 transition-opacity" 
            aria-labelledby="legal-modal-title" 
            role="dialog" 
            aria-modal="true"
            onClick={onClose}
        >
            <div 
                className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col"
                onClick={e => e.stopPropagation()} // Prevent closing when clicking inside
            >
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-800 flex-shrink-0">
                    <h2 id="legal-modal-title" className="text-xl font-bold text-slate-900 dark:text-slate-100">
                        {title}
                    </h2>
                    <button
                        type="button"
                        onClick={onClose}
                        className="p-2 rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 focus:outline-none"
                    >
                        <XMarkIcon className="w-6 h-6" />
                    </button>
                </div>

                {/* Content */}
                <div className="overflow-y-auto p-6">
                   {renderContent()}
                </div>

                 {/* Footer */}
                <div className="p-4 border-t border-slate-200 dark:border-slate-800 flex-shrink-0 text-right">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};

export const LegalModal = React.memo(LegalModalComponent);