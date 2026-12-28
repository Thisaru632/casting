import mongoose from 'mongoose';
import { CONNECTION_STATUS } from '../constants/enums.js';

const connectionSchema = new mongoose.Schema(
  {
    requester: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: Object.values(CONNECTION_STATUS),
      default: CONNECTION_STATUS.PENDING,
      index: true,
    },
    // Canonical sorted key "minId_maxId" prevents duplicate & reverse-direction duplicate connections
    pairKey: {
      type: String,
      required: true,
      unique: true,
    },
  },
  {
    timestamps: true,
  }
);

connectionSchema.index({ requester: 1, status: 1 });
connectionSchema.index({ recipient: 1, status: 1 });

export const buildPairKey = (idA, idB) => {
  return [idA.toString(), idB.toString()].sort().join('_');
};

const Connection = mongoose.model('Connection', connectionSchema);

export default Connection;
