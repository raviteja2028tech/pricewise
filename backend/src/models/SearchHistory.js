import mongoose from 'mongoose';

const searchHistorySchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // optional
  query: { type: String, required: true },
  parsedQuery: { type: Object }, // structured params from AI
  resultCount: { type: Number, default: 0 },
  filters: { type: Object },
  sort: { type: String },
  sessionId: { type: String },
  ip: { type: String },
}, { timestamps: true });

searchHistorySchema.index({ query: 'text' });
searchHistorySchema.index({ createdAt: -1 });
searchHistorySchema.index({ user: 1, createdAt: -1 });

export default mongoose.model('SearchHistory', searchHistorySchema);
