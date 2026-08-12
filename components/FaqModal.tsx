import React, { useState } from 'react';
import { useI18n } from '../hooks/useI18n';
import { XMarkIcon } from './icons/XMarkIcon';
import { ChevronDownIcon } from './icons/ChevronDownIcon';

const AccordionItem: React.FC<{ title: string; content: string }> = React.memo(({ title, content }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="border-b border-slate-200 dark:border-slate-700 last:border-b-0 py-4">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex justify-between items-center text-left"
        aria-expanded={isOpen}
      >
        <h3 className="text-md font-semibold text-slate-800 dark:text-slate-100">{title}</h3>
        <ChevronDownIcon className={`w-5 h-5 text-slate-500 transition-transform duration-300 ${isOpen ? 'transform rotate-180' : ''}`} />
      </button>
      {isOpen && (
        <div className="mt-3 text-sm text-slate-600 dark:text-slate-400 animate-fade-in">
          <p className="whitespace-pre-wrap">{content}</p>
        </div>
      )}
    </div>
  );
});


const FaqModalComponent: React.FC<{ isOpen: boolean; onClose: () => void; }> = ({ isOpen, onClose }) => {
    const { t } = useI18n();

    if (!isOpen) return null;

    const faqItems = Array.from({ length: 8 }, (_, i) => ({
        q: t(`faq_q${i + 1}_title`),
        a: t(`faq_q${i + 1}_content`),
    }));

    return (
        <div 
            className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 transition-opacity animate-fade-in" 
            aria-labelledby="faq-modal-title" 
            role="dialog" 
            aria-modal="true"
            onClick={onClose}
        >
            <div 
                className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl w-full max-w-3xl max-h-[90vh] flex flex-col"
                onClick={e => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-800 flex-shrink-0">
                    <h2 id="faq-modal-title" className="text-xl font-bold text-slate-900 dark:text-slate-100">
                        {t('faq_modal_title')}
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
                   {faqItems.map((item, index) => (
                       <AccordionItem key={index} title={item.q} content={item.a} />
                   ))}
                </div>
            </div>
        </div>
    );
};

export const FaqModal = React.memo(FaqModalComponent);