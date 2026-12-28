import mongoose from 'mongoose';
import { CASTING_STATUS } from '../constants/enums.js';

const castingOpportunitySchema = new mongoose.Schema(
  {
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Casting title is required'],
      trim: true,
      minlength: [3, 'Casting title must be at least 3 characters'],
      maxlength: [160, 'Casting title cannot exceed 160 characters'],
    },
    productionName: {
      type: String,
      required: [true, 'Production name is required'],
      trim: true,
      maxlength: [150, 'Production name cannot exceed 150 characters'],
    },
    description: {
      type: String,
      required: [true, 'Casting description is required'],
      trim: true,
      maxlength: [4000, 'Description cannot exceed 4000 characters'],
    },
    requiredTalentType: {
      type: String,
      enum: ['actor_actress', 'model', 'both'],
      required: [true, 'Required talent type is required'],
      index: true,
    },
    gender: {
      type: String,
      enum: ['male', 'female', 'any'],
      default: 'any',
      index: true,
    },
    minAge: {
      type: Number,
      min: [1, 'Minimum age must be at least 1'],
      max: [100, 'Minimum age cannot exceed 100'],
      default: null,
    },
    maxAge: {
      type: Number,
      min: [1, 'Maximum age must be at least 1'],
      max: [100, 'Maximum age cannot exceed 100'],
      default: null,
    },
    heightRequirement: {
      type: String,
      trim: true,
      maxlength: [80, 'Height requirement cannot exceed 80 characters'],
      default: '',
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
      maxlength: [120, 'Location cannot exceed 120 characters'],
      index: true,
    },
    requiredSkills: {
      type: [String],
      default: [],
    },
    experienceRequirements: {
      type: String,
      trim: true,
      maxlength: [1000, 'Experience requirements cannot exceed 1000 characters'],
      default: '',
    },
    applicationDeadline: {
      type: Date,
      required: [true, 'Application deadline is required'],
    },
    contactInfo: {
      type: String,
      required: [true, 'Contact information is required'],
      trim: true,
      maxlength: [300, 'Contact information cannot exceed 300 characters'],
    },
    image: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    status: {
      type: String,
      enum: Object.values(CASTING_STATUS),
      default: CASTING_STATUS.PUBLISHED,
      index: true,
    },
    applicantsCount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

castingOpportunitySchema.index({
  title: 'text',
  productionName: 'text',
  description: 'text',
  location: 'text',
  requiredSkills: 'text',
});
castingOpportunitySchema.index({ status: 1, requiredTalentType: 1, gender: 1, createdAt: -1 });

const CastingOpportunity = mongoose.model('CastingOpportunity', castingOpportunitySchema);

export default CastingOpportunity;
