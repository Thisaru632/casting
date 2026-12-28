import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Heart, MessageCircle, Edit3, Trash2, ExternalLink } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import Avatar from '../common/Avatar';
import { RoleBadge } from '../common/Badge';
import ConfirmDialog from '../common/ConfirmDialog';
import ReelPlayer from './ReelPlayer';
import CommentSection from './CommentSection';
import postService from '../../services/postService';
import { formatRelativeTime, getErrorMessage } from '../../utils/formatters';

export default function PostCard({ post, defaultShowComments = false }) {
  const { user } = useAuth();
  const toast = useToast();
  const queryClient = useQueryClient();

  const isOwner = post.author?._id === user?._id;

  const [liked, setLiked] = useState(Boolean(post.isLikedByMe));
  const [likesCount, setLikesCount] = useState(post.likesCount || 0);
  const [commentsCount, setCommentsCount] = useState(post.commentsCount || 0);
  const [showComments, setShowComments] = useState(defaultShowComments);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(post.content || '');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const likeMutation = useMutation({
    mutationFn: () => postService.toggleLike(post._id),
    onMutate: () => {
      const next = !liked;
      setLiked(next);
      setLikesCount((c) => Math.max(0, c + (next ? 1 : -1)));
    },
    onSuccess: (res) => {
      setLiked(res.liked);
      setLikesCount(res.likesCount);
    },
    onError: (err) => {
      setLiked((v) => !v);
      toast.error(getErrorMessage(err));
    },
  });

  const editMutation = useMutation({
    mutationFn: () => postService.updatePost(post._id, { content: editContent }),
    onSuccess: () => {
      setIsEditing(false);
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      queryClient.invalidateQueries({ queryKey: ['post', post._id] });
      toast.success('Post updated');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const deleteMutation = useMutation({
    mutationFn: () => postService.deletePost(post._id),
    onSuccess: () => {
      setConfirmDelete(false);
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      toast.success('Post deleted');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  return (
    <article className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link to={`/profile/${post.author?._id}`}>
            <Avatar
              src={post.authorProfile?.profilePicture?.url}
              name={post.author?.fullName}
              size="md"
            />
          </Link>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                to={`/profile/${post.author?._id}`}
                className="text-sm font-bold text-navy-900 hover:underline truncate"
              >
                {post.author?.fullName}
              </Link>
              <RoleBadge userType={post.author?.userType} />
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
              <span>@{post.authorProfile?.username || 'member'}</span>
              <span>·</span>
              <Link to={`/posts/${post._id}`} className="hover:underline">
                {formatRelativeTime(post.createdAt)}
              </Link>
              {post.isEdited && <span>· edited</span>}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <Link
            to={`/posts/${post._id}`}
            className="p-1.5 rounded-lg text-slate-400 hover:text-navy-900 hover:bg-slate-100"
            title="Open post"
          >
            <ExternalLink className="w-4 h-4" />
          </Link>
          {isOwner && (
            <>
              <button
                type="button"
                onClick={() => {
                  setEditContent(post.content || '');
                  setIsEditing((v) => !v);
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-navy-900 hover:bg-slate-100"
                title="Edit post"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                title="Delete post"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Caption / Text */}
      {isEditing ? (
        <div className="space-y-2">
          <textarea
            rows={3}
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:border-navy-900"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={editMutation.isPending}
              onClick={() => editMutation.mutate()}
              className="px-3.5 py-1.5 rounded-lg bg-navy-900 text-white text-xs font-semibold"
            >
              {editMutation.isPending ? 'Saving...' : 'Save'}
            </button>
          </div>
        </div>
      ) : (
        post.content && (
          <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-line">
            {post.content}
          </p>
        )
      )}

      {/* Media */}
      {post.media?.length > 0 && (
        <div>
          {post.postType === 'video' ? (
            <ReelPlayer src={post.media[0].url} />
          ) : (
            <div
              className={`grid gap-2 ${
                post.media.length === 1
                  ? 'grid-cols-1'
                  : post.media.length === 2
                  ? 'grid-cols-2'
                  : 'grid-cols-2 sm:grid-cols-3'
              }`}
            >
              {post.media.map((item) => (
                <a
                  key={item._id || item.url}
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="block rounded-xl overflow-hidden bg-slate-100 border border-slate-100"
                >
                  <img
                    src={item.url}
                    alt="Post attachment"
                    className={`w-full object-cover ${
                      post.media.length === 1 ? 'max-h-[480px]' : 'h-56'
                    }`}
                  />
                </a>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Action Bar */}
      <div className="flex items-center gap-4 pt-2 border-t border-slate-100">
        <button
          type="button"
          onClick={() => likeMutation.mutate()}
          disabled={likeMutation.isPending}
          className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl transition ${
            liked
              ? 'bg-rose-50 text-rose-600'
              : 'text-slate-600 hover:bg-slate-100 hover:text-navy-900'
          }`}
        >
          <Heart className={`w-4 h-4 ${liked ? 'fill-current' : ''}`} />
          <span>{likesCount}</span>
          <span>{likesCount === 1 ? 'Like' : 'Likes'}</span>
        </button>

        <button
          type="button"
          onClick={() => setShowComments((v) => !v)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl text-slate-600 hover:bg-slate-100 hover:text-navy-900 transition"
        >
          <MessageCircle className="w-4 h-4" />
          <span>{commentsCount}</span>
          <span>{commentsCount === 1 ? 'Comment' : 'Comments'}</span>
        </button>
      </div>

      {/* Comments */}
      {showComments && (
        <CommentSection postId={post._id} onCountChange={setCommentsCount} />
      )}

      <ConfirmDialog
        open={confirmDelete}
        title="Delete Post"
        message="Are you sure you want to permanently delete this post and its comments?"
        confirmText="Delete Post"
        isLoading={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate()}
        onCancel={() => setConfirmDelete(false)}
      />
    </article>
  );
}
