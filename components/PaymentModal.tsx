import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Spinner } from './Spinner.tsx';
import { useI18n } from '../hooks/useI18n.ts';
import { CreditCardIcon } from './icons/CreditCardIcon.tsx';
import { ShieldCheckIcon } from './icons/ShieldCheckIcon.tsx';


interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  price: number;
  isProcessing: boolean;
  onOpenTerms: () => void;
}

const PaymentModalComponent: React.FC<PaymentModalProps> = ({ isOpen, onClose, onConfirm, price, isProcessing, onOpenTerms }) => {
  const { t } = useI18n();
  const [isAgreed, setIsAgreed] = useState(false);
  const [card, setCard] = useState({ number: '', name: '', expiry: '', cvc: '' });
  const [formError, setFormError] = useState('');

  const isFormValid = card.number.replace(/\s/g, '').length === 16 && card.expiry.length === 5 && card.cvc.length === 3 && card.name.trim().length > 2;

  useEffect(() => {
    if (!isOpen) {
      setIsAgreed(false);
      setCard({ number: '', name: '', expiry: '', cvc: '' });
      setFormError('');
    }
  }, [isOpen]);

  const handleConfirmClick = () => {
    if (!isFormValid) {
      setFormError(t('payment_card_error_incomplete'));
      return;
    }
    setFormError('');
    onConfirm();
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    let formattedValue = value;
    if (name === 'number') {
      formattedValue = value.replace(/\D/g, '').substring(0, 16).replace(/(.{4})/g, '$1 ').trim();
    } else if (name === 'expiry') {
      formattedValue = value.replace(/\D/g, '').substring(0, 4).replace(/(.{2})/, '$1/').trim();
      if (formattedValue.length === 2 && !value.includes('/')) {
        formattedValue += '/';
      }
    } else if (name === 'cvc') {
      formattedValue = value.replace(/\D/g, '').substring(0, 3);
    }
    setCard(prev => ({ ...prev, [name]: formattedValue }));
  };



  const inputBaseClasses = "mt-1 block w-full px-3 py-2 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-slate-800 dark:text-slate-100 transition-all duration-200";

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" aria-labelledby="modal-title" role="dialog" aria-modal="true">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", duration: 0.5, bounce: 0.3 }}
            className="relative bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden"
          >
            <div className="px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
              <div className="text-center">
                <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100" id="modal-title">
                  {t('payment_modal_title')}
                </h3>
              </div>

              <div className="mt-6 perspective-1000">
                <motion.div
                  initial={{ rotateY: 90, opacity: 0 }}
                  animate={{ rotateY: 0, opacity: 1 }}
                  transition={{ delay: 0.2, duration: 0.6 }}
                  className="relative bg-gradient-to-br from-blue-600 to-indigo-700 rounded-xl p-6 text-white shadow-xl w-full max-w-sm mx-auto h-52 flex flex-col justify-between border border-white/10"
                >
                  <div className="absolute top-0 right-0 p-4 opacity-20">
                    <svg className="w-24 h-24" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z" /></svg>
                  </div>
                  <div className="flex justify-between items-start z-10">
                    <span className="text-lg font-semibold tracking-wider">Legal Helper</span>
                    <CreditCardIcon className="w-8 h-8 text-white/80" />
                  </div>
                  <div className="font-mono tracking-widest text-2xl z-10 drop-shadow-md">
                    {card.number || '•••• •••• •••• ••••'}
                  </div>
                  <div className="flex justify-between items-end font-mono text-sm uppercase z-10 text-blue-100">
                    <div className="flex flex-col">
                      <span className="text-[10px] text-blue-200">Card Holder</span>
                      <span>{card.name || t('payment_card_name_placeholder')}</span>
                    </div>
                    <div className="flex flex-col items-end">
                      <span className="text-[10px] text-blue-200">Expires</span>
                      <span>{card.expiry || 'MM/YY'}</span>
                    </div>
                  </div>
                </motion.div>
              </div>


              <div className="mt-8 space-y-5">
                <div>
                  <label htmlFor="card-number" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">{t('payment_card_number')}</label>
                  <div className="relative">
                    <input type="tel" name="number" id="card-number" value={card.number} onChange={handleInputChange} className={`${inputBaseClasses} pl-10`} maxLength={19} placeholder="0000 0000 0000 0000" />
                    <CreditCardIcon className="absolute left-3 top-2.5 w-5 h-5 text-slate-400" />
                  </div>
                </div>
                <div>
                  <label htmlFor="card-name" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">{t('payment_card_name')}</label>
                  <input type="text" name="name" id="card-name" value={card.name} onChange={handleInputChange} className={inputBaseClasses} placeholder={t('payment_card_name_placeholder')} />
                </div>

                <div className="grid grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="card-expiry" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">{t('payment_card_expiry')}</label>
                    <input type="tel" name="expiry" id="card-expiry" value={card.expiry} onChange={handleInputChange} className={inputBaseClasses} placeholder={t('payment_card_placeholder_mm_yy')} />
                  </div>
                  <div>
                    <label htmlFor="card-cvc" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">{t('payment_card_cvc')}</label>
                    <div className="relative">
                      <input type="tel" name="cvc" id="card-cvc" value={card.cvc} onChange={handleInputChange} className={`${inputBaseClasses} pl-10`} placeholder="123" />
                      <ShieldCheckIcon className="absolute left-3 top-2.5 w-5 h-5 text-slate-400" />
                    </div>
                  </div>
                </div>
              </div>

              <AnimatePresence>
                {formError && (
                  <motion.p
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-3 text-sm text-red-500 dark:text-red-400 text-center font-medium"
                  >
                    {formError}
                  </motion.p>
                )}
              </AnimatePresence>

              <div className="mt-6 flex items-center justify-center">
                <input
                  id="agreement"
                  name="agreement"
                  type="checkbox"
                  checked={isAgreed}
                  onChange={(e) => setIsAgreed(e.target.checked)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-slate-300 rounded cursor-pointer"
                />
                <label htmlFor="agreement" className="ml-2 block text-sm text-slate-600 dark:text-slate-400">
                  {t('payment_modal_agreement_part1')}
                  <button onClick={onOpenTerms} className="font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300 underline ml-1">{t('terms_of_service_title')}</button>
                  {t('payment_modal_agreement_part2')}
                </label>
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/50 px-4 py-4 sm:px-6 sm:flex sm:flex-row-reverse border-t border-slate-100 dark:border-slate-700/50">
              <button
                type="button"
                onClick={handleConfirmClick}
                disabled={isProcessing || !isAgreed || !isFormValid}
                className="w-full inline-flex items-center justify-center rounded-lg border border-transparent shadow-lg px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-base font-medium text-white hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed transition-all transform active:scale-95"
              >
                {isProcessing ? <Spinner size="h-5 w-5" /> : (
                  <>
                    <CreditCardIcon className="w-5 h-5 mr-2 -ml-1" />
                    {t('payment_button', { price })}
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={onClose}
                disabled={isProcessing}
                className="mt-3 w-full inline-flex justify-center rounded-lg border border-slate-300 dark:border-slate-600 shadow-sm px-4 py-2.5 bg-white dark:bg-slate-700 text-base font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:mt-0 sm:w-auto sm:text-sm transition-colors"
              >
                {t('payment_modal_cancel')}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export const PaymentModal = React.memo(PaymentModalComponent);