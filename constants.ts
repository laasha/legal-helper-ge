import React from "react";
import { SupportedDocType } from "./types.ts";
import { RentalLeaseIcon } from "./components/icons/RentalLeaseIcon.tsx";
import { ComplaintLetterIcon } from "./components/icons/ComplaintLetterIcon.tsx";
import { NdaIcon } from "./components/icons/NdaIcon.tsx";
import { CooperationAgreementIcon } from "./components/icons/CooperationAgreementIcon.tsx";
import { LoanAgreementIcon } from "./components/icons/LoanAgreementIcon.tsx";
import { AcceptanceDeliveryActIcon } from "./components/icons/AcceptanceDeliveryActIcon.tsx";
import { PowerOfAttorneyIcon } from "./components/icons/PowerOfAttorneyIcon.tsx";
import { EmploymentContractIcon } from "./components/icons/EmploymentContractIcon.tsx";
import { GiftAgreementIcon } from "./components/icons/GiftAgreementIcon.tsx";
import { VehicleSaleAgreementIcon } from "./components/icons/VehicleSaleAgreementIcon.tsx";

interface DocumentOption {
    value: SupportedDocType;
    labelKey: string;
    descriptionKey: string;
    price: number;
    isMvp: boolean;
    initialQuestionKey: string;
    isVerified?: boolean;
    icon: React.FC<React.SVGProps<SVGSVGElement>>;
    hasForm: boolean;
}

export const SUPPORTED_DOC_TYPES: DocumentOption[] = [
    {
        value: "rental_lease_ge",
        labelKey: "doc_rental_lease_label",
        descriptionKey: "doc_rental_lease_desc",
        price: 15,
        isMvp: true,
        initialQuestionKey: "chat_initial_rental_lease",
        isVerified: true,
        icon: RentalLeaseIcon,
        hasForm: true,
    },
    {
        value: "complaint_letter_ge",
        labelKey: "doc_complaint_letter_label",
        descriptionKey: "doc_complaint_letter_desc",
        price: 7,
        isMvp: true,
        initialQuestionKey: "chat_initial_complaint_letter",
        isVerified: true,
        icon: ComplaintLetterIcon,
        hasForm: true,
    },
     {
        value: "nda_basic_ge",
        labelKey: "doc_nda_label",
        descriptionKey: "doc_nda_desc",
        price: 10,
        isMvp: true,
        initialQuestionKey: "chat_initial_nda_basic",
        isVerified: true,
        icon: NdaIcon,
        hasForm: true,
    },
    {
        value: "cooperation_agreement_ge",
        labelKey: "doc_cooperation_agreement_label",
        descriptionKey: "doc_cooperation_agreement_desc",
        price: 15,
        isMvp: true,
        initialQuestionKey: "chat_initial_cooperation_agreement",
        isVerified: true,
        icon: CooperationAgreementIcon,
        hasForm: true,
    },
    {
        value: "employment_contract_ge",
        labelKey: "doc_employment_contract_label",
        descriptionKey: "doc_employment_contract_desc",
        price: 15,
        isMvp: true,
        initialQuestionKey: "chat_initial_employment_contract",
        isVerified: true,
        icon: EmploymentContractIcon,
        hasForm: true,
    },
    {
        value: "loan_agreement_basic_ge",
        labelKey: "doc_loan_agreement_label",
        descriptionKey: "doc_loan_agreement_desc",
        price: 10,
        isMvp: true,
        initialQuestionKey: "chat_initial_loan_agreement_basic",
        isVerified: true,
        icon: LoanAgreementIcon,
        hasForm: true,
    },
    {
        value: "vehicle_sale_agreement_ge",
        labelKey: "doc_vehicle_sale_agreement_label",
        descriptionKey: "doc_vehicle_sale_agreement_desc",
        price: 12,
        isMvp: true,
        initialQuestionKey: "chat_initial_vehicle_sale_agreement",
        isVerified: true,
        icon: VehicleSaleAgreementIcon,
        hasForm: true,
    },
    {
        value: "acceptance_delivery_act_ge",
        labelKey: "doc_acceptance_delivery_act_label",
        descriptionKey: "doc_acceptance_delivery_act_desc",
        price: 8,
        isMvp: true,
        initialQuestionKey: "chat_initial_acceptance_delivery_act",
        isVerified: true,
        icon: AcceptanceDeliveryActIcon,
        hasForm: true,
    },
    {
        value: "power_of_attorney_ge",
        labelKey: "doc_power_of_attorney_label",
        descriptionKey: "doc_power_of_attorney_desc",
        price: 12,
        isMvp: true,
        initialQuestionKey: "chat_initial_power_of_attorney",
        isVerified: true,
        icon: PowerOfAttorneyIcon,
        hasForm: true,
    },
    {
        value: "gift_agreement_ge",
        labelKey: "doc_gift_agreement_label",
        descriptionKey: "doc_gift_agreement_desc",
        price: 10,
        isMvp: true,
        initialQuestionKey: "chat_initial_gift_agreement",
        isVerified: true,
        icon: GiftAgreementIcon,
        hasForm: true,
    },
];