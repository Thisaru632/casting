import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Bell,
  CheckCheck,
  Heart,
  MessageCircle,
  UserPlus,
  UserCheck,
  Clapperboard,
} from 'lucide-react';
import notificationService from '../../services/notificationService';
import { useToast } from '../../context/ToastContext';
import Avatar from '../../components/common/Avatar';
import { Spinner } from '../../components/common/Spinner';
import EmptyState from '../../components/common/EmptyState';
import { formatRelativeTime, getErrorMessage } from '../../utils/formatters';

const TYPE_ICONS = {
  post_like: { icon: Heart, color: 'text-rose-600 bg-rose-50' },
  post_comment: { icon: MessageCircle, color: 'text-blue-600 bg-blue-50' },
  connection_request: { icon: UserPlus, color: 'text-amber-600 bg-amber-50' },
  connection_accepted: { icon: UserCheck, color: 'text-emerald-600 bg-emerald-50' },
  application_status: { icon: Clapperboard, color: 'text-indigo-600 bg-indigo-50' },
};

const getDestination = (notification) => {
  switch (notification.entityType) {
    case 'post':
      return `/posts/${notification.entityId}`;
    case 'profile':
      return `/profile/${notification.entityId}`;
    case 'casting':
      return `/casting/${notification.entityId}`;
    case 'application':
      return '/casting/my-applications';
    default:
      return '/feed';
  }
};

export default function NotificationsPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['notifications', 'list'],
    queryFn: () => notificationService.getAll({ page: 1, limit: 40 }),
  });

  const notifications = data?.data || [];
  const unreadCount = data?.meta?.unreadCount || 0;

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['notifications'] });
  };

  const markReadMutation = useMutation({
    mutationFn: (id) => notificationService.markAsRead(id),
    onSuccess: invalidate,
  });

  const markAllMutation = useMutation({
    mutationFn: () => notificationService.markAllAsRead(),
    onSuccess: () => {
      invalidate();
      toast.success('All notifications marked as read');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const handleOpen = (item) => {
    if (!item.isRead) {
      markReadMutation.mutate(item._id);
    }
    navigate(getDestination(item));
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">Notifications</h1>
          <p className="text-sm text-slate-500">
            {unreadCount > 0
              ? `You have ${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}.`
              : 'You are all caught up.'}
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            disabled={markAllMutation.isPending}
            onClick={() => markAllMutation.mutate()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-navy-900 transition disabled:opacity-50"
          >
            <CheckCheck className="w-4 h-4 text-amber-600" />
            Mark All as Read
          </button>
        )}
      </div>

      {isLoading ? (
        <div className="py-16 flex justify-center">
          <Spinner size="lg" />
        </div>
      ) : notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications yet"
          description="Likes, comments, connection requests, and casting application updates will appear here."
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 overflow-hidden shadow-xs">
          {notifications.map((item) => {
            const meta = TYPE_ICONS[item.type] || {
              icon: Bell,
              color: 'text-slate-600 bg-slate-100',
            };
            const Icon = meta.icon;

            return (
              <button
                key={item._id}
                type="button"
                onClick={() => handleOpen(item)}
                className={`w-full text-left p-4 flex items-start gap-3.5 hover:bg-slate-50 transition ${
                  !item.isRead ? 'bg-amber-50/40' : 'bg-white'
                }`}
              >
                <div className="relative shrink-0">
                  <Avatar
                    src={item.senderProfile?.profilePicture?.url}
                    name={item.sender?.fullName}
                    size="md"
                  />
                  <span
                    className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center border border-white ${meta.color}`}
                  >
                    <Icon className="w-3 h-3" />
                  </span>
                </div>

                <div className="flex-1 min-w-0">
                  <p className={`text-sm leading-snug ${!item.isRead ? 'font-semibold text-navy-900' : 'text-slate-700'}`}>
                    {item.message}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    {formatRelativeTime(item.createdAt)}
                  </p>
                </div>

                {!item.isRead && (
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500 mt-2 shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
