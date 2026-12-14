"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import TopBanner from "@/app/components/Home/TopBanner";
import Header from "@/app/components/Home/Header";
import Footer from "@/app/components/Home/Footer";
import { courseService, enrollmentService, getStoredUser } from "@/lib/api";

export default function CourseDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const router = useRouter();

  const [course, setCourse] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [user, setUser] = useState<any>(null);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [checkingEnrollment, setCheckingEnrollment] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [enrollMsg, setEnrollMsg] = useState<{ text: string; type: "success" | "error" } | null>(null);
  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>([]);
  const [progress, setProgress] = useState<number>(0);
  const [updatingLessonId, setUpdatingLessonId] = useState<string | null>(null);

  useEffect(() => {
    fetchCourseDetails();
  }, [resolvedParams.id]);

  useEffect(() => {
    const currentUser = getStoredUser();
    setUser(currentUser);
    if (course?.enrollment) {
      setIsEnrolled(true);
      setCompletedLessonIds(course.enrollment.completedLessonIds || []);
      setProgress(course.enrollment.progress || 0);
      setCheckingEnrollment(false);
    } else if (currentUser && currentUser.role === "STUDENT" && course) {
      checkStudentEnrollment();
    } else {
      setCheckingEnrollment(false);
    }
  }, [course]);

  const fetchCourseDetails = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await courseService.getCourseById(resolvedParams.id);
      setCourse(data);
    } catch (err: any) {
      setError(err.message || "Failed to load course details from database");
    } finally {
      setLoading(false);
    }
  };

  const checkStudentEnrollment = async () => {
    try {
      const enrollments = await enrollmentService.getStudentEnrollments();
      if (Array.isArray(enrollments) && course) {
        const matched = enrollments.find((e: any) => {
          const eCourseId = e.courseId?._id || e.courseId?.id || e.courseId;
          const targetId = course._id || course.id;
          const eCode = e.courseId?.code?.toUpperCase();
          const targetCode = course.code?.toUpperCase();
          return (
            (eCourseId && targetId && eCourseId.toString() === targetId.toString()) ||
            (eCode && targetCode && eCode === targetCode)
          );
        });
        setIsEnrolled(Boolean(matched));
        if (matched) {
          setCompletedLessonIds(matched.completedLessonIds || []);
          setProgress(matched.progress || 0);
        }
      }
    } catch (err) {
      console.error("Error checking enrollment:", err);
    } finally {
      setCheckingEnrollment(false);
    }
  };

  const handleEnroll = async () => {
    if (!user) {
      router.push(`/login?redirect=/courses/${resolvedParams.id}`);
      return;
    }

    setEnrolling(true);
    setEnrollMsg(null);
    try {
      const courseIdToEnroll = course?._id || course?.id || resolvedParams.id;
      await enrollmentService.studentEnroll(courseIdToEnroll);
      setIsEnrolled(true);
      setEnrollMsg({
        text: "You are successfully enrolled! You can now access learning materials and live classes.",
        type: "success",
      });
      fetchCourseDetails();
    } catch (err: any) {
      setEnrollMsg({
        text: err.message || "Failed to complete enrollment. Please try again.",
        type: "error",
      });
    } finally {
      setEnrolling(false);
    }
  };

  const handleToggleLesson = async (lessonId: string) => {
    if (!isEnrolled || !course) return;
    const isDone = completedLessonIds.includes(lessonId);
    setUpdatingLessonId(lessonId);
    try {
      const courseId = course.id || course._id || resolvedParams.id;
      const res = await enrollmentService.updateLessonProgress(courseId, lessonId, !isDone);
      setCompletedLessonIds(res.completedLessonIds || []);
      setProgress(res.progress ?? 0);
    } catch (err: any) {
      setEnrollMsg({
        text: err.message || "Unable to update lesson progress.",
        type: "error",
      });
    } finally {
      setUpdatingLessonId(null);
    }
  };

  const handleDownloadMaterial = async (materialId: string, fileName?: string) => {
    if (!course) return;
    try {
      const courseId = course.id || course._id || resolvedParams.id;
      await courseService.downloadMaterial(courseId, materialId, fileName);
    } catch (err: any) {
      setEnrollMsg({
        text: err.message || "Failed to download course material.",
        type: "error",
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#faf8f5] text-[#14241c] font-sans flex flex-col">
        <TopBanner />
        <Header activeTab="COURSES" />
        <div className="p-12 text-center font-sans font-semibold text-sm">
          Loading course syllabus...
        </div>
        <Footer />
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="min-h-screen bg-[#faf8f5] text-[#14241c] font-sans flex flex-col">
        <TopBanner />
        <Header activeTab="COURSES" />
        <div className="max-w-xl mx-auto my-16 p-8 border border-red-200 bg-red-50/70 rounded-3xl text-center font-sans shadow-xs">
          <div className="w-12 h-12 rounded-full bg-red-100 text-red-700 flex items-center justify-center mx-auto mb-4 font-bold text-lg">
            ✕
          </div>
          <h2 className="font-serif font-bold text-lg text-[#14241c] mb-2">
            Course Not Found
          </h2>
          <p className="font-sans text-xs text-gray-600 mb-6 leading-relaxed">
            {error || "The requested course could not be located in the curriculum database."}
          </p>
          <Link
            href="/courses"
            className="inline-block bg-[#166236] text-white px-6 py-2.5 rounded-xl font-bold text-xs uppercase hover:bg-[#114e2a] transition-all shadow-xs"
          >
            ← Return to Courses Catalog
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const syllabusList: any[] = Array.isArray(course.syllabus) ? course.syllabus : [];
  const materialsList: any[] = Array.isArray(course.materials) ? course.materials : [];
  const canAccessMaterials = user?.role === "ADMIN" || isEnrolled;

  return (
    <div className="min-h-screen bg-[#faf8f5] text-[#14241c] font-sans antialiased flex flex-col selection:bg-[#166236] selection:text-white">
      <TopBanner />
      <Header activeTab="COURSES" />

      {/* Breadcrumb Bar */}
      <div className="bg-[#faf8f5] border-b border-[#e6e0d4] px-4 md:px-8 py-3 flex flex-wrap justify-between items-center font-sans text-xs text-gray-700 gap-2">
        <div className="flex items-center space-x-2">
          <Link href="/courses" className="hover:underline font-bold text-[#166236]">
            Addinu Yusr
          </Link>
          <span className="text-gray-300">/</span>
          <span>Courses</span>
          <span className="text-gray-300">/</span>
          <span className="font-bold text-[#166236]">{course.code}</span>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span className="bg-[#166236] text-white px-3 py-1 rounded-full shadow-xs">
            Level: {course.level}
          </span>
          <span className="bg-white border border-[#e6e0d4] text-gray-700 px-3 py-1 rounded-full">
            {course.totalLessons || 20} Lessons
          </span>
          <span className="bg-white border border-[#e6e0d4] text-gray-700 px-3 py-1 rounded-full">
            {course.duration || "30 Hours"}
          </span>
        </div>
      </div>

      {/* Main Course Header Hero */}
      <section className="p-6 md:p-10 lg:p-12 border-b border-[#e6e0d4] bg-[#faf8f5] max-w-7xl mx-auto w-full">
        <div className="grid lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-8 flex flex-col justify-between">
            <div>
              <div className="inline-block bg-emerald-50 text-[#166236] border border-[#166236]/25 px-3 py-1 rounded-full text-[11px] font-sans font-bold uppercase mb-3">
                Course Code: {course.code}
              </div>

              <h1 className="font-serif font-extrabold text-3xl sm:text-5xl text-[#14241c] tracking-tight leading-tight mb-3 text-left">
                {course.title}
              </h1>

              {/* Arabic Text matched in sizing & alignment */}
              {course.primaryText && (
                <div className="font-arabic text-2xl sm:text-3xl font-bold text-[#166236] mb-4 text-left leading-snug">
                  {course.primaryText}
                </div>
              )}

              <div className="inline-flex items-center space-x-2 bg-emerald-50 border border-[#166236]/25 text-[#166236] px-3.5 py-1.5 rounded-full text-xs font-bold mb-4">
                <span>✓</span>
                <span>Available in Both One-to-One &amp; Group Classes</span>
              </div>

              <p className="font-sans text-sm md:text-base text-gray-600 leading-relaxed max-w-3xl mb-6">
                {course.description}
              </p>
            </div>

            {/* Live Meeting Link Box for Enrolled Students */}
            {course.meetingLink && (
              <div className="bg-[#166236] text-white rounded-2xl p-4 font-sans font-bold text-xs shadow-xs mb-4">
                <div className="flex items-center space-x-2 mb-1">
                  <span>Enrolled Live Classroom Access:</span>
                </div>
                <a
                  href={course.meetingLink}
                  target="_blank"
                  rel="noreferrer"
                  className="underline text-emerald-100 hover:text-white break-all"
                >
                  {course.meetingLink}
                </a>
              </div>
            )}
          </div>

          {/* Right Course Information Card — Website Theme Matched */}
          <div className="lg:col-span-4 rounded-3xl bg-white text-[#14241c] border border-[#e6e0d4] overflow-hidden flex flex-col justify-between shadow-xs">
            <div>
              <div className="bg-[#166236] text-white px-6 py-4 flex justify-between items-center font-sans text-xs">
                <span className="font-bold uppercase tracking-wider">Course Information</span>
                <span className="bg-white/20 px-2.5 py-0.5 rounded-full text-[10px] font-bold">
                  {course.status}
                </span>
              </div>
              <div className="p-6 font-sans text-xs text-gray-700 space-y-3">
                <div className="flex justify-between border-b border-gray-100 pb-2">
                  <span className="text-gray-500 font-semibold">Course Code:</span>
                  <strong className="text-[#166236] font-mono">{course.code}</strong>
                </div>
                <div className="flex justify-between border-b border-gray-100 pb-2">
                  <span className="text-gray-500 font-semibold">Department:</span>
                  <strong className="text-[#14241c] text-right">{course.dept || "Islamic Studies"}</strong>
                </div>
                <div className="flex justify-between border-b border-gray-100 pb-2">
                  <span className="text-gray-500 font-semibold">Class Formats:</span>
                  <strong className="text-[#166236] text-right">One-to-One &amp; Group</strong>
                </div>
                <div className="flex justify-between border-b border-gray-100 pb-2">
                  <span className="text-gray-500 font-semibold">Duration:</span>
                  <strong className="text-[#14241c]">{course.duration || "30 Hours"}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500 font-semibold">Total Lessons:</span>
                  <strong className="text-[#14241c]">{course.totalLessons || 20}</strong>
                </div>
              </div>
            </div>

            {/* Dynamic Enrollment Action State */}
            <div className="p-6 pt-4 border-t border-[#e6e0d4] bg-[#faf8f5]">
              {enrollMsg && (
                <div
                  className={`p-3 rounded-xl text-xs font-semibold mb-3 ${
                    enrollMsg.type === "success"
                      ? "bg-emerald-50 text-[#166236] border border-emerald-200"
                      : "bg-red-50 text-red-800 border border-red-200"
                  }`}
                >
                  {enrollMsg.text}
                </div>
              )}

              {user && user.role === "STUDENT" && isEnrolled ? (
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-[11px] font-bold text-[#14241c] mb-1">
                      <span>Your Course Progress</span>
                      <span className="text-[#166236]">{progress}%</span>
                    </div>
                    <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-[#166236] h-full rounded-full transition-all duration-300"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                  <div className="bg-emerald-50 text-[#166236] border border-emerald-200 py-2.5 px-3 rounded-xl text-center text-xs font-bold flex items-center justify-center space-x-1.5">
                    <span>✓</span>
                    <span>Enrolled Active Student</span>
                  </div>
                  <Link
                    href="/dashboard"
                    className="w-full bg-[#166236] text-white hover:bg-[#114e2a] rounded-xl py-3 text-center font-bold text-xs uppercase transition-all shadow-xs block"
                  >
                    Go to Student Dashboard →
                  </Link>
                </div>
              ) : user && user.role === "STUDENT" ? (
                <button
                  type="button"
                  disabled={enrolling || checkingEnrollment}
                  onClick={handleEnroll}
                  className="w-full bg-[#166236] text-white rounded-xl py-3.5 text-center font-bold text-xs uppercase hover:bg-[#114e2a] transition-all shadow-xs cursor-pointer disabled:opacity-50"
                >
                  {enrolling ? "Enrolling..." : "Enroll in This Course"}
                </button>
              ) : user && user.role === "ADMIN" ? (
                <div className="space-y-2">
                  <div className="text-[11px] text-gray-500 text-center font-medium">
                    Logged in as Senior Administrator
                  </div>
                  <Link
                    href="/admin"
                    className="w-full bg-[#166236] text-white rounded-xl py-3 text-center font-bold text-xs uppercase hover:bg-[#114e2a] transition-all shadow-xs block"
                  >
                    Manage Course in Admin Console →
                  </Link>
                </div>
              ) : (
                <div className="space-y-2">
                  <Link
                    href={`/login?redirect=/courses/${resolvedParams.id}`}
                    className="w-full bg-[#166236] text-white rounded-xl py-3.5 text-center font-bold text-xs uppercase hover:bg-[#114e2a] transition-all shadow-xs block"
                  >
                    Login to Enroll
                  </Link>
                  <p className="text-[10px] text-gray-500 text-center">
                    New student? Register to enroll in one-to-one or group classes.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Course Syllabus & Learning Materials Section (Items 23 & 24) */}
      <section className="p-6 md:p-10 lg:p-12 border-b border-[#e6e0d4] bg-[#faf8f5] max-w-7xl mx-auto w-full">
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Syllabus & Progress Tracking */}
          <div className="lg:col-span-7 rounded-3xl border border-[#e6e0d4] bg-white p-6 sm:p-8 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-4 mb-6">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#166236]">
                  Course Curriculum
                </span>
                <h2 className="font-serif font-bold text-2xl text-[#14241c]">
                  Course Syllabus &amp; Lessons ({syllabusList.length})
                </h2>
              </div>
              {isEnrolled && (
                <span className="bg-emerald-50 text-[#166236] border border-emerald-200 text-xs font-bold px-3 py-1 rounded-full">
                  {completedLessonIds.length} / {syllabusList.length || course.totalLessons || 0} Completed
                </span>
              )}
            </div>

            {syllabusList.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#e6e0d4] bg-[#faf8f5] p-8 text-center text-xs text-gray-500">
                No syllabus lessons have been added for this course yet. Instructors can add syllabus lessons from the Admin Console.
              </div>
            ) : (
              <div className="space-y-3">
                {syllabusList.map((lesson: any, idx: number) => {
                  const lessonId = (lesson._id || lesson.id || `lesson-${lesson.lessonNumber || idx}`).toString();
                  const isDone = completedLessonIds.includes(lessonId);
                  return (
                    <div
                      key={lessonId}
                      className={`p-4 rounded-2xl border transition-all ${
                        isDone
                          ? "bg-emerald-50/60 border-emerald-200"
                          : "bg-[#faf8f5] border-[#e6e0d4]"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start space-x-3">
                          <span className="w-8 h-8 rounded-xl bg-white border border-[#e6e0d4] text-[#166236] font-serif font-bold text-xs flex items-center justify-center shrink-0">
                            {String(lesson.lessonNumber || idx + 1).padStart(2, "0")}
                          </span>
                          <div>
                            <h3 className="font-bold text-sm text-[#14241c]">{lesson.title}</h3>
                            {lesson.duration && (
                              <span className="text-[10px] font-semibold text-[#166236]">
                                Duration: {lesson.duration}
                              </span>
                            )}
                            {lesson.description && (
                              <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                                {lesson.description}
                              </p>
                            )}
                            {canAccessMaterials && lesson.notes && (
                              <div className="mt-2 p-2.5 rounded-xl bg-white border border-[#e6e0d4] text-[11px] text-gray-700 whitespace-pre-wrap">
                                <strong className="text-[#166236]">Lesson Notes:</strong> {lesson.notes}
                              </div>
                            )}
                          </div>
                        </div>

                        {isEnrolled && (
                          <button
                            type="button"
                            disabled={updatingLessonId === lessonId}
                            onClick={() => handleToggleLesson(lessonId)}
                            className={`px-3 py-1.5 rounded-xl text-[11px] font-bold uppercase shrink-0 transition-all cursor-pointer ${
                              isDone
                                ? "bg-[#166236] text-white"
                                : "bg-white text-[#14241c] border border-[#e6e0d4] hover:border-[#166236]"
                            }`}
                          >
                            {updatingLessonId === lessonId
                              ? "..."
                              : isDone
                              ? "✓ Completed"
                              : "Mark Complete"}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Learning Materials & Resources */}
          <div className="lg:col-span-5 rounded-3xl border border-[#e6e0d4] bg-white p-6 sm:p-8 shadow-xs">
            <div className="border-b border-gray-100 pb-4 mb-6">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#166236]">
                Student Resources
              </span>
              <h2 className="font-serif font-bold text-2xl text-[#14241c]">
                Learning Materials ({materialsList.length})
              </h2>
            </div>

            {!canAccessMaterials ? (
              <div className="rounded-2xl border border-[#e6e0d4] bg-[#faf8f5] p-6 text-center space-y-3">
                <div className="text-sm font-bold text-[#14241c]">
                  Materials Available to Enrolled Students
                </div>
                <p className="text-xs text-gray-600 leading-relaxed">
                  {materialsList.length > 0
                    ? `${materialsList.length} learning resource(s) uploaded for this course. Enroll and log in to access notes, links, and downloadable files.`
                    : "Enroll in this course to access uploaded study notes, PDFs, and class resources."}
                </p>
                {!user && (
                  <Link
                    href={`/login?redirect=/courses/${resolvedParams.id}`}
                    className="inline-block bg-[#166236] text-white px-5 py-2.5 rounded-xl text-xs font-bold uppercase hover:bg-[#114e2a]"
                  >
                    Login to Enroll
                  </Link>
                )}
              </div>
            ) : materialsList.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#e6e0d4] bg-[#faf8f5] p-6 text-center text-xs text-gray-500">
                No learning materials have been uploaded for this course yet.
              </div>
            ) : (
              <div className="space-y-3">
                {materialsList.map((mat: any, idx: number) => {
                  const matId = (mat.id || mat._id || `mat-${idx}`).toString();
                  return (
                    <div
                      key={matId}
                      className="p-4 rounded-2xl border border-[#e6e0d4] bg-[#faf8f5] space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="bg-emerald-50 text-[#166236] border border-emerald-200 text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase">
                          {mat.type}
                        </span>
                        {mat.lessonNumber && (
                          <span className="text-[10px] font-bold text-gray-500">
                            Lesson {mat.lessonNumber}
                          </span>
                        )}
                      </div>
                      <h3 className="font-bold text-sm text-[#14241c]">{mat.title}</h3>
                      {mat.content && (
                        <p className="text-xs text-gray-700 leading-relaxed whitespace-pre-wrap bg-white p-3 rounded-xl border border-[#e6e0d4]">
                          {mat.content}
                        </p>
                      )}
                      <div className="flex flex-wrap gap-2 pt-1">
                        {mat.url && (
                          <a
                            href={mat.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center space-x-1 bg-[#166236] text-white px-3.5 py-2 rounded-xl text-[11px] font-bold hover:bg-[#114e2a]"
                          >
                            <span>Open Resource</span>
                            <span>↗</span>
                          </a>
                        )}
                        {mat.hasFile && (
                          <button
                            type="button"
                            onClick={() => handleDownloadMaterial(matId, mat.fileName)}
                            className="inline-flex items-center space-x-1 bg-white text-[#166236] border border-[#166236]/30 px-3.5 py-2 rounded-xl text-[11px] font-bold hover:bg-emerald-50 cursor-pointer"
                          >
                            <span>Download {mat.fileName || "File"}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
