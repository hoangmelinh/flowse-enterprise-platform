import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
    Home, MessageSquare, Clock, Plus, Settings, Users, LogOut,
    Sparkles, ChevronDown, ChevronRight, RefreshCcw,
    PanelLeftOpen, X, ShieldCheck, AlertTriangle, ExternalLink
} from 'lucide-react';
import { FlowseLogo } from '@/components/FlowseLogo';
import WorkspaceSwitcher from '../workspace/WorkspaceSwitcher';
import { NotificationCenter } from '@/components/NotificationCenter';
import { fetchSignOut } from '@/store/modules/auth';
import type { AppDispatch, RootState } from '@/store/configureStore';
import { useSpaceTree } from '../SpaceTreeContext';
import { SpaceNode } from './components/nodes/SpaceNode';
import { fetchSpacesForWorkspace } from '@/store/modules/spaces';
import { fetchWorkspaces, fetchWorkspaceMembers } from '@/store/modules/workspaces';
import { fetchUserContexts } from '@/store/modules/users';
import { useCapabilities } from '@/hooks/useCapabilities';

import FlowseMark from '@/components/FlowseMark';

const CMS_URL = import.meta.env.VITE_CMS_URL || 'http://localhost:5174';

export default function AppSidebar() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const location = useLocation();
    const dispatch = useDispatch<AppDispatch>();
    const tree = useSpaceTree();
    const [spacesCollapsed, setSpacesCollapsed] = useState(false);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [isMobileOpen, setIsMobileOpen] = useState(false);
    const currentWorkspaceId = useSelector((s: RootState) => s.workspaces.currentWorkspaceId);
    const access_token = useSelector((s: RootState) => s.auth.access_token);
    const { currentRole, isAdmin, canAccessCms, capabilities, context } = useCapabilities();

    const handleRefreshSpaces = async () => {
        if (currentWorkspaceId != null) {
            setIsRefreshing(true);
            await dispatch(fetchSpacesForWorkspace(currentWorkspaceId));
            setTimeout(() => setIsRefreshing(false), 600);
        }
    };

    const handleLogout = () => {
        try {
            dispatch(fetchSignOut());
            navigate('/login');
        } catch (error) {
            console.error('Logout failed:', error);
        }
    };

    const navItem = (
        path: string,
        icon: React.ReactNode,
        label: string,
        badge?: React.ReactNode,
        id?: string,
    ) => {
        const isActive = location.pathname === path;
        return (
            <button
                type="button"
                id={id}
                className={`flex w-full cursor-pointer select-none items-center gap-3 rounded-xl border-0 px-3 py-2.5 text-left text-body-sm font-medium transition-colors ${isActive
                    ? 'bg-[var(--color-primary-bg)] text-[var(--color-primary-alt)] font-semibold'
                    : 'text-[var(--color-on-surface)] hover:bg-[var(--color-surface-hover)]'
                    }`}
                onClick={() => navigate(path)}
                aria-current={isActive ? 'page' : undefined}
            >
                {icon}
                <span className="flex-1">{label}</span>
                {badge}
            </button>
        );
    };

    useEffect(() => {
        if (access_token) {
            dispatch(fetchWorkspaces());
            dispatch(fetchUserContexts(currentWorkspaceId));
        }
    }, [access_token, currentWorkspaceId, dispatch]);

    useEffect(() => {
        if (currentWorkspaceId != null) {
            dispatch(fetchSpacesForWorkspace(currentWorkspaceId));
            dispatch(fetchWorkspaceMembers(currentWorkspaceId));
        }
    }, [currentWorkspaceId, dispatch]);

    const sidebarContent = (
        <aside
            id="app-sidebar"
            className={`flex w-[256px] shrink-0 flex-col overflow-x-hidden overflow-y-auto border-r border-[var(--color-border-light)] bg-[#FAF9F7] px-3 py-3 transition-all duration-300 print:hidden
                lg:relative lg:translate-x-0
                max-lg:fixed max-lg:inset-y-0 max-lg:left-0 max-lg:z-50 max-lg:shadow-2xl
                max-lg:transition-transform max-lg:duration-300 max-lg:ease-in-out
                ${isMobileOpen ? 'max-lg:translate-x-0' : 'max-lg:-translate-x-full'}
            `}
        >
            {/* Mobile close button */}
            <button
                type="button"
                className="absolute right-3 top-3 hidden max-lg:flex items-center justify-center w-7 h-7 rounded-md text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-on-surface)] transition-colors"
                onClick={() => setIsMobileOpen(false)}
                aria-label="Close sidebar"
            >
                <X size={16} />
            </button>

            {/* Brand Header — đồng bộ với Flowse Mobile & CMS (Minimal) */}
            <div className="flex items-center justify-between gap-2 border-b border-[var(--color-border-light)] px-1 pb-3 pt-0.5">
                <div
                    className="flex min-w-0 cursor-pointer items-center gap-2.5"
                    onClick={() => navigate('/home')}
                >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--color-border-light)] bg-[var(--color-surface)]">
                        <FlowseLogo size={24} />
                    </div>
                    <div className="min-w-0">
                        <div className="truncate text-[14px] font-semibold tracking-tight text-[var(--color-on-surface)]">
                            {t('sidebar.brand')}
                        </div>
                        <div className="truncate text-[11.5px] font-medium text-[var(--color-text-secondary)]">
                            Workspace Tác nghiệp
                        </div>
                    </div>
                </div>
                <NotificationCenter />
            </div>

            {/* Workspace Context Card — chống tràn ngang hoàn toàn */}
            <div className="my-2.5 rounded-lg border border-[var(--color-border-light)] bg-[var(--color-surface-subtle)] px-2.5 py-2 transition-colors hover:border-[var(--color-primary-border)] hover:bg-[var(--color-primary-bg)]/60">
                <WorkspaceSwitcher onOpenCreate={() => tree.setIsWorkspaceDialogOpen(true)} />
                <div className="mt-1 flex min-w-0 items-center gap-1.5 text-[11px] text-[var(--color-text-secondary)]">
                    <span className="shrink-0 rounded bg-[var(--color-surface-container)] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[var(--color-on-surface)]">
                        {currentRole}
                    </span>
                    {context?.user?.department_name && (
                        <span className="truncate">· {context.user.department_name}</span>
                    )}
                </div>
            </div>

            <nav className="mb-1 flex flex-col gap-1" aria-label="Điều hướng chính">
                {navItem('/home', <Home size={18} strokeWidth={1.8} />, t('sidebar.home'))}
                {navItem(
                    '/inbox',
                    <MessageSquare size={17} strokeWidth={1.9} />,
                    t('sidebar.inbox')
                )}
                {navItem('/approvals', <ShieldCheck size={18} strokeWidth={1.8} />, capabilities.can_approve ? 'Yêu cầu & Phê duyệt' : 'Đề xuất của tôi')}
                {navItem('/incidents', <AlertTriangle size={18} strokeWidth={1.8} />, 'Sự cố')}
                {navItem('/assets', <Cpu size={18} strokeWidth={1.8} />, 'Thiết bị & QR')}
                {navItem('/analytics', <Activity size={18} strokeWidth={1.8} />, 'Điều hành CMMS')}
                {navItem('/time-tracking', <Clock size={18} strokeWidth={1.8} />, t('sidebar.timeTracking'))}

                <button
                    type="button"
                    id="sidebar-ai"
                    className={`flex cursor-pointer select-none items-center gap-2.5 rounded-md px-2.5 py-1.75 text-body-sm font-medium transition-all ${location.pathname === '/ai'
                        ? 'bg-[var(--color-primary)] text-white font-semibold shadow-xs'
                        : 'text-[var(--color-on-surface)] hover:bg-[var(--color-surface-subtle)]'
                        }`}
                    onClick={() => navigate('/ai')}
                    aria-current={location.pathname === '/ai' ? 'page' : undefined}
                >
                    <Sparkles size={18} strokeWidth={1.8} />
                    <span>{t('sidebar.ai')}</span>
                </button>
            </nav>

            <div id="sidebar-spaces" className="mb-1 mt-2 flex min-w-0 flex-1 flex-col overflow-x-hidden overflow-y-auto">
                <div className="flex items-center justify-between px-2.5 py-1.5">
                    <button
                        type="button"
                        className="flex cursor-pointer items-center gap-1 border-none bg-transparent p-0 text-[11.5px] font-semibold tracking-[0.04em] uppercase text-[var(--color-text-secondary)] hover:text-[var(--color-on-surface)] transition-colors"
                        onClick={() => setSpacesCollapsed(!spacesCollapsed)}
                    >
                        {spacesCollapsed ? <ChevronRight size={12} /> : <ChevronDown size={12} />}
                        {t('sidebar.spaces')}
                    </button>
                    <div className="flex items-center gap-2">
                        <RefreshCcw
                            size={14}
                            className={`cursor-pointer text-[var(--color-text-secondary)] transition-all hover:text-[var(--color-primary-alt)] ${isRefreshing ? 'animate-spin' : ''}`}
                            onClick={handleRefreshSpaces}
                        />
                        <Plus
                            size={15}
                            className="cursor-pointer text-[var(--color-text-secondary)] transition-colors hover:text-[var(--color-primary-alt)]"
                            onClick={() => tree.setIsCreateSpaceOpen(true)}
                        />
                    </div>
                </div>

                {!spacesCollapsed && (
                    <div className="mt-0.5 flex flex-col gap-0.5">
                        {tree.spaces.map((space) => (
                            <SpaceNode key={space.id} space={space} />
                        ))}
                    </div>
                )}
            </div>

            <div className="mt-auto flex flex-col gap-0.5 border-t border-[var(--color-border-light)] pt-2">
                {canAccessCms && (
                    <a
                        href={currentWorkspaceId ? `${CMS_URL}/?workspaceId=${currentWorkspaceId}` : CMS_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex cursor-pointer select-none items-center gap-2.5 rounded-md px-2.5 py-1.75 text-body-sm font-semibold text-[var(--color-primary)] bg-[var(--color-primary-bg)] hover:bg-[var(--color-primary-fixed)] transition-all no-underline mb-1"
                    >
                        <ExternalLink size={16} strokeWidth={2} />
                        <span className="flex-1">Mở CMS Quản trị</span>
                    </a>
                )}
                {isAdmin && (
                    <div
                        className="flex cursor-pointer select-none items-center gap-2.5 rounded-md px-2.5 py-1.75 text-body-sm font-medium text-[var(--color-on-surface)] transition-all hover:bg-[var(--color-surface-hover)]"
                        onClick={() => tree.setIsInviteModalOpen(true)}
                    >
                        <Users size={18} strokeWidth={1.8} />
                        <span>{t('sidebar.invitePeople')}</span>
                    </div>
                )}
                <div
                    id="sidebar-settings"
                    className="flex cursor-pointer select-none items-center gap-2.5 rounded-md px-2.5 py-1.75 text-body-sm font-medium text-[var(--color-on-surface)] transition-all hover:bg-[var(--color-surface-hover)]"
                    onClick={() => navigate('/settings')}
                >
                    <Settings size={18} strokeWidth={1.8} />
                    <span>{t('sidebar.settings')}</span>
                </div>
                <div
                    className="flex cursor-pointer select-none items-center gap-2.5 rounded-md px-2.5 py-1.75 text-body-sm font-medium text-[var(--color-error)] transition-all hover:bg-[var(--color-error-bg)]"
                    onClick={handleLogout}
                >
                    <LogOut size={18} strokeWidth={1.8} />
                    <span>{t('sidebar.logout')}</span>
                </div>
            </div>
        </aside>
    );

    return (
        <>
            {sidebarContent}

            {/* Mobile backdrop overlay */}
            {isMobileOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px] hidden max-lg:block print:hidden"
                    onClick={() => setIsMobileOpen(false)}
                    aria-hidden="true"
                />
            )}

            {/* Mobile toggle button — only visible when sidebar is closed */}
            {!isMobileOpen && (
                <button
                    type="button"
                    id="mobile-sidebar-toggle"
                    aria-label="Open sidebar"
                    className="hidden max-lg:flex fixed bottom-5 left-4 z-50 items-center justify-center gap-2 rounded-full bg-[var(--color-primary-alt)] px-4 py-3 text-white shadow-lg shadow-[var(--color-primary-alt)]/40 transition-all hover:opacity-90 active:scale-95 print:hidden"
                    onClick={() => setIsMobileOpen(true)}
                >
                    <PanelLeftOpen size={18} />
                    <span className="text-body-sm font-semibold">{t('sidebar.menu')}</span>
                </button>
            )}
        </>
    );
}
