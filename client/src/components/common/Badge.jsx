import { USER_TYPE_LABELS } from '../../utils/constants';

const ROLE_STYLES = {
  production_team: 'bg-navy-900 text-amber-300 border-navy-800',
  actor_actress: 'bg-amber-50 text-amber-800 border-amber-200',
  model: 'bg-indigo-50 text-indigo-700 border-indigo-200',
};

export function RoleBadge({ userType, className = '' }) {
  const label = USER_TYPE_LABELS[userType] || userType;
  const style = ROLE_STYLES[userType] || 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${style} ${className}`}
    >
      {label}
    </span>
  );
}

export function StatusBadge({ label, colorClass = 'bg-slate-100 text-slate-700 border-slate-200', className = '' }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${colorClass} ${className}`}
    >
      {label}
    </span>
  );
}

export default RoleBadge;
