import React from 'react';
import { Tooltip } from '../Tooltip.tsx';

export const FormSection: React.FC<{ title: string; children: React.ReactNode }> = React.memo(({ title, children }) => (
    <div className="border-t border-slate-200 dark:border-slate-700/50 pt-6 mt-6 first:mt-0 first:border-t-0 first:pt-0">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-4">{title}</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
            {children}
        </div>
    </div>
));

interface TextInputProps {
    label: string;
    name: string;
    value: string;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    placeholder?: string;
    type?: string;
    fullWidth?: boolean;
    required?: boolean;
    error?: string;
    tooltip?: { title: string; content: string };
}

export const TextInput: React.FC<TextInputProps> = React.memo(({ label, name, value, onChange, placeholder, type = "text", fullWidth = false, required, error, tooltip }) => {
    const hasError = !!error;
    const inputClasses = `mt-1 block w-full px-3 py-2 bg-slate-100 dark:bg-slate-800 border rounded-md shadow-sm placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-1 sm:text-sm transition duration-200 ease-in-out text-slate-900 dark:text-slate-100 ${
        hasError 
            ? 'border-red-500 dark:border-red-600 ring-1 ring-red-500' 
            : 'border-slate-300 dark:border-slate-600 focus:ring-blue-500 focus:border-blue-500'
    }`;

    return (
        <div className={fullWidth ? 'md:col-span-2' : ''}>
            <label htmlFor={name} className="flex items-center text-sm font-medium text-slate-700 dark:text-slate-300">
                {label}
                {required && <span className="text-red-500 ml-1">*</span>}
                {tooltip && <Tooltip title={tooltip.title} content={tooltip.content} />}
            </label>
            <input
                type={type}
                id={name}
                name={name}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                className={inputClasses}
                autoComplete="off"
                required={required}
                aria-invalid={hasError}
                aria-describedby={hasError ? `${name}-error` : undefined}
            />
            {hasError && <p id={`${name}-error`} className="mt-1 text-sm text-red-500 dark:text-red-400">{error}</p>}
        </div>
    );
});

interface TextAreaProps {
    label: string;
    name: string;
    value: string;
    onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
    placeholder?: string;
    rows?: number;
    fullWidth?: boolean;
    required?: boolean;
    error?: string;
}

export const TextArea: React.FC<TextAreaProps> = React.memo(({ label, name, value, onChange, placeholder, rows = 4, fullWidth = true, required, error }) => {
    const hasError = !!error;
    const textAreaClasses = `mt-1 block w-full px-3 py-2 bg-slate-100 dark:bg-slate-800 border rounded-md shadow-sm placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-1 sm:text-sm transition duration-200 ease-in-out text-slate-900 dark:text-slate-100 ${
        hasError 
            ? 'border-red-500 dark:border-red-600 ring-1 ring-red-500' 
            : 'border-slate-300 dark:border-slate-600 focus:ring-blue-500 focus:border-blue-500'
    }`;
    
    return (
        <div className={fullWidth ? 'md:col-span-2' : ''}>
            <label htmlFor={name} className="flex items-center text-sm font-medium text-slate-700 dark:text-slate-300">
                {label}
                {required && <span className="text-red-500 ml-1">*</span>}
            </label>
            <textarea
                id={name}
                name={name}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                rows={rows}
                className={textAreaClasses}
                required={required}
                aria-invalid={hasError}
                aria-describedby={hasError ? `${name}-error` : undefined}
            />
            {hasError && <p id={`${name}-error`} className="mt-1 text-sm text-red-500 dark:text-red-400">{error}</p>}
        </div>
    );
});