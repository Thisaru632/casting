import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Save, Upload } from 'lucide-react';
import profileService from '../../services/profileService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { PageLoader } from '../../components/common/Spinner';
import { USER_TYPES, SRI_LANKA_CITIES } from '../../utils/constants';
import { getErrorMessage } from '../../utils/formatters';

export default function EditProfilePage() {
  const { user, updateLocalProfile, updateLocalUser } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const logoInputRef = useRef(null);

  const isProduction = user?.userType === USER_TYPES.PRODUCTION_TEAM;

  const { data: profile, isLoading } = useQuery({
    queryKey: ['profile', 'me'],
    queryFn: profileService.getMyProfile,
  });

  const [form, setForm] = useState({
    fullName: '',
    username: '',
    bio: '',
    location: '',
    contactPhone: '',
    contactEmail: '',
    gender: '',
    dateOfBirth: '',
    heightCm: '',
    skills: '',
    experience: '',
    languages: '',
    companyName: '',
    companyDescription: '',
    socialLinks: {
      instagram: '',
      facebook: '',
      youtube: '',
      tiktok: '',
      linkedin: '',
      website: '',
    },
  });

  useEffect(() => {
    if (!profile) return;
    setForm({
      fullName: profile.user?.fullName || '',
      username: profile.username || '',
      bio: profile.bio || '',
      location: profile.location || '',
      contactPhone: profile.contactPhone || '',
      contactEmail: profile.contactEmail || '',
      gender: profile.gender || '',
      dateOfBirth: profile.dateOfBirth ? profile.dateOfBirth.slice(0, 10) : '',
      heightCm: profile.heightCm ?? '',
      skills: (profile.skills || []).join(', '),
      experience: profile.experience || '',
      languages: (profile.languages || []).join(', '),
      companyName: profile.companyName || '',
      companyDescription: profile.companyDescription || '',
      socialLinks: {
        instagram: profile.socialLinks?.instagram || '',
        facebook: profile.socialLinks?.facebook || '',
        youtube: profile.socialLinks?.youtube || '',
        tiktok: profile.socialLinks?.tiktok || '',
        linkedin: profile.socialLinks?.linkedin || '',
        website: profile.socialLinks?.website || '',
      },
    });
  }, [profile]);

  const saveMutation = useMutation({
    mutationFn: (payload) => profileService.updateMyProfile(payload),
    onSuccess: (res) => {
      updateLocalUser({ fullName: res.data?.user?.fullName });
      updateLocalProfile({
        username: res.data?.username,
        location: res.data?.location,
        companyName: res.data?.companyName,
      });
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      toast.success('Profile saved successfully');
      navigate('/profile');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const logoMutation = useMutation({
    mutationFn: (file) => profileService.uploadCompanyLogo(file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      toast.success('Company logo updated');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    saveMutation.mutate(form);
  };

  if (isLoading) return <PageLoader message="Loading your profile..." />;

  const inputClass =
    'w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-navy-900/20 focus:border-navy-900 bg-white';

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link
            to="/profile"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-navy-900 mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Profile
          </Link>
          <h1 className="text-2xl font-extrabold text-navy-900">Edit Profile</h1>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Common Information */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <h2 className="text-base font-bold text-navy-900">Basic Information</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Full Name</label>
              <input
                type="text"
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Username</label>
              <input
                type="text"
                required
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value.toLowerCase() })}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Bio / About</label>
            <textarea
              rows={3}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              placeholder="Tell producers, directors, and fellow creatives about yourself..."
              className={`${inputClass} resize-none`}
            />
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Location</label>
              <input
                list="sl-cities"
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="e.g., Colombo"
                className={inputClass}
              />
              <datalist id="sl-cities">
                {SRI_LANKA_CITIES.map((city) => (
                  <option key={city} value={city} />
                ))}
              </datalist>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Contact Email</label>
              <input
                type="email"
                value={form.contactEmail}
                onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Contact Phone</label>
              <input
                type="text"
                value={form.contactPhone}
                onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
                placeholder="+94 77 123 4567"
                className={inputClass}
              />
            </div>
          </div>
        </div>

        {/* Role-specific fields */}
        {isProduction ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <h2 className="text-base font-bold text-navy-900">Production Company Details</h2>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Production Company Name
              </label>
              <input
                type="text"
                value={form.companyName}
                onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                placeholder="e.g., Serendib Film Studios"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Company Description
              </label>
              <textarea
                rows={4}
                value={form.companyDescription}
                onChange={(e) => setForm({ ...form, companyDescription: e.target.value })}
                placeholder="Describe your productions, past films, commercials, or casting focus..."
                className={`${inputClass} resize-none`}
              />
            </div>
            <div className="flex items-center gap-4 pt-1">
              {profile?.companyLogo?.url && (
                <img
                  src={profile.companyLogo.url}
                  alt="Company logo"
                  className="w-12 h-12 rounded-xl object-cover border border-slate-200"
                />
              )}
              <input
                ref={logoInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) logoMutation.mutate(file);
                  e.target.value = '';
                }}
              />
              <button
                type="button"
                disabled={logoMutation.isPending}
                onClick={() => logoInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-navy-900 hover:bg-slate-50"
              >
                <Upload className="w-3.5 h-3.5" />
                {logoMutation.isPending ? 'Uploading Logo...' : 'Upload Company Logo'}
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <h2 className="text-base font-bold text-navy-900">
              {user?.userType === USER_TYPES.MODEL ? 'Modeling Profile Details' : 'Acting Profile Details'}
            </h2>
            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Gender</label>
                <select
                  value={form.gender}
                  onChange={(e) => setForm({ ...form, gender: e.target.value })}
                  className={inputClass}
                >
                  <option value="">Select</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Date of Birth</label>
                <input
                  type="date"
                  value={form.dateOfBirth}
                  onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Height (cm)</label>
                <input
                  type="number"
                  min={50}
                  max={260}
                  value={form.heightCm}
                  onChange={(e) => setForm({ ...form, heightCm: e.target.value })}
                  placeholder="e.g., 172"
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Skills (comma-separated)
                </label>
                <input
                  type="text"
                  value={form.skills}
                  onChange={(e) => setForm({ ...form, skills: e.target.value })}
                  placeholder={
                    user?.userType === USER_TYPES.MODEL
                      ? 'Runway, Commercial, Bridal, Editorial'
                      : 'Drama, Comedy, Voice Acting, Stage, Stunts'
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Languages (comma-separated)
                </label>
                <input
                  type="text"
                  value={form.languages}
                  onChange={(e) => setForm({ ...form, languages: e.target.value })}
                  placeholder="Sinhala, English, Tamil"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Experience</label>
              <textarea
                rows={4}
                value={form.experience}
                onChange={(e) => setForm({ ...form, experience: e.target.value })}
                placeholder="List films, teledramas, commercials, fashion shows, or training..."
                className={`${inputClass} resize-none`}
              />
            </div>
          </div>
        )}

        {/* Social Media Links */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <h2 className="text-base font-bold text-navy-900">Social Media & Website</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {['instagram', 'facebook', 'youtube', 'tiktok', 'linkedin', 'website'].map((field) => (
              <div key={field}>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5 capitalize">
                  {field}
                </label>
                <input
                  type="text"
                  value={form.socialLinks[field]}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      socialLinks: { ...form.socialLinks, [field]: e.target.value },
                    })
                  }
                  placeholder={`https://${field === 'website' ? 'yourwebsite.lk' : `${field}.com/username`}`}
                  className={inputClass}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-end gap-3">
          <Link
            to="/profile"
            className="px-5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saveMutation.isPending}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold transition disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            {saveMutation.isPending ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
