import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Save, Image as ImageIcon } from 'lucide-react';
import castingService from '../../services/castingService';
import { useToast } from '../../context/ToastContext';
import { PageLoader } from '../../components/common/Spinner';
import { SRI_LANKA_CITIES } from '../../utils/constants';
import { getErrorMessage } from '../../utils/formatters';

export default function CreateEditCastingPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const toast = useToast();
  const queryClient = useQueryClient();

  const [form, setForm] = useState({
    title: '',
    productionName: '',
    description: '',
    requiredTalentType: 'actor_actress',
    gender: 'any',
    minAge: '',
    maxAge: '',
    heightRequirement: '',
    location: '',
    requiredSkills: '',
    experienceRequirements: '',
    applicationDeadline: '',
    contactInfo: '',
  });
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');

  const { data: existing, isLoading } = useQuery({
    queryKey: ['casting', id],
    queryFn: () => castingService.getById(id),
    enabled: isEdit,
  });

  useEffect(() => {
    if (!existing) return;
    setForm({
      title: existing.title || '',
      productionName: existing.productionName || '',
      description: existing.description || '',
      requiredTalentType: existing.requiredTalentType || 'actor_actress',
      gender: existing.gender || 'any',
      minAge: existing.minAge ?? '',
      maxAge: existing.maxAge ?? '',
      heightRequirement: existing.heightRequirement || '',
      location: existing.location || '',
      requiredSkills: (existing.requiredSkills || []).join(', '),
      experienceRequirements: existing.experienceRequirements || '',
      applicationDeadline: existing.applicationDeadline
        ? existing.applicationDeadline.slice(0, 10)
        : '',
      contactInfo: existing.contactInfo || '',
    });
    if (existing.image?.url) setPreviewUrl(existing.image.url);
  }, [existing]);

  const mutation = useMutation({
    mutationFn: () =>
      isEdit
        ? castingService.update(id, form, imageFile)
        : castingService.create(form, imageFile),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['castings'] });
      queryClient.invalidateQueries({ queryKey: ['myCastings'] });
      toast.success(
        isEdit ? 'Casting advertisement updated!' : 'Casting advertisement published!'
      );
      navigate(`/casting/${res.data._id}`);
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  if (isEdit && isLoading) return <PageLoader message="Loading casting advertisement..." />;

  const inputClass =
    'w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-navy-900/15 focus:border-navy-900';

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <Link
          to="/casting/manage"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-navy-900 mb-1"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Manage Castings
        </Link>
        <h1 className="text-2xl font-extrabold text-navy-900">
          {isEdit ? 'Edit Casting Advertisement' : 'Create Casting Advertisement'}
        </h1>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          mutation.mutate();
        }}
        className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-5 shadow-xs"
      >
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Casting Title *
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g., Lead Actress for Sinhala Feature Film"
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Production Name *
            </label>
            <input
              type="text"
              required
              value={form.productionName}
              onChange={(e) => setForm({ ...form, productionName: e.target.value })}
              placeholder="e.g., Lanka Cinema Productions"
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Description *
          </label>
          <textarea
            rows={4}
            required
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Describe the character, shoot schedule, audition process, and expectations..."
            className={`${inputClass} resize-none`}
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Required Talent Type *
            </label>
            <select
              value={form.requiredTalentType}
              onChange={(e) => setForm({ ...form, requiredTalentType: e.target.value })}
              className={inputClass}
            >
              <option value="actor_actress">Actor / Actress</option>
              <option value="model">Model</option>
              <option value="both">Both Actors & Models</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Gender</label>
            <select
              value={form.gender}
              onChange={(e) => setForm({ ...form, gender: e.target.value })}
              className={inputClass}
            >
              <option value="any">Any</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Minimum Age</label>
            <input
              type="number"
              min={1}
              max={100}
              value={form.minAge}
              onChange={(e) => setForm({ ...form, minAge: e.target.value })}
              placeholder="e.g., 20"
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Maximum Age</label>
            <input
              type="number"
              min={1}
              max={100}
              value={form.maxAge}
              onChange={(e) => setForm({ ...form, maxAge: e.target.value })}
              placeholder="e.g., 32"
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Height Requirement (Optional)
            </label>
            <input
              type="text"
              value={form.heightRequirement}
              onChange={(e) => setForm({ ...form, heightRequirement: e.target.value })}
              placeholder="e.g., 5'5&quot; or above"
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Location *</label>
            <input
              list="create-casting-cities"
              type="text"
              required
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="e.g., Colombo"
              className={inputClass}
            />
            <datalist id="create-casting-cities">
              {SRI_LANKA_CITIES.map((city) => (
                <option key={city} value={city} />
              ))}
            </datalist>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Application Deadline *
            </label>
            <input
              type="date"
              required
              value={form.applicationDeadline}
              onChange={(e) => setForm({ ...form, applicationDeadline: e.target.value })}
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Required Skills (comma-separated)
          </label>
          <input
            type="text"
            value={form.requiredSkills}
            onChange={(e) => setForm({ ...form, requiredSkills: e.target.value })}
            placeholder="e.g., Sinhala Fluency, Dramatic Acting, Dancing"
            className={inputClass}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Experience Requirements
          </label>
          <textarea
            rows={2}
            value={form.experienceRequirements}
            onChange={(e) => setForm({ ...form, experienceRequirements: e.target.value })}
            placeholder="Prior theater, TV, or commercial experience preferred (or freshers welcome)"
            className={`${inputClass} resize-none`}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Contact Information *
          </label>
          <input
            type="text"
            required
            value={form.contactInfo}
            onChange={(e) => setForm({ ...form, contactInfo: e.target.value })}
            placeholder="casting@production.lk / +94 77 123 4567"
            className={inputClass}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Advertisement Poster / Image (Optional)
          </label>
          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-navy-900 cursor-pointer">
              <ImageIcon className="w-4 h-4 text-amber-600" />
              {imageFile ? imageFile.name : 'Choose Image'}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setImageFile(file);
                    setPreviewUrl(URL.createObjectURL(file));
                  }
                }}
              />
            </label>
            {previewUrl && (
              <img
                src={previewUrl}
                alt="Preview"
                className="h-16 w-24 rounded-xl object-cover border border-slate-200"
              />
            )}
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Link
            to="/casting/manage"
            className="px-5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={mutation.isPending}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold transition disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            {mutation.isPending
              ? 'Saving...'
              : isEdit
              ? 'Update Casting'
              : 'Publish Casting Call'}
          </button>
        </div>
      </form>
    </div>
  );
}
