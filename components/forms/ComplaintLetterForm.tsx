import React, { useState } from 'react';
import type { ComplaintLetterFormData } from '../../types.ts';
import { FormSection, TextInput, TextArea } from './FormControls.tsx';
import { useI18n } from '../../hooks/useI18n.ts';

interface ComplaintLetterFormProps {
    onSubmit: (formData: ComplaintLetterFormData) => void;
    isLoading: boolean;
    price: number;
    isFree: boolean;
}

const ComplaintLetterFormComponent: React.FC<ComplaintLetterFormProps> = ({ onSubmit, isLoading, price, isFree }) => {
    const { t } = useI18n();
    const [errors, setErrors] = useState<any>({});
    const [formData, setFormData] = useState<ComplaintLetterFormData>({
        doc_type: "complaint_letter_ge",
        language: "ka",
        recipient: { name: "", address: "" },
        sender: { full_name: "", address: "" },
        subject: "",
        facts: "",
        remedy: "",
        attachments: ""
    });

    const validate = (): { newErrors: any, isValid: boolean } => {
        const newErrors: any = { recipient: {}, sender: {} };
        let isValid = true;
        const checkRequired = (val: string) => val && val.trim() !== '';

        if (!checkRequired(formData.recipient.name)) { newErrors.recipient.name = t('validation_required'); isValid = false; }
        if (!checkRequired(formData.recipient.address)) { newErrors.recipient.address = t('validation_required'); isValid = false; }
        if (!checkRequired(formData.sender.full_name)) { newErrors.sender.full_name = t('validation_required'); isValid = false; }
        if (!checkRequired(formData.sender.address)) { newErrors.sender.address = t('validation_required'); isValid = false; }
        if (!checkRequired(formData.subject)) { newErrors.subject = t('validation_required'); isValid = false; }
        if (!checkRequired(formData.facts)) { newErrors.facts = t('validation_required'); isValid = false; }
        if (!checkRequired(formData.remedy)) { newErrors.remedy = t('validation_required'); isValid = false; }
        
        return { newErrors, isValid };
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>, section: 'recipient' | 'sender' | null = null) => {
        const { name, value } = e.target;
        setErrors({}); // Clear errors on change

        if (section) {
            setFormData(prev => ({
                ...prev,
                [section]: { ...prev[section], [name]: value }
            }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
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

    const isFormIncomplete = !formData.recipient.name || !formData.sender.full_name || !formData.subject || !formData.facts || !formData.remedy;

    return (
        <form onSubmit={handleSubmit} noValidate>
            <FormSection title={t('form_recipient_title')}>
                <TextInput required label={t('form_recipient_name_label')} name="name" value={formData.recipient.name} onChange={(e) => handleChange(e, 'recipient')} placeholder={t('form_recipient_name_placeholder')} error={errors.recipient?.name} />
                <TextInput required label={t('form_address_label')} name="address" value={formData.recipient.address} onChange={(e) => handleChange(e, 'recipient')} placeholder={t('form_address_placeholder')} error={errors.recipient?.address} />
            </FormSection>
            
            <FormSection title={t('form_sender_title')}>
                <TextInput required label={t('form_sender_name_label')} name="full_name" value={formData.sender.full_name} onChange={(e) => handleChange(e, 'sender')} placeholder={t('form_sender_name_placeholder')} error={errors.sender?.full_name} />
                <TextInput label={t('form_phone_optional_label')} name="phone" value={formData.sender.phone ?? ''} onChange={(e) => handleChange(e, 'sender')} />
                <TextInput required label={t('form_address_label')} name="address" value={formData.sender.address} onChange={(e) => handleChange(e, 'sender')} placeholder={t('form_address_placeholder')} fullWidth={true} error={errors.sender?.address} />
            </FormSection>

            <FormSection title={t('form_complaint_content_title')}>
                 <TextInput required label={t('form_complaint_subject_label')} name="subject" value={formData.subject} onChange={(e) => handleChange(e)} placeholder={t('form_complaint_subject_placeholder')} fullWidth={true} error={errors.subject} />
                 <TextArea required label={t('form_complaint_facts_label')} name="facts" value={formData.facts} onChange={(e) => handleChange(e)} placeholder={t('form_complaint_facts_placeholder')} rows={6} error={errors.facts} />
                 <TextArea required label={t('form_complaint_remedy_label')} name="remedy" value={formData.remedy} onChange={(e) => handleChange(e)} placeholder={t('form_complaint_remedy_placeholder')} rows={3} error={errors.remedy} />
                 <TextInput label={t('form_complaint_attachments_label')} name="attachments" value={formData.attachments ?? ''} onChange={(e) => handleChange(e)} placeholder={t('form_complaint_attachments_placeholder')} fullWidth={true}/>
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

export const ComplaintLetterForm = React.memo(ComplaintLetterFormComponent);