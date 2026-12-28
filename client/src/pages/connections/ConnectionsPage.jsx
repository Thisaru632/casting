import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Users, UserPlus, Clock, Check, X, Trash2, MapPin } from 'lucide-react';
import connectionService from '../../services/connectionService';
import { useToast } from '../../context/ToastContext';
import Avatar from '../../components/common/Avatar';
import { RoleBadge } from '../../components/common/Badge';
import { Spinner } from '../../components/common/Spinner';
import EmptyState from '../../components/common/EmptyState';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { formatRelativeTime, getErrorMessage } from '../../utils/formatters';

export default function ConnectionsPage() {
  const [activeTab, setActiveTab] = useState('connections'); // connections | pending | sent
  const [toRemove, setToRemove] = useState(null);
  const toast = useToast();
  const queryClient = useQueryClient();

  const { data: connections = [], isLoading: loadingConnections } = useQuery({
    queryKey: ['connections', 'list'],
    queryFn: connectionService.getMyConnections,
  });

  const { data: pending = [], isLoading: loadingPending } = useQuery({
    queryKey: ['connections', 'pending'],
    queryFn: connectionService.getPendingRequests,
  });

  const { data: sent = [], isLoading: loadingSent } = useQuery({
    queryKey: ['connections', 'sent'],
    queryFn: connectionService.getSentRequests,
  });

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ['connections'] });
    queryClient.invalidateQueries({ queryKey: ['connectionStatus'] });
    queryClient.invalidateQueries({ queryKey: ['suggestedUsers'] });
  };

  const acceptMutation = useMutation({
    mutationFn: (id) => connectionService.acceptRequest(id),
    onSuccess: () => {
      refresh();
      toast.success('Connection accepted!');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const rejectMutation = useMutation({
    mutationFn: (id) => connectionService.rejectRequest(id),
    onSuccess: () => {
      refresh();
      toast.info('Request rejected');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const cancelMutation = useMutation({
    mutationFn: (id) => connectionService.cancelRequest(id),
    onSuccess: () => {
      refresh();
      toast.info('Sent request cancelled');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const removeMutation = useMutation({
    mutationFn: (id) => connectionService.removeConnection(id),
    onSuccess: () => {
      setToRemove(null);
      refresh();
      toast.info('Connection removed');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const tabs = [
    { id: 'connections', label: 'My Connections', count: connections.length, icon: Users },
    { id: 'pending', label: 'Pending Requests', count: pending.length, icon: UserPlus },
    { id: 'sent', label: 'Sent Requests', count: sent.length, icon: Clock },
  ];

  const isLoading =
    (activeTab === 'connections' && loadingConnections) ||
    (activeTab === 'pending' && loadingPending) ||
    (activeTab === 'sent' && loadingSent);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">Connections</h1>
          <p className="text-sm text-slate-500">
            Grow and manage your professional network in Sri Lanka&apos;s entertainment industry.
          </p>
        </div>
        <Link
          to="/explore"
          className="px-4 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold transition"
        >
          Find People
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 bg-white p-1.5 rounded-2xl border border-slate-200">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-semibold transition ${
              activeTab === tab.id
                ? 'bg-navy-900 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            <span>{tab.label}</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                activeTab === tab.id ? 'bg-amber-500 text-navy-950' : 'bg-slate-200 text-slate-700'
              }`}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="py-14 flex justify-center">
          <Spinner size="lg" />
        </div>
      ) : (
        <>
          {activeTab === 'connections' && (
            connections.length === 0 ? (
              <EmptyState
                icon={Users}
                title="No connections yet"
                description="Start connecting with producers, directors, actors, and models to build your network."
                action={
                  <Link
                    to="/explore"
                    className="px-4 py-2 rounded-xl bg-navy-900 text-white text-xs font-semibold"
                  >
                    Explore Talent & Teams
                  </Link>
                }
              />
            ) : (
              <div className="grid sm:grid-cols-2 gap-4">
                {connections.map((item) => (
                  <div
                    key={item._id}
                    className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Link to={`/profile/${item.user._id}`}>
                        <Avatar
                          src={item.profile?.profilePicture?.url}
                          name={item.user.fullName}
                          size="md"
                        />
                      </Link>
                      <div className="min-w-0">
                        <Link
                          to={`/profile/${item.user._id}`}
                          className="block text-sm font-bold text-navy-900 hover:underline truncate"
                        >
                          {item.user.fullName}
                        </Link>
                        <div className="flex items-center gap-2 mt-1">
                          <RoleBadge userType={item.user.userType} />
                        </div>
                        {item.profile?.location && (
                          <p className="text-xs text-slate-500 mt-1 flex items-center gap-1 truncate">
                            <MapPin className="w-3 h-3 shrink-0" />
                            {item.profile.location}
                          </p>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setToRemove(item)}
                      className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                      title="Remove connection"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )
          )}

          {activeTab === 'pending' && (
            pending.length === 0 ? (
              <EmptyState
                icon={UserPlus}
                title="No pending requests"
                description="Incoming connection requests will appear here."
              />
            ) : (
              <div className="space-y-3">
                {pending.map((req) => (
                  <div
                    key={req._id}
                    className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Link to={`/profile/${req.user._id}`}>
                        <Avatar
                          src={req.profile?.profilePicture?.url}
                          name={req.user.fullName}
                          size="md"
                        />
                      </Link>
                      <div className="min-w-0">
                        <Link
                          to={`/profile/${req.user._id}`}
                          className="text-sm font-bold text-navy-900 hover:underline"
                        >
                          {req.user.fullName}
                        </Link>
                        <div className="flex flex-wrap items-center gap-2 mt-0.5">
                          <RoleBadge userType={req.user.userType} />
                          <span className="text-xs text-slate-400">
                            Requested {formatRelativeTime(req.createdAt)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={acceptMutation.isPending}
                        onClick={() => acceptMutation.mutate(req._id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Accept
                      </button>
                      <button
                        type="button"
                        disabled={rejectMutation.isPending}
                        onClick={() => rejectMutation.mutate(req._id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-rose-50 hover:text-rose-600 text-slate-700 text-xs font-semibold"
                      >
                        <X className="w-3.5 h-3.5" />
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )
          )}

          {activeTab === 'sent' && (
            sent.length === 0 ? (
              <EmptyState
                icon={Clock}
                title="No sent requests"
                description="Requests you send to others will stay here until accepted."
              />
            ) : (
              <div className="space-y-3">
                {sent.map((req) => (
                  <div
                    key={req._id}
                    className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Link to={`/profile/${req.user._id}`}>
                        <Avatar
                          src={req.profile?.profilePicture?.url}
                          name={req.user.fullName}
                          size="md"
                        />
                      </Link>
                      <div>
                        <Link
                          to={`/profile/${req.user._id}`}
                          className="text-sm font-bold text-navy-900 hover:underline"
                        >
                          {req.user.fullName}
                        </Link>
                        <div className="flex items-center gap-2 mt-0.5">
                          <RoleBadge userType={req.user.userType} />
                          <span className="text-xs text-slate-400">
                            Sent {formatRelativeTime(req.createdAt)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={cancelMutation.isPending}
                      onClick={() => cancelMutation.mutate(req._id)}
                      className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                    >
                      Cancel Request
                    </button>
                  </div>
                ))}
              </div>
            )
          )}
        </>
      )}

      <ConfirmDialog
        open={Boolean(toRemove)}
        title="Remove Connection"
        message={`Are you sure you want to remove ${toRemove?.user?.fullName} from your connections?`}
        confirmText="Remove"
        isLoading={removeMutation.isPending}
        onConfirm={() => removeMutation.mutate(toRemove._id)}
        onCancel={() => setToRemove(null)}
      />
    </div>
  );
}
