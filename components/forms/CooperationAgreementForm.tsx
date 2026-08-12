


import React, { useState } from 'react';
import type { CooperationAgreementFormData, Party, UserProfileData, Contractor } from '../../types.ts';
import { FormSection, TextInput, TextArea } from './FormControls.tsx';
import { PartyMenu } from './PartyMenu.tsx';
import { useI18n } from '../../hooks/useI18n.ts';

interface CooperationAgreementFormProps {
    onSubmit: (formData: CooperationAgreementFormData) => void;
    isLoading: boolean;
    price: number;
    userProfile: Partial<UserProfileData>;
    contractors: Contractor[];
    isFree: boolean;
}

const CooperationAgreementFormComponent: React.FC<CooperationAgreementFormProps> = ({ onSubmit, isLoading, price, userProfile, contractors, isFree }) => {
    const { t } = useI18n();
    const [menuForParty, setMenuForParty] = useState<number | null>(null);
    const [errors, setErrors] = useState<any>({});
    const [formData, setFormData] = useState<CooperationAgreementFormData>({
        doc_type: "cooperation_agreement_ge",
        language: "ka",
        parties: [
            { role: "client", full_name: "", address: "" },
            { role: "provider", full_name: "", address: "" },
        ],
        service_description: "",
        deliverables: "",
        terms: {
            start_date: "",
            end_date: "",
            payment_amount_gel: "",
            payment_terms: "ინვოისის წარდგენიდან 5 სამუშაო დღეში",
            ip_ownership: "client",
            confidentiality: true,
            reporting_process: "",
        },
    });

    const validate = (): { newErrors: any, isValid: boolean } => {
        const newErrors: any = { parties: [{}, {}], terms: {} };
        let isValid = true;
        const checkRequired = (val: string | number) => val !== null && val !== undefined && String(val).trim() !== '';

        if (!checkRequired(formData.parties[0].full_name)) { newErrors.parties[0].full_name = t('validation_required'); isValid = false; }
        if (!checkRequired(formData.parties[0].address)) { newErrors.parties[0].address = t('validation_required'); isValid = false; }
        if (!checkRequired(formData.parties[1].full_name)) { newErrors.parties[1].full_name = t('validation_required'); isValid = false; }
        if (!checkRequired(formData.parties[1].address)) { newErrors.parties[1].address = t('validation_required'); isValid = false; }

        if (!checkRequired(formData.service_description)) { newErrors.service_description = t('validation_required'); isValid = false; }

        if (!checkRequired(formData.terms.start_date)) { newErrors.terms.start_date = t('validation_required'); isValid = false; }
        if (!checkRequired(formData.terms.end_date)) { newErrors.terms.end_date = t('validation_required'); isValid = false; }
        if (formData.terms.start_date && formData.terms.end_date && formData.terms.start_date > formData.terms.end_date) { newErrors.terms.end_date = t('validation_date_order'); isValid = false; }
        if (!checkRequired(formData.terms.payment_amount_gel)) { newErrors.terms.payment_amount_gel = t('validation_required'); isValid = false; }

        return { newErrors, isValid };
    };


    const handlePartyChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
        const newParties = [...formData.parties] as [Party, Party];
        newParties[index] = { ...newParties[index], [e.target.name]: e.target.value };
        setFormData({ ...formData, parties: newParties });
        setErrors({});
    };

     const handlePartySelect = (index: number, partyData: Partial<Party>) => {
         const newParties = [...formData.parties] as [Party, Party];
         newParties[index] = { ...newParties[index], ...partyData };
         setFormData({ ...formData, parties: newParties });
         setErrors({});
    }

    const handleTermsChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        const isCheckbox = type === 'checkbox';
        const checkedValue = (e.target as HTMLInputElement).checked;
        setFormData({ ...formData, terms: { ...formData.terms, [name]: isCheckbox ? checkedValue : value } });
        setErrors({});
    };

    const handleRootChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setErrors({});
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const { newErrors, isValid } = validate();
        if (!isValid) {
            setErrors(newErrors);
            return;
        }
        setErrors({});
        onSubmit(formData);
    };
    
    const isFormIncomplete = !formData.parties[0].full_name || !formData.parties[0].address || !formData.parties[1].full_name || !formData.parties[1].address || !formData.service_description || !formData.terms.start_date || !formData.terms.end_date || !formData.terms.payment_amount_gel;


    const hasContacts = userProfile.fullName || contractors.length > 0;
    const selectClasses = "mt-1 block w-full px-3 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition duration-200 ease-in-out text-slate-900 dark:text-slate-100";

    return (
        <form onSubmit={handleSubmit} noValidate>
            <div className="relative">
                <FormSection title={t('form_client_title')}>
                    <TextInput required label={t('form_full_name_label')} name="full_name" value={formData.parties[0].full_name} onChange={(e) => handlePartyChange(0, e)} placeholder={t('form_full_name_placeholder_company')} error={errors.parties?.[0]?.full_name} />
                    <TextInput label={t('form_id_number_company_label')} name="id_number" value={formData.parties[0].id_number ?? ''} onChange={(e) => handlePartyChange(0, e)} />
                    <TextInput required label={t('form_address_label')} name="address" value={formData.parties[0].address} onChange={(e) => handlePartyChange(0, e)} placeholder={t('form_address_placeholder')} fullWidth={true} error={errors.parties?.[0]?.address} />
                </FormSection>
                {hasContacts && (
                    <div className="absolute top-6 right-0">
                         <button type="button" onClick={() => setMenuForParty(menuForParty === 0 ? null : 0)} className="text-sm text-blue-500 dark:text-blue-400 hover:text-blue-600 dark:hover:text-blue-300 transition-colors">{t('form_fill_from_contacts')}</button>
                         {menuForParty === 0 && <PartyMenu userProfile={userProfile} contractors={contractors} onSelect={(p) => handlePartySelect(0, p)} onClose={() => setMenuForParty(null)} />}
                    </div>
                )}
            </div>

            <div className="relative">
                <FormSection title={t('form_provider_title')}>
                    <TextInput required label={t('form_full_name_label')} name="full_name" value={formData.parties[1].full_name} onChange={(e) => handlePartyChange(1, e)} placeholder={t('form_full_name_placeholder_person')} error={errors.parties?.[1]?.full_name} />
                    <TextInput label={t('form_id_number_company_label')} name="id_number" value={formData.parties[1].id_number ?? ''} onChange={(e) => handlePartyChange(1, e)} />
                    <TextInput required label={t('form_address_label')} name="address" value={formData.parties[1].address} onChange={(e) => handlePartyChange(1, e)} placeholder={t('form_address_placeholder')} fullWidth={true} error={errors.parties?.[1]?.address} />
                </FormSection>
                 {hasContacts && (
                    <div className="absolute top-6 right-0">
                         <button type="button" onClick={() => setMenuForParty(menuForParty === 1 ? null : 1)} className="text-sm text-blue-500 dark:text-blue-400 hover:text-blue-600 dark:hover:text-blue-300 transition-colors">{t('form_fill_from_contacts')}</button>
                         {menuForParty === 1 && <PartyMenu userProfile={userProfile} contractors={contractors} onSelect={(p) => handlePartySelect(1, p)} onClose={() => setMenuForParty(null)} />}
                    </div>
                )}
            </div>
            
            <FormSection title={t('form_service_details_title')}>
                <TextArea
                    required
                    label={t('form_service_desc_label')}
                    name="service_description"
                    value={formData.service_description}
                    onChange={handleRootChange}
                    placeholder={t('form_service_desc_placeholder')}
                    rows={5}
                    error={errors.service_description}
                />
                <TextArea
                    label={t('form_deliverables_label')}
                    name="deliverables"
                    value={formData.deliverables ?? ''}
                    onChange={handleRootChange}
                    placeholder={t('form_deliverables_placeholder')}
                    rows={3}
                />
            </FormSection>

            <FormSection title={t('form_terms_title')}>
                <TextInput required label={t('form_start_date_label')} name="start_date" type="date" value={formData.terms.start_date} onChange={handleTermsChange} error={errors.terms?.start_date} />
                <TextInput required label={t('form_end_date_label')} name="end_date" type="date" value={formData.terms.end_date} onChange={handleTermsChange} error={errors.terms?.end_date} />
                <TextInput required label={t('form_payment_amount_label')} name="payment_amount_gel" type="number" value={String(formData.terms.payment_amount_gel)} onChange={handleTermsChange} placeholder={t('form_payment_amount_placeholder')} error={errors.terms?.payment_amount_gel} />
                <TextInput label={t('form_payment_terms_label')} name="payment_terms" value={formData.terms.payment_terms} onChange={handleTermsChange} />
                 <TextInput 
                    label={t('form_reporting_process_label')}
                    name="reporting_process" 
                    value={formData.terms.reporting_process ?? ''} 
                    onChange={handleTermsChange} 
                    placeholder={t('form_reporting_process_placeholder')}
                />
                <div>
                    <label htmlFor="ip_ownership" className="block text-sm font-medium text-slate-700 dark:text-slate-300">{t('form_ip_ownership_label')}</label>
                    <select id="ip_ownership" name="ip_ownership" value={formData.terms.ip_ownership} onChange={handleTermsChange} className={selectClasses}>
                        <option value="client">{t('ip_ownership_client')}</option>
                        <option value="provider">{t('ip_ownership_provider')}</option>
                    </select>
                </div>
                <div className="md:col-span-2 flex items-center mt-4">
                    <input id="confidentiality" name="confidentiality" type="checkbox" checked={formData.terms.confidentiality} onChange={handleTermsChange} className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-slate-300 dark:border-slate-500 rounded bg-slate-100 dark:bg-slate-600" />
                    <label htmlFor="confidentiality" className="ml-2 block text-sm text-slate-900 dark:text-slate-200">{t('form_confidentiality_label')}</label>
                </div>
            </FormSection>

            <div className="mt-8 pt-5 border-t border-slate-200 dark:border-slate-700/50">
                <div className="flex justify-end">
                    <button type="submit" disabled={isLoading || isFormIncomplete} className="inline-flex justify-center py-2 px-6 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-400 dark:disabled:bg-blue-800 disabled:cursor-not-allowed">
                        {isLoading ? t('form_loading_text') : isFree ? t('generate_free_button') : t('payment_button', { price })}
                    </button>
                </div>
            </div>
        </form>
    );
};

export const CooperationAgreementForm = React.memo(CooperationAgreementFormComponent);