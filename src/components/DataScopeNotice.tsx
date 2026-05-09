import { ShieldCheck } from 'lucide-react';
import type { DataScope } from '../types';

const scopeDescriptions: Record<DataScope, string> = {
  'all-tenants': '可查看和运营平台内全部企业数据。',
  tenant: '仅展示当前企业内的组织、客户、知识和审计数据。',
  'department-tree': '展示本部门及下级团队的会话、知识和任务。',
  department: '仅展示本部门数据。',
  self: '仅展示本人负责的会话、知识和反馈。',
  custom: '按自定义授权范围展示数据。',
};

interface DataScopeNoticeProps {
  scope: DataScope;
  label: string;
}

export function DataScopeNotice({ scope, label }: DataScopeNoticeProps) {
  return (
    <aside className="data-scope-notice" aria-label="当前数据范围">
      <ShieldCheck size={18} aria-hidden="true" />
      <div>
        <strong>{label}</strong>
        <p>{scopeDescriptions[scope]}</p>
      </div>
    </aside>
  );
}
