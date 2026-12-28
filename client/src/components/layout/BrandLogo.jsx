import { Link } from 'react-router-dom';
import { Clapperboard } from 'lucide-react';

export default function BrandLogo({ to = '/', dark = false }) {
  return (
    <Link to={to} className="inline-flex items-center gap-2.5 group">
      <div className="w-9 h-9 rounded-xl bg-navy-900 border border-amber-500/40 flex items-center justify-center shadow-xs group-hover:bg-navy-800 transition">
        <Clapperboard className="w-5 h-5 text-amber-400" />
      </div>
      <div className="flex flex-col leading-none">
        <span className={`text-lg font-extrabold tracking-tight ${dark ? 'text-white' : 'text-navy-900'}`}>
          CAST <span className="text-amber-500">HUB</span>
        </span>
        <span className={`text-[10px] font-medium tracking-wider uppercase ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
          Sri Lanka
        </span>
      </div>
    </Link>
  );
}
