import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Users,
  Ruler,
  Phone,
  CheckCircle2,
  Send,
  Clapperboard,
  Edit3,
} from 'lucide-react';
import castingService from '../../services/castingService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import Avatar from '../../components/common/Avatar';
import { StatusBadge } from '../../components/common/Badge';
import { PageLoader } from '../../components/common/Spinner';
import EmptyState from '../../components/common/EmptyState';
import {
  USER_TYPES,
  CASTING_STATUS_META,
  APPLICATION_STATUS_META,
} from '../../utils/constants';
import { formatDate, getErrorMessage } from '../../utils/formatters';

export default function CastingDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const queryClient = useQueryClient();

  const [coverNote, setCoverNote] = useState('');

  const { data: casting, isLoading, isError } = useQuery({
    queryKey: ['casting', id],
    queryFn: () => castingService.getById(id),
    enabled: Boolean(id),
  });

  const applyMutation = useMutation({
    mutationFn: () => castingService.apply(id, coverNote),
    onSuccess: () => {
      setCoverNote('');
      queryClient.invalidateQueries({ queryKey: ['casting', id] });
      queryClient.invalidateQueries({ queryKey: ['myApplications'] });
      toast.success('Your application has been submitted!');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  if (isLoading) return <PageLoader message="Loading casting details..." />;

  if (isError || !casting) {
    return (
      <EmptyState
        icon={Clapperboard}
        title="Casting opportunity not found"
        description="This casting advertisement may have been removed."
        action={
          <Link to="/casting" className="px-4 py-2 rounded-xl bg-navy-900 text-white text-xs font-semibold">
            Back to Castings
          </Link>
        }
      />
    );
  }

  const isOwner = casting.createdBy?._id === user?._id;
  const isTalent = user?.userType !== USER_TYPES.PRODUCTION_TEAM;
  const statusMeta = CASTING_STATUS_META[casting.status] || CASTING_STATUS_META.published;
  const myAppMeta = casting.myApplication
    ? APPLICATION_STATUS_META[casting.myApplication.status]
    : null;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <Link
          to="/casting"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-navy-900"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Casting Opportunities
        </Link>
        {isOwner && (
          <Link
            to={`/casting/edit/${casting._id}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-navy-900"
          >
            <Edit3 className="w-3.5 h-3.5" />
            Edit Advertisement
          </Link>
        )}
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
        {casting.image?.url && (
          <img
            src={casting.image.url}
            alt={casting.title}
            className="w-full max-h-80 object-cover border-b border-slate-100"
          />
        )}

        <div className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge label={statusMeta.label} colorClass={statusMeta.color} />
                <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-xs font-medium">
                  {casting.requiredTalentType === 'actor_actress'
                    ? 'Actor / Actress'
                    : casting.requiredTalentType === 'model'
                    ? 'Model'
                    : 'Actors & Models'}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900 pt-1">
                {casting.title}
              </h1>
              <p className="text-sm font-semibold text-amber-700">{casting.productionName}</p>
            </div>

            <Link
              to={`/profile/${casting.createdBy?._id}`}
              className="flex items-center gap-2.5 p-2.5 rounded-2xl bg-slate-50 border border-slate-100 hover:border-slate-200 transition"
            >
              <Avatar
                src={casting.creatorProfile?.profilePicture?.url}
                name={casting.createdBy?.fullName}
                size="sm"
              />
              <div className="text-left">
                <p className="text-xs font-bold text-navy-900">{casting.createdBy?.fullName}</p>
                <p className="text-[11px] text-slate-500">Production Team</p>
              </div>
            </Link>
          </div>

          {/* Key Specs */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
              <p className="text-[11px] text-slate-500 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" /> Location
              </p>
              <p className="text-sm font-semibold text-navy-900 mt-0.5">{casting.location}</p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
              <p className="text-[11px] text-slate-500 flex items-center gap-1">
                <Users className="w-3.5 h-3.5" /> Gender & Age
              </p>
              <p className="text-sm font-semibold text-navy-900 mt-0.5 capitalize">
                {casting.gender}
                {casting.minAge || casting.maxAge
                  ? ` · ${casting.minAge || 'Any'}–${casting.maxAge || 'Any'} yrs`
                  : ''}
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
              <p className="text-[11px] text-slate-500 flex items-center gap-1">
                <Ruler className="w-3.5 h-3.5" /> Height
              </p>
              <p className="text-sm font-semibold text-navy-900 mt-0.5">
                {casting.heightRequirement || 'Not specified'}
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
              <p className="text-[11px] text-slate-500 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" /> Deadline
              </p>
              <p className="text-sm font-semibold text-navy-900 mt-0.5">
                {formatDate(casting.applicationDeadline)}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="text-sm font-bold text-navy-900">Role Description</h2>
            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
              {casting.description}
            </p>
          </div>

          {casting.requiredSkills?.length > 0 && (
            <div className="space-y-2">
              <h2 className="text-sm font-bold text-navy-900">Required Skills</h2>
              <div className="flex flex-wrap gap-2">
                {casting.requiredSkills.map((skill) => (
                  <span
                    key={skill}
                    className="px-3 py-1 rounded-full bg-slate-100 text-navy-900 text-xs font-medium"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {casting.experienceRequirements && (
            <div className="space-y-2">
              <h2 className="text-sm font-bold text-navy-900">Experience Requirements</h2>
              <p className="text-sm text-slate-700 whitespace-pre-line">
                {casting.experienceRequirements}
              </p>
            </div>
          )}

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center gap-3">
            <Phone className="w-4 h-4 text-amber-600 shrink-0" />
            <div>
              <p className="text-xs font-semibold text-slate-500">Contact Information</p>
              <p className="text-sm font-medium text-navy-900">{casting.contactInfo}</p>
            </div>
          </div>

          {/* Application Section for Actors & Models */}
          {isTalent && (
            <div className="pt-4 border-t border-slate-100">
              {casting.hasApplied ? (
                <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
                    <div>
                      <p className="text-sm font-bold text-emerald-900">
                        You have applied for this role
                      </p>
                      <p className="text-xs text-emerald-700">
                        Track updates in My Applications.
                      </p>
                    </div>
                  </div>
                  {myAppMeta && (
                    <StatusBadge label={myAppMeta.label} colorClass={myAppMeta.color} />
                  )}
                </div>
              ) : casting.status === 'closed' ? (
                <div className="p-4 rounded-2xl bg-slate-100 text-sm text-slate-600 text-center">
                  This casting opportunity is currently closed for new applications.
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    applyMutation.mutate();
                  }}
                  className="space-y-3"
                >
                  <h2 className="text-sm font-bold text-navy-900">Apply for this Opportunity</h2>
                  <p className="text-xs text-slate-500">
                    Your Cast Hub profile, portfolio images, and introduction video will be shared with the production team.
                  </p>
                  <textarea
                    rows={3}
                    value={coverNote}
                    onChange={(e) => setCoverNote(e.target.value)}
                    placeholder="Optional cover note: highlight relevant acting/modeling experience or availability..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-navy-900 resize-none"
                  />
                  <button
                    type="submit"
                    disabled={applyMutation.isPending}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold transition disabled:opacity-60"
                  >
                    <Send className="w-4 h-4" />
                    {applyMutation.isPending ? 'Submitting...' : 'Submit Application'}
                  </button>
                </form>
              )}
            </div>
          )}

          {isOwner && (
            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <Link
                to="/casting/manage"
                className="px-4 py-2 rounded-xl bg-navy-900 text-white text-xs font-semibold hover:bg-navy-800"
              >
                Manage Applicants ({casting.applicantsCount || 0})
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
