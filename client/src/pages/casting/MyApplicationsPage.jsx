import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Briefcase, MapPin, Calendar } from 'lucide-react';
import castingService from '../../services/castingService';
import { StatusBadge } from '../../components/common/Badge';
import { Spinner } from '../../components/common/Spinner';
import EmptyState from '../../components/common/EmptyState';
import { APPLICATION_STATUS_META } from '../../utils/constants';
import { formatDate } from '../../utils/formatters';

export default function MyApplicationsPage() {
  const { data: applications = [], isLoading } = useQuery({
    queryKey: ['myApplications'],
    queryFn: castingService.getMyApplications,
  });

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">My Applications</h1>
          <p className="text-sm text-slate-500">
            Track the status of your acting and modeling casting applications.
          </p>
        </div>
        <Link
          to="/casting"
          className="px-4 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold"
        >
          Browse More Castings
        </Link>
      </div>

      {isLoading ? (
        <div className="py-16 flex justify-center">
          <Spinner size="lg" />
        </div>
      ) : applications.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No applications submitted yet"
          description="Explore open casting opportunities and apply with your Cast Hub profile."
          action={
            <Link
              to="/casting"
              className="px-4 py-2 rounded-xl bg-navy-900 text-white text-xs font-semibold"
            >
              Browse Casting Calls
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {applications.map((app) => {
            const st = APPLICATION_STATUS_META[app.status] || APPLICATION_STATUS_META.pending;
            const casting = app.casting;
            return (
              <div
                key={app._id}
                className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-wrap items-center justify-between gap-4 shadow-xs"
              >
                <div className="space-y-1">
                  {casting ? (
                    <Link
                      to={`/casting/${casting._id}`}
                      className="text-base font-bold text-navy-900 hover:underline"
                    >
                      {casting.title}
                    </Link>
                  ) : (
                    <p className="text-base font-bold text-slate-500">Casting Removed</p>
                  )}
                  {casting && (
                    <p className="text-xs font-medium text-amber-700">{casting.productionName}</p>
                  )}
                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
                    {casting?.location && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" /> {casting.location}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" /> Applied {formatDate(app.createdAt)}
                    </span>
                  </div>
                </div>

                <StatusBadge label={st.label} colorClass={st.color} />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
