import React from 'react';
import type { SupportedDocType, UserProfileData, Contractor, AllFormData } from '../types.ts';
import { SUPPORTED_DOC_TYPES } from '../constants.ts';
import { RentalLeaseForm } from './forms/RentalLeaseForm.tsx';
import { ComplaintLetterForm } from './forms/ComplaintLetterForm.tsx';
import { CooperationAgreementForm } from './forms/CooperationAgreementForm.tsx';
import { NdaForm } from './forms/NdaForm.tsx';
import { LoanAgreementForm } from './forms/LoanAgreementForm.tsx';
import { AcceptanceDeliveryActForm } from './forms/AcceptanceDeliveryActForm.tsx';
import { PowerOfAttorneyForm } from './forms/PowerOfAttorneyForm.tsx';
import { EmploymentContractForm } from './forms/EmploymentContractForm.tsx';
import { VehicleSaleAgreementForm } from './forms/VehicleSaleAgreementForm.tsx';
import { GiftAgreementForm } from './forms/GiftAgreementForm.tsx';

interface DocumentFormProps {
    docType: SupportedDocType;
    onGenerate: (formData: AllFormData) => void;
    isLoading: boolean;
    userProfile: Partial<UserProfileData>;
    contractors: Contractor[];
    isFree: boolean;
}

const DocumentFormComponent: React.FC<DocumentFormProps> = ({ docType, onGenerate, isLoading, userProfile, contractors, isFree }) => {
    const selectedDoc = SUPPORTED_DOC_TYPES.find(d => d.value === docType);
    const price = selectedDoc?.price ?? 0;

    const formProps = {
        onSubmit: onGenerate,
        isLoading,
        price,
        userProfile,
        contractors,
        isFree,
    };

    const renderForm = () => {
        switch (docType) {
            case 'rental_lease_ge':
                return <RentalLeaseForm {...formProps} />;
            case 'complaint_letter_ge':
                // Note: ComplaintLetterForm does not use contractors, so we don't pass them
                return <ComplaintLetterForm onSubmit={onGenerate} isLoading={isLoading} price={price} isFree={isFree} />;
             case 'cooperation_agreement_ge':
                return <CooperationAgreementForm {...formProps} />;
            case 'nda_basic_ge':
                 return <NdaForm {...formProps} />;
            case 'loan_agreement_basic_ge':
                 return <LoanAgreementForm {...formProps} />;
            case 'acceptance_delivery_act_ge':
                return <AcceptanceDeliveryActForm {...formProps} />;
            case 'power_of_attorney_ge':
                return <PowerOfAttorneyForm {...formProps} />;
            case 'employment_contract_ge':
                return <EmploymentContractForm {...formProps} />;
            case 'vehicle_sale_agreement_ge':
                return <VehicleSaleAgreementForm {...formProps} />;
            case 'gift_agreement_ge':
                return <GiftAgreementForm {...formProps} />;
            default:
                return null;
        }
    };

    return <div className="mt-6">{renderForm()}</div>;
};

export const DocumentForm = React.memo(DocumentFormComponent);