import { EyeOff } from 'lucide-react';
import { useAppStore } from '../store';

export function RolePreviewBanner() {
  const { state, dispatch } = useAppStore();
  const previewRole = state.roles.find((role) => role.id === state.previewingRole);
  const currentRole = state.roles.find((role) => role.id === state.currentRole);

  if (!state.previewingRole || !previewRole) {
    return null;
  }

  return (
    <div className="role-preview-banner" role="status">
      <div>
        <p className="role-preview-title">正在预览：{previewRole.name}</p>
        <p className="role-preview-copy">
          当前账号仍为 {currentRole?.name ?? state.currentRole}，菜单与数据范围临时按预览角色展示。
        </p>
      </div>
      <button className="btn btn-secondary" type="button" onClick={() => dispatch({ type: 'exit-role-preview' })}>
        <EyeOff size={16} aria-hidden="true" />
        退出预览
      </button>
    </div>
  );
}
