import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Plus,
  Edit3,
  Trash2,
  Users,
  Lock,
  Unlock,
  Clapperboard,
  ExternalLink,
} from 'lucide-react';
import castingService from '../../services/castingService';
import { useToast } from '../../context/ToastContext';
import Avatar from '../../components/common/Avatar';
import { RoleBadge, StatusBadge } from '../../components/common/Badge';
import { Spinner } from '../../components/common/Spinner';
import EmptyState from '../../components/common/EmptyState';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import Modal from '../../components/common/Modal';
import {
  CASTING_STATUS_META,
  APPLICATION_STATUS_META,
} from '../../utils/constants';
import { formatDate, getErrorMessage } from '../../utils/formatters';

function ApplicantsModal({ casting, onClose }) {
  const toast = useToast();
  const queryClient = useQueryClient();

  const { data: applicants = [], isLoading } = useQuery({
    queryKey: ['applicants', casting?._id],
    queryFn: () => castingService.getApplicants(casting._id),
    enabled: Boolean(casting?._id),
  });

  const statusMutation = useMutation({
    mutationFn: ({ appId, status }) => castingService.updateApplicationStatus(appId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applicants', casting._id] });
      toast.success('Application status updated');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  return (
    <Modal
      open={Boolean(casting)}
      title={casting ? `Applicants — ${casting.title}` : 'Applicants'}
      onClose={onClose}
      maxWidth="max-w-2xl"
    >
      {isLoading ? (
        <div className="py-10 flex justify-center">
          <Spinner />
        </div>
      ) : applicants.length === 0 ? (
        <p className="text-sm text-slate-500 text-center py-8">
          No applications received for this casting call yet.
        </p>
      ) : (
        <div className="space-y-4">
          {applicants.map((app) => {
            const st = APPLICATION_STATUS_META[app.status] || APPLICATION_STATUS_META.pending;
            return (
              <div
                key={app._id}
                className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <Link to={`/profile/${app.applicant._id}`} onClick={onClose}>
                      <Avatar
                        src={app.applicantProfile?.profilePicture?.url}
                        name={app.applicant.fullName}
                        size="md"
                      />
                    </Link>
                    <div>
                      <Link
                        to={`/profile/${app.applicant._id}`}
                        onClick={onClose}
                        className="text-sm font-bold text-navy-900 hover:underline inline-flex items-center gap-1"
                      >
                        {app.applicant.fullName}
                        <ExternalLink className="w-3 h-3 text-slate-400" />
                      </Link>
                      <div className="flex flex-wrap items-center gap-2 mt-0.5">
                        <RoleBadge userType={app.applicant.userType} />
                        {app.applicantProfile?.location && (
                          <span className="text-xs text-slate-500">
                            {app.applicantProfile.location}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <StatusBadge label={st.label} colorClass={st.color} />
                </div>

                {app.coverNote && (
                  <p className="text-xs text-slate-700 bg-white p-3 rounded-xl border border-slate-100 whitespace-pre-line">
                    {app.coverNote}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <span className="text-[11px] text-slate-400">
                    Applied {formatDate(app.createdAt)}
                  </span>
                  <div className="flex items-center gap-2">
                    <label className="text-xs font-semibold text-slate-600">Status:</label>
                    <select
                      value={app.status}
                      disabled={statusMutation.isPending}
                      onChange={(e) =>
                        statusMutation.mutate({ appId: app._id, status: e.target.value })
                      }
                      className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-navy-900 focus:outline-none focus:border-navy-900"
                    >
                      <option value="pending">Pending</option>
                      <option value="under_review">Under Review</option>
                      <option value="shortlisted">Shortlisted</option>
                      <option value="selected">Selected</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Modal>
  );
}

export default function ManageCastingsPage() {
  const toast = useToast();
  const queryClient = useQueryClient();

  const [selectedCasting, setSelectedCasting] = useState(null);
  const [castingToDelete, setCastingToDelete] = useState(null);

  const { data: castings = [], isLoading } = useQuery({
    queryKey: ['myCastings'],
    queryFn: castingService.getMine,
  });

  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, status }) => castingService.updateStatus(id, status),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['myCastings'] });
      queryClient.invalidateQueries({ queryKey: ['castings'] });
      toast.success(res.message);
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => castingService.delete(id),
    onSuccess: () => {
      setCastingToDelete(null);
      queryClient.invalidateQueries({ queryKey: ['myCastings'] });
      queryClient.invalidateQueries({ queryKey: ['castings'] });
      toast.success('Casting advertisement deleted');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">Manage Casting Advertisements</h1>
          <p className="text-sm text-slate-500">
            Create, edit, publish/close your casting calls and review applicants.
          </p>
        </div>
        <Link
          to="/casting/create"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold transition"
        >
          <Plus className="w-4 h-4" />
          New Casting Call
        </Link>
      </div>

      {isLoading ? (
        <div className="py-16 flex justify-center">
          <Spinner size="lg" />
        </div>
      ) : castings.length === 0 ? (
        <EmptyState
          icon={Clapperboard}
          title="No casting advertisements yet"
          description="Publish your first casting call to start receiving applications from Sri Lankan actors and models."
          action={
            <Link
              to="/casting/create"
              className="px-4 py-2 rounded-xl bg-navy-900 text-white text-xs font-semibold"
            >
              Create Casting Advertisement
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {castings.map((item) => {
            const st = CASTING_STATUS_META[item.status] || CASTING_STATUS_META.published;
            const isOpen = item.status === 'published';

            return (
              <div
                key={item._id}
                className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      to={`/casting/${item._id}`}
                      className="text-base font-bold text-navy-900 hover:underline"
                    >
                      {item.title}
                    </Link>
                    <StatusBadge label={st.label} colorClass={st.color} />
                  </div>
                  <p className="text-xs text-slate-500">
                    {item.productionName} · {item.location} · Deadline{' '}
                    {formatDate(item.applicationDeadline)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setSelectedCasting(item)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold"
                  >
                    <Users className="w-3.5 h-3.5" />
                    Applicants ({item.applicantsCount || 0})
                  </button>

                  <button
                    type="button"
                    disabled={toggleStatusMutation.isPending}
                    onClick={() =>
                      toggleStatusMutation.mutate({
                        id: item._id,
                        status: isOpen ? 'closed' : 'published',
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700"
                  >
                    {isOpen ? (
                      <>
                        <Lock className="w-3.5 h-3.5" /> Close
                      </>
                    ) : (
                      <>
                        <Unlock className="w-3.5 h-3.5" /> Re-open
                      </>
                    )}
                  </button>

                  <Link
                    to={`/casting/edit/${item._id}`}
                    className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600"
                    title="Edit"
                  >
                    <Edit3 className="w-4 h-4" />
                  </Link>

                  <button
                    type="button"
                    onClick={() => setCastingToDelete(item)}
                    className="p-2 rounded-xl border border-slate-200 hover:bg-rose-50 hover:text-rose-600 text-slate-600"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ApplicantsModal
        casting={selectedCasting}
        onClose={() => setSelectedCasting(null)}
      />

      <ConfirmDialog
        open={Boolean(castingToDelete)}
        title="Delete Casting Advertisement"
        message={`Deleting "${castingToDelete?.title}" will also remove all received applications. This cannot be undone.`}
        confirmText="Delete"
        isLoading={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate(castingToDelete._id)}
        onCancel={() => setCastingToDelete(null)}
      />
    </div>
  );
}
