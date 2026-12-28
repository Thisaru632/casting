import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Clapperboard,
  Plus,
  Search,
  MapPin,
  Calendar,
  Users,
  Briefcase,
  FolderKanban,
} from 'lucide-react';
import castingService from '../../services/castingService';
import { useAuth } from '../../context/AuthContext';
import { StatusBadge } from '../../components/common/Badge';
import { Spinner } from '../../components/common/Spinner';
import EmptyState from '../../components/common/EmptyState';
import { USER_TYPES, CASTING_STATUS_META, SRI_LANKA_CITIES } from '../../utils/constants';
import { formatDate } from '../../utils/formatters';

const TALENT_LABELS = {
  actor_actress: 'Actor / Actress',
  model: 'Model',
  both: 'Actors & Models',
};

export default function CastingListPage() {
  const { user } = useAuth();
  const isProduction = user?.userType === USER_TYPES.PRODUCTION_TEAM;

  const [q, setQ] = useState('');
  const [location, setLocation] = useState('');
  const [talentType, setTalentType] = useState('');
  const [gender, setGender] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['castings', { q, location, talentType, gender, page }],
    queryFn: () =>
      castingService.list({ q, location, talentType, gender, page, limit: 12 }),
  });

  const castings = data?.data || [];
  const meta = data?.meta || {};

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">Casting Opportunities</h1>
          <p className="text-sm text-slate-500">
            Browse verified acting and modeling calls across Sri Lanka.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isProduction ? (
            <>
              <Link
                to="/casting/manage"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-navy-900 text-xs font-semibold transition"
              >
                <FolderKanban className="w-4 h-4" />
                Manage My Castings
              </Link>
              <Link
                to="/casting/create"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold transition"
              >
                <Plus className="w-4 h-4" />
                Post Casting Call
              </Link>
            </>
          ) : (
            <Link
              to="/casting/my-applications"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold transition"
            >
              <Briefcase className="w-4 h-4" />
              My Applications
            </Link>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 grid sm:grid-cols-2 lg:grid-cols-4 gap-3 shadow-xs">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            placeholder="Search title, production, skills..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-navy-900"
          />
        </div>

        <div>
          <input
            list="casting-cities"
            type="text"
            value={location}
            onChange={(e) => {
              setLocation(e.target.value);
              setPage(1);
            }}
            placeholder="Filter by location..."
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-navy-900"
          />
          <datalist id="casting-cities">
            {SRI_LANKA_CITIES.map((city) => (
              <option key={city} value={city} />
            ))}
          </datalist>
        </div>

        <select
          value={talentType}
          onChange={(e) => {
            setTalentType(e.target.value);
            setPage(1);
          }}
          className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none focus:border-navy-900"
        >
          <option value="">All Talent Types</option>
          <option value="actor_actress">Actor / Actress</option>
          <option value="model">Model</option>
          <option value="both">Both Actors & Models</option>
        </select>

        <select
          value={gender}
          onChange={(e) => {
            setGender(e.target.value);
            setPage(1);
          }}
          className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none focus:border-navy-900"
        >
          <option value="">Any Gender</option>
          <option value="male">Male</option>
          <option value="female">Female</option>
          <option value="any">Open to All</option>
        </select>
      </div>

      {/* Results */}
      {isLoading ? (
        <div className="py-16 flex justify-center">
          <Spinner size="lg" />
        </div>
      ) : castings.length === 0 ? (
        <EmptyState
          icon={Clapperboard}
          title="No open casting opportunities found"
          description="Try clearing your filters or check back soon for new production calls."
          action={
            isProduction && (
              <Link
                to="/casting/create"
                className="px-4 py-2 rounded-xl bg-navy-900 text-white text-xs font-semibold"
              >
                Create First Casting Call
              </Link>
            )
          }
        />
      ) : (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {castings.map((item) => {
              const statusMeta = CASTING_STATUS_META[item.status] || CASTING_STATUS_META.published;
              return (
                <Link
                  key={item._id}
                  to={`/casting/${item._id}`}
                  className="bg-white rounded-2xl border border-slate-200 overflow-hidden hover:border-navy-900/40 hover:shadow-md transition flex flex-col"
                >
                  {item.image?.url && (
                    <img
                      src={item.image.url}
                      alt={item.title}
                      className="w-full h-40 object-cover border-b border-slate-100"
                    />
                  )}
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-semibold">
                          {TALENT_LABELS[item.requiredTalentType] || item.requiredTalentType}
                        </span>
                        <StatusBadge label={statusMeta.label} colorClass={statusMeta.color} />
                      </div>
                      <h2 className="text-base font-bold text-navy-900 line-clamp-1">
                        {item.title}
                      </h2>
                      <p className="text-xs font-semibold text-slate-600">
                        {item.productionName}
                      </p>
                      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                        {item.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-500">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          {item.location}
                        </span>
                        <span className="capitalize">{item.gender} gender</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          Due {formatDate(item.applicationDeadline)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Users className="w-3.5 h-3.5 text-slate-400" />
                          {item.applicantsCount || 0} applied
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>

          {meta.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold disabled:opacity-50"
              >
                Previous
              </button>
              <span className="text-xs text-slate-600 font-medium">
                Page {page} of {meta.totalPages}
              </span>
              <button
                type="button"
                disabled={!meta.hasMore}
                onClick={() => setPage((p) => p + 1)}
                className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold disabled:opacity-50"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
