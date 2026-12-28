import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Users } from 'lucide-react';
import connectionService from '../../services/connectionService';
import Avatar from '../common/Avatar';
import { RoleBadge } from '../common/Badge';
import ConnectionButton from './ConnectionButton';

export default function SuggestedUsersCard() {
  const { data: suggested = [], isLoading } = useQuery({
    queryKey: ['suggestedUsers'],
    queryFn: () => connectionService.getSuggestedUsers(5),
  });

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-navy-900 flex items-center gap-1.5">
          <Users className="w-4 h-4 text-amber-600" />
          People to Connect With
        </h2>
        <Link to="/explore" className="text-xs font-semibold text-amber-600 hover:underline">
          See all
        </Link>
      </div>

      {isLoading ? (
        <p className="text-xs text-slate-400">Loading suggestions...</p>
      ) : suggested.length === 0 ? (
        <p className="text-xs text-slate-500">No new suggestions right now.</p>
      ) : (
        <div className="space-y-3.5">
          {suggested.map(({ user, profile }) => (
            <div key={user._id} className="flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <Link to={`/profile/${user._id}`}>
                  <Avatar src={profile?.profilePicture?.url} name={user.fullName} size="sm" />
                </Link>
                <div className="min-w-0">
                  <Link
                    to={`/profile/${user._id}`}
                    className="block text-xs font-bold text-navy-900 hover:underline truncate"
                  >
                    {user.fullName}
                  </Link>
                  <div className="mt-0.5">
                    <RoleBadge userType={user.userType} className="text-[10px] px-2 py-0" />
                  </div>
                </div>
              </div>
              <ConnectionButton targetUserId={user._id} compact />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
