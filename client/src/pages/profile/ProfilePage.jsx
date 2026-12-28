import { useState, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  MapPin,
  Calendar,
  Mail,
  Phone,
  Globe,
  Edit3,
  Camera,
  Plus,
  Trash2,
  Video,
  Briefcase,
  Sparkles,
  Languages,
  Ruler,
  User as UserIcon,
  Building2,
} from 'lucide-react';
import profileService from '../../services/profileService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import Avatar from '../../components/common/Avatar';
import { RoleBadge } from '../../components/common/Badge';
import { PageLoader } from '../../components/common/Spinner';
import EmptyState from '../../components/common/EmptyState';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { USER_TYPES } from '../../utils/constants';
import { calculateAge, formatDate, getErrorMessage } from '../../utils/formatters';

export default function ProfilePage({ ConnectionButtonComponent, UserPostsComponent }) {
  const { idOrUsername } = useParams();
  const { user: currentUser, updateLocalProfile } = useAuth();
  const toast = useToast();
  const queryClient = useQueryClient();

  const [activeTab, setActiveTab] = useState('about');
  const [imageToDelete, setImageToDelete] = useState(null);
  const [confirmRemoveVideo, setConfirmRemoveVideo] = useState(false);

  const avatarInputRef = useRef(null);
  const coverInputRef = useRef(null);
  const portfolioInputRef = useRef(null);
  const videoInputRef = useRef(null);

  const isViewingOwn = !idOrUsername || idOrUsername === currentUser?._id;

  const { data: profile, isLoading, isError } = useQuery({
    queryKey: ['profile', idOrUsername || 'me'],
    queryFn: () =>
      isViewingOwn
        ? profileService.getMyProfile()
        : profileService.getProfile(idOrUsername),
  });

  const isOwner = Boolean(profile?.user?._id && profile.user._id === currentUser?._id);
  const isProduction = profile?.user?.userType === USER_TYPES.PRODUCTION_TEAM;

  const invalidateProfile = () => {
    queryClient.invalidateQueries({ queryKey: ['profile'] });
  };

  const avatarMutation = useMutation({
    mutationFn: (file) => profileService.uploadAvatar(file),
    onSuccess: (res) => {
      updateLocalProfile({ profilePicture: res.data });
      invalidateProfile();
      toast.success('Profile picture updated');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const coverMutation = useMutation({
    mutationFn: (file) => profileService.uploadCover(file),
    onSuccess: (res) => {
      updateLocalProfile({ coverImage: res.data });
      invalidateProfile();
      toast.success('Cover image updated');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const addPortfolioMutation = useMutation({
    mutationFn: (files) => profileService.addPortfolioImages(files),
    onSuccess: () => {
      invalidateProfile();
      toast.success('Portfolio images uploaded');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const removePortfolioMutation = useMutation({
    mutationFn: (imageId) => profileService.removePortfolioImage(imageId),
    onSuccess: () => {
      setImageToDelete(null);
      invalidateProfile();
      toast.success('Portfolio image removed');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const uploadVideoMutation = useMutation({
    mutationFn: (file) => profileService.uploadIntroVideo(file),
    onSuccess: () => {
      invalidateProfile();
      toast.success('Introduction video uploaded');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const removeVideoMutation = useMutation({
    mutationFn: () => profileService.removeIntroVideo(),
    onSuccess: () => {
      setConfirmRemoveVideo(false);
      invalidateProfile();
      toast.success('Introduction video removed');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  if (isLoading) return <PageLoader message="Loading profile..." />;

  if (isError || !profile) {
    return (
      <EmptyState
        icon={UserIcon}
        title="Profile not found"
        description="The user profile you are looking for does not exist or could not be loaded."
        action={
          <Link
            to="/feed"
            className="px-4 py-2 rounded-xl bg-navy-900 text-white text-sm font-semibold"
          >
            Back to Feed
          </Link>
        }
      />
    );
  }

  const age = calculateAge(profile.dateOfBirth);
  const socialEntries = Object.entries(profile.socialLinks || {}).filter(([, val]) => Boolean(val));

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header Card */}
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
        {/* Cover Image */}
        <div className="relative h-44 sm:h-60 bg-gradient-to-r from-navy-950 via-navy-800 to-slate-800">
          {profile.coverImage?.url && (
            <img
              src={profile.coverImage.url}
              alt="Cover"
              className="w-full h-full object-cover"
            />
          )}
          {isOwner && (
            <>
              <input
                ref={coverInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) coverMutation.mutate(file);
                  e.target.value = '';
                }}
              />
              <button
                type="button"
                disabled={coverMutation.isPending}
                onClick={() => coverInputRef.current?.click()}
                className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-navy-950/75 hover:bg-navy-950 text-white text-xs font-semibold backdrop-blur-xs transition"
              >
                <Camera className="w-3.5 h-3.5" />
                {coverMutation.isPending ? 'Uploading...' : 'Change Cover'}
              </button>
            </>
          )}
        </div>

        {/* Identity Row */}
        <div className="px-6 pb-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-12 sm:-mt-14 mb-4">
            <div className="relative inline-block">
              <Avatar
                src={profile.profilePicture?.url}
                name={profile.user?.fullName}
                size="2xl"
                className="ring-4 ring-white shadow-md"
              />
              {isOwner && (
                <>
                  <input
                    ref={avatarInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) avatarMutation.mutate(file);
                      e.target.value = '';
                    }}
                  />
                  <button
                    type="button"
                    disabled={avatarMutation.isPending}
                    onClick={() => avatarInputRef.current?.click()}
                    className="absolute bottom-1 right-1 w-9 h-9 rounded-full bg-navy-900 hover:bg-navy-800 text-white flex items-center justify-center border-2 border-white shadow-sm"
                    title="Change Profile Picture"
                    aria-label="Change Profile Picture"
                  >
                    <Camera className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {isOwner ? (
                <Link
                  to="/profile/edit"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold transition"
                >
                  <Edit3 className="w-4 h-4" />
                  Edit Profile
                </Link>
              ) : (
                ConnectionButtonComponent && (
                  <ConnectionButtonComponent targetUserId={profile.user._id} />
                )
              )}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-extrabold text-navy-900">{profile.user?.fullName}</h1>
              <RoleBadge userType={profile.user?.userType} />
            </div>
            <p className="text-sm text-slate-500">@{profile.username}</p>

            {profile.bio && (
              <p className="text-sm text-slate-700 leading-relaxed max-w-3xl pt-1">
                {profile.bio}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs text-slate-500">
              {profile.location && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  {profile.location}
                </span>
              )}
              {isProduction && profile.companyName && (
                <span className="inline-flex items-center gap-1.5 font-medium text-navy-800">
                  <Building2 className="w-3.5 h-3.5 text-amber-600" />
                  {profile.companyName}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                Joined {formatDate(profile.user?.createdAt)}
              </span>
            </div>
          </div>
        </div>

        {/* Profile Tabs */}
        <div className="border-t border-slate-100 px-6 flex gap-6 overflow-x-auto">
          {[
            { id: 'about', label: 'About & Details' },
            ...(!isProduction ? [{ id: 'portfolio', label: 'Portfolio & Intro Video' }] : []),
            { id: 'posts', label: 'Posts' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`py-3.5 text-sm font-semibold border-b-2 whitespace-nowrap transition ${
                activeTab === tab.id
                  ? 'border-navy-900 text-navy-900'
                  : 'border-transparent text-slate-500 hover:text-navy-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content: About */}
      {activeTab === 'about' && (
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {isProduction ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
                <div className="flex items-center gap-4">
                  {profile.companyLogo?.url ? (
                    <img
                      src={profile.companyLogo.url}
                      alt={profile.companyName || 'Company logo'}
                      className="w-14 h-14 rounded-2xl object-cover border border-slate-200"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-2xl bg-navy-900 text-amber-400 flex items-center justify-center">
                      <Building2 className="w-7 h-7" />
                    </div>
                  )}
                  <div>
                    <h2 className="text-lg font-bold text-navy-900">
                      {profile.companyName || 'Production Company'}
                    </h2>
                    <p className="text-xs text-slate-500">Production Team Profile</p>
                  </div>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                  {profile.companyDescription ||
                    (isOwner
                      ? 'Add your production company description in Edit Profile so actors and models know about your projects.'
                      : 'No company description added yet.')}
                </p>
              </div>
            ) : (
              <>
                <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
                  <h2 className="text-base font-bold text-navy-900">Talent Details</h2>
                  <div className="grid sm:grid-cols-3 gap-4">
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                      <p className="text-xs text-slate-500 flex items-center gap-1.5">
                        <UserIcon className="w-3.5 h-3.5" /> Gender
                      </p>
                      <p className="text-sm font-semibold text-navy-900 mt-1 capitalize">
                        {profile.gender || 'Not specified'}
                      </p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                      <p className="text-xs text-slate-500 flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" /> Age
                      </p>
                      <p className="text-sm font-semibold text-navy-900 mt-1">
                        {age !== null ? `${age} years` : 'Not specified'}
                      </p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                      <p className="text-xs text-slate-500 flex items-center gap-1.5">
                        <Ruler className="w-3.5 h-3.5" /> Height
                      </p>
                      <p className="text-sm font-semibold text-navy-900 mt-1">
                        {profile.heightCm ? `${profile.heightCm} cm` : 'Not specified'}
                      </p>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5 mb-2.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                      {profile.user?.userType === USER_TYPES.MODEL ? 'Modeling Skills' : 'Acting Skills'}
                    </h3>
                    {profile.skills?.length ? (
                      <div className="flex flex-wrap gap-2">
                        {profile.skills.map((skill) => (
                          <span
                            key={skill}
                            className="px-3 py-1 rounded-full bg-slate-100 text-navy-900 text-xs font-medium"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-slate-500">No skills listed yet.</p>
                    )}
                  </div>

                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5 mb-2.5">
                      <Languages className="w-3.5 h-3.5 text-amber-600" />
                      Languages
                    </h3>
                    {profile.languages?.length ? (
                      <div className="flex flex-wrap gap-2">
                        {profile.languages.map((lang) => (
                          <span
                            key={lang}
                            className="px-3 py-1 rounded-full bg-amber-50 text-amber-900 border border-amber-200 text-xs font-medium"
                          >
                            {lang}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-slate-500">No languages listed yet.</p>
                    )}
                  </div>

                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5 mb-2">
                      <Briefcase className="w-3.5 h-3.5 text-amber-600" />
                      Experience
                    </h3>
                    <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                      {profile.experience || 'No experience added yet.'}
                    </p>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Contact & Social Sidebar */}
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <h2 className="text-base font-bold text-navy-900">Contact & Links</h2>
              <div className="space-y-3 text-sm">
                {profile.contactEmail && (
                  <div className="flex items-center gap-2.5 text-slate-700">
                    <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                    <span className="truncate">{profile.contactEmail}</span>
                  </div>
                )}
                {profile.contactPhone && (
                  <div className="flex items-center gap-2.5 text-slate-700">
                    <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>{profile.contactPhone}</span>
                  </div>
                )}
                {!profile.contactEmail && !profile.contactPhone && (
                  <p className="text-xs text-slate-500">No contact information listed.</p>
                )}
              </div>

              {socialEntries.length > 0 && (
                <div className="pt-3 border-t border-slate-100 space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Social & Web
                  </p>
                  {socialEntries.map(([platform, url]) => (
                    <a
                      key={platform}
                      href={url.startsWith('http') ? url : `https://${url}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-2 text-xs font-medium text-navy-900 hover:text-amber-600 capitalize truncate"
                    >
                      <Globe className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{platform}: {url}</span>
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tab Content: Portfolio & Intro Video */}
      {activeTab === 'portfolio' && !isProduction && (
        <div className="space-y-6">
          {/* Introduction Video */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-navy-900">Introduction Video</h2>
                <p className="text-xs text-slate-500">
                  A short self-tape or introduction reel for casting directors.
                </p>
              </div>
              {isOwner && (
                <div className="flex items-center gap-2">
                  <input
                    ref={videoInputRef}
                    type="file"
                    accept="video/mp4,video/webm,video/quicktime"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) uploadVideoMutation.mutate(file);
                      e.target.value = '';
                    }}
                  />
                  <button
                    type="button"
                    disabled={uploadVideoMutation.isPending}
                    onClick={() => videoInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold transition disabled:opacity-60"
                  >
                    <Video className="w-3.5 h-3.5" />
                    {uploadVideoMutation.isPending
                      ? 'Uploading...'
                      : profile.introVideo?.url
                      ? 'Replace Video'
                      : 'Upload Intro Video'}
                  </button>
                  {profile.introVideo?.url && (
                    <button
                      type="button"
                      onClick={() => setConfirmRemoveVideo(true)}
                      className="p-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50"
                      title="Remove video"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              )}
            </div>

            {profile.introVideo?.url ? (
              <video
                src={profile.introVideo.url}
                controls
                className="w-full max-h-[420px] rounded-2xl bg-black"
              />
            ) : (
              <div className="p-8 rounded-2xl bg-slate-50 border border-dashed border-slate-200 text-center text-sm text-slate-500">
                No introduction video uploaded yet.
              </div>
            )}
          </div>

          {/* Portfolio Gallery */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-navy-900">
                  Portfolio Gallery ({profile.portfolioImages?.length || 0}/15)
                </h2>
                <p className="text-xs text-slate-500">
                  Headshots, full-length photos, and editorial shoots.
                </p>
              </div>
              {isOwner && (
                <>
                  <input
                    ref={portfolioInputRef}
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files?.length) {
                        addPortfolioMutation.mutate(e.target.files);
                      }
                      e.target.value = '';
                    }}
                  />
                  <button
                    type="button"
                    disabled={addPortfolioMutation.isPending}
                    onClick={() => portfolioInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold transition disabled:opacity-60"
                  >
                    <Plus className="w-4 h-4" />
                    {addPortfolioMutation.isPending ? 'Uploading...' : 'Add Photos'}
                  </button>
                </>
              )}
            </div>

            {profile.portfolioImages?.length ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {profile.portfolioImages.map((img) => (
                  <div
                    key={img._id}
                    className="group relative aspect-[3/4] rounded-2xl overflow-hidden bg-slate-100 border border-slate-200"
                  >
                    <img
                      src={img.url}
                      alt={img.caption || 'Portfolio item'}
                      className="w-full h-full object-cover"
                    />
                    {isOwner && (
                      <button
                        type="button"
                        onClick={() => setImageToDelete(img)}
                        className="absolute top-2 right-2 p-1.5 rounded-lg bg-rose-600 text-white opacity-90 hover:opacity-100 shadow-sm"
                        title="Remove photo"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 rounded-2xl bg-slate-50 border border-dashed border-slate-200 text-center text-sm text-slate-500">
                No portfolio images uploaded yet.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab Content: Posts */}
      {activeTab === 'posts' && (
        <div>
          {UserPostsComponent ? (
            <UserPostsComponent userId={profile.user._id} />
          ) : (
            <EmptyState
              icon={Sparkles}
              title="User Posts"
              description="Posts by this user will appear here."
            />
          )}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(imageToDelete)}
        title="Remove Portfolio Photo"
        message="This photo will be permanently deleted from your portfolio."
        confirmText="Remove"
        isLoading={removePortfolioMutation.isPending}
        onConfirm={() => removePortfolioMutation.mutate(imageToDelete._id)}
        onCancel={() => setImageToDelete(null)}
      />

      <ConfirmDialog
        open={confirmRemoveVideo}
        title="Remove Introduction Video"
        message="Are you sure you want to delete your introduction video?"
        confirmText="Delete Video"
        isLoading={removeVideoMutation.isPending}
        onConfirm={() => removeVideoMutation.mutate()}
        onCancel={() => setConfirmRemoveVideo(false)}
      />
    </div>
  );
}
