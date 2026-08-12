export type SupportedDocType =
  | "rental_lease_ge"
  | "complaint_letter_ge"
  | "cooperation_agreement_ge"
  | "nda_basic_ge"
  | "loan_agreement_basic_ge"
  | "acceptance_delivery_act_ge"
  | "power_of_attorney_ge"
  | "employment_contract_ge"
  | "gift_agreement_ge"
  | "vehicle_sale_agreement_ge";

export type Feature = 'generate' | 'analyze' | 'qna';
export type GenerationMode = 'chat' | 'form';

export interface Project {
  id: string; // Firestore document ID
  uid: string;
  name: string;
  timestamp: number;
}

export interface GeminiSection {
  heading: string;
  body: string;
}

export interface GeminiPlaceholder {
  label: string;
  anchor: string;
}

export interface GeminiValidationReport {
  critical: string[];
  warnings: string[];
}

export interface GeminiResponse {
  ok: boolean;
  doc_type: SupportedDocType;
  title: string;
  preview_html: string;
  plain_text: string;
  sections: GeminiSection[];
  placeholders: GeminiPlaceholder[];
  validation_report: GeminiValidationReport;
  missing_questions: string[];
  disclaimer: string;
}

export type Theme = 'light' | 'dark';

export interface ToastMessage {
  id: number;
  message: string;
  type: 'success' | 'error';
}

export type Language = 'ka' | 'en';
export type LegalModalContent = 'terms' | 'privacy';

export type ChatMessage = {
  role: 'user' | 'model';
  content: string;
};

export interface SavedDocument {
  id: string; // Firestore document ID
  projectId: string; // ID of the project it belongs to
  timestamp: number;
  docType: SupportedDocType;
  title: string;
  response: GeminiResponse;
  metadata?: {
    deadline?: string;
  }
}

export interface GroundingSource {
    uri: string;
    title: string;
}

export interface QnAResponse {
    text: string;
    sources: GroundingSource[];
}

// Risk Analysis Types
export type RiskLevel = 'Critical' | 'Warning' | 'Recommendation';

export interface RiskItem {
    level: RiskLevel;
    clause: string;
    explanation: string;
    suggestion: string;
    sources?: GroundingSource[];
}

export type RiskAnalysisReport = RiskItem[];


// Base type for parties in contracts
export interface Party {
    role: string;
    full_name: string;
    id_number?: string;
    address: string;
}

// Form data types for legacy form components
export interface RentalLeaseFormData {
    doc_type: "rental_lease_ge";
    language: "ka";
    parties: [Party, Party];
    subject: {
        property_type: string;
        property_address: string;
        area_sqm: string | number;
    };
    terms: {
        start_date: string;
        end_date: string;
        rent_amount_gel: string | number;
        deposit_gel: string | number;
        payment_day: string | number;
        utilities_by: string;
        sublease_allowed: boolean;
    };
}

export interface ComplaintLetterFormData {
    doc_type: "complaint_letter_ge";
    language: "ka";
    recipient: {
        name: string;
        address: string;
    };
    sender: {
        full_name: string;
        phone?: string;
        address: string;
    };
    subject: string;
    facts: string;
    remedy: string;
    attachments?: string;
}

export interface CooperationAgreementFormData {
    doc_type: "cooperation_agreement_ge";
    language: "ka";
    parties: [Party, Party];
    service_description: string;
    deliverables?: string;
    terms: {
        start_date: string;
        end_date: string;
        payment_amount_gel: string | number;
        payment_terms: string;
        ip_ownership: string;
        confidentiality: boolean;
        reporting_process?: string;
    };
}

export interface NdaFormData {
    doc_type: "nda_basic_ge";
    language: "ka";
    parties: [Party, Party];
    confidential_info: string;
    term_days: string | number;
}

export interface LoanAgreementFormData {
    doc_type: "loan_agreement_basic_ge";
    language: "ka";
    parties: [Party, Party];
    terms: {
        loan_amount_gel: string | number;
        interest_rate_percent: string | number;
        loan_date: string;
        repayment_terms: string;
    };
}

export interface AcceptanceDeliveryActFormData {
    doc_type: "acceptance_delivery_act_ge";
    language: "ka";
    parties: [Party, Party]; // Handing over party, receiving party
    subject_description: string; // What is being handed over
    basis_document?: string; // e.g., "Cooperation Agreement #123"
    act_date: string;
}

export interface PowerOfAttorneyFormData {
    doc_type: "power_of_attorney_ge";
    language: "ka";
    principal: Party; // The one giving power
    agent: Party; // The one receiving power
    powers_description: string; // Description of powers
    duration_days: string | number;
    issue_date: string;
}

export interface EmploymentContractFormData {
    doc_type: "employment_contract_ge";
    language: "ka";
    parties: [Party, Party]; // Employer, Employee
    job_details: {
        position: string;
        job_description: string;
        work_location: string;
    };
    terms: {
        start_date: string;
        contract_type: 'indefinite' | 'fixed_term';
        fixed_term_end_date?: string;
        probation_period_days: string | number;
        salary_gel: string | number;
        salary_type: 'net' | 'gross';
        working_hours: string;
        vacation_days_per_year: string | number;
    };
}

export interface VehicleSaleAgreementFormData {
    doc_type: "vehicle_sale_agreement_ge";
    language: "ka";
    parties: [Party, Party]; // Seller, Buyer
    vehicle: {
        make: string;
        model: string;
        year: string | number;
        vin: string;
        registration_number: string;
        color: string;
    };
    terms: {
        price_gel: string | number;
        payment_date: string;
        handover_date: string;
    };
}

export interface GiftAgreementFormData {
    doc_type: "gift_agreement_ge";
    language: "ka";
    parties: [Party, Party]; // Donor, Donee
    subject: {
        description: string;
    };
    terms: {
        agreement_date: string;
        handover_conditions: string;
    };
}

export interface UserProfileData {
    fullName: string;
    idNumber: string;
    address: string;
    phone: string;
    email: string;
    bankAccountNumber: string;
    freeDocumentUsed?: boolean;
}

export interface Contractor {
    id: string; // Firestore document ID
    nickname: string;
    fullName: string;
    idNumber: string;
    address: string;
}

export type AuthUser = {
  uid: string;
  email: string | null;
} | null;

export type AllFormData =
    | RentalLeaseFormData
    | ComplaintLetterFormData
    | CooperationAgreementFormData
    | NdaFormData
    | LoanAgreementFormData
    | AcceptanceDeliveryActFormData
    | PowerOfAttorneyFormData
    | EmploymentContractFormData
    | VehicleSaleAgreementFormData
    | GiftAgreementFormData;
