import mongoose, { Schema, Document } from "mongoose";

export type CourseStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";

export interface ICourseSchedule {
  days: string[];
  startTime: string;
  endTime: string;
  timezone: string;
}

export interface ICourseLesson {
  _id?: mongoose.Types.ObjectId;
  lessonNumber: number;
  title: string;
  description?: string;
  duration?: string;
  notes?: string;
}

export type MaterialType = "PDF" | "DOCUMENT" | "VIDEO" | "AUDIO" | "LINK" | "NOTES";

export interface ICourseMaterial {
  _id?: mongoose.Types.ObjectId;
  title: string;
  type: MaterialType;
  url?: string;
  content?: string;
  fileName?: string;
  mimeType?: string;
  fileData?: string;
  lessonNumber?: number;
  uploadedAt: Date;
}

export interface ICourse extends Document {
  title: string;
  code: string;
  dept?: string;
  deptBadge?: string;
  primaryText?: string;
  slug: string;
  description: string;
  category: string;
  level: string;
  duration: string;
  totalLessons: number;
  classFormats?: string[];
  syllabus: ICourseLesson[];
  materials: ICourseMaterial[];
  meetingLink?: string;
  schedule: ICourseSchedule;
  startDate?: Date;
  endDate?: Date;
  status: CourseStatus;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const CourseLessonSchema = new Schema<ICourseLesson>(
  {
    lessonNumber: { type: Number, required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    duration: { type: String, trim: true },
    notes: { type: String, trim: true },
  },
  { _id: true }
);

const CourseMaterialSchema = new Schema<ICourseMaterial>(
  {
    title: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ["PDF", "DOCUMENT", "VIDEO", "AUDIO", "LINK", "NOTES"],
      default: "NOTES",
    },
    url: { type: String, trim: true },
    content: { type: String },
    fileName: { type: String, trim: true },
    mimeType: { type: String, trim: true },
    fileData: { type: String },
    lessonNumber: { type: Number },
    uploadedAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const CourseSchema = new Schema<ICourse>(
  {
    title: { type: String, required: true, trim: true },
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    dept: { type: String, trim: true },
    deptBadge: { type: String, trim: true },
    primaryText: { type: String, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, required: true },
    category: { type: String, required: true, default: "General" },
    level: { type: String, required: true, default: "FOUNDATIONAL" },
    duration: { type: String, required: true, default: "30 Hours" },
    totalLessons: { type: Number, required: true, default: 20 },
    classFormats: { type: [String], default: ["One-to-One", "Group Classes"] },
    syllabus: { type: [CourseLessonSchema], default: [] },
    materials: { type: [CourseMaterialSchema], default: [] },
    meetingLink: { type: String, trim: true },
    schedule: {
      days: [{ type: String }],
      startTime: { type: String, default: "19:00" },
      endTime: { type: String, default: "20:30" },
      timezone: { type: String, default: "Asia/Kolkata" },
    },
    startDate: { type: Date },
    endDate: { type: Date },
    status: { type: String, enum: ["DRAFT", "PUBLISHED", "ARCHIVED"], default: "DRAFT" },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  {
    timestamps: true,
  }
);

CourseSchema.set("toJSON", {
  transform: (_doc, ret: any) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    if (Array.isArray(ret.materials)) {
      ret.materials = ret.materials.map((m: any) => ({
        id: m._id || m.id,
        _id: m._id || m.id,
        title: m.title,
        type: m.type,
        url: m.url,
        content: m.content,
        fileName: m.fileName,
        mimeType: m.mimeType,
        hasFile: Boolean(m.fileData),
        lessonNumber: m.lessonNumber,
        uploadedAt: m.uploadedAt,
      }));
    }
    return ret;
  },
});

export const Course = mongoose.model<ICourse>("Course", CourseSchema);
