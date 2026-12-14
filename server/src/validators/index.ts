import { Request, Response, NextFunction } from "express";
import { z, ZodError } from "zod";

export const validateBody = (schema: z.ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const errors: Record<string, string> = {};
        error.errors.forEach((err) => {
          const path = err.path.join(".");
          errors[path] = err.message;
        });

        res.status(400).json({
          success: false,
          message: "Validation failed",
          errors,
        });
        return;
      }
      next(error);
    }
  };
};

export const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["ADMIN", "STUDENT"]).optional().default("STUDENT"),
  phone: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email("Invalid email address"),
});

export const resetPasswordSchema = z.object({
  email: z.string().email("Invalid email address"),
  token: z.string().min(4, "Reset verification code is required"),
  newPassword: z.string().min(6, "New password must be at least 6 characters"),
});

export const adminCreateUserSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["ADMIN", "STUDENT"]).optional().default("STUDENT"),
  phone: z.string().optional(),
  courseId: z.string().optional(),
});

export const courseLessonSchema = z.object({
  lessonNumber: z.number().int().min(1),
  title: z.string().min(2, "Lesson title is required"),
  description: z.string().optional().default(""),
  duration: z.string().optional().default(""),
  notes: z.string().optional().default(""),
});

export const courseMaterialSchema = z.object({
  title: z.string().min(2, "Material title is required"),
  type: z.enum(["PDF", "DOCUMENT", "VIDEO", "AUDIO", "LINK", "NOTES"]).default("NOTES"),
  url: z.string().optional().default(""),
  content: z.string().optional().default(""),
  fileName: z.string().optional(),
  mimeType: z.string().optional(),
  fileData: z.string().optional(),
  lessonNumber: z.number().int().min(1).optional(),
});

export const courseSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  code: z.string().min(2, "Code is required"),
  dept: z.string().optional(),
  deptBadge: z.string().optional(),
  primaryText: z.string().optional(),
  description: z.string().min(10, "Description must be at least 10 characters"),
  category: z.string().optional().default("General"),
  level: z.string().optional().default("FOUNDATIONAL"),
  duration: z.string().optional().default("30 Hours"),
  totalLessons: z.number().optional().default(20),
  classFormats: z.array(z.string()).optional().default(["One-to-One", "Group Classes"]),
  syllabus: z.array(courseLessonSchema).optional().default([]),
  materials: z.array(courseMaterialSchema).optional().default([]),
  meetingLink: z.string().url("Invalid meeting URL").optional().or(z.literal("")),
  schedule: z
    .object({
      days: z.array(z.string()).optional().default([]),
      startTime: z.string().optional().default("19:00"),
      endTime: z.string().optional().default("20:30"),
      timezone: z.string().optional().default("Asia/Kolkata"),
    })
    .optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional().default("DRAFT"),
});

export const studentProgressSchema = z.object({
  lessonId: z.string().min(1, "Lesson ID is required"),
  completed: z.boolean(),
});

export const enrollmentSchema = z.object({
  studentId: z.string().min(1, "Student ID is required"),
  courseId: z.string().min(1, "Course ID is required"),
});

export const attendanceSchema = z.object({
  courseId: z.string().min(1, "Course ID is required"),
  studentId: z.string().min(1, "Student ID is required"),
  date: z.string().min(1, "Date is required"),
  status: z.enum(["PRESENT", "ABSENT", "LATE", "EXCUSED"]),
  remarks: z.string().optional(),
});

export const completionSchema = z.object({
  studentId: z.string().min(1, "Student ID is required"),
  courseId: z.string().min(1, "Course ID is required"),
  completionPercentage: z.number().min(0).max(100).optional().default(100),
  certificateType: z.string().min(2).optional().default("Certificate of Completion"),
  awardReason: z.string().optional().default("Successfully completed the course curriculum and assessment."),
  remarks: z.string().optional(),
});

export const contentSchema = z.object({
  title: z.string().min(3, "Title is required"),
  content: z.string().min(10, "Content must be at least 10 characters"),
  type: z.enum(["ARTICLE", "THOUGHT", "ANNOUNCEMENT", "HADITH"]),
  status: z.enum(["DRAFT", "PUBLISHED"]).optional().default("DRAFT"),
});

export const communityPostSchema = z.object({
  title: z.string().min(3, "Post title must be at least 3 characters"),
  category: z.enum(["ANNOUNCEMENT", "DISCUSSION", "RESOURCE", "EVENT", "SCHOLARLY_NOTE"]).optional().default("DISCUSSION"),
  content: z.string().min(5, "Post content must be at least 5 characters"),
  links: z
    .array(
      z.object({
        label: z.string().min(1, "Link label is required"),
        url: z.string().min(1, "Link URL is required"),
      })
    )
    .optional()
    .default([]),
  sharedInfo: z.string().optional().default(""),
  isPinned: z.boolean().optional().default(false),
  status: z.enum(["PUBLISHED", "DRAFT"]).optional().default("PUBLISHED"),
});
