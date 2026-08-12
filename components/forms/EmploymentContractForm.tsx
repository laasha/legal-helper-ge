
import React, { useState } from 'react';
import type { EmploymentContractFormData, Party, UserProfileData, Contractor } from '../../types';
import { FormSection, TextInput, TextArea } from './FormControls';
import { PartyMenu } from './PartyMenu';
import { useI18n } from '../../hooks/useI18n';

interface EmploymentContractFormProps {
    onSubmit: (formData: EmploymentContractFormData) => void;
    isLoading: boolean;
    price: number;
    userProfile: Partial<UserProfileData>;
    contractors: Contractor[];
    isFree: boolean;
}

const EmploymentContractFormComponent: React.FC<EmploymentContractFormProps> = ({ onSubmit, isLoading, price, userProfile, contractors, isFree }) => {
    const { t } = useI18n();
    const [menuForParty, setMenuForParty] = useState<number | null>(null);
    const [formData, setFormData] = useState<EmploymentContractFormData>({
        doc_type: "employment_contract_ge",
        language: "ka",
        parties: [
            { role: "employer", full_name: "", address: "" },
            { role: "employee", full_name: "", address: "" },
        ],
        job_details: {
            position: "",
            job_description: "",
            work_location: "",
        },
        terms: {
            start_date: "",
            contract_type: 'indefinite',
            probation_period_days: "90",
            salary_gel: "",
            salary_type: 'net',
            working_hours: "კვირაში 40 საათი",
            vacation_days_per_year: "24",
        },
    });

    const handlePartyChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
        const newParties = [...formData.parties] as [Party, Party];
        newParties[index] = { ...newParties[index], [e.target.name]: e.target.value };
        setFormData({ ...formData, parties: newParties });
    };

    const handlePartySelect = (index: number, partyData: Partial<Party>) => {
        const newParties = [...formData.parties] as [Party, Party];
        newParties[index] = { ...newParties[index], ...partyData };
        setFormData({ ...formData, parties: newParties });
    };

    const handleJobDetailsChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, job_details: { ...formData.job_details, [e.target.name]: e.target.value } });
    };
    
    const handleTermsChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        const newTerms = { ...formData.terms, [name]: value };

        if (name === 'contract_type' && value === 'indefinite') {
            delete newTerms.fixed_term_end_date;
        }

        setFormData({ ...formData, terms: newTerms });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit(formData);
    };
    
    const hasContacts = userProfile.fullName || contractors.length > 0;
    const selectClasses = "mt-1 block w-full px-3 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition duration-200 ease-in-out text-slate-900 dark:text-slate-100";

    return (
        <form onSubmit={handleSubmit}>
            <div className="relative">
                <FormSection title={t('form_employer_title')}>
                    <TextInput label={t('form_full_name_label')} name="full_name" value={formData.parties[0].full_name} onChange={(e) => handlePartyChange(0, e)} placeholder={t('form_full_name_placeholder_company')} />
                    <TextInput label={t('form_id_number_company_label')} name="id_number" value={formData.parties[0].id_number ?? ''} onChange={(e) => handlePartyChange(0, e)} />
                    <TextInput label={t('form_address_label')} name="address" value={formData.parties[0].address} onChange={(e) => handlePartyChange(0, e)} placeholder={t('form_address_placeholder')} fullWidth={true} />
                </FormSection>
                {hasContacts && (
                    <div className="absolute top-6 right-0">
                         <button type="button" onClick={() => setMenuForParty(menuForParty === 0 ? null : 0)} className="text-sm text-blue-500 dark:text-blue-400 hover:text-blue-600 dark:hover:text-blue-300 transition-colors">{t('form_fill_from_contacts')}</button>
                         {menuForParty === 0 && <PartyMenu userProfile={userProfile} contractors={contractors} onSelect={(p) => handlePartySelect(0, p)} onClose={() => setMenuForParty(null)} />}
                    </div>
                )}
            </div>

            <div className="relative">
                <FormSection title={t('form_employee_title')}>
                    <TextInput label={t('form_full_name_label')} name="full_name" value={formData.parties[1].full_name} onChange={(e) => handlePartyChange(1, e)} placeholder={t('form_full_name_placeholder_person')} />
                    <TextInput label={t('form_id_number_label')} name="id_number" value={formData.parties[1].id_number ?? ''} onChange={(e) => handlePartyChange(1, e)} />
                    <TextInput label={t('form_address_label')} name="address" value={formData.parties[1].address} onChange={(e) => handlePartyChange(1, e)} placeholder={t('form_address_placeholder')} fullWidth={true} />
                </FormSection>
                 {hasContacts && (
                    <div className="absolute top-6 right-0">
                         <button type="button" onClick={() => setMenuForParty(menuForParty === 1 ? null : 1)} className="text-sm text-blue-500 dark:text-blue-400 hover:text-blue-600 dark:hover:text-blue-300 transition-colors">{t('form_fill_from_contacts')}</button>
                         {menuForParty === 1 && <PartyMenu userProfile={userProfile} contractors={contractors} onSelect={(p) => handlePartySelect(1, p)} onClose={() => setMenuForParty(null)} />}
                    </div>
                )}
            </div>
            
            <FormSection title={t('form_job_details_title')}>
                <TextInput label={t('form_position_label')} name="position" value={formData.job_details.position} onChange={handleJobDetailsChange} placeholder={t('form_position_placeholder')} />
                <TextInput label={t('form_work_location_label')} name="work_location" value={formData.job_details.work_location} onChange={handleJobDetailsChange} placeholder={t('form_work_location_placeholder')} />
                <TextArea label={t('form_job_desc_label')} name="job_description" value={formData.job_details.job_description} onChange={handleJobDetailsChange} placeholder={t('form_job_desc_placeholder')} rows={4} fullWidth={true} />
            </FormSection>

            <FormSection title={t('form_terms_title')}>
                <TextInput label={t('form_start_date_label')} name="start_date" type="date" value={formData.terms.start_date} onChange={handleTermsChange} />
                 <div>
                    <label htmlFor="contract_type" className="block text-sm font-medium text-slate-700 dark:text-slate-300">{t('form_contract_type_label')}</label>
                    <select id="contract_type" name="contract_type" value={formData.terms.contract_type} onChange={handleTermsChange} className={selectClasses}>
                        <option value="indefinite">{t('contract_type_indefinite')}</option>
                        <option value="fixed_term">{t('contract_type_fixed')}</option>
                    </select>
                </div>
                {formData.terms.contract_type === 'fixed_term' && (
                    <TextInput label={t('form_fixed_term_end_date_label')} name="fixed_term_end_date" type="date" value={formData.terms.fixed_term_end_date ?? ''} onChange={handleTermsChange} />
                )}
                <TextInput label={t('form_probation_period_label')} name="probation_period_days" type="number" value={String(formData.terms.probation_period_days)} onChange={handleTermsChange} placeholder={t('form_probation_period_placeholder')} />
                <TextInput label={t('form_salary_gel_label')} name="salary_gel" type="number" value={String(formData.terms.salary_gel)} onChange={handleTermsChange} placeholder={t('form_salary_gel_placeholder')} />
                <div>
                    <label htmlFor="salary_type" className="block text-sm font-medium text-slate-700 dark:text-slate-300">{t('form_salary_type_label')}</label>
                    <select id="salary_type" name="salary_type" value={formData.terms.salary_type} onChange={handleTermsChange} className={selectClasses}>
                        <option value="net">{t('salary_type_net')}</option>
                        <option value="gross">{t('salary_type_gross')}</option>
                    </select>
                </div>
                <TextInput label={t('form_working_hours_label')} name="working_hours" value={formData.terms.working_hours} onChange={handleTermsChange} placeholder={t('form_working_hours_placeholder')} />
                <TextInput label={t('form_vacation_days_label')} name="vacation_days_per_year" type="number" value={String(formData.terms.vacation_days_per_year)} onChange={handleTermsChange} placeholder={t('form_vacation_days_placeholder')} />
            </FormSection>

            <div className="mt-8 pt-5 border-t border-slate-200 dark:border-slate-700/50">
                <div className="flex justify-end">
                    <button type="submit" disabled={isLoading} className="inline-flex justify-center py-2 px-6 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-400 dark:disabled:bg-blue-800 disabled:cursor-not-allowed">
                        {isLoading ? t('form_loading_text') : isFree ? t('generate_free_button') : t('payment_button', { price })}
                    </button>
                </div>
            </div>
        </form>
    );
};

export const EmploymentContractForm = React.memo(EmploymentContractFormComponent);
