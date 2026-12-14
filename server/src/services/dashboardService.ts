import { User } from "../models/User";
import { Course } from "../models/Course";
import { Enrollment } from "../models/Enrollment";
import { CompletionRecord } from "../models/CompletionRecord";
import { Attendance } from "../models/Attendance";
import { AdminContent } from "../models/AdminContent";
import { getStudentAttendanceSummary } from "./attendanceService";

export const getStudentDashboardData = async (studentId: string) => {
  const student = await User.findById(studentId);
  if (!student) {
    const error: any = new Error("Student not found");
    error.statusCode = 404;
    throw error;
  }

  const enrollments = await Enrollment.find({ studentId }).populate("courseId");
  const validEnrollments = enrollments.filter((e: any) => e.courseId != null);

  const enrolledCount = validEnrollments.length;
  const completedEnrollments = validEnrollments.filter((e) => e.status === "COMPLETED");
  const activeEnrollments = validEnrollments.filter((e) => e.status === "ACTIVE");

  const attendanceSummary = await getStudentAttendanceSummary(studentId);

  const currentCourses = activeEnrollments.map((e: any) => {
    const course = e.courseId;
    return {
      enrollmentId: e._id,
      courseId: course._id,
      code: course.code,
      title: course.title,
      dept: course.dept,
      level: course.level,
      duration: course.duration,
      totalLessons: course.totalLessons,
      syllabusCount: Array.isArray(course.syllabus) ? course.syllabus.length : 0,
      materialsCount: Array.isArray(course.materials) ? course.materials.length : 0,
      completedLessonIds: e.completedLessonIds || [],
      primaryText: course.primaryText,
      description: course.description,
      progress: e.progress,
      meetingLink: course.meetingLink,
      schedule: course.schedule,
    };
  });

  const completedCoursesList = completedEnrollments.map((e: any) => {
    const course = e.courseId;
    return {
      enrollmentId: e._id,
      courseId: course._id,
      code: course.code,
      title: course.title,
      level: course.level,
      completedAt: e.completedAt,
      progress: e.progress,
    };
  });

  const completionRecords = await CompletionRecord.find({ studentId })
    .populate("courseId", "title code dept")
    .populate("approvedBy", "name")
    .sort({ completionDate: -1 });

  const certificates = completionRecords.map((rec: any) => ({
    id: rec._id,
    certificateNumber: rec.certificateNumber,
    certificateType: rec.certificateType || "Certificate of Completion",
    awardReason: rec.awardReason || rec.remarks || "Successfully completed the course curriculum and assessment.",
    remarks: rec.remarks,
    completionPercentage: rec.completionPercentage,
    completionDate: rec.completionDate,
    courseTitle: rec.courseId?.title || "Course",
    courseCode: rec.courseId?.code || "",
    approvedBy: rec.approvedBy?.name || "Administration",
  }));

  const recentAttendance = await Attendance.find({ studentId })
    .populate("courseId", "title code")
    .sort({ date: -1 });

  const attendanceRecords = recentAttendance.map((a: any) => ({
    id: a._id,
    courseId: a.courseId?._id,
    courseTitle: a.courseId?.title || "Course",
    courseCode: a.courseId?.code || "",
    date: a.date,
    status: a.status,
    remarks: a.remarks || "",
  }));

  const recentActivity = recentAttendance.slice(0, 10).map((a: any) => ({
    id: a._id,
    type: "ATTENDANCE",
    title: `Attendance marked: ${a.status} in ${a.courseId?.title || "Course"}`,
    courseCode: a.courseId?.code || "",
    remarks: a.remarks || "",
    date: a.date,
    status: a.status,
  }));

  // Simple upcoming classes based on active courses schedules
  const upcomingClasses = activeEnrollments.slice(0, 3).map((e: any) => ({
    courseTitle: e.courseId?.title,
    courseCode: e.courseId?.code,
    schedule: e.courseId?.schedule,
    meetingLink: e.courseId?.meetingLink,
  }));

  return {
    student: {
      id: student._id,
      name: student.name,
      email: student.email,
      phone: student.phone,
    },
    stats: {
      enrolledCourses: enrolledCount,
      completedCourses: completedEnrollments.length,
      activeCourses: activeEnrollments.length,
      averageAttendance: attendanceSummary.attendancePercentage,
      presentClasses: attendanceSummary.present,
      absentClasses: attendanceSummary.absent,
      lateClasses: attendanceSummary.late,
      excusedClasses: attendanceSummary.excused,
      totalClassesMarked: attendanceSummary.totalClasses,
    },
    currentCourses,
    completedCourses: completedCoursesList,
    certificates,
    attendanceRecords,
    recentActivity,
    upcomingClasses,
  };
};

export const getAdminDashboardData = async () => {
  const totalStudents = await User.countDocuments({ role: "STUDENT" });
  const activeCourses = await Course.countDocuments({ status: "PUBLISHED" });
  const completedCourses = await Enrollment.countDocuments({ status: "COMPLETED" });
  const publishedContent = await AdminContent.countDocuments({ status: "PUBLISHED" });

  const recentStudents = await User.find({ role: "STUDENT" })
    .sort({ createdAt: -1 })
    .limit(5);

  const recentEnrollments = await Enrollment.find()
    .populate("studentId", "name email")
    .populate("courseId", "title code")
    .sort({ createdAt: -1 })
    .limit(5);

  const recentCompletions = await CompletionRecord.find()
    .populate("studentId", "name email")
    .populate("courseId", "title code")
    .sort({ completionDate: -1 })
    .limit(5);

  return {
    stats: {
      totalStudents,
      activeCourses,
      completedCourses,
      publishedContent,
    },
    recentStudents,
    recentEnrollments,
    recentCompletions,
  };
};
