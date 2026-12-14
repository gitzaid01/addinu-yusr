import { Router } from "express";
import * as courseController from "../controllers/courseController";
import { optionalAuth, requireAuth, requireAdmin, requireStudent } from "../middleware/auth";
import { validateBody, courseSchema, courseLessonSchema, courseMaterialSchema } from "../validators";
import { getStudentEnrollments, getStudentEnrollmentById } from "../controllers/enrollmentController";

const router = Router();

// Public / Student course routes (optionalAuth so enrolled students & admins see full materials/meeting links)
router.get("/courses", courseController.getPublicCourses);
router.get("/courses/:id", optionalAuth, courseController.getCourseById);
router.get("/courses/:id/materials/:materialId/download", optionalAuth, courseController.downloadMaterial);

// Admin course management routes
router.post("/admin/courses", requireAuth, requireAdmin, validateBody(courseSchema), courseController.createCourse);
router.get("/admin/courses", requireAuth, requireAdmin, courseController.getAdminCourses);
router.patch("/admin/courses/:id", requireAuth, requireAdmin, courseController.updateCourse);
router.delete("/admin/courses/:id", requireAuth, requireAdmin, courseController.deleteCourse);
router.patch("/admin/courses/:id/status", requireAuth, requireAdmin, courseController.updateStatus);
router.patch("/admin/courses/:id/meeting", requireAuth, requireAdmin, courseController.updateMeeting);
router.get("/admin/courses/:courseId/students", requireAuth, requireAdmin, courseController.getCourseStudents);

// Admin syllabus & learning materials management
router.post("/admin/courses/:id/lessons", requireAuth, requireAdmin, validateBody(courseLessonSchema), courseController.addLesson);
router.patch("/admin/courses/:id/lessons/:lessonId", requireAuth, requireAdmin, courseController.updateLesson);
router.delete("/admin/courses/:id/lessons/:lessonId", requireAuth, requireAdmin, courseController.deleteLesson);
router.post("/admin/courses/:id/materials", requireAuth, requireAdmin, validateBody(courseMaterialSchema), courseController.addMaterial);
router.delete("/admin/courses/:id/materials/:materialId", requireAuth, requireAdmin, courseController.deleteMaterial);

// Student courses routes
router.get("/student/courses", requireAuth, requireStudent, getStudentEnrollments);
router.get("/student/courses/:courseId", requireAuth, requireStudent, getStudentEnrollmentById);

export default router;
