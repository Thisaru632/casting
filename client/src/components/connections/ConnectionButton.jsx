import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { UserPlus, Clock, Check, X, UserCheck } from 'lucide-react';
import connectionService from '../../services/connectionService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../utils/formatters';

export default function ConnectionButton({ targetUserId, compact = false }) {
  const { user } = useAuth();
  const toast = useToast();
  const queryClient = useQueryClient();

  const isSelf = !targetUserId || targetUserId === user?._id;

  const { data, isLoading } = useQuery({
    queryKey: ['connectionStatus', targetUserId],
    queryFn: () => connectionService.getStatus(targetUserId),
    enabled: !isSelf,
  });

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ['connectionStatus', targetUserId] });
    queryClient.invalidateQueries({ queryKey: ['connections'] });
    queryClient.invalidateQueries({ queryKey: ['suggestedUsers'] });
  };

  const sendMutation = useMutation({
    mutationFn: () => connectionService.sendRequest(targetUserId),
    onSuccess: () => {
      invalidateAll();
      toast.success('Connection request sent');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const acceptMutation = useMutation({
    mutationFn: () => connectionService.acceptRequest(data.connectionId),
    onSuccess: () => {
      invalidateAll();
      toast.success('Connection request accepted');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const rejectMutation = useMutation({
    mutationFn: () => connectionService.rejectRequest(data.connectionId),
    onSuccess: () => {
      invalidateAll();
      toast.info('Connection request declined');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const cancelMutation = useMutation({
    mutationFn: () => connectionService.cancelRequest(data.connectionId),
    onSuccess: () => {
      invalidateAll();
      toast.info('Connection request cancelled');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const removeMutation = useMutation({
    mutationFn: () => connectionService.removeConnection(data.connectionId),
    onSuccess: () => {
      invalidateAll();
      toast.info('Connection removed');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  if (isSelf || isLoading || !data) return null;

  const busy =
    sendMutation.isPending ||
    acceptMutation.isPending ||
    rejectMutation.isPending ||
    cancelMutation.isPending ||
    removeMutation.isPending;

  const sizeClass = compact ? 'px-2.5 py-1.5 text-xs' : 'px-3.5 py-2 text-xs';

  if (data.status === 'connected') {
    return (
      <button
        type="button"
        disabled={busy}
        onClick={() => removeMutation.mutate()}
        title="Click to remove connection"
        className={`inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 font-semibold transition ${sizeClass}`}
      >
        <UserCheck className="w-3.5 h-3.5" />
        <span>Connected</span>
      </button>
    );
  }

  if (data.status === 'pending_sent') {
    return (
      <button
        type="button"
        disabled={busy}
        onClick={() => cancelMutation.mutate()}
        title="Click to cancel request"
        className={`inline-flex items-center gap-1.5 rounded-xl bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200 font-semibold transition ${sizeClass}`}
      >
        <Clock className="w-3.5 h-3.5" />
        <span>Pending</span>
      </button>
    );
  }

  if (data.status === 'pending_received') {
    return (
      <div className="inline-flex items-center gap-1.5">
        <button
          type="button"
          disabled={busy}
          onClick={() => acceptMutation.mutate()}
          className={`inline-flex items-center gap-1 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-semibold transition ${sizeClass}`}
        >
          <Check className="w-3.5 h-3.5" />
          Accept
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => rejectMutation.mutate()}
          className={`inline-flex items-center gap-1 rounded-xl bg-white border border-slate-200 hover:bg-rose-50 hover:text-rose-600 text-slate-600 font-semibold transition ${sizeClass}`}
          aria-label="Reject request"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      disabled={busy}
      onClick={() => sendMutation.mutate()}
      className={`inline-flex items-center gap-1.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-semibold transition ${sizeClass}`}
    >
      <UserPlus className="w-3.5 h-3.5" />
      <span>Connect</span>
    </button>
  );
}
