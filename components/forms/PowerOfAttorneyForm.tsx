import React, { useState } from 'react';
import type { PowerOfAttorneyFormData, Party, UserProfileData, Contractor } from '../../types';
import { FormSection, TextInput, TextArea } from './FormControls';
import { PartyMenu } from './PartyMenu';
import { useI18n } from '../../hooks/useI18n';

interface PowerOfAttorneyFormProps {
    onSubmit: (formData: PowerOfAttorneyFormData) => void;
    isLoading: boolean;
    price: number;
    userProfile: Partial<UserProfileData>;
    contractors: Contractor[];
    isFree: boolean;
}

const PowerOfAttorneyFormComponent: React.FC<PowerOfAttorneyFormProps> = ({ onSubmit, isLoading, price, userProfile, contractors, isFree }) => {
    const { t } = useI18n();
    const [menuForParty, setMenuForParty] = useState<'principal' | 'agent' | null>(null);
    const [formData, setFormData] = useState<PowerOfAttorneyFormData>({
        doc_type: "power_of_attorney_ge",
        language: "ka",
        principal: { role: "principal", full_name: "", address: "" },
        agent: { role: "agent", full_name: "", address: "" },
        powers_description: "",
        duration_days: "365",
        issue_date: new Date().toISOString().split('T')[0],
    });

    const handlePartyChange = (partyType: 'principal' | 'agent', e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData(prev => ({
            ...prev,
            [partyType]: { ...prev[partyType], [e.target.name]: e.target.value }
        }));
    };

    const handlePartySelect = (partyType: 'principal' | 'agent', partyData: Partial<Party>) => {
        setFormData(prev => ({
            ...prev,
            [partyType]: { ...prev[partyType], ...partyData }
        }));
    };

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
                <FormSection title={t('form_principal_title')}>
                    <TextInput label={t('form_full_name_label')} name="full_name" value={formData.principal.full_name} onChange={(e) => handlePartyChange('principal', e)} />
                    <TextInput label={t('form_id_number_label')} name="id_number" value={formData.principal.id_number ?? ''} onChange={(e) => handlePartyChange('principal', e)} />
                    <TextInput label={t('form_address_label')} name="address" value={formData.principal.address} onChange={(e) => handlePartyChange('principal', e)} fullWidth={true} />
                </FormSection>
                {hasContacts && (
                    <div className="absolute top-6 right-0">
                         <button type="button" onClick={() => setMenuForParty(menuForParty === 'principal' ? null : 'principal')} className="text-sm text-blue-400 hover:text-blue-300 transition-colors">{t('form_fill_from_contacts')}</button>
                         {menuForParty === 'principal' && <PartyMenu userProfile={userProfile} contractors={contractors} onSelect={(p) => handlePartySelect('principal', p)} onClose={() => setMenuForParty(null)} />}
                    </div>
                )}
            </div>

            <div className="relative">
                <FormSection title={t('form_agent_title')}>
                    <TextInput label={t('form_full_name_label')} name="full_name" value={formData.agent.full_name} onChange={(e) => handlePartyChange('agent', e)} />
                    <TextInput label={t('form_id_number_label')} name="id_number" value={formData.agent.id_number ?? ''} onChange={(e) => handlePartyChange('agent', e)} />
                    <TextInput label={t('form_address_label')} name="address" value={formData.agent.address} onChange={(e) => handlePartyChange('agent', e)} fullWidth={true} />
                </FormSection>
                 {hasContacts && (
                    <div className="absolute top-6 right-0">
                         <button type="button" onClick={() => setMenuForParty(menuForParty === 'agent' ? null : 'agent')} className="text-sm text-blue-400 hover:text-blue-300 transition-colors">{t('form_fill_from_contacts')}</button>
                         {menuForParty === 'agent' && <PartyMenu userProfile={userProfile} contractors={contractors} onSelect={(p) => handlePartySelect('agent', p)} onClose={() => setMenuForParty(null)} />}
                    </div>
                )}
            </div>

            <FormSection title={t('form_poa_details_title')}>
                <TextArea
                    label={t('form_powers_desc_label')}
                    name="powers_description"
                    value={formData.powers_description}
                    onChange={handleChange}
                    placeholder={t('form_powers_desc_placeholder')}
                    rows={6}
                />
                 <TextInput label={t('form_issue_date_label')} name="issue_date" type="date" value={formData.issue_date} onChange={handleChange} />
                 <TextInput label={t('form_duration_days_label')} name="duration_days" type="number" value={String(formData.duration_days)} onChange={handleChange} />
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

export const PowerOfAttorneyForm = React.memo(PowerOfAttorneyFormComponent);