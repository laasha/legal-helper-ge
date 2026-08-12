import React, { useState } from 'react';
import type { NdaFormData, Party, UserProfileData, Contractor } from '../../types.ts';
import { FormSection, TextInput, TextArea } from './FormControls.tsx';
import { PartyMenu } from './PartyMenu.tsx';
import { useI18n } from '../../hooks/useI18n.ts';

interface NdaFormProps {
    onSubmit: (formData: NdaFormData) => void;
    isLoading: boolean;
    price: number;
    userProfile: Partial<UserProfileData>;
    contractors: Contractor[];
    isFree: boolean;
}

const NdaFormComponent: React.FC<NdaFormProps> = ({ onSubmit, isLoading, price, userProfile, contractors, isFree }) => {
    const { t } = useI18n();
    const [menuForParty, setMenuForParty] = useState<number | null>(null);
    const [formData, setFormData] = useState<NdaFormData>({
        doc_type: "nda_basic_ge",
        language: "ka",
        parties: [
            { role: "disclosing", full_name: "", address: "" },
            { role: "receiving", full_name: "", address: "" },
        ],
        confidential_info: "",
        term_days: "365",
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
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit(formData);
    };

    const hasContacts = userProfile.fullName || contractors.length > 0;

    return (
        <form onSubmit={handleSubmit}>
            <div className="relative">
                <FormSection title={t('form_disclosing_party_title')}>
                    <TextInput label={t('form_full_name_label')} name="full_name" value={formData.parties[0].full_name} onChange={(e) => handlePartyChange(0, e)} />
                    <TextInput label={t('form_address_label')} name="address" value={formData.parties[0].address} onChange={(e) => handlePartyChange(0, e)} fullWidth={true} />
                </FormSection>
                {hasContacts && (
                    <div className="absolute top-6 right-0">
                         <button type="button" onClick={() => setMenuForParty(menuForParty === 0 ? null : 0)} className="text-sm text-blue-400 hover:text-blue-300 transition-colors">{t('form_fill_from_contacts')}</button>
                         {menuForParty === 0 && <PartyMenu userProfile={userProfile} contractors={contractors} onSelect={(p) => handlePartySelect(0, p)} onClose={() => setMenuForParty(null)} />}
                    </div>
                )}
            </div>

            <div className="relative">
                <FormSection title={t('form_receiving_party_title')}>
                    <TextInput label={t('form_full_name_label')} name="full_name" value={formData.parties[1].full_name} onChange={(e) => handlePartyChange(1, e)} />
                    <TextInput label={t('form_address_label')} name="address" value={formData.parties[1].address} onChange={(e) => handlePartyChange(1, e)} fullWidth={true} />
                </FormSection>
                {hasContacts && (
                    <div className="absolute top-6 right-0">
                         <button type="button" onClick={() => setMenuForParty(menuForParty === 1 ? null : 1)} className="text-sm text-blue-400 hover:text-blue-300 transition-colors">{t('form_fill_from_contacts')}</button>
                         {menuForParty === 1 && <PartyMenu userProfile={userProfile} contractors={contractors} onSelect={(p) => handlePartySelect(1, p)} onClose={() => setMenuForParty(null)} />}
                    </div>
                )}
            </div>

            <FormSection title={t('form_nda_details_title')}>
                <TextArea
                    label={t('form_confidential_info_label')}
                    name="confidential_info"
                    value={formData.confidential_info}
                    onChange={handleChange}
                    placeholder={t('form_confidential_info_placeholder')}
                    rows={4}
                />
                <TextInput
                    label={t('form_term_days_label')}
                    name="term_days"
                    type="number"
                    value={String(formData.term_days)}
                    onChange={handleChange}
                    placeholder="365"
                />
            </FormSection>

            <div className="mt-8 pt-5 border-t border-slate-600 dark:border-slate-700/50">
                <div className="flex justify-end">
                    <button type="submit" disabled={isLoading} className="inline-flex justify-center py-2 px-6 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-400 dark:disabled:bg-blue-800 disabled:cursor-not-allowed">
                        {isLoading ? t('form_loading_text') : isFree ? t('generate_free_button') : t('payment_button', { price })}
                    </button>
                </div>
            </div>
        </form>
    );
};

export const NdaForm = React.memo(NdaFormComponent);