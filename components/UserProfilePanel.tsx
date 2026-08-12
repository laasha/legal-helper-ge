import React, { useState, useEffect } from 'react';
import { useI18n } from '../hooks/useI18n.ts';
import { useToast } from '../hooks/useToast.ts';
import { XMarkIcon } from './icons/XMarkIcon.tsx';
import { IdentificationIcon } from './icons/IdentificationIcon.tsx';
import { UserGroupIcon } from './icons/UserGroupIcon.tsx';
import { PlusIcon } from './icons/PlusIcon.tsx';
import { PencilIcon } from './icons/PencilIcon.tsx';
import { TrashIcon } from './icons/TrashIcon.tsx';
import type { UserProfileData, Contractor } from '../types.ts';

interface UserProfilePanelProps {
    isOpen: boolean;
    onClose: () => void;
    profileData: Partial<UserProfileData>;
    onSaveProfile: (data: Partial<UserProfileData>) => void;
    contractors: Contractor[];
    onSaveContractors: (data: Contractor[]) => void;
}

const ProfileForm = React.memo(({
    profileData,
    onSaveProfile,
    onClose,
}: {
    profileData: Partial<UserProfileData>;
    onSaveProfile: (data: Partial<UserProfileData>) => void;
    onClose: () => void;
}) => {
    const { t } = useI18n();
    const { showToast } = useToast();
    const [formData, setFormData] = useState<Partial<UserProfileData>>({});
    const inputStyle = "mt-1 block w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md shadow-sm placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500 sm:text-sm text-slate-100";

    useEffect(() => {
        setFormData(profileData);
    }, [profileData]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        onSaveProfile(formData);
        showToast(t('profile_panel_toast_success'), 'success');
        onClose();
    };

    return (
         <form onSubmit={handleSave} className="flex flex-col h-full">
            <div className="flex-grow overflow-y-auto p-6 space-y-4">
                <p className="text-sm text-slate-400">{t('profile_panel_description')}</p>
                <div>
                    <label htmlFor="fullName" className="block text-sm font-medium text-slate-300">{t('profile_panel_fullName')}</label>
                    <input type="text" id="fullName" name="fullName" value={formData.fullName || ''} onChange={handleChange} className={inputStyle} />
                </div>
                <div>
                    <label htmlFor="idNumber" className="block text-sm font-medium text-slate-300">{t('profile_panel_idNumber')}</label>
                    <input type="text" id="idNumber" name="idNumber" value={formData.idNumber || ''} onChange={handleChange} className={inputStyle} />
                </div>
                 <div>
                    <label htmlFor="address" className="block text-sm font-medium text-slate-300">{t('profile_panel_address')}</label>
                    <input type="text" id="address" name="address" value={formData.address || ''} onChange={handleChange} className={inputStyle} />
                </div>
                 <div>
                    <label htmlFor="phone" className="block text-sm font-medium text-slate-300">{t('profile_panel_phone')}</label>
                    <input type="text" id="phone" name="phone" value={formData.phone || ''} onChange={handleChange} className={inputStyle} />
                </div>
                 <div>
                    <label htmlFor="email" className="block text-sm font-medium text-slate-300">{t('profile_panel_email')}</label>
                    <input type="text" id="email" name="email" value={formData.email || ''} onChange={handleChange} className={inputStyle} />
                </div>
                <div>
                    <label htmlFor="bankAccountNumber" className="block text-sm font-medium text-slate-300">{t('profile_panel_bankAccountNumber')}</label>
                    <input type="text" id="bankAccountNumber" name="bankAccountNumber" value={formData.bankAccountNumber || ''} onChange={handleChange} className={inputStyle} />
                </div>
            </div>
            <div className="p-4 border-t border-slate-700 flex-shrink-0">
                <button type="submit" className="w-full inline-flex justify-center items-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-slate-900">{t('profile_panel_save_button')}</button>
            </div>
        </form>
    )
});

