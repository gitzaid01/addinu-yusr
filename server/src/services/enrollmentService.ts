import mongoose from "mongoose";
import { Enrollment, IEnrollment, EnrollmentStatus } from "../models/Enrollment";
import { Course } from "../models/Course";
import { User } from "../models/User";

export const enrollStudent = async (studentId: string, courseId: string) => {
  const student = await User.findById(studentId);
  if (!student || student.role !== "STUDENT") {
    const error: any = new Error("Invalid student ID");
    error.statusCode = 404;
    throw error;
  }

  let course: any = null;
  if (mongoose.isValidObjectId(courseId)) {
    course = await Course.findById(courseId);
  }
  if (!course) {
    course = await Course.findOne({
      $or: [
        { code: courseId.toUpperCase() },
        { code: courseId },
        { slug: courseId.toLowerCase() },
        { slug: courseId },
      ],
    });
  }

  if (!course) {
    const error: any = new Error("Course not found");
    error.statusCode = 404;
    throw error;
  }

  const existing = await Enrollment.findOne({ studentId, courseId: course._id });
  if (existing) {
    const error: any = new Error("Student is already enrolled in this course");
    error.statusCode = 409;
    throw error;
  }

  return Enrollment.create({
    studentId,
    courseId: course._id,
    status: "ACTIVE",
    progress: 0,
    completedLessonIds: [],
    enrolledAt: new Date(),
  });
};

export const getStudentEnrollments = async (studentId: string) => {
  return Enrollment.find({ studentId }).populate("courseId").sort({ createdAt: -1 });
};

export const getCourseEnrollments = async (courseId: string) => {
  return Enrollment.find({ courseId }).populate("studentId", "name email phone role").sort({ createdAt: -1 });
};

export const getAllEnrollmentsAdmin = async () => {
  return Enrollment.find()
    .populate("studentId", "name email")
    .populate("courseId", "title code")
    .sort({ createdAt: -1 });
};

export const updateEnrollmentStatus = async (
  enrollmentId: string,
  status: EnrollmentStatus,
  progress?: number
) => {
  const enrollment = await Enrollment.findById(enrollmentId);
  if (!enrollment) {
    const error: any = new Error("Enrollment record not found");
    error.statusCode = 404;
    throw error;
  }

  enrollment.status = status;
  if (progress !== undefined) {
    enrollment.progress = progress;
  }
  if (status === "COMPLETED") {
    enrollment.completedAt = new Date();
    enrollment.progress = 100;
  }

  await enrollment.save();
  return enrollment;
};

export const toggleStudentLessonProgress = async (
  studentId: string,
  courseIdOrCode: string,
  lessonId: string,
  completed: boolean
) => {
  let course: any = null;
  if (mongoose.isValidObjectId(courseIdOrCode)) {
    course = await Course.findById(courseIdOrCode);
  }
  if (!course) {
    course = await Course.findOne({
      $or: [
        { code: courseIdOrCode.toUpperCase() },
        { code: courseIdOrCode },
        { slug: courseIdOrCode.toLowerCase() },
        { slug: courseIdOrCode },
      ],
    });
  }
  if (!course) {
    const error: any = new Error("Course not found");
    error.statusCode = 404;
    throw error;
  }

  const enrollment = await Enrollment.findOne({ studentId, courseId: course._id });
  if (!enrollment) {
    const error: any = new Error("You are not enrolled in this course");
    error.statusCode = 403;
    throw error;
  }

  const set = new Set<string>(enrollment.completedLessonIds || []);
  if (completed) {
    set.add(lessonId);
  } else {
    set.delete(lessonId);
  }
  enrollment.completedLessonIds = Array.from(set);

  const denominator =
    Array.isArray(course.syllabus) && course.syllabus.length > 0
      ? course.syllabus.length
      : course.totalLessons || 1;
  enrollment.progress = Math.min(100, Math.round((enrollment.completedLessonIds.length / denominator) * 100));
  enrollment.lastAccessedAt = new Date();
  await enrollment.save();

  return {
    enrollmentId: enrollment._id,
    courseId: course._id,
    progress: enrollment.progress,
    completedLessonIds: enrollment.completedLessonIds,
  };
};
