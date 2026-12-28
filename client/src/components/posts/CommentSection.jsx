import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Send, Edit2, Trash2, Check, X } from 'lucide-react';
import postService from '../../services/postService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import Avatar from '../common/Avatar';
import { formatRelativeTime, getErrorMessage } from '../../utils/formatters';

export default function CommentSection({ postId, onCountChange }) {
  const { user, profile } = useAuth();
  const toast = useToast();
  const queryClient = useQueryClient();

  const [newComment, setNewComment] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['comments', postId],
    queryFn: () => postService.getComments(postId),
  });

  const comments = data?.data || [];

  const addMutation = useMutation({
    mutationFn: (text) => postService.addComment(postId, text),
    onSuccess: () => {
      setNewComment('');
      queryClient.invalidateQueries({ queryKey: ['comments', postId] });
      onCountChange?.((c) => c + 1);
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const editMutation = useMutation({
    mutationFn: ({ id, text }) => postService.updateComment(id, text),
    onSuccess: () => {
      setEditingId(null);
      setEditText('');
      queryClient.invalidateQueries({ queryKey: ['comments', postId] });
      toast.success('Comment updated');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => postService.deleteComment(id),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['comments', postId] });
      if (typeof res?.commentsCount === 'number') {
        onCountChange?.(res.commentsCount);
      }
      toast.success('Comment deleted');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    addMutation.mutate(newComment.trim());
  };

  return (
    <div className="pt-3 border-t border-slate-100 space-y-3">
      {/* Add Comment Form */}
      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <Avatar src={profile?.profilePicture?.url} name={user?.fullName} size="xs" />
        <input
          type="text"
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder="Write a comment..."
          className="flex-1 px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:bg-white focus:outline-none focus:border-navy-900"
        />
        <button
          type="submit"
          disabled={addMutation.isPending || !newComment.trim()}
          className="p-2 rounded-xl bg-navy-900 text-white hover:bg-navy-800 disabled:opacity-50"
          aria-label="Send comment"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>

      {/* Comments List */}
      {isLoading ? (
        <p className="text-xs text-slate-400">Loading comments...</p>
      ) : comments.length === 0 ? (
        <p className="text-xs text-slate-400">No comments yet. Be the first to comment.</p>
      ) : (
        <div className="space-y-2.5">
          {comments.map((comment) => {
            const isOwner = comment.author?._id === user?._id;
            const isEditing = editingId === comment._id;

            return (
              <div key={comment._id} className="flex items-start gap-2.5">
                <Link to={`/profile/${comment.author?._id}`}>
                  <Avatar
                    src={comment.authorProfile?.profilePicture?.url}
                    name={comment.author?.fullName}
                    size="xs"
                  />
                </Link>
                <div className="flex-1 bg-slate-50 rounded-2xl px-3.5 py-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/profile/${comment.author?._id}`}
                        className="text-xs font-bold text-navy-900 hover:underline"
                      >
                        {comment.author?.fullName}
                      </Link>
                      <span className="text-[11px] text-slate-400">
                        {formatRelativeTime(comment.createdAt)}
                        {comment.isEdited && ' · edited'}
                      </span>
                    </div>

                    {isOwner && !isEditing && (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(comment._id);
                            setEditText(comment.content);
                          }}
                          className="p-1 text-slate-400 hover:text-navy-900"
                          title="Edit comment"
                        >
                          <Edit2 className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteMutation.mutate(comment._id)}
                          className="p-1 text-slate-400 hover:text-rose-600"
                          title="Delete comment"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>

                  {isEditing ? (
                    <div className="mt-2 flex items-center gap-1.5">
                      <input
                        type="text"
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        className="flex-1 px-2.5 py-1 rounded-lg border border-slate-300 bg-white text-xs focus:outline-none focus:border-navy-900"
                      />
                      <button
                        type="button"
                        disabled={editMutation.isPending}
                        onClick={() =>
                          editText.trim() &&
                          editMutation.mutate({ id: comment._id, text: editText.trim() })
                        }
                        className="p-1.5 rounded-lg bg-navy-900 text-white"
                      >
                        <Check className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="p-1.5 rounded-lg bg-slate-200 text-slate-600"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-700 mt-1 leading-relaxed whitespace-pre-line">
                      {comment.content}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
