import { ChevronDown, Check, Building2 } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { Dropdown } from 'antd';
import type { MenuProps } from 'antd';
import { useTranslation } from 'react-i18next';
import type { AppDispatch, RootState } from '../../../store/configureStore';
import { setCurrentWorkspaceId } from '../../../store/modules/workspaces';

export default function WorkspaceSwitcher({ onOpenCreate }: { onOpenCreate: () => void }) {
    const { t } = useTranslation('common');
    const dispatch = useDispatch<AppDispatch>();
    const { listWorkspaces, currentWorkspaceId, isLoadingWorkspaces } = useSelector(
        (s: RootState) => s.workspaces,
    );

    const current = listWorkspaces.find((w) => w.workspace_id === currentWorkspaceId);

    const items: MenuProps['items'] = [
        {
            key: 'label',
            type: 'group',
            label: (
                <span className="text-micro font-extrabold uppercase tracking-[0.06em] text-[var(--color-text-tertiary)]">
                    Workspaces
                </span>
            ),
        },
        ...(listWorkspaces.length === 0 && !isLoadingWorkspaces
            ? [
                  {
                      key: 'empty',
                      label: (
                          <span className="text-caption text-[var(--color-text-tertiary)]">
                              {t('workspace.noWorkspace')}
                          </span>
                      ),
                      disabled: true,
                  },
              ]
            : listWorkspaces.map((w) => ({
                  key: String(w.workspace_id),
                  label: (
                      <div className="flex items-center gap-2">
                          <Building2 className="h-4 w-4 text-[var(--color-primary)]" />
                          <span className="flex-1 truncate">{w.name}</span>
                          {w.workspace_id === currentWorkspaceId ? (
                              <Check className="h-4 w-4 text-[var(--color-primary)]" />
                          ) : null}
                      </div>
                  ),
                  onClick: () => dispatch(setCurrentWorkspaceId(w.workspace_id)),
              }))),
        { type: 'divider' },
        {
            key: 'create',
            label: t('workspace.createNew'),
            onClick: onOpenCreate,
        },
    ];

    return (
        <Dropdown menu={{ items }} trigger={['click']} placement="bottomLeft">
            <button
                type="button"
                className="flex h-auto w-full min-w-0 cursor-pointer items-center justify-between gap-2 overflow-hidden rounded-md border-none bg-transparent p-0 text-left transition-colors"
            >
                <span className="min-w-0 flex-1 truncate text-[13px] font-bold text-[#111827]">
                    {isLoadingWorkspaces
                        ? 'Đang tải...'
                        : current?.name ?? (listWorkspaces[0]?.name || t('workspace.noWorkspace'))}
                </span>
                <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
            </button>
        </Dropdown>
    );
}
