import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useInfiniteQuery } from '@tanstack/react-query';
import { Sparkles, Users, Film, Clapperboard } from 'lucide-react';
import postService from '../../services/postService';
import { useAuth } from '../../context/AuthContext';
import CreatePostBox from '../../components/posts/CreatePostBox';
import PostCard from '../../components/posts/PostCard';
import Avatar from '../../components/common/Avatar';
import { RoleBadge } from '../../components/common/Badge';
import { Spinner } from '../../components/common/Spinner';
import EmptyState from '../../components/common/EmptyState';
import { USER_TYPES } from '../../utils/constants';

export default function HomeFeedPage({ SuggestedUsersWidget }) {
  const { user, profile } = useAuth();
  const [filter, setFilter] = useState('all'); // all | connections | reels

  const {
    data,
    isLoading,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ['posts', 'feed', filter],
    queryFn: ({ pageParam = 1 }) => postService.getFeed({ page: pageParam, limit: 10, filter }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage?.meta?.hasMore ? lastPage.meta.page + 1 : undefined,
  });

  const posts = data?.pages?.flatMap((page) => page.data || []) || [];

  return (
    <div className="grid lg:grid-cols-12 gap-6 items-start">
      {/* Left Profile Summary Card */}
      <aside className="hidden lg:block lg:col-span-3 space-y-4 sticky top-22">
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="h-16 bg-gradient-to-r from-navy-950 to-navy-800">
            {profile?.coverImage?.url && (
              <img src={profile.coverImage.url} alt="" className="w-full h-full object-cover" />
            )}
          </div>
          <div className="px-5 pb-5 -mt-8 text-center">
            <Link to="/profile" className="inline-block">
              <Avatar
                src={profile?.profilePicture?.url}
                name={user?.fullName}
                size="lg"
                className="ring-4 ring-white mx-auto"
              />
            </Link>
            <Link to="/profile" className="block mt-2 text-sm font-bold text-navy-900 hover:underline">
              {user?.fullName}
            </Link>
            <p className="text-xs text-slate-500">@{profile?.username || 'member'}</p>
            <div className="mt-2">
              <RoleBadge userType={user?.userType} />
            </div>
            <div className="mt-4 pt-4 border-t border-slate-100 flex flex-col gap-2">
              <Link
                to="/profile/edit"
                className="w-full py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-navy-900 text-xs font-semibold transition"
              >
                Edit My Profile
              </Link>
              {user?.userType === USER_TYPES.PRODUCTION_TEAM ? (
                <Link
                  to="/casting/create"
                  className="w-full py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold transition"
                >
                  Post Casting Call
                </Link>
              ) : (
                <Link
                  to="/casting"
                  className="w-full py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold transition"
                >
                  Browse Castings
                </Link>
              )}
            </div>
          </div>
        </div>
      </aside>

      {/* Center Feed Column */}
      <section className="lg:col-span-6 space-y-5">
        <CreatePostBox />

        {/* Feed Filter Tabs */}
        <div className="flex items-center gap-2 bg-white p-1.5 rounded-2xl border border-slate-200">
          {[
            { id: 'all', label: 'Recent Feed', icon: Sparkles },
            { id: 'connections', label: 'Connections', icon: Users },
            { id: 'reels', label: 'Reels', icon: Film },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold transition ${
                filter === tab.id
                  ? 'bg-navy-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <tab.icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Feed Posts */}
        {isLoading ? (
          <div className="py-12 flex justify-center">
            <Spinner size="lg" />
          </div>
        ) : posts.length === 0 ? (
          <EmptyState
            icon={filter === 'reels' ? Film : Clapperboard}
            title={
              filter === 'connections'
                ? 'No posts from connections yet'
                : filter === 'reels'
                ? 'No reels published yet'
                : 'Your feed is empty'
            }
            description={
              filter === 'connections'
                ? 'Connect with actors, models, and production teams to see their updates here.'
                : 'Be the first to share an update, photoshoot, or short performance reel!'
            }
            action={
              filter === 'connections' && (
                <Link
                  to="/explore"
                  className="px-4 py-2 rounded-xl bg-navy-900 text-white text-xs font-semibold"
                >
                  Explore People
                </Link>
              )
            }
          />
        ) : (
          <div className="space-y-4">
            {posts.map((post) => (
              <PostCard key={post._id} post={post} />
            ))}

            {hasNextPage && (
              <div className="text-center pt-2">
                <button
                  type="button"
                  disabled={isFetchingNextPage}
                  onClick={() => fetchNextPage()}
                  className="px-5 py-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-sm font-semibold text-navy-900 disabled:opacity-50"
                >
                  {isFetchingNextPage ? 'Loading more...' : 'Load More Posts'}
                </button>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Right Sidebar */}
      <aside className="hidden lg:block lg:col-span-3 space-y-4 sticky top-22">
        {SuggestedUsersWidget && <SuggestedUsersWidget />}
      </aside>
    </div>
  );
}
