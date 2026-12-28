import { getInitials } from '../../utils/formatters';

const SIZES = {
  xs: 'w-7 h-7 text-xs',
  sm: 'w-9 h-9 text-xs',
  md: 'w-11 h-11 text-sm',
  lg: 'w-16 h-16 text-lg',
  xl: 'w-24 h-24 text-2xl',
  '2xl': 'w-32 h-32 text-3xl',
};

export default function Avatar({ src, name = '', size = 'md', className = '' }) {
  const sizeClasses = SIZES[size] || SIZES.md;

  if (src) {
    return (
      <img
        src={src}
        alt={name || 'User avatar'}
        className={`${sizeClasses} rounded-full object-cover border border-slate-200 bg-slate-100 shrink-0 ${className}`}
      />
    );
  }

  return (
    <div
      className={`${sizeClasses} rounded-full bg-navy-900 text-amber-400 font-semibold flex items-center justify-center border border-navy-800 shrink-0 select-none ${className}`}
      aria-label={name || 'User avatar'}
    >
      {getInitials(name)}
    </div>
  );
}
