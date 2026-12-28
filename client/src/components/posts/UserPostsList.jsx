import { useQuery } from '@tanstack/react-query';
import { FileText } from 'lucide-react';
import postService from '../../services/postService';
import PostCard from './PostCard';
import { Spinner } from '../common/Spinner';
import EmptyState from '../common/EmptyState';

export default function UserPostsList({ userId }) {
  const { data, isLoading } = useQuery({
    queryKey: ['posts', 'user', userId],
    queryFn: () => postService.getUserPosts(userId, { page: 1, limit: 20 }),
    enabled: Boolean(userId),
  });

  if (isLoading) {
    return (
      <div className="py-10 flex justify-center">
        <Spinner />
      </div>
    );
  }

  const posts = data?.data || [];

  if (!posts.length) {
    return (
      <EmptyState
        icon={FileText}
        title="No posts yet"
        description="Posts and reels shared by this user will appear here."
      />
    );
  }

  return (
    <div className="space-y-4">
      {posts.map((post) => (
        <PostCard key={post._id} post={post} />
      ))}
    </div>
  );
}
