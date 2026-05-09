import type { RiskLevel } from '../types';

const riskLabels: Record<RiskLevel, string> = {
  high: '高风险',
  medium: '中风险',
  low: '低风险',
};

const riskTones: Record<RiskLevel, string> = {
  high: 'danger',
  medium: 'warning',
  low: 'success',
};

interface RiskBadgeProps {
  level: RiskLevel;
}

export function RiskBadge({ level }: RiskBadgeProps) {
  return <span className={`badge badge-${riskTones[level]}`}>{riskLabels[level]}</span>;
}
