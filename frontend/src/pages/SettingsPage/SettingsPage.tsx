import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    Settings, User, Bell, Shield, Palette, Globe,
    ChevronRight, ExternalLink, ShieldCheck
} from 'lucide-react';
import type { SettingsTab } from '../../types/app';
import { useCapabilities } from '@/hooks/useCapabilities';
import Notifications from './components/Notifications';
import Theme from './components/Theme';
import Profile from './components/Profile';
import Security from './components/Security';

export default function SettingsPage() {
    const { t } = useTranslation('settings');
    const { canAccessCms } = useCapabilities();
    const [activeTab, setActiveTab] = useState<SettingsTab>('profile');

    const tabs = [
        { id: 'profile' as SettingsTab, label: t('tabs.profile'), icon: <User size={16} /> },
        { id: 'notifications' as SettingsTab, label: t('tabs.notifications'), icon: <Bell size={16} /> },
        { id: 'theme' as SettingsTab, label: t('tabs.appearance'), icon: <Palette size={16} /> },
        { id: 'security' as SettingsTab, label: t('tabs.security'), icon: <Shield size={16} /> },
        ...(canAccessCms
            ? [{ id: 'workspace' as SettingsTab, label: t('tabs.workspace'), icon: <Globe size={16} /> }]
            : []),
    ];

    return (
        <div className="flex h-full flex-col overflow-hidden bg-[var(--color-surface-container-lowest)] transition-colors duration-250">
            <header className="flex shrink-0 items-center gap-2.5 border-b border-[var(--color-border-light)] bg-[#FAF9F7] px-6 py-4 2xl:px-8">
                <Settings size={20} className="text-[var(--color-text-secondary)]" />
                <h1 className="m-0 text-h2 font-bold text-[var(--color-on-surface)]">{t('title')}</h1>
            </header>

            <div className="flex flex-1 overflow-hidden max-md:flex-col">
                {/* Sidebar — horizontal on mobile */}
                <nav className="flex w-55 2xl:w-64 shrink-0 flex-col gap-0.5 border-r border-[var(--color-border-light)] bg-[#FAF9F7] px-3 py-4 max-md:w-full max-md:flex-row max-md:overflow-x-auto max-md:border-r-0 max-md:border-b max-md:py-2 max-md:px-4">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            className={`flex w-full items-center gap-2 rounded-lg border-none px-3 py-2.25 text-left text-body-sm font-semibold transition-all duration-150 max-md:w-auto max-md:shrink-0 max-md:whitespace-nowrap ${activeTab === tab.id
                                ? 'bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary)]'
                                : 'bg-transparent text-[var(--color-text-secondary)] hover:bg-[var(--color-primary-bg)] hover:text-[var(--color-on-surface)]'
                                }`}
                            onClick={() => setActiveTab(tab.id)}
                        >
                            {tab.icon}
                            <span>{tab.label}</span>
                            <ChevronRight size={14} className="ml-auto opacity-50 max-md:hidden" />
                        </button>
                    ))}
                </nav>

                {/* Content */}
                <div className="flex-1 overflow-y-auto px-8 py-6 2xl:px-12 max-md:px-4">
                    <div className="mx-auto w-full max-w-3xl 2xl:max-w-4xl">
                    {/* Profile */}
                    {activeTab === 'profile' && (
                        <Profile />
                    )}

                    {/* Notifications */}
                    {activeTab === 'notifications' && (
                        <Notifications />
                    )}

                    {/* Theme */}
                    {activeTab === 'theme' && (
                        <Theme />
                    )}

                    {/* Security */}
                    {activeTab === 'security' && (
                        <Security />
                    )}

                    {/* Workspace -> governed in separate CMS cluster */}
                    {activeTab === 'workspace' && (
                        <div className="max-w-2xl rounded-2xl border border-[#E6E4DD] bg-white p-6 shadow-xs">
                            <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8F3F1] text-[#0E7C74]">
                                <ShieldCheck size={20} />
                            </div>
                            <h2 className="m-0 text-lg font-bold text-[#1C1B18]">
                                Quản trị Workspace đã tách sang cụm CMS riêng biệt
                            </h2>
                            <p className="mt-2 text-sm text-[#575652]">
                                Để tránh thao tác nhầm giữa môi trường làm việc hàng ngày và cấu hình hệ thống, việc đổi tên/xóa Workspace, phân quyền thành viên, cây phòng ban và cấu hình Workflow/SLA được thực hiện tập trung tại CMS Quản trị.
                            </p>
                            <a
                                href={`${import.meta.env.VITE_CMS_URL || 'http://localhost:5174'}/workspace-settings`}
                                target="_blank"
                                rel="noreferrer"
                                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#0E7C74] px-4 py-2 text-sm font-semibold text-white no-underline hover:bg-[#0A625B]"
                            >
                                <span>Mở Cài đặt Workspace trên CMS (:5174)</span>
                                <ExternalLink size={14} />
                            </a>
                        </div>
                    )}
                    </div>
                </div>
            </div>
        </div>
    );
}
