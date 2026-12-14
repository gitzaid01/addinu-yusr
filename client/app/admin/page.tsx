"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import TopBanner from "@/app/components/Home/TopBanner";
import Header from "@/app/components/Home/Header";
import Footer from "@/app/components/Home/Footer";
import CourseSyllabusMaterialsPanel from "@/app/admin/components/CourseSyllabusMaterialsPanel";
import CommunityManagerPanel from "@/app/admin/components/CommunityManagerPanel";
import UsersManagerPanel from "@/app/admin/components/UsersManagerPanel";
import {
  dashboardService,
  courseService,
  enrollmentService,
  attendanceService,
  completionService,
  contentService,
  communityService,
  studentService,
  getStoredUser,
} from "@/lib/api";

type AdminSection =
  | "DASHBOARD"
  | "COURSES"
  | "USERS"
  | "ENROLLMENTS"
  | "ATTENDANCE"
  | "COURSE_STUDENTS"
  | "COMPLETION"
  | "COMMUNITY"
  | "CONTENT";

export default function AdminPage() {
  const router = useRouter();
  const [activeSection, setActiveSection] = useState<AdminSection>("DASHBOARD");

  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);

  // Dashboard Data
  const [dashboardData, setDashboardData] = useState<any>(null);

  // Lists
  const [courses, setCourses] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [contents, setContents] = useState<any[]>([]);
  const [completions, setCompletions] = useState<any[]>([]);
  const [communityPosts, setCommunityPosts] = useState<any[]>([]);

  // Course editing & Syllabus/Materials manager
  const [editingCourseId, setEditingCourseId] = useState<string | null>(null);
  const [managingCourseId, setManagingCourseId] = useState<string | null>(null);

  // Selected Course Students & Attendance state
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [selectedCourseEnrolledStudents, setSelectedCourseEnrolledStudents] = useState<any[]>([]);
  const [selectedCourseAttendance, setSelectedCourseAttendance] = useState<any[]>([]);

  // Course Form
  const [courseForm, setCourseForm] = useState({
    title: "",
    code: "",
    dept: "Department of Qur'anic Studies",
    primaryText: "",
    description: "",
    level: "FOUNDATIONAL",
    duration: "30 Hours",
    totalLessons: 20,
    meetingLink: "",
    status: "PUBLISHED",
  });

  // Enrollment Form (Select Existing Student vs Add New Unregistered Student)
  const [enrollMode, setEnrollMode] = useState<"SELECT" | "ADD_NEW">("SELECT");
  const [enrollForm, setEnrollForm] = useState({
    studentId: "",
    courseId: "",
  });
  const [newStudentEnrollForm, setNewStudentEnrollForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    courseId: "",
  });

  // Attendance Form
  const [attendanceForm, setAttendanceForm] = useState({
    courseId: "",
    studentId: "",
    date: new Date().toISOString().split("T")[0],
    status: "PRESENT",
    remarks: "",
  });

  // Completion / Certificate Form
  const [completionForm, setCompletionForm] = useState({
    studentId: "",
    courseId: "",
    completionPercentage: 100,
    certificateType: "Certificate of Completion",
    awardReason: "Successfully completed all course modules and oral assessment.",
    remarks: "",
  });

  // Article/Content Form (supports Edit)
  const [editingContentId, setEditingContentId] = useState<string | null>(null);
  const [contentForm, setContentForm] = useState({
    title: "",
    content: "",
    type: "HADITH",
    status: "PUBLISHED",
  });

  useEffect(() => {
    const user = getStoredUser();
    if (!user || user.role !== "ADMIN") {
      router.push("/login");
      return;
    }
    loadData();
  }, [router]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [dash, crs, stds, allUsers, cnts, cmps, posts] = await Promise.all([
        dashboardService.getAdminDashboard().catch(() => null),
        courseService.getAdminCourses().catch(() => []),
        studentService.getAdminStudents().catch(() => []),
        studentService.getAdminUsers().catch(() => []),
        contentService.getAdminContent().catch(() => []),
        completionService.getAdminCompletions().catch(() => []),
        communityService.getAdminPosts().catch(() => []),
      ]);

      setDashboardData(dash);
      setCourses(crs);
      setStudents(stds);
      setUsers(allUsers);
      setContents(cnts);
      setCompletions(cmps);
      setCommunityPosts(posts);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const resetCourseForm = () => {
    setEditingCourseId(null);
    setCourseForm({
      title: "",
      code: "",
      dept: "Department of Qur'anic Studies",
      primaryText: "",
      description: "",
      level: "FOUNDATIONAL",
      duration: "30 Hours",
      totalLessons: 20,
      meetingLink: "",
      status: "PUBLISHED",
    });
  };

  const handleSaveCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingCourseId) {
        await courseService.updateCourse(editingCourseId, courseForm);
        setMessage({ text: "Course updated successfully!", type: "success" });
      } else {
        await courseService.createCourse(courseForm);
        setMessage({ text: "Course created successfully!", type: "success" });
      }
      resetCourseForm();
      await loadData();
    } catch (err: any) {
      setMessage({ text: err.message || "Failed to save course", type: "error" });
    }
  };

  const handleEditCourse = (c: any) => {
    setEditingCourseId(c._id || c.id);
    setCourseForm({
      title: c.title || "",
      code: c.code || "",
      dept: c.dept || "Islamic Studies",
      primaryText: c.primaryText || "",
      description: c.description || "",
      level: c.level || "FOUNDATIONAL",
      duration: c.duration || "30 Hours",
      totalLessons: c.totalLessons || 20,
      meetingLink: c.meetingLink || "",
      status: c.status || "PUBLISHED",
    });
  };

  const handleDeleteCourse = async (id: string) => {
    if (!confirm("Are you sure you want to delete this course?")) return;
    try {
      await courseService.deleteCourse(id);
      setMessage({ text: "Course deleted successfully!", type: "success" });
      if (managingCourseId === id) setManagingCourseId(null);
      if (editingCourseId === id) resetCourseForm();
      await loadData();
    } catch (err: any) {
      setMessage({ text: err.message || "Failed to delete course", type: "error" });
    }
  };

  const handleSelectCourseForStudents = async (courseId: string) => {
    setSelectedCourseId(courseId);
    if (!courseId) {
      setSelectedCourseEnrolledStudents([]);
      setSelectedCourseAttendance([]);
      return;
    }
    try {
      const [enrolled, att] = await Promise.all([
        courseService.getCourseStudents(courseId).catch(() => []),
        attendanceService.getCourseAttendance(courseId).catch(() => []),
      ]);
      setSelectedCourseEnrolledStudents(enrolled);
      setSelectedCourseAttendance(att);
    } catch (err: any) {
      console.error(err);
    }
  };

  const handleEnrollStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (enrollMode === "SELECT") {
        await enrollmentService.adminEnrollStudent(enrollForm.studentId, enrollForm.courseId);
        setMessage({ text: "Student enrolled successfully!", type: "success" });
      } else {
        await studentService.createUser({
          name: newStudentEnrollForm.name,
          email: newStudentEnrollForm.email,
          phone: newStudentEnrollForm.phone || undefined,
          password: newStudentEnrollForm.password,
          role: "STUDENT",
          courseId: newStudentEnrollForm.courseId,
        });
        setMessage({ text: "New student account created and enrolled in the course!", type: "success" });
        setNewStudentEnrollForm({ name: "", email: "", phone: "", password: "", courseId: "" });
      }
      await loadData();
    } catch (err: any) {
      setMessage({ text: err.message || "Failed to enroll student", type: "error" });
    }
  };

  const handleMarkAttendance = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await attendanceService.markAttendance(attendanceForm);
      setMessage({ text: "Attendance marked successfully!", type: "success" });
      setAttendanceForm((prev) => ({ ...prev, remarks: "" }));
      await loadData();
      if (selectedCourseId === attendanceForm.courseId) {
        handleSelectCourseForStudents(selectedCourseId);
      }
    } catch (err: any) {
      setMessage({ text: err.message || "Failed to mark attendance", type: "error" });
    }
  };

  const handleCreateCompletion = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await completionService.createCompletion(completionForm);
      setMessage({ text: "Course certificate & completion record granted successfully!", type: "success" });
      await loadData();
    } catch (err: any) {
      setMessage({ text: err.message || "Failed to create completion record", type: "error" });
    }
  };

  const handleSaveContent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingContentId) {
        await contentService.updateContent(editingContentId, contentForm);
        setMessage({ text: "Content item updated successfully!", type: "success" });
        setEditingContentId(null);
      } else {
        await contentService.createContent(contentForm);
        setMessage({ text: "Content item created successfully!", type: "success" });
      }
      setContentForm({ title: "", content: "", type: "HADITH", status: "PUBLISHED" });
      await loadData();
    } catch (err: any) {
      setMessage({ text: err.message || "Failed to save content", type: "error" });
    }
  };

  const handleEditContent = (item: any) => {
    setEditingContentId(item.id || item._id);
    setContentForm({
      title: item.title || "",
      content: item.content || "",
      type: item.type || "HADITH",
      status: item.status || "PUBLISHED",
    });
  };

  const handleDeleteContent = async (id: string) => {
    if (!confirm("Are you sure you want to delete this content item?")) return;
    try {
      await contentService.deleteContent(id);
      setMessage({ text: "Content item deleted successfully!", type: "success" });
      if (editingContentId === id) {
        setEditingContentId(null);
        setContentForm({ title: "", content: "", type: "HADITH", status: "PUBLISHED" });
      }
      await loadData();
    } catch (err: any) {
      setMessage({ text: err.message || "Failed to delete content", type: "error" });
    }
  };

  const managedCourse = courses.find((c) => (c._id || c.id) === managingCourseId);

  const navTabs: { id: AdminSection; label: string }[] = [
    { id: "DASHBOARD", label: "DASHBOARD" },
    { id: "COURSES", label: "COURSES & CONTENT" },
    { id: "USERS", label: "USERS / ACCOUNTS" },
    { id: "ENROLLMENTS", label: "ENROLLMENTS" },
    { id: "ATTENDANCE", label: "ATTENDANCE" },
    { id: "COURSE_STUDENTS", label: "COURSE STUDENTS" },
    { id: "COMPLETION", label: "CERTIFICATES" },
    { id: "COMMUNITY", label: "COMMUNITY FORUM" },
    { id: "CONTENT", label: "HOME REFLECTIONS" },
  ];

  return (
    <div className="min-h-screen bg-[#faf8f5] text-[#14241c] font-sans antialiased flex flex-col selection:bg-[#166236] selection:text-white">
      <TopBanner />
      <Header activeTab="ADMIN CONSOLE" />

      <div className="bg-[#faf8f5] border-b border-[#e6e0d4] px-4 md:px-8 py-3 flex justify-between items-center font-sans text-xs text-gray-700">
        <div className="flex items-center space-x-2">
          <span className="w-2 h-2 rounded-full bg-[#166236]"></span>
          <span className="font-bold">Addinu Yusr Institute // Administrative Console</span>
        </div>
        <div className="text-[11px] text-[#166236] font-bold">
          <span>Role: Administrator</span>
        </div>
      </div>

      <section className="p-4 sm:p-6 md:p-10 lg:p-12 border-b border-[#e6e0d4] bg-[#faf8f5] max-w-7xl mx-auto w-full">
        <div className="flex flex-col gap-5 mb-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="font-serif font-extrabold text-2xl sm:text-4xl text-[#14241c] tracking-tight">
                Institute Management Terminal
              </h1>
              <p className="font-sans text-xs sm:text-sm text-gray-600 mt-1">
                Create user accounts, add and manage courses, syllabuses, learning materials, enrollments, attendance, certificates, and community posts.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                resetCourseForm();
                setActiveSection("COURSES");
              }}
              className="bg-[#166236] text-white px-4 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider hover:bg-[#114e2a] transition-all shadow-xs cursor-pointer shrink-0"
            >
              + Add New Course
            </button>
          </div>

          <div className="flex flex-wrap gap-2 font-sans text-[11px]">
            {navTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveSection(tab.id)}
                className={`px-3.5 py-2 rounded-xl font-bold uppercase transition-all shadow-xs cursor-pointer ${
                  activeSection === tab.id
                    ? "bg-[#166236] text-white"
                    : "bg-white text-gray-700 border border-[#e6e0d4] hover:bg-stone-50 hover:text-[#166236]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {message && (
          <div
            className={`p-4 rounded-2xl border mb-6 font-sans text-xs font-bold shadow-xs flex items-center justify-between ${
              message.type === "success"
                ? "bg-emerald-50 border-emerald-200 text-[#166236]"
                : "bg-red-50 border-red-200 text-red-900"
            }`}
          >
            <span>{message.text}</span>
            <button
              type="button"
              onClick={() => setMessage(null)}
              className="text-xs font-bold opacity-70 hover:opacity-100 cursor-pointer ml-4"
            >
              ✕
            </button>
          </div>
        )}

        {/* SECTION: DASHBOARD */}
        {activeSection === "DASHBOARD" && (
          <div className="space-y-8 font-sans">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              <div className="rounded-3xl border border-[#e6e0d4] bg-white p-6 shadow-xs">
                <div className="text-[10px] text-gray-500 font-bold uppercase">Total Students</div>
                <div className="text-4xl font-serif font-extrabold text-[#14241c] my-2">
                  {dashboardData?.stats?.totalStudents ?? students.length}
                </div>
                <div className="text-[11px] text-[#166236] font-semibold">Registered Learners</div>
              </div>

              <div className="rounded-3xl border border-[#e6e0d4] bg-white p-6 shadow-xs">
                <div className="text-[10px] text-gray-500 font-bold uppercase">Active Courses</div>
                <div className="text-4xl font-serif font-extrabold text-[#14241c] my-2">
                  {dashboardData?.stats?.activeCourses ?? courses.length}
                </div>
                <div className="text-[11px] text-[#166236] font-semibold">Published Curricula</div>
              </div>

              <div className="rounded-3xl border border-[#e6e0d4] bg-white p-6 shadow-xs">
                <div className="text-[10px] text-gray-500 font-bold uppercase">Certificates Granted</div>
                <div className="text-4xl font-serif font-extrabold text-[#14241c] my-2">
                  {dashboardData?.stats?.completedCourses ?? completions.length}
                </div>
                <div className="text-[11px] text-[#166236] font-semibold">Certificates Issued</div>
              </div>

              <div className="rounded-3xl border border-[#e6e0d4] bg-white p-6 shadow-xs">
                <div className="text-[10px] text-gray-500 font-bold uppercase">Community &amp; Content</div>
                <div className="text-4xl font-serif font-extrabold text-[#14241c] my-2">
                  {communityPosts.length + contents.length}
                </div>
                <div className="text-[11px] text-[#166236] font-semibold">Posts &amp; Reflections</div>
              </div>
            </div>

            {/* Quick Admin Actions */}
            <div className="rounded-3xl border border-[#e6e0d4] bg-white p-6 shadow-xs space-y-4">
              <h2 className="font-serif font-bold text-lg text-[#14241c]">Quick Administration Actions</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                <button
                  type="button"
                  onClick={() => setActiveSection("COURSES")}
                  className="p-4 rounded-2xl border border-[#e6e0d4] bg-[#faf8f5] hover:border-[#166236] text-left transition-all cursor-pointer"
                >
                  <div className="font-bold text-[#166236] mb-1">+ Add New Course &amp; Materials</div>
                  <div className="text-[11px] text-gray-600">Create courses, build syllabus lessons, and upload study resources.</div>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSection("USERS")}
                  className="p-4 rounded-2xl border border-[#e6e0d4] bg-[#faf8f5] hover:border-[#166236] text-left transition-all cursor-pointer"
                >
                  <div className="font-bold text-[#166236] mb-1">+ Create User Account</div>
                  <div className="text-[11px] text-gray-600">Manually create Student or Admin accounts and reset passwords.</div>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSection("ENROLLMENTS")}
                  className="p-4 rounded-2xl border border-[#e6e0d4] bg-[#faf8f5] hover:border-[#166236] text-left transition-all cursor-pointer"
                >
                  <div className="font-bold text-[#166236] mb-1">+ Enroll / Add Student</div>
                  <div className="text-[11px] text-gray-600">Enroll an existing student or add a new unregistered student directly.</div>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSection("COMMUNITY")}
                  className="p-4 rounded-2xl border border-[#e6e0d4] bg-[#faf8f5] hover:border-[#166236] text-left transition-all cursor-pointer"
                >
                  <div className="font-bold text-[#166236] mb-1">Manage Community Forum</div>
                  <div className="text-[11px] text-gray-600">Edit posts, update shared info, and add/remove links.</div>
                </button>
              </div>
            </div>

            {/* Process Explanation for Item 24 */}
            <div className="rounded-3xl border border-[#166236]/20 bg-emerald-50/50 p-6 space-y-3 text-xs">
              <h2 className="font-serif font-bold text-lg text-[#14241c]">
                Workflow: How Admins Upload Content &amp; Students Access It
              </h2>
              <div className="grid md:grid-cols-2 gap-4 text-gray-700">
                <div className="bg-white rounded-2xl p-4 border border-[#e6e0d4] space-y-1.5">
                  <div className="font-bold text-[#166236] uppercase text-[11px]">For Administrators</div>
                  <p>1. Open the <strong>COURSES &amp; CONTENT</strong> tab and create or select a course.</p>
                  <p>2. Click <strong>Syllabus &amp; Materials</strong> on the course card.</p>
                  <p>3. Add numbered syllabus lessons (title, description, duration, lesson notes) and upload learning materials (PDF/doc files up to 2MB, external links, or written study notes).</p>
                </div>
                <div className="bg-white rounded-2xl p-4 border border-[#e6e0d4] space-y-1.5">
                  <div className="font-bold text-[#166236] uppercase text-[11px]">For Enrolled Students</div>
                  <p>1. Log in to the <strong>Student Dashboard</strong> to see all active enrolled courses.</p>
                  <p>2. Click <strong>Open Course &amp; Materials →</strong> on any enrolled course.</p>
                  <p>3. View syllabus lessons, download or open uploaded materials, and click <strong>Mark Complete</strong> on each lesson to update your course progress bar.</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SECTION: COURSES & CONTENT */}
        {activeSection === "COURSES" && (
          <div>
            <div className="grid lg:grid-cols-12 gap-8 font-sans">
              {/* Create / Edit Course Form */}
              <div className="lg:col-span-5 rounded-3xl border border-[#e6e0d4] bg-white p-6 shadow-xs">
                <h2 className="font-bold text-base text-[#14241c] uppercase mb-4 border-b border-gray-100 pb-3 flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#166236]"></span>
                    {editingCourseId ? "Edit Course" : "Add New Course"}
                  </span>
                  {editingCourseId && (
                    <button
                      type="button"
                      onClick={resetCourseForm}
                      className="text-[11px] font-bold text-gray-500 hover:text-gray-800 cursor-pointer"
                    >
                      Cancel Edit
                    </button>
                  )}
                </h2>

                <form onSubmit={handleSaveCourse} className="space-y-4 text-xs">
                  <div>
                    <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1.5">
                      Preset (Optional) Or Enter Any New Course Title
                    </label>
                    <select
                      onChange={(e) => {
                        if (e.target.value) {
                          const title = e.target.value;
                          const code =
                            "AY-" +
                            title.replace(/[^a-zA-Z]/g, "").substring(0, 3).toUpperCase() +
                            "-" +
                            Math.floor(100 + Math.random() * 900);
                          setCourseForm({ ...courseForm, title, code: editingCourseId ? courseForm.code : code, dept: title });
                        }
                      }}
                      className="w-full bg-[#faf8f5] border border-[#e6e0d4] rounded-xl p-2.5 mb-2 font-bold text-xs"
                    >
                      <option value="">-- Optional: Pick Official Course Preset --</option>
                      <option value="Nazrah Qur’an Classes">1. Nazrah Qur’an Classes</option>
                      <option value="Tajweed Classes">2. Tajweed Classes</option>
                      <option value="Arabic Language Course">3. Arabic Language Course</option>
                      <option value="Seerah Course">4. Seerah Course</option>
                      <option value="Taharah Course">5. Taharah Course</option>
                      <option value="Hifz Course">6. Hifz Course</option>
                      <option value="Group Classes for Qaida, Quran & Tajweed">7. Group Classes for Qaida, Quran &amp; Tajweed</option>
                      <option value="Sunnah Tarbiyah">8. Sunnah Tarbiyah</option>
                      <option value="Duas">9. Duas</option>
                    </select>
                    <input
                      type="text"
                      required
                      value={courseForm.title}
                      onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })}
                      placeholder="Enter course title (e.g. Sunnah Tarbiyah)"
                      className="w-full bg-[#faf8f5] border border-[#e6e0d4] rounded-xl p-2.5"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1.5">Course Code</label>
                      <input
                        type="text"
                        required
                        value={courseForm.code}
                        onChange={(e) => setCourseForm({ ...courseForm, code: e.target.value })}
                        placeholder="AY-SUN-101"
                        className="w-full bg-[#faf8f5] border border-[#e6e0d4] rounded-xl p-2.5 font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1.5">Department</label>
                      <input
                        type="text"
                        value={courseForm.dept}
                        onChange={(e) => setCourseForm({ ...courseForm, dept: e.target.value })}
                        placeholder="Islamic Studies"
                        className="w-full bg-[#faf8f5] border border-[#e6e0d4] rounded-xl p-2.5"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1.5">Lessons Count</label>
                      <input
                        type="number"
                        required
                        min={1}
                        value={courseForm.totalLessons}
                        onChange={(e) => setCourseForm({ ...courseForm, totalLessons: Number(e.target.value) })}
                        className="w-full bg-[#faf8f5] border border-[#e6e0d4] rounded-xl p-2.5 font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1.5">Duration</label>
                      <input
                        type="text"
                        required
                        value={courseForm.duration}
                        onChange={(e) => setCourseForm({ ...courseForm, duration: e.target.value })}
                        placeholder="30 Hours"
                        className="w-full bg-[#faf8f5] border border-[#e6e0d4] rounded-xl p-2.5 font-bold"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1.5">Arabic Title (Optional)</label>
                    <input
                      type="text"
                      value={courseForm.primaryText}
                      onChange={(e) => setCourseForm({ ...courseForm, primaryText: e.target.value })}
                      placeholder="القرآن الكريم"
                      className="w-full bg-[#faf8f5] border border-[#e6e0d4] rounded-xl p-2.5 font-arabic text-left"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1.5">Description</label>
                    <textarea
                      required
                      rows={3}
                      value={courseForm.description}
                      onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })}
                      placeholder="Course description and curriculum objectives..."
                      className="w-full bg-[#faf8f5] border border-[#e6e0d4] rounded-xl p-2.5 resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1.5">Live Meeting Link (Optional)</label>
                    <input
                      type="text"
                      value={courseForm.meetingLink}
                      onChange={(e) => setCourseForm({ ...courseForm, meetingLink: e.target.value })}
                      placeholder="https://meet.google.com/live-room"
                      className="w-full bg-[#faf8f5] border border-[#e6e0d4] rounded-xl p-2.5"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1.5">Status</label>
                      <select
                        value={courseForm.status}
                        onChange={(e) => setCourseForm({ ...courseForm, status: e.target.value as any })}
                        className="w-full bg-[#faf8f5] border border-[#e6e0d4] rounded-xl p-2.5 font-bold"
                      >
                        <option value="DRAFT">DRAFT</option>
                        <option value="PUBLISHED">PUBLISHED</option>
                        <option value="ARCHIVED">ARCHIVED</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1.5">Level</label>
                      <select
                        value={courseForm.level}
                        onChange={(e) => setCourseForm({ ...courseForm, level: e.target.value })}
                        className="w-full bg-[#faf8f5] border border-[#e6e0d4] rounded-xl p-2.5 font-bold"
                      >
                        <option value="FOUNDATIONAL">Beginner / Basic</option>
                        <option value="INTERMEDIATE">Intermediate</option>
                        <option value="ADVANCED">Advanced</option>
                      </select>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-[#166236] text-white rounded-xl py-3 font-bold text-xs uppercase shadow-xs hover:bg-[#114e2a] transition-all cursor-pointer"
                  >
                    {editingCourseId ? "Update Course" : "Save & Publish Course"}
                  </button>
                </form>
              </div>

              {/* Existing Courses List */}
              <div className="lg:col-span-7 rounded-3xl border border-[#e6e0d4] bg-white p-6 shadow-xs">
                <h2 className="font-bold text-base text-[#14241c] uppercase mb-4 border-b border-gray-100 pb-3 flex items-center justify-between">
                  <span>Existing Courses ({courses.length})</span>
                  <span className="text-xs text-gray-400 font-normal">Manage Syllabus &amp; Materials</span>
                </h2>
                <div className="space-y-3 text-xs">
                  {loading ? (
                    <div className="py-8 text-center text-gray-400">Loading courses...</div>
                  ) : courses.length === 0 ? (
                    <div className="py-8 text-center text-gray-400">No courses created yet. Use the form to create your first course.</div>
                  ) : (
                    courses.map((c) => {
                      const cid = c._id || c.id;
                      return (
                        <div key={cid} className="p-4 rounded-2xl border border-[#e6e0d4] bg-[#faf8f5]/60 space-y-2.5">
                          <div className="flex flex-wrap justify-between items-center gap-2">
                            <span className="font-bold text-sm text-[#14241c]">
                              {c.code}: {c.title}
                            </span>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                className={`px-2.5 py-0.5 text-[9px] font-bold rounded-full ${
                                  c.status === "PUBLISHED"
                                    ? "bg-emerald-50 text-[#166236] border border-emerald-200"
                                    : "bg-gray-100 text-gray-700 border border-gray-200"
                                }`}
                              >
                                {c.status}
                              </span>
                              <button
                                type="button"
                                onClick={() => setManagingCourseId(managingCourseId === cid ? null : cid)}
                                className="bg-[#166236] text-white rounded-lg px-2.5 py-1 text-[10px] font-bold uppercase cursor-pointer hover:bg-[#114e2a]"
                              >
                                Syllabus &amp; Materials ({(c.syllabus?.length || 0) + (c.materials?.length || 0)})
                              </button>
                              <button
                                type="button"
                                onClick={() => handleEditCourse(c)}
                                className="bg-white text-[#166236] border border-[#e6e0d4] rounded-lg px-2.5 py-1 text-[10px] font-bold uppercase cursor-pointer"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteCourse(cid)}
                                className="bg-red-50 text-red-700 hover:bg-red-100 border border-red-200 rounded-lg px-2.5 py-1 text-[10px] font-bold uppercase cursor-pointer"
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                          <div className="text-[12px] text-gray-600">{c.description}</div>
                          <div className="flex flex-wrap gap-3 text-[11px] font-semibold text-gray-500">
                            <span>Lessons: {c.totalLessons || 20}</span>
                            <span>•</span>
                            <span>Duration: {c.duration || "30 Hours"}</span>
                            <span>•</span>
                            <span>Level: {c.level}</span>
                            <span>•</span>
                            <span className="text-[#166236]">
                              {c.syllabus?.length || 0} Syllabus Items • {c.materials?.length || 0} Materials
                            </span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

            {managedCourse && (
              <CourseSyllabusMaterialsPanel
                course={managedCourse}
                onRefresh={loadData}
                onNotify={setMessage}
                onClose={() => setManagingCourseId(null)}
              />
            )}
          </div>
        )}

        {/* SECTION: USERS / ACCOUNTS */}
        {activeSection === "USERS" && (
          <UsersManagerPanel users={users} courses={courses} onRefresh={loadData} onNotify={setMessage} />
        )}

        {/* SECTION: ENROLLMENTS (Select Existing Student OR Add New Student — Item 15) */}
        {activeSection === "ENROLLMENTS" && (
          <div className="grid lg:grid-cols-12 gap-8 font-sans">
            <div className="lg:col-span-6 rounded-3xl border border-[#e6e0d4] bg-white p-6 shadow-xs">
              <h2 className="font-bold text-base text-[#14241c] uppercase mb-4 border-b border-gray-100 pb-3 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#166236]"></span>
                Enroll Student Into Course
              </h2>

              <div className="flex border border-[#e6e0d4] rounded-xl p-1 bg-[#faf8f5] mb-5 gap-1">
                <button
                  type="button"
                  onClick={() => setEnrollMode("SELECT")}
                  className={`flex-1 py-2 rounded-lg text-xs font-bold uppercase cursor-pointer transition-all ${
                    enrollMode === "SELECT" ? "bg-[#166236] text-white" : "text-gray-600"
                  }`}
                >
                  Select a Student
                </button>
                <button
                  type="button"
                  onClick={() => setEnrollMode("ADD_NEW")}
                  className={`flex-1 py-2 rounded-lg text-xs font-bold uppercase cursor-pointer transition-all ${
                    enrollMode === "ADD_NEW" ? "bg-[#166236] text-white" : "text-gray-600"
                  }`}
                >
                  + Add Student
                </button>
              </div>

              <form onSubmit={handleEnrollStudent} className="space-y-4 text-xs">
                {enrollMode === "SELECT" ? (
                  <>
                    <div>
                      <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1.5">Select Student</label>
                      <select
                        required
                        value={enrollForm.studentId}
                        onChange={(e) => setEnrollForm({ ...enrollForm, studentId: e.target.value })}
                        className="w-full bg-[#faf8f5] border border-[#e6e0d4] rounded-xl p-2.5 font-bold"
                      >
                        <option value="">-- Select Student --</option>
                        {students.map((s, idx) => (
                          <option key={s._id || s.id || `student-${idx}`} value={s._id || s.id || ""}>
                            {s.name} ({s.email})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1.5">Select Course</label>
                      <select
                        required
                        value={enrollForm.courseId}
                        onChange={(e) => setEnrollForm({ ...enrollForm, courseId: e.target.value })}
                        className="w-full bg-[#faf8f5] border border-[#e6e0d4] rounded-xl p-2.5 font-bold"
                      >
                        <option value="">-- Select Course --</option>
                        {courses.map((c, idx) => (
                          <option key={c._id || c.id || `course-${idx}`} value={c._id || c.id || ""}>
                            {c.code} - {c.title}
                          </option>
                        ))}
                      </select>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-200 text-[11px] text-[#166236] font-semibold">
                      Manually register a new student account and enroll them directly into the selected course.
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1.5">Student Full Name</label>
                      <input
                        type="text"
                        required
                        value={newStudentEnrollForm.name}
                        onChange={(e) => setNewStudentEnrollForm({ ...newStudentEnrollForm, name: e.target.value })}
                        placeholder="e.g. Aisha Siddiqa"
                        className="w-full bg-[#faf8f5] border border-[#e6e0d4] rounded-xl p-2.5 font-semibold"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1.5">Email Address</label>
                        <input
                          type="email"
                          required
                          value={newStudentEnrollForm.email}
                          onChange={(e) => setNewStudentEnrollForm({ ...newStudentEnrollForm, email: e.target.value })}
                          placeholder="student@example.com"
                          className="w-full bg-[#faf8f5] border border-[#e6e0d4] rounded-xl p-2.5"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1.5">Phone (Optional)</label>
                        <input
                          type="text"
                          value={newStudentEnrollForm.phone}
                          onChange={(e) => setNewStudentEnrollForm({ ...newStudentEnrollForm, phone: e.target.value })}
                          placeholder="+966..."
                          className="w-full bg-[#faf8f5] border border-[#e6e0d4] rounded-xl p-2.5"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1.5">Initial Password</label>
                      <input
                        type="text"
                        required
                        minLength={6}
                        value={newStudentEnrollForm.password}
                        onChange={(e) => setNewStudentEnrollForm({ ...newStudentEnrollForm, password: e.target.value })}
                        placeholder="Minimum 6 characters"
                        className="w-full bg-[#faf8f5] border border-[#e6e0d4] rounded-xl p-2.5 font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1.5">Select Course to Enroll</label>
                      <select
                        required
                        value={newStudentEnrollForm.courseId}
                        onChange={(e) => setNewStudentEnrollForm({ ...newStudentEnrollForm, courseId: e.target.value })}
                        className="w-full bg-[#faf8f5] border border-[#e6e0d4] rounded-xl p-2.5 font-bold"
                      >
                        <option value="">-- Select Course --</option>
                        {courses.map((c, idx) => (
                          <option key={c._id || c.id || `new-course-${idx}`} value={c._id || c.id || ""}>
                            {c.code} - {c.title}
                          </option>
                        ))}
                      </select>
                    </div>
                  </>
                )}

                <button
                  type="submit"
                  className="w-full bg-[#166236] text-white rounded-xl py-3 font-bold text-xs uppercase shadow-xs hover:bg-[#114e2a] transition-all cursor-pointer"
                >
                  {enrollMode === "SELECT" ? "Confirm Enrollment" : "Add Student & Enroll"}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* SECTION: ATTENDANCE */}
        {activeSection === "ATTENDANCE" && (
          <div className="grid lg:grid-cols-12 gap-8 font-sans">
            <div className="lg:col-span-6 rounded-3xl border border-[#e6e0d4] bg-white p-6 shadow-xs">
              <h2 className="font-bold text-base text-[#14241c] uppercase mb-4 border-b border-gray-100 pb-3 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#166236]"></span>
                Mark Attendance Ledger
              </h2>
              <form onSubmit={handleMarkAttendance} className="space-y-4 text-xs">
                <div>
                  <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1.5">Select Course</label>
                  <select
                    required
                    value={attendanceForm.courseId}
                    onChange={(e) => setAttendanceForm({ ...attendanceForm, courseId: e.target.value })}
                    className="w-full bg-[#faf8f5] border border-[#e6e0d4] rounded-xl p-2.5 font-bold"
                  >
                    <option value="">-- Select Course --</option>
                    {courses.map((c, idx) => (
                      <option key={c._id || c.id || `att-course-${idx}`} value={c._id || c.id || ""}>
                        {c.code} - {c.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1.5">Select Student</label>
                  <select
                    required
                    value={attendanceForm.studentId}
                    onChange={(e) => setAttendanceForm({ ...attendanceForm, studentId: e.target.value })}
                    className="w-full bg-[#faf8f5] border border-[#e6e0d4] rounded-xl p-2.5 font-bold"
                  >
                    <option value="">-- Select Student --</option>
                    {students.map((s, idx) => (
                      <option key={s._id || s.id || `att-student-${idx}`} value={s._id || s.id || ""}>
                        {s.name} ({s.email})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1.5">Date</label>
                    <input
                      type="date"
                      required
                      value={attendanceForm.date}
                      onChange={(e) => setAttendanceForm({ ...attendanceForm, date: e.target.value })}
                      className="w-full bg-[#faf8f5] border border-[#e6e0d4] rounded-xl p-2.5 font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1.5">Status</label>
                    <select
                      value={attendanceForm.status}
                      onChange={(e) => setAttendanceForm({ ...attendanceForm, status: e.target.value })}
                      className="w-full bg-[#faf8f5] border border-[#e6e0d4] rounded-xl p-2.5 font-bold"
                    >
                      <option value="PRESENT">PRESENT</option>
                      <option value="ABSENT">ABSENT</option>
                      <option value="LATE">LATE</option>
                      <option value="EXCUSED">EXCUSED</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1.5">Class / Session Note (Optional)</label>
                  <input
                    type="text"
                    value={attendanceForm.remarks}
                    onChange={(e) => setAttendanceForm({ ...attendanceForm, remarks: e.target.value })}
                    placeholder="e.g. Lesson 3: Noon Sakinah recitation review"
                    className="w-full bg-[#faf8f5] border border-[#e6e0d4] rounded-xl p-2.5"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-[#166236] text-white rounded-xl py-3 font-bold text-xs uppercase shadow-xs hover:bg-[#114e2a] transition-all cursor-pointer"
                >
                  Save Attendance Record
                </button>
              </form>
            </div>
          </div>
        )}

        {/* SECTION: COURSE_STUDENTS */}
        {activeSection === "COURSE_STUDENTS" && (
          <div className="space-y-6 font-sans">
            <div className="rounded-3xl border border-[#e6e0d4] bg-white p-6 shadow-xs">
              <h2 className="font-bold text-base text-[#14241c] uppercase mb-4 border-b border-gray-100 pb-3 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#166236]"></span>
                Filter Students &amp; Attendance by Course
              </h2>
              <div className="max-w-md mb-6">
                <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1.5">Select Course</label>
                <select
                  value={selectedCourseId}
                  onChange={(e) => handleSelectCourseForStudents(e.target.value)}
                  className="w-full bg-[#faf8f5] border border-[#e6e0d4] rounded-xl p-3 text-xs font-bold"
                >
                  <option value="">-- Choose Course to View Enrolled Students &amp; Attendance --</option>
                  {courses.map((c, idx) => (
                    <option key={c._id || c.id || `course-filter-${idx}`} value={c._id || c.id || ""}>
                      {c.code}: {c.title}
                    </option>
                  ))}
                </select>
              </div>

              {selectedCourseId ? (
                <div className="grid lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-6 rounded-2xl border border-[#e6e0d4] bg-[#faf8f5] p-5">
                    <h3 className="font-bold text-sm text-[#14241c] uppercase mb-3 border-b border-[#e6e0d4] pb-2 flex justify-between items-center">
                      <span>Enrolled Students</span>
                      <span className="text-xs bg-white px-2 py-0.5 rounded-full border border-[#e6e0d4] text-[#166236]">
                        {selectedCourseEnrolledStudents.length}
                      </span>
                    </h3>
                    {selectedCourseEnrolledStudents.length === 0 ? (
                      <div className="text-xs text-gray-500 py-4">No students enrolled in this course yet.</div>
                    ) : (
                      <div className="divide-y divide-[#e6e0d4] text-xs">
                        {selectedCourseEnrolledStudents.map((item: any, idx: number) => (
                          <div key={item._id || item.id || `enrolled-${idx}`} className="py-2.5 flex justify-between items-center">
                            <div>
                              <div className="font-bold text-[#14241c]">{item.studentId?.name || "Student"}</div>
                              <div className="text-[11px] text-gray-500">{item.studentId?.email}</div>
                            </div>
                            <span className="bg-emerald-50 text-[#166236] border border-emerald-200 text-[10px] font-bold px-2.5 py-1 rounded-full">
                              {item.status} ({item.progress}%)
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="lg:col-span-6 rounded-2xl border border-[#e6e0d4] bg-[#faf8f5] p-5">
                    <h3 className="font-bold text-sm text-[#14241c] uppercase mb-3 border-b border-[#e6e0d4] pb-2 flex justify-between items-center">
                      <span>Attendance Logs</span>
                      <span className="text-xs bg-white px-2 py-0.5 rounded-full border border-[#e6e0d4] text-[#166236]">
                        {selectedCourseAttendance.length}
                      </span>
                    </h3>
                    {selectedCourseAttendance.length === 0 ? (
                      <div className="text-xs text-gray-500 py-4">No attendance marked for this course yet.</div>
                    ) : (
                      <div className="divide-y divide-[#e6e0d4] text-xs">
                        {selectedCourseAttendance.map((att: any, idx: number) => (
                          <div key={att._id || att.id || `att-${idx}`} className="py-2 flex justify-between items-center">
                            <div>
                              <div className="font-bold text-[#14241c]">{att.studentId?.name || "Student"}</div>
                              <div className="text-[11px] text-gray-500">
                                {new Date(att.date).toLocaleDateString()} {att.remarks ? `• ${att.remarks}` : ""}
                              </div>
                            </div>
                            <span
                              className={`px-2.5 py-1 text-[10px] font-bold rounded-full ${
                                att.status === "PRESENT"
                                  ? "bg-emerald-50 text-[#166236] border border-emerald-200"
                                  : att.status === "ABSENT"
                                  ? "bg-red-50 text-red-800 border border-red-200"
                                  : "bg-gray-100 text-gray-700 border border-gray-200"
                              }`}
                            >
                              {att.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="p-8 text-center text-xs text-gray-500 rounded-2xl border border-dashed border-[#e6e0d4]">
                  Select a course from the dropdown above to inspect enrolled students &amp; attendance.
                </div>
              )}
            </div>
          </div>
        )}

        {/* SECTION: COMPLETION / CERTIFICATES (Item 20 — No Ijazah) */}
        {activeSection === "COMPLETION" && (
          <div className="grid lg:grid-cols-12 gap-8 font-sans">
            <div className="lg:col-span-5 rounded-3xl border border-[#e6e0d4] bg-white p-6 shadow-xs">
              <h2 className="font-bold text-base text-[#14241c] uppercase mb-4 border-b border-gray-100 pb-3 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#166236]"></span>
                Approve Course Completion &amp; Certificate
              </h2>
              <form onSubmit={handleCreateCompletion} className="space-y-4 text-xs">
                <div>
                  <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1.5">Select Student</label>
                  <select
                    required
                    value={completionForm.studentId}
                    onChange={(e) => setCompletionForm({ ...completionForm, studentId: e.target.value })}
                    className="w-full bg-[#faf8f5] border border-[#e6e0d4] rounded-xl p-2.5 font-bold"
                  >
                    <option value="">-- Select Student --</option>
                    {students.map((s, idx) => (
                      <option key={s._id || s.id || `comp-student-${idx}`} value={s._id || s.id || ""}>
                        {s.name} ({s.email})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1.5">Select Course</label>
                  <select
                    required
                    value={completionForm.courseId}
                    onChange={(e) => setCompletionForm({ ...completionForm, courseId: e.target.value })}
                    className="w-full bg-[#faf8f5] border border-[#e6e0d4] rounded-xl p-2.5 font-bold"
                  >
                    <option value="">-- Select Course --</option>
                    {courses.map((c, idx) => (
                      <option key={c._id || c.id || `comp-course-${idx}`} value={c._id || c.id || ""}>
                        {c.code} - {c.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1.5">Certificate Type</label>
                  <input
                    type="text"
                    required
                    value={completionForm.certificateType}
                    onChange={(e) => setCompletionForm({ ...completionForm, certificateType: e.target.value })}
                    placeholder="e.g. Certificate of Completion / Certificate of Achievement"
                    className="w-full bg-[#faf8f5] border border-[#e6e0d4] rounded-xl p-2.5 font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1.5">
                    Why It Is Awarded (Achievement / Criteria)
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={completionForm.awardReason}
                    onChange={(e) => setCompletionForm({ ...completionForm, awardReason: e.target.value })}
                    placeholder="e.g. Completed all Tajweed modules and passed oral recitation evaluation."
                    className="w-full bg-[#faf8f5] border border-[#e6e0d4] rounded-xl p-2.5 resize-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1.5">Remarks (Optional)</label>
                  <input
                    type="text"
                    value={completionForm.remarks}
                    onChange={(e) => setCompletionForm({ ...completionForm, remarks: e.target.value })}
                    placeholder="e.g. Passed with distinction"
                    className="w-full bg-[#faf8f5] border border-[#e6e0d4] rounded-xl p-2.5"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-[#166236] text-white rounded-xl py-3 font-bold text-xs uppercase shadow-xs hover:bg-[#114e2a] transition-all cursor-pointer"
                >
                  Grant Certificate / Completion
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 rounded-3xl border border-[#e6e0d4] bg-white p-6 shadow-xs">
              <h2 className="font-bold text-base text-[#14241c] uppercase mb-4 border-b border-gray-100 pb-3">
                Issued Certificates ({completions.length})
              </h2>
              <div className="space-y-3 text-xs max-h-[550px] overflow-y-auto pr-1">
                {completions.length === 0 ? (
                  <div className="py-8 text-center text-gray-400">No certificates granted yet.</div>
                ) : (
                  completions.map((rec: any, idx: number) => (
                    <div key={rec.id || rec._id || idx} className="p-4 rounded-2xl border border-[#e6e0d4] bg-[#faf8f5] space-y-1.5">
                      <div className="flex justify-between items-center">
                        <span className="bg-emerald-50 text-[#166236] border border-emerald-200 px-2.5 py-0.5 rounded-full text-[10px] font-bold">
                          {rec.certificateType || "Certificate of Completion"}
                        </span>
                        <span className="font-mono text-[10px] text-gray-500">#{rec.certificateNumber}</span>
                      </div>
                      <div className="font-bold text-[#14241c]">
                        {rec.studentId?.name || "Student"} — {rec.courseId?.code}: {rec.courseId?.title}
                      </div>
                      <div className="text-[11px] text-gray-600">
                        Awarded for: {rec.awardReason || rec.remarks || "Course completion"}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* SECTION: COMMUNITY FORUM */}
        {activeSection === "COMMUNITY" && (
          <CommunityManagerPanel posts={communityPosts} onRefresh={loadData} onNotify={setMessage} />
        )}

        {/* SECTION: HOME REFLECTIONS CONTENT */}
        {activeSection === "CONTENT" && (
          <div className="grid lg:grid-cols-12 gap-8 font-sans">
            <div className="lg:col-span-5 rounded-3xl border border-[#e6e0d4] bg-white p-6 shadow-xs">
              <h2 className="font-bold text-base text-[#14241c] uppercase mb-4 border-b border-gray-100 pb-3 flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#166236]"></span>
                  {editingContentId ? "Edit Reflection" : "Publish Hadith, Sunnah & Reflections"}
                </span>
                {editingContentId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingContentId(null);
                      setContentForm({ title: "", content: "", type: "HADITH", status: "PUBLISHED" });
                    }}
                    className="text-[11px] font-bold text-gray-500 cursor-pointer"
                  >
                    Cancel Edit
                  </button>
                )}
              </h2>
              <form onSubmit={handleSaveContent} className="space-y-4 text-xs">
                <div>
                  <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1.5">Title</label>
                  <input
                    type="text"
                    required
                    value={contentForm.title}
                    onChange={(e) => setContentForm({ ...contentForm, title: e.target.value })}
                    placeholder="e.g. Hadith #224 — The Seeking of Knowledge"
                    className="w-full bg-[#faf8f5] border border-[#e6e0d4] rounded-xl p-2.5 font-bold"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1.5">Type</label>
                    <select
                      value={contentForm.type}
                      onChange={(e) => setContentForm({ ...contentForm, type: e.target.value as any })}
                      className="w-full bg-[#faf8f5] border border-[#e6e0d4] rounded-xl p-2.5 font-bold"
                    >
                      <option value="HADITH">HADITH / SUNNAH</option>
                      <option value="THOUGHT">DAILY THOUGHT</option>
                      <option value="ARTICLE">ISLAMIC ARTICLE</option>
                      <option value="ANNOUNCEMENT">ANNOUNCEMENT</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1.5">Status</label>
                    <select
                      value={contentForm.status}
                      onChange={(e) => setContentForm({ ...contentForm, status: e.target.value as any })}
                      className="w-full bg-[#faf8f5] border border-[#e6e0d4] rounded-xl p-2.5 font-bold"
                    >
                      <option value="PUBLISHED">PUBLISHED (Live on Home)</option>
                      <option value="DRAFT">DRAFT (Hidden)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1.5">
                    Content (Arabic Hadith, Translation &amp; Reflection)
                  </label>
                  <textarea
                    required
                    rows={7}
                    value={contentForm.content}
                    onChange={(e) => setContentForm({ ...contentForm, content: e.target.value })}
                    placeholder="Enter Arabic text, English translation, canonical reference, and commentary here..."
                    className="w-full bg-[#faf8f5] border border-[#e6e0d4] rounded-xl p-3 resize-none text-xs leading-relaxed"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-[#166236] text-white rounded-xl py-3 font-bold text-xs uppercase shadow-xs hover:bg-[#114e2a] transition-all cursor-pointer"
                >
                  {editingContentId ? "Update Content Item" : "Publish to Landing Page"}
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 rounded-3xl border border-[#e6e0d4] bg-white p-6 shadow-xs flex flex-col">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-3 mb-4">
                <div>
                  <h2 className="font-bold text-base text-[#14241c] uppercase flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#166236]"></span>
                    Published Hadith &amp; Academy Content ({contents.length})
                  </h2>
                </div>
              </div>

              {contents.length === 0 ? (
                <div className="text-center py-12 text-gray-500 text-xs font-medium">
                  No content published yet. Publish your first Hadith or reflection using the form on the left.
                </div>
              ) : (
                <div className="space-y-3 overflow-y-auto max-h-[600px] pr-1">
                  {contents.map((item: any) => (
                    <div
                      key={item.id || item._id}
                      className="p-4 rounded-2xl border border-[#e6e0d4] bg-[#faf8f5] flex flex-col justify-between"
                    >
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="bg-[#166236] text-white text-[9px] font-bold uppercase px-2 py-0.5 rounded-full">
                              {item.type}
                            </span>
                            <span
                              className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full ${
                                item.status === "PUBLISHED"
                                  ? "bg-emerald-100 text-[#166236] border border-emerald-300"
                                  : "bg-gray-200 text-gray-700"
                              }`}
                            >
                              {item.status}
                            </span>
                          </div>
                          <h3 className="font-serif font-bold text-sm text-[#14241c]">{item.title}</h3>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleEditContent(item)}
                            className="text-[#166236] text-[11px] font-bold px-2 py-1 rounded-lg bg-white border border-[#e6e0d4] cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteContent(item.id || item._id)}
                            className="text-red-600 text-[11px] font-bold px-2 py-1 rounded-lg bg-red-50 border border-red-200 cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                      <p className="text-xs text-gray-600 line-clamp-3 leading-relaxed whitespace-pre-wrap font-sans">
                        {item.content}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      <Footer />
    </div>
  );
}
