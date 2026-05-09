import type { PermissionState } from '../types';

const permissionLabels: Record<PermissionState, string> = {
  allow: '允许',
  deny: '禁止',
  approval: '需审批',
  'department-only': '仅本部门',
  'self-only': '仅本人',
  masked: '脱敏可见',
  full: '完整可见',
};

const permissionTones: Record<PermissionState, string> = {
  allow: 'success',
  deny: 'danger',
  approval: 'warning',
  'department-only': 'info',
  'self-only': 'info',
  masked: 'neutral',
  full: 'success',
};

interface PermissionBadgeProps {
  state: PermissionState;
}

export function PermissionBadge({ state }: PermissionBadgeProps) {
  return <span className={`badge badge-${permissionTones[state]}`}>{permissionLabels[state]}</span>;
}