const ContractorManager = React.memo(({
    contractors,
    onSaveContractors,
}: {
    contractors: Contractor[];
    onSaveContractors: (data: Contractor[]) => void;
}) => {
    const { t } = useI18n();
    const { showToast } = useToast();
    const [editingContractor, setEditingContractor] = useState<Partial<Contractor> | null>(null);
    const inputStyle = "mt-1 block w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md shadow-sm placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500 sm:text-sm text-slate-100";
    
    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingContractor || !editingContractor.nickname || !editingContractor.fullName) return;

        let updatedContractors;
        if (editingContractor.id) {
            // Editing existing
            updatedContractors = contractors.map(c => c.id === editingContractor.id ? editingContractor as Contractor : c);
        } else {
            // Adding new
            const newContractor = { ...editingContractor, id: `c_${Date.now()}` } as Contractor;
            updatedContractors = [...contractors, newContractor];
        }
        onSaveContractors(updatedContractors);
        showToast(t('contractor_toast_saved'), 'success');
        setEditingContractor(null);
    };

    const handleDelete = (id: string) => {
        onSaveContractors(contractors.filter(c => c.id !== id));
        showToast(t('contractor_toast_deleted'), 'success');
    };

    if (editingContractor) {
        return (
            <div className="p-6">
                <h3 className="font-semibold mb-4 text-slate-100">{editingContractor.id ? t('contractor_form_title_edit') : t('contractor_form_title_add')}</h3>
                <form onSubmit={handleSave} className="space-y-4">
                    <input type="text" placeholder={t('contractor_form_nickname')} value={editingContractor.nickname || ''} onChange={e => setEditingContractor(c => ({...c, nickname: e.target.value}))} className={inputStyle} required />
                    <input type="text" placeholder={t('contractor_form_fullName')} value={editingContractor.fullName || ''} onChange={e => setEditingContractor(c => ({...c, fullName: e.target.value}))} className={inputStyle} required/>
                    <input type="text" placeholder={t('contractor_form_idNumber')} value={editingContractor.idNumber || ''} onChange={e => setEditingContractor(c => ({...c, idNumber: e.target.value}))} className={inputStyle} />
                    <input type="text" placeholder={t('contractor_form_address')} value={editingContractor.address || ''} onChange={e => setEditingContractor(c => ({...c, address: e.target.value}))} className={inputStyle} />
                    <div className="flex gap-2 pt-2">
                        <button type="submit" className="flex-1 inline-flex justify-center items-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-slate-900">{t('contractor_form_save_button')}</button>
                        <button type="button" onClick={() => setEditingContractor(null)} className="flex-1 inline-flex justify-center items-center py-2 px-4 border border-slate-600 shadow-sm text-sm font-medium rounded-md text-slate-200 bg-slate-700 hover:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-slate-900">{t('contractor_form_cancel_button')}</button>
                    </div>
                </form>
            </div>
        )
    }

    return (
        <div className="flex flex-col h-full">
            <div className="flex-grow overflow-y-auto p-6">
                 <p className="text-sm text-slate-400 mb-4">{t('contractors_panel_description')}</p>
                 {contractors.length === 0 ? (
                     <div className="text-center py-10 border-2 border-dashed border-slate-700 rounded-lg">
                        <UserGroupIcon className="w-10 h-10 mx-auto text-slate-600" />
                        <p className="mt-2 text-sm text-slate-400">{t('contractors_panel_empty')}</p>
                    </div>
                 ) : (
                    <ul className="divide-y divide-slate-800">
                        {contractors.map(c => (
                            <li key={c.id} className="flex items-center justify-between py-3">
                                <div>
                                    <p className="font-semibold text-slate-100">{c.nickname}</p>
                                    <p className="text-sm text-slate-400">{c.fullName}</p>
                                </div>
                                <div className="flex gap-2">
                                    <button onClick={() => setEditingContractor(c)} className="p-2 text-slate-400 hover:text-blue-400 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500"><PencilIcon className="w-4 h-4" /></button>
                                    <button onClick={() => handleDelete(c.id)} className="p-2 text-slate-400 hover:text-red-400 rounded-full focus:outline-none focus:ring-2 focus:ring-red-500"><TrashIcon className="w-4 h-4" /></button>
                                </div>
                            </li>
                        ))}
                    </ul>
                 )}
            </div>
            <div className="p-4 border-t border-slate-700 flex-shrink-0">
                <button onClick={() => setEditingContractor({})} className="w-full gap-2 inline-flex justify-center items-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-slate-900">
                    <PlusIcon className="w-5 h-5" />
                    {t('contractors_panel_add_button')}
                </button>
            </div>
        </div>
    )
});


const UserProfilePanelComponent: React.FC<UserProfilePanelProps> = ({ isOpen, onClose, profileData, onSaveProfile, contractors, onSaveContractors }) => {
    const { t } = useI18n();
    const [activeTab, setActiveTab] = useState<'profile' | 'contractors'>('profile');
    
    useEffect(() => {
        // Reset to profile tab when re-opened
        if(isOpen) {
            setActiveTab('profile');
        }
    }, [isOpen]);

    const TabButton: React.FC<{ tabId: 'profile' | 'contractors', children: React.ReactNode, icon: React.ReactNode }> = ({ tabId, children, icon }) => (
        <button
            onClick={() => setActiveTab(tabId)}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === tabId ? 'border-blue-500 text-blue-400' : 'border-transparent text-slate-400 hover:text-slate-200'}`}
        >
            {icon} {children}
        </button>
    );

    return (
        <>
            <div 
                className={`fixed inset-0 bg-black/30 z-40 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                onClick={onClose}
            />
            <aside 
                className={`fixed top-0 right-0 h-full w-full max-w-md bg-slate-900 shadow-2xl z-50 transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
                aria-labelledby="profile-panel-title"
            >
                <div className="flex items-center justify-between p-4 border-b border-slate-800 flex-shrink-0 bg-slate-900">
                    <h2 id="profile-panel-title" className="text-lg font-semibold text-slate-100">
                        {activeTab === 'profile' ? t('profile_panel_title') : t('contractors_panel_title')}
                    </h2>
                    <button 
                        type="button"
                        onClick={onClose}
                        className="p-2 rounded-full text-slate-400 hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-slate-900"
                    >
                        <XMarkIcon className="w-6 h-6" />
                    </button>
                </div>

                <div className="border-b border-slate-800 bg-slate-900 flex">
                    <TabButton tabId="profile" icon={<IdentificationIcon className="w-5 h-5"/>}>{t('profile_panel_title')}</TabButton>
                    <TabButton tabId="contractors" icon={<UserGroupIcon className="w-5 h-5"/>}>{t('contractors_panel_title')}</TabButton>
                </div>

                <div className="bg-slate-800/50 flex-grow h-full overflow-hidden">
                    {activeTab === 'profile' ? (
                        <ProfileForm profileData={profileData} onSaveProfile={onSaveProfile} onClose={onClose} />
                    ) : (
                        <ContractorManager contractors={contractors} onSaveContractors={onSaveContractors} />
                    )}
                </div>
            </aside>
        </>
    );
};

export const UserProfilePanel = React.memo(UserProfilePanelComponent);