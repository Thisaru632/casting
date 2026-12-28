import { useRef, useState } from 'react';
import { Image as ImageIcon, Film, X, Send } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import Avatar from '../common/Avatar';
import postService from '../../services/postService';
import { getErrorMessage } from '../../utils/formatters';

export default function CreatePostBox() {
  const { user, profile } = useAuth();
  const toast = useToast();
  const queryClient = useQueryClient();

  const [content, setContent] = useState('');
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [mediaKind, setMediaKind] = useState(null); // 'image' | 'video' | null

  const imageInputRef = useRef(null);
  const videoInputRef = useRef(null);

  const clearMedia = () => {
    previews.forEach((p) => URL.revokeObjectURL(p.url));
    setFiles([]);
    setPreviews([]);
    setMediaKind(null);
  };

  const handleImageSelect = (e) => {
    const selected = Array.from(e.target.files || []).slice(0, 6);
    if (!selected.length) return;
    clearMedia();
    setFiles(selected);
    setMediaKind('image');
    setPreviews(selected.map((f) => ({ name: f.name, url: URL.createObjectURL(f), type: 'image' })));
    e.target.value = '';
  };

  const handleVideoSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    clearMedia();
    setFiles([file]);
    setMediaKind('video');
    setPreviews([{ name: file.name, url: URL.createObjectURL(file), type: 'video' }]);
    e.target.value = '';
  };

  const removePreviewAt = (idx) => {
    URL.revokeObjectURL(previews[idx].url);
    const nextFiles = files.filter((_, i) => i !== idx);
    const nextPreviews = previews.filter((_, i) => i !== idx);
    setFiles(nextFiles);
    setPreviews(nextPreviews);
    if (!nextFiles.length) setMediaKind(null);
  };

  const createMutation = useMutation({
    mutationFn: () => postService.createPost({ content: content.trim(), files }),
    onSuccess: () => {
      setContent('');
      clearMedia();
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      toast.success('Post published!');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!content.trim() && !files.length) {
      toast.error('Write something or attach photos/video first.');
      return;
    }
    createMutation.mutate();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-4"
    >
      <div className="flex gap-3">
        <Avatar src={profile?.profilePicture?.url} name={user?.fullName} size="md" />
        <textarea
          rows={2}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder={`Share an update, audition highlight, or reel, ${user?.fullName?.split(' ')[0]}...`}
          className="flex-1 resize-none rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy-900/15 focus:border-navy-900"
        />
      </div>

      {/* Media Previews */}
      {previews.length > 0 && (
        <div
          className={
            mediaKind === 'video'
              ? 'relative rounded-2xl overflow-hidden bg-black max-w-xs mx-auto'
              : 'grid grid-cols-2 sm:grid-cols-3 gap-2'
          }
        >
          {previews.map((item, idx) => (
            <div key={item.url} className="relative group rounded-xl overflow-hidden bg-slate-100">
              {item.type === 'video' ? (
                <video src={item.url} controls className="w-full max-h-72 object-contain" />
              ) : (
                <img src={item.url} alt={item.name} className="w-full h-36 object-cover" />
              )}
              <button
                type="button"
                onClick={() => removePreviewAt(idx)}
                className="absolute top-2 right-2 w-7 h-7 rounded-full bg-navy-950/80 text-white flex items-center justify-center hover:bg-rose-600 transition"
                aria-label="Remove media"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
        <div className="flex items-center gap-2">
          <input
            ref={imageInputRef}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            onChange={handleImageSelect}
          />
          <button
            type="button"
            onClick={() => imageInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-navy-900 transition"
          >
            <ImageIcon className="w-4 h-4 text-emerald-600" />
            Photo(s)
          </button>

          <input
            ref={videoInputRef}
            type="file"
            accept="video/mp4,video/webm,video/quicktime"
            className="hidden"
            onChange={handleVideoSelect}
          />
          <button
            type="button"
            onClick={() => videoInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-navy-900 transition"
          >
            <Film className="w-4 h-4 text-amber-600" />
            Reel / Video
          </button>
        </div>

        <button
          type="submit"
          disabled={createMutation.isPending || (!content.trim() && !files.length)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold transition disabled:opacity-50"
        >
          <Send className="w-3.5 h-3.5" />
          {createMutation.isPending ? 'Publishing...' : 'Publish'}
        </button>
      </div>
    </form>
  );
}
