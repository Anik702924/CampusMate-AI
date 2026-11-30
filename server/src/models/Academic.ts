import mongoose, { Schema } from 'mongoose'

const owner = { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true }

export const Conversation = mongoose.model('Conversation', new Schema({
  user: owner, title: { type: String, required: true, default: 'New conversation' },
  subject: { type: String, default: 'Other' },
}, { timestamps: true }))

export const Message = mongoose.model('Message', new Schema({
  conversation: { type: Schema.Types.ObjectId, ref: 'Conversation', required: true, index: true },
  user: owner, role: { type: String, enum: ['user', 'assistant'], required: true },
  content: { type: String, required: true },
}, { timestamps: true }))

export const DocumentRecord = mongoose.model('DocumentRecord', new Schema({
  user: owner, name: { type: String, required: true }, mimeType: String, size: Number,
  storagePath: { type: String, required: true }, extractedText: { type: String, select: false },
}, { timestamps: true }))

export const Note = mongoose.model('Note', new Schema({
  user: owner, title: { type: String, required: true }, content: { type: String, default: '' },
  subject: { type: String, default: 'Other' }, tags: { type: [String], default: [] },
  pinned: { type: Boolean, default: false },
}, { timestamps: true }))

export const Assignment = mongoose.model('Assignment', new Schema({
  user: owner, title: { type: String, required: true }, description: { type: String, default: '' },
  subject: { type: String, required: true }, deadline: { type: Date, required: true, index: true },
  priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  completed: { type: Boolean, default: false },
}, { timestamps: true }))

export const Quiz = mongoose.model('Quiz', new Schema({
  user: owner, subject: { type: String, required: true }, topic: { type: String, required: true },
  difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], required: true },
  questions: [{
    question: { type: String, required: true },
    options: [{ type: String, required: true }],
    correctIndex: { type: Number, required: true, select: false },
    explanation: { type: String, default: '' },
  }],
}, { timestamps: true }))

export const QuizAttempt = mongoose.model('QuizAttempt', new Schema({
  user: owner, quiz: { type: Schema.Types.ObjectId, ref: 'Quiz', required: true },
  answers: [{ type: Number }], score: { type: Number, required: true }, total: { type: Number, required: true },
}, { timestamps: true }))

export const StudyPlan = mongoose.model('StudyPlan', new Schema({
  user: owner, title: { type: String, required: true }, subjects: [{ type: String }],
  examDate: Date, dailyHours: { type: Number, min: 0.25, max: 24 },
}, { timestamps: true }))

export const StudyTask = mongoose.model('StudyTask', new Schema({
  user: owner, plan: { type: Schema.Types.ObjectId, ref: 'StudyPlan', required: true },
  title: { type: String, required: true }, subject: String, date: { type: Date, required: true },
  durationMinutes: { type: Number, min: 1, required: true }, priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  completed: { type: Boolean, default: false },
}, { timestamps: true }))

export const AcademicNotice = mongoose.model('AcademicNotice', new Schema({
  title: { type: String, required: true }, body: { type: String, required: true },
  publishedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true }))
