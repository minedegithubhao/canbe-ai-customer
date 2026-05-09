import type { ReactNode } from 'react';

type BadgeTone = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

const statusToneMap: Record<string, BadgeTone> = {
  available: 'success',
  ready: 'success',
  hit: 'success',
  active: 'success',
  processing: 'warning',
  parsing: 'warning',
  uploaded: 'warning',
  draft: 'neutral',
  disabled: 'neutral',
  miss: 'danger',
  failed: 'danger',
};

const statusLabelMap: Record<string, string> = {
  available: '可用',
  ready: '已就绪',
  hit: '命中',
  active: '启用',
  processing: '处理中',
  parsing: '解析中',
  uploaded: '已上传',
  draft: '草稿',
  disabled: '停用',
  miss: '未命中',
  failed: '失败',
};

interface StatusBadgeProps {
  status?: string;
  tone?: BadgeTone;
  children?: ReactNode;
  label?: string;
  showDot?: boolean;
}

export function StatusBadge({ status, tone, children, label, showDot = true }: StatusBadgeProps) {
  const resolvedTone = tone ?? (status ? statusToneMap[status] : undefined) ?? 'neutral';
  const resolvedLabel = children ?? label ?? (status ? statusLabelMap[status] ?? status : '');

  return (
    <span className={`badge badge-${resolvedTone}`}>
      {showDot ? <span className="status-dot" aria-hidden="true" /> : null}
      {resolvedLabel}
    </span>
  );
}
