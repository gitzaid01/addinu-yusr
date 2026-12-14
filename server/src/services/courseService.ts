import mongoose from "mongoose";
import { Course, ICourse, ICourseLesson, ICourseMaterial, CourseStatus } from "../models/Course";
import { Enrollment } from "../models/Enrollment";

export const createCourse = async (data: Partial<ICourse>, adminId: string) => {
  const slug =
    data.slug ||
    data.title
      ?.toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "") ||
    `course-${Date.now()}`;

  const existingCode = await Course.findOne({ code: data.code });
  if (existingCode) {
    const error: any = new Error("Course code already exists");
    error.statusCode = 409;
    throw error;
  }

  return Course.create({
    ...data,
    slug,
    createdBy: adminId,
  });
};

export const updateCourse = async (id: string, updates: Partial<ICourse>) => {
  let course: any = null;
  if (mongoose.isValidObjectId(id)) {
    course = await Course.findById(id);
  }
  if (!course) {
    course = await Course.findOne({
      $or: [
        { code: id.toUpperCase() },
        { code: id },
        { slug: id.toLowerCase() },
        { slug: id },
      ],
    });
  }

  if (!course) {
    const error: any = new Error("Course not found");
    error.statusCode = 404;
    throw error;
  }

  if (updates.title && !updates.slug) {
    updates.slug = updates.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "");
  }

  Object.assign(course, updates);
  await course.save();
  return course;
};

export const updateCourseStatus = async (id: string, status: CourseStatus) => {
  return updateCourse(id, { status });
};

export const updateCourseMeeting = async (id: string, meetingLink: string) => {
  return updateCourse(id, { meetingLink });
};

export const archiveCourse = async (id: string) => {
  return updateCourseStatus(id, "ARCHIVED");
};

export const deleteCourse = async (id: string) => {
  let course: any = null;
  if (mongoose.isValidObjectId(id)) {
    course = await Course.findByIdAndDelete(id);
  } else {
    course = await Course.findOneAndDelete({
      $or: [
        { code: id.toUpperCase() },
        { code: id },
        { slug: id.toLowerCase() },
        { slug: id },
      ],
    });
  }

  if (!course) {
    const error: any = new Error("Course not found");
    error.statusCode = 404;
    throw error;
  }
  return true;
};

export const getPublicCourses = async () => {
  const courses = await Course.find({ status: "PUBLISHED" }).sort({ createdAt: -1 });
  return courses.map((c) => {
    const obj: any = c.toJSON();
    delete obj.meetingLink;
    obj.materialsCount = Array.isArray(obj.materials) ? obj.materials.length : 0;
    delete obj.materials;
    return obj;
  });
};

const findCourseByIdOrSlug = async (courseId: string) => {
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
  return course;
};

export const getCourseByIdForUser = async (courseId: string, userId?: string, role?: string) => {
  const course = await findCourseByIdOrSlug(courseId);

  if (!course) {
    const error: any = new Error("Course not found");
    error.statusCode = 404;
    throw error;
  }

  if (role === "ADMIN") {
    return course.toJSON();
  }

  if (course.status === "DRAFT") {
    const error: any = new Error("Course not found");
    error.statusCode = 404;
    throw error;
  }

  const obj = course.toJSON();

  if (userId) {
    const enrollment = await Enrollment.findOne({ studentId: userId, courseId: course._id });
    if (enrollment) {
      obj.enrollment = {
        id: enrollment._id,
        status: enrollment.status,
        progress: enrollment.progress,
        completedLessonIds: enrollment.completedLessonIds || [],
      };
      return obj;
    }
  }

  delete obj.meetingLink;
  obj.materialsCount = Array.isArray(obj.materials) ? obj.materials.length : 0;
  obj.materials = Array.isArray(obj.materials)
    ? obj.materials.map((m: any) => ({
        id: m.id || m._id,
        title: m.title,
        type: m.type,
        lessonNumber: m.lessonNumber,
        locked: true,
      }))
    : [];
  return obj;
};

export const getAllCoursesAdmin = async () => {
  return Course.find({ status: { $ne: "ARCHIVED" } }).sort({ createdAt: -1 });
};

export const addCourseLesson = async (courseId: string, lesson: Partial<ICourseLesson>) => {
  const course = await findCourseByIdOrSlug(courseId);
  if (!course) {
    const error: any = new Error("Course not found");
    error.statusCode = 404;
    throw error;
  }
  course.syllabus.push(lesson as ICourseLesson);
  course.syllabus.sort((a: ICourseLesson, b: ICourseLesson) => a.lessonNumber - b.lessonNumber);
  await course.save();
  return course;
};

export const updateCourseLesson = async (
  courseId: string,
  lessonId: string,
  updates: Partial<ICourseLesson>
) => {
  const course = await findCourseByIdOrSlug(courseId);
  if (!course) {
    const error: any = new Error("Course not found");
    error.statusCode = 404;
    throw error;
  }
  const lesson = course.syllabus.find((l: any) => l._id?.toString() === lessonId);
  if (!lesson) {
    const error: any = new Error("Syllabus lesson not found");
    error.statusCode = 404;
    throw error;
  }
  Object.assign(lesson, updates);
  course.syllabus.sort((a: ICourseLesson, b: ICourseLesson) => a.lessonNumber - b.lessonNumber);
  await course.save();
  return course;
};

export const deleteCourseLesson = async (courseId: string, lessonId: string) => {
  const course = await findCourseByIdOrSlug(courseId);
  if (!course) {
    const error: any = new Error("Course not found");
    error.statusCode = 404;
    throw error;
  }
  course.syllabus = course.syllabus.filter((l: any) => l._id?.toString() !== lessonId);
  await course.save();
  return course;
};

export const addCourseMaterial = async (courseId: string, material: Partial<ICourseMaterial>) => {
  const course = await findCourseByIdOrSlug(courseId);
  if (!course) {
    const error: any = new Error("Course not found");
    error.statusCode = 404;
    throw error;
  }
  course.materials.push({
    ...material,
    uploadedAt: new Date(),
  } as ICourseMaterial);
  await course.save();
  return course;
};

export const deleteCourseMaterial = async (courseId: string, materialId: string) => {
  const course = await findCourseByIdOrSlug(courseId);
  if (!course) {
    const error: any = new Error("Course not found");
    error.statusCode = 404;
    throw error;
  }
  course.materials = course.materials.filter((m: any) => m._id?.toString() !== materialId);
  await course.save();
  return course;
};

export const getCourseMaterialDownload = async (
  courseId: string,
  materialId: string,
  userId?: string,
  role?: string
) => {
  const course = await findCourseByIdOrSlug(courseId);
  if (!course) {
    const error: any = new Error("Course not found");
    error.statusCode = 404;
    throw error;
  }

  if (role !== "ADMIN") {
    if (!userId) {
      const error: any = new Error("Authentication required to access course materials");
      error.statusCode = 401;
      throw error;
    }
    const isEnrolled = await Enrollment.exists({ studentId: userId, courseId: course._id });
    if (!isEnrolled) {
      const error: any = new Error("You must be enrolled in this course to download materials");
      error.statusCode = 403;
      throw error;
    }
  }

  const material = course.materials.find((m: any) => m._id?.toString() === materialId);
  if (!material || !material.fileData) {
    const error: any = new Error("Material file not found");
    error.statusCode = 404;
    throw error;
  }

  return material;
};
