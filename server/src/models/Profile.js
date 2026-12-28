import mongoose from 'mongoose';

const mediaSchema = new mongoose.Schema(
  {
    url: { type: String, default: '' },
    publicId: { type: String, default: '' },
  },
  { _id: false }
);

const portfolioImageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true },
    caption: { type: String, trim: true, maxlength: 200, default: '' },
    uploadedAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const profileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    username: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      minlength: [3, 'Username must be at least 3 characters'],
      maxlength: [40, 'Username cannot exceed 40 characters'],
      match: [/^[a-z0-9._-]+$/, 'Username can only contain letters, numbers, dots, underscores, and hyphens'],
    },
    profilePicture: {
      type: mediaSchema,
      default: () => ({ url: '', publicId: '' }),
    },
    coverImage: {
      type: mediaSchema,
      default: () => ({ url: '', publicId: '' }),
    },
    bio: {
      type: String,
      trim: true,
      maxlength: [1000, 'Bio cannot exceed 1000 characters'],
      default: '',
    },
    location: {
      type: String,
      trim: true,
      maxlength: [120, 'Location cannot exceed 120 characters'],
      default: '',
      index: true,
    },
    contactPhone: {
      type: String,
      trim: true,
      maxlength: [30, 'Contact number cannot exceed 30 characters'],
      default: '',
    },
    contactEmail: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: [120, 'Contact email cannot exceed 120 characters'],
      default: '',
    },
    socialLinks: {
      instagram: { type: String, trim: true, default: '' },
      facebook: { type: String, trim: true, default: '' },
      youtube: { type: String, trim: true, default: '' },
      tiktok: { type: String, trim: true, default: '' },
      linkedin: { type: String, trim: true, default: '' },
      website: { type: String, trim: true, default: '' },
    },

    // Actor/Actress & Model specific optional fields
    gender: {
      type: String,
      enum: ['', 'male', 'female', 'other'],
      default: '',
    },
    dateOfBirth: {
      type: Date,
      default: null,
    },
    heightCm: {
      type: Number,
      min: [50, 'Height must be at least 50 cm'],
      max: [260, 'Height cannot exceed 260 cm'],
      default: null,
    },
    skills: {
      type: [String],
      default: [],
      index: true,
    },
    experience: {
      type: String,
      trim: true,
      maxlength: [2000, 'Experience cannot exceed 2000 characters'],
      default: '',
    },
    languages: {
      type: [String],
      default: [],
    },
    portfolioImages: {
      type: [portfolioImageSchema],
      default: [],
    },
    introVideo: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
      duration: { type: Number, default: 0 },
    },

    // Production Team specific optional fields
    companyName: {
      type: String,
      trim: true,
      maxlength: [150, 'Company name cannot exceed 150 characters'],
      default: '',
    },
    companyDescription: {
      type: String,
      trim: true,
      maxlength: [2000, 'Company description cannot exceed 2000 characters'],
      default: '',
    },
    companyLogo: {
      type: mediaSchema,
      default: () => ({ url: '', publicId: '' }),
    },
  },
  {
    timestamps: true,
  }
);

profileSchema.index({
  username: 'text',
  bio: 'text',
  location: 'text',
  skills: 'text',
  experience: 'text',
  companyName: 'text',
});

const Profile = mongoose.model('Profile', profileSchema);

export default Profile;
