import React, { useState } from 'react';
import type { VehicleSaleAgreementFormData, Party, UserProfileData, Contractor } from '../../types';
import { FormSection, TextInput } from './FormControls';
import { PartyMenu } from './PartyMenu';
import { useI18n } from '../../hooks/useI18n';

interface VehicleSaleAgreementFormProps {
    onSubmit: (formData: VehicleSaleAgreementFormData) => void;
    isLoading: boolean;
    price: number;
    userProfile: Partial<UserProfileData>;
    contractors: Contractor[];
    isFree: boolean;
}

const VehicleSaleAgreementFormComponent: React.FC<VehicleSaleAgreementFormProps> = ({ onSubmit, isLoading, price, userProfile, contractors, isFree }) => {
    const { t } = useI18n();
    const [menuForParty, setMenuForParty] = useState<number | null>(null);
    const [formData, setFormData] = useState<VehicleSaleAgreementFormData>({
        doc_type: "vehicle_sale_agreement_ge",
        language: "ka",
        parties: [
            { role: "seller", full_name: "", address: "" },
            { role: "buyer", full_name: "", address: "" },
        ],
        vehicle: {
            make: "",
            model: "",
            year: "",
            vin: "",
            registration_number: "",
            color: ""
        },
        terms: {
            price_gel: "",
            payment_date: "",
            handover_date: "",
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

    const handleVehicleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, vehicle: { ...formData.vehicle, [e.target.name]: e.target.value } });
    };

    const handleTermsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, terms: { ...formData.terms, [e.target.name]: e.target.value } });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit(formData);
    };
    
    const hasContacts = userProfile.fullName || contractors.length > 0;

    return (
        <form onSubmit={handleSubmit}>
            <div className="relative">
                <FormSection title={t('form_seller_title')}>
                    <TextInput label={t('form_full_name_label')} name="full_name" value={formData.parties[0].full_name} onChange={(e) => handlePartyChange(0, e)} placeholder={t('form_full_name_placeholder_person')} />
                    <TextInput label={t('form_id_number_label')} name="id_number" value={formData.parties[0].id_number ?? ''} onChange={(e) => handlePartyChange(0, e)} />
                    <TextInput label={t('form_address_label')} name="address" value={formData.parties[0].address} onChange={(e) => handlePartyChange(0, e)} placeholder={t('form_address_placeholder')} fullWidth={true} />
                </FormSection>
                {hasContacts && (
                    <div className="absolute top-6 right-0">
                         <button type="button" onClick={() => setMenuForParty(menuForParty === 0 ? null : 0)} className="text-sm text-blue-400 hover:text-blue-300 transition-colors">{t('form_fill_from_contacts')}</button>
                         {menuForParty === 0 && <PartyMenu userProfile={userProfile} contractors={contractors} onSelect={(p) => handlePartySelect(0, p)} onClose={() => setMenuForParty(null)} />}
                    </div>
                )}
            </div>

            <div className="relative">
                <FormSection title={t('form_buyer_title')}>
                    <TextInput label={t('form_full_name_label')} name="full_name" value={formData.parties[1].full_name} onChange={(e) => handlePartyChange(1, e)} placeholder={t('form_full_name_placeholder_person')} />
                    <TextInput label={t('form_id_number_label')} name="id_number" value={formData.parties[1].id_number ?? ''} onChange={(e) => handlePartyChange(1, e)} />
                    <TextInput label={t('form_address_label')} name="address" value={formData.parties[1].address} onChange={(e) => handlePartyChange(1, e)} placeholder={t('form_address_placeholder')} fullWidth={true} />
                </FormSection>
                 {hasContacts && (
                    <div className="absolute top-6 right-0">
                         <button type="button" onClick={() => setMenuForParty(menuForParty === 1 ? null : 1)} className="text-sm text-blue-400 hover:text-blue-300 transition-colors">{t('form_fill_from_contacts')}</button>
                         {menuForParty === 1 && <PartyMenu userProfile={userProfile} contractors={contractors} onSelect={(p) => handlePartySelect(1, p)} onClose={() => setMenuForParty(null)} />}
                    </div>
                )}
            </div>
            
            <FormSection title={t('form_vehicle_details_title')}>
                <TextInput label={t('form_make_label')} name="make" value={formData.vehicle.make} onChange={handleVehicleChange} placeholder={t('form_make_placeholder')} />
                <TextInput label={t('form_model_label')} name="model" value={formData.vehicle.model} onChange={handleVehicleChange} placeholder={t('form_model_placeholder')} />
                <TextInput label={t('form_year_label')} name="year" type="number" value={String(formData.vehicle.year)} onChange={handleVehicleChange} placeholder={t('form_year_placeholder')} />
                <TextInput label={t('form_color_label')} name="color" value={formData.vehicle.color} onChange={handleVehicleChange} placeholder={t('form_color_placeholder')} />
                <TextInput label={t('form_vin_label')} name="vin" value={formData.vehicle.vin} onChange={handleVehicleChange} placeholder={t('form_vin_placeholder')} fullWidth={true} />
                <TextInput label={t('form_reg_number_label')} name="registration_number" value={formData.vehicle.registration_number} onChange={handleVehicleChange} placeholder={t('form_reg_number_placeholder')} fullWidth={true} />
            </FormSection>

            <FormSection title={t('form_terms_title')}>
                <TextInput label={t('form_sale_price_label')} name="price_gel" type="number" value={String(formData.terms.price_gel)} onChange={handleTermsChange} placeholder={t('form_sale_price_placeholder')} />
                <TextInput label={t('form_payment_date_label')} name="payment_date" type="date" value={formData.terms.payment_date} onChange={handleTermsChange} />
                <TextInput label={t('form_handover_date_label')} name="handover_date" type="date" value={formData.terms.handover_date} onChange={handleTermsChange} />
            </FormSection>

            <div className="mt-8 pt-5 border-t border-slate-700/50">
                <div className="flex justify-end">
                    <button type="submit" disabled={isLoading} className="inline-flex justify-center py-2 px-6 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-400 dark:disabled:bg-blue-800 disabled:cursor-not-allowed">
                        {isLoading ? t('form_loading_text') : isFree ? t('generate_free_button') : t('payment_button', { price })}
                    </button>
                </div>
            </div>
        </form>
    );
};

export const VehicleSaleAgreementForm = React.memo(VehicleSaleAgreementFormComponent);