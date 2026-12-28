import mongoose from 'mongoose';
import { APPLICATION_STATUS, APPLICATION_STATUS_VALUES } from '../constants/enums.js';

const castingApplicationSchema = new mongoose.Schema(
  {
    casting: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CastingOpportunity',
      required: true,
      index: true,
    },
    applicant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    coverNote: {
      type: String,
      trim: true,
      maxlength: [1500, 'Cover note cannot exceed 1500 characters'],
      default: '',
    },
    status: {
      type: String,
      enum: APPLICATION_STATUS_VALUES,
      default: APPLICATION_STATUS.PENDING,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate applications to the same casting opportunity
castingApplicationSchema.index({ casting: 1, applicant: 1 }, { unique: true });

const CastingApplication = mongoose.model('CastingApplication', castingApplicationSchema);

export default CastingApplication;
