import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, FileText } from 'lucide-react';
import postService from '../../services/postService';
import PostCard from '../../components/posts/PostCard';
import { PageLoader } from '../../components/common/Spinner';
import EmptyState from '../../components/common/EmptyState';

export default function SinglePostPage() {
  const { id } = useParams();

  const { data: post, isLoading, isError } = useQuery({
    queryKey: ['post', id],
    queryFn: () => postService.getPost(id),
    enabled: Boolean(id),
  });

  if (isLoading) return <PageLoader message="Loading post..." />;

  if (isError || !post) {
    return (
      <EmptyState
        icon={FileText}
        title="Post not found"
        description="This post may have been deleted or does not exist."
        action={
          <Link to="/feed" className="px-4 py-2 rounded-xl bg-navy-900 text-white text-sm font-semibold">
            Back to Feed
          </Link>
        }
      />
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <Link
        to="/feed"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-navy-900"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Feed
      </Link>
      <PostCard post={post} defaultShowComments />
    </div>
  );
}
