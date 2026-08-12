import React, { useState } from 'react';
import type { RentalLeaseFormData, Party, UserProfileData, Contractor } from '../../types.ts';
import { FormSection, TextInput } from './FormControls.tsx';
import { PartyMenu } from './PartyMenu.tsx';
import { useI18n } from '../../hooks/useI18n.ts';
import { Tooltip } from '../Tooltip.tsx';

interface RentalLeaseFormProps {
    onSubmit: (formData: RentalLeaseFormData) => void;
    isLoading: boolean;
    price: number;
    userProfile: Partial<UserProfileData>;
    contractors: Contractor[];
    isFree: boolean;
}

const RentalLeaseFormComponent: React.FC<RentalLeaseFormProps> = ({ onSubmit, isLoading, price, userProfile, contractors, isFree }) => {
    const { t } = useI18n();
    const [menuForParty, setMenuForParty] = useState<number | null>(null);
    const [errors, setErrors] = useState<any>({});
    const [formData, setFormData] = useState<RentalLeaseFormData>({
        doc_type: "rental_lease_ge",
        language: "ka",
        parties: [
            { role: "lessor", full_name: "", id_number: "", address: "" },
            { role: "lessee", full_name: "", id_number: "", address: "" },
        ],
        subject: { property_type: "ბინა", property_address: "", area_sqm: "" },
        terms: { start_date: "", end_date: "", rent_amount_gel: "", deposit_gel: "", payment_day: "5", utilities_by: "tenant", sublease_allowed: false },
    });

    const validate = (): { newErrors: any, isValid: boolean } => {
        const newErrors: any = { parties: [{}, {}], subject: {}, terms: {} };
        let isValid = true;

        const checkRequired = (val: string | number) => val !== null && val !== undefined && String(val).trim() !== '';
        
        if (!checkRequired(formData.parties[0].full_name)) { newErrors.parties[0].full_name = t('validation_required'); isValid = false; }
        if (formData.parties[0].id_number && !/^(|[0-9]{9}|[0-9]{11})$/.test(formData.parties[0].id_number)) { newErrors.parties[0].id_number = t('validation_id_number_ge'); isValid = false; }
        if (!checkRequired(formData.parties[0].address)) { newErrors.parties[0].address = t('validation_required'); isValid = false; }
        
        if (!checkRequired(formData.parties[1].full_name)) { newErrors.parties[1].full_name = t('validation_required'); isValid = false; }
        if (formData.parties[1].id_number && !/^(|[0-9]{9}|[0-9]{11})$/.test(formData.parties[1].id_number)) { newErrors.parties[1].id_number = t('validation_id_number_ge'); isValid = false; }
        if (!checkRequired(formData.parties[1].address)) { newErrors.parties[1].address = t('validation_required'); isValid = false; }

        if (!checkRequired(formData.subject.property_address)) { newErrors.subject.property_address = t('validation_required'); isValid = false; }
        if (!checkRequired(formData.subject.area_sqm)) { newErrors.subject.area_sqm = t('validation_required'); isValid = false; }

        if (!checkRequired(formData.terms.start_date)) { newErrors.terms.start_date = t('validation_required'); isValid = false; }
        if (!checkRequired(formData.terms.end_date)) { newErrors.terms.end_date = t('validation_required'); isValid = false; }
        if (formData.terms.start_date && formData.terms.end_date && formData.terms.start_date > formData.terms.end_date) { newErrors.terms.end_date = t('validation_date_order'); isValid = false; }
        if (!checkRequired(formData.terms.rent_amount_gel)) { newErrors.terms.rent_amount_gel = t('validation_required'); isValid = false; }
        if (!checkRequired(formData.terms.deposit_gel)) { newErrors.terms.deposit_gel = t('validation_required'); isValid = false; }

        return { newErrors, isValid };
    };

    const handleChange = (section: 'parties' | 'subject' | 'terms', e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>, index?: number) => {
        const { name, value, type } = e.target;
        const isCheckbox = type === 'checkbox';
        const checkedValue = isCheckbox ? (e.target as HTMLInputElement).checked : null;
        
        setErrors({});

        setFormData(prev => {
            const newState = { ...prev };
            if (section === 'parties' && index !== undefined) {
                (newState.parties[index] as any)[name] = value;
            } else if (section !== 'parties') {
                (newState[section] as any)[name] = isCheckbox ? checkedValue : value;
            }
            return newState;
        });
    };

    const handlePartySelect = (index: number, partyData: Partial<Party>) => {
         const newParties = [...formData.parties] as [Party, Party];
         newParties[index] = { ...newParties[index], ...partyData };
         setFormData({ ...formData, parties: newParties });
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
    
    const hasContacts = userProfile.fullName || contractors.length > 0;
    const selectClasses = "mt-1 block w-full px-3 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition duration-200 ease-in-out text-slate-900 dark:text-slate-100";
    
    const isFormIncomplete = !formData.parties[0].full_name || !formData.parties[0].address || !formData.parties[1].full_name || !formData.parties[1].address || !formData.subject.property_address || !formData.terms.start_date || !formData.terms.end_date || !formData.terms.rent_amount_gel;


    return (
        <form onSubmit={handleSubmit} noValidate>
            <div className="relative">
                <FormSection title={t('form_lessor_title')}>
                    <TextInput required label={t('form_full_name_label')} name="full_name" value={formData.parties[0].full_name} onChange={(e) => handleChange('parties', e, 0)} placeholder={t('form_full_name_placeholder_person')} error={errors.parties?.[0]?.full_name} />
                    <TextInput label={t('form_id_number_optional_label')} name="id_number" value={formData.parties[0].id_number ?? ''} onChange={(e) => handleChange('parties', e, 0)} error={errors.parties?.[0]?.id_number} tooltip={{ title: t('tooltip_id_number_title'), content: t('tooltip_id_number_content') }} />
                    <TextInput required label={t('form_address_label')} name="address" value={formData.parties[0].address} onChange={(e) => handleChange('parties', e, 0)} placeholder={t('form_address_placeholder')} fullWidth={true} error={errors.parties?.[0]?.address} />
                </FormSection>
                {hasContacts && (
                    <div className="absolute top-6 right-0">
                         <button type="button" onClick={() => setMenuForParty(menuForParty === 0 ? null : 0)} className="text-sm text-blue-500 dark:text-blue-400 hover:text-blue-600 dark:hover:text-blue-300 transition-colors">{t('form_fill_from_contacts')}</button>
                         {menuForParty === 0 && <PartyMenu userProfile={userProfile} contractors={contractors} onSelect={(p) => handlePartySelect(0, p)} onClose={() => setMenuForParty(null)} />}
                    </div>
                )}
            </div>

            <div className="relative">
                <FormSection title={t('form_lessee_title')}>
                    <TextInput required label={t('form_full_name_label')} name="full_name" value={formData.parties[1].full_name} onChange={(e) => handleChange('parties', e, 1)} placeholder={t('form_full_name_placeholder_person')} error={errors.parties?.[1]?.full_name} />
                    <TextInput label={t('form_id_number_optional_label')} name="id_number" value={formData.parties[1].id_number ?? ''} onChange={(e) => handleChange('parties', e, 1)} error={errors.parties?.[1]?.id_number} tooltip={{ title: t('tooltip_id_number_title'), content: t('tooltip_id_number_content') }} />
                    <TextInput required label={t('form_address_label')} name="address" value={formData.parties[1].address} onChange={(e) => handleChange('parties', e, 1)} placeholder={t('form_address_placeholder')} fullWidth={true} error={errors.parties?.[1]?.address} />
                </FormSection>
                 {hasContacts && (
                    <div className="absolute top-6 right-0">
                         <button type="button" onClick={() => setMenuForParty(menuForParty === 1 ? null : 1)} className="text-sm text-blue-500 dark:text-blue-400 hover:text-blue-600 dark:hover:text-blue-300 transition-colors">{t('form_fill_from_contacts')}</button>
                         {menuForParty === 1 && <PartyMenu userProfile={userProfile} contractors={contractors} onSelect={(p) => handlePartySelect(1, p)} onClose={() => setMenuForParty(null)} />}
                    </div>
                )}
            </div>

            <FormSection title={t('form_contract_subject_title')}>
                <TextInput required label={t('form_property_address_label')} name="property_address" value={formData.subject.property_address} onChange={(e) => handleChange('subject', e)} placeholder={t('form_property_address_placeholder')} fullWidth={true} error={errors.subject?.property_address} />
                <div>
                    <label htmlFor="property_type" className="block text-sm font-medium text-slate-700 dark:text-slate-300">{t('form_property_type_label')}</label>
                    <select id="property_type" name="property_type" value={formData.subject.property_type} onChange={(e) => handleChange('subject', e)} className={selectClasses}>
                        <option>{t('property_type_apartment')}</option>
                        <option>{t('property_type_commercial')}</option>
                        <option>{t('property_type_warehouse')}</option>
                        <option>{t('property_type_office')}</option>
                    </select>
                </div>
                <TextInput required label={t('form_property_area_label')} name="area_sqm" type="number" value={String(formData.subject.area_sqm)} onChange={(e) => handleChange('subject', e)} placeholder={t('form_property_area_placeholder')} error={errors.subject?.area_sqm} />
            </FormSection>

            <FormSection title={t('form_terms_title')}>
                <TextInput required label={t('form_lease_start_date_label')} name="start_date" type="date" value={formData.terms.start_date} onChange={(e) => handleChange('terms', e)} error={errors.terms?.start_date} />
                <TextInput required label={t('form_lease_end_date_label')} name="end_date" type="date" value={formData.terms.end_date} onChange={(e) => handleChange('terms', e)} error={errors.terms?.end_date} />
                <TextInput required label={t('form_rent_amount_label')} name="rent_amount_gel" type="number" value={String(formData.terms.rent_amount_gel)} onChange={(e) => handleChange('terms', e)} placeholder={t('form_rent_amount_placeholder')} error={errors.terms?.rent_amount_gel} />
                <TextInput required label={t('form_deposit_amount_label')} name="deposit_gel" type="number" value={String(formData.terms.deposit_gel)} onChange={(e) => handleChange('terms', e)} placeholder={t('form_deposit_amount_placeholder')} error={errors.terms?.deposit_gel} />
                <TextInput required label={t('form_payment_day_label')} name="payment_day" type="number" value={String(formData.terms.payment_day)} onChange={(e) => handleChange('terms', e)} />
                <div>
                    <label htmlFor="utilities_by" className="block text-sm font-medium text-slate-700 dark:text-slate-300">{t('form_utilities_payment_label')}</label>
                    <select id="utilities_by" name="utilities_by" value={formData.terms.utilities_by} onChange={(e) => handleChange('terms', e)} className={selectClasses}>
                        <option value="tenant">{t('utilities_by_tenant')}</option>
                        <option value="landlord">{t('utilities_by_landlord')}</option>
                        <option value="shared">{t('utilities_by_agreement')}</option>
                    </select>
                </div>
                <div className="md:col-span-2 flex items-center mt-4">
                    <input id="sublease_allowed" name="sublease_allowed" type="checkbox" checked={formData.terms.sublease_allowed} onChange={(e) => handleChange('terms', e)} className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-slate-300 dark:border-slate-500 rounded bg-slate-100 dark:bg-slate-600" />
                    <label htmlFor="sublease_allowed" className="ml-2 flex items-center text-sm text-slate-900 dark:text-slate-200">
                        {t('form_sublease_allowed_label')}
                        <Tooltip title={t('tooltip_sublease_title')} content={t('tooltip_sublease_content')} />
                    </label>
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

export const RentalLeaseForm = React.memo(RentalLeaseFormComponent);