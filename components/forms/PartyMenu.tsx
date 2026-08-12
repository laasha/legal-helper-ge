import React, { useRef, useEffect } from 'react';
import type { Party, UserProfileData, Contractor } from '../../types';
import { useI18n } from '../../hooks/useI18n';

interface PartyMenuProps {
    userProfile: Partial<UserProfileData>;
    contractors: Contractor[];
    onSelect: (party: Partial<Party>) => void;
    onClose: () => void;
}

const PartyMenuComponent: React.FC<PartyMenuProps> = ({ userProfile, contractors, onSelect, onClose }) => {
    const { t } = useI18n();
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                onClose();
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [onClose]);
    
    const handleSelectProfile = () => {
        onSelect({
            full_name: userProfile.fullName,
            id_number: userProfile.idNumber,
            address: userProfile.address,
        });
        onClose();
    };

    const handleSelectContractor = (contractor: Contractor) => {
        onSelect({
            full_name: contractor.fullName,
            id_number: contractor.idNumber,
            address: contractor.address,
        });
        onClose();
    };


    return (
        <div 
            ref={menuRef} 
            className="absolute right-0 mt-2 w-56 origin-top-right bg-slate-700 dark:bg-slate-800 divide-y divide-slate-600 dark:divide-slate-700 rounded-md shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none z-10 animate-scale-in"
        >
            <div className="py-1">
                {userProfile.fullName && (
                     <button type="button" onClick={handleSelectProfile} className="w-full text-left block px-4 py-2 text-sm text-slate-200 dark:text-slate-200 hover:bg-slate-600 dark:hover:bg-slate-700 transition-colors">
                        {t('form_fill_from_me')}
                    </button>
                )}
                 {contractors.map(c => (
                     <button type="button" key={c.id} onClick={() => handleSelectContractor(c)} className="w-full text-left block px-4 py-2 text-sm text-slate-200 dark:text-slate-200 hover:bg-slate-600 dark:hover:bg-slate-700 transition-colors">
                        {c.nickname}
                    </button>
                ))}
                {(!userProfile.fullName && contractors.length === 0) && (
                    <p className="px-4 py-2 text-sm text-slate-400">{t('form_fill_no_contacts')}</p>
                )}
            </div>
        </div>
    );
};

export const PartyMenu = React.memo(PartyMenuComponent);