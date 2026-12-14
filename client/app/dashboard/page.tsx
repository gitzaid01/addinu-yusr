"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import TopBanner from "@/app/components/Home/TopBanner";
import Header from "@/app/components/Home/Header";
import Footer from "@/app/components/Home/Footer";
import { dashboardService, getStoredUser } from "@/lib/api";

export default function DashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [attendanceCourseFilter, setAttendanceCourseFilter] = useState<string>("ALL");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const user = getStoredUser();
        if (!user) {
          router.push("/login");
          return;
        }
        if (user.role === "ADMIN") {
          router.push("/admin");
          return;
        }
        const res = await dashboardService.getStudentDashboard();
        setData(res);
      } catch (err) {
        console.error("Dashboard fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, [router]);

  const stats = data?.stats || {
    enrolledCourses: 0,
    completedCourses: 0,
    activeCourses: 0,
    averageAttendance: 100,
    presentClasses: 0,
    absentClasses: 0,
    lateClasses: 0,
    excusedClasses: 0,
    totalClassesMarked: 0,
  };

  const studentInfo = data?.student || {
    name: "STUDENT",
    email: "",
  };

  const certificates: any[] = Array.isArray(data?.certificates) ? data.certificates : [];
  const attendanceRecords: any[] = Array.isArray(data?.attendanceRecords) ? data.attendanceRecords : [];
  const completedCourses: any[] = Array.isArray(data?.completedCourses) ? data.completedCourses : [];

  const filteredAttendance =
    attendanceCourseFilter === "ALL"
      ? attendanceRecords
      : attendanceRecords.filter((a) => a.courseCode === attendanceCourseFilter || a.courseId === attendanceCourseFilter);

  const uniqueAttendanceCourses = Array.from(
    new Map(
      attendanceRecords
        .filter((a) => a.courseCode || a.courseTitle)
        .map((a) => [a.courseCode || a.courseId, { key: a.courseCode || a.courseId, label: `${a.courseCode ? a.courseCode + ": " : ""}${a.courseTitle}` }])
    ).values()
  );

  return (
    <div className="min-h-screen bg-[#faf8f5] text-[#14241c] font-sans antialiased flex flex-col selection:bg-[#166236] selection:text-white">
      <TopBanner />
      <Header activeTab="STUDENT DASHBOARD" />

      {/* Top Console Sub-header */}
      <div className="bg-[#faf8f5] border-b border-[#e6e0d4] px-4 md:px-8 py-3 flex flex-wrap justify-between items-center font-sans text-xs text-gray-700">
        <div className="flex items-center space-x-2">
          <span className="w-2 h-2 rounded-full bg-[#166236]"></span>
          <span className="font-bold">Student Portal // Academic Profile</span>
        </div>
        <div className="flex items-center space-x-4 text-[11px] text-gray-500 font-medium">
          <span>Addinu Yusr Institute</span>
        </div>
      </div>

      {/* Header Banner & 4 Consistent Status Cards (Item 22) */}
      <section className="p-6 md:p-10 lg:p-12 border-b border-[#e6e0d4] bg-[#faf8f5] max-w-7xl mx-auto w-full">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6 mb-8">
          <div>
            <div className="font-arabic text-xl sm:text-2xl font-bold text-[#166236] mb-1 text-left">
              بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
            </div>
            <h1 className="font-serif font-extrabold text-3xl sm:text-5xl md:text-6xl text-[#14241c] tracking-tight leading-none mb-3">
              My Learning Dashboard
            </h1>
            <div className="flex flex-wrap items-center gap-3 font-sans text-xs font-semibold">
              <span className="bg-[#166236] text-white px-3 py-1 text-[10px] rounded-full shadow-xs">
                Student: {studentInfo.name}
              </span>
              <span className="text-gray-300">/</span>
              <span className="border border-[#e6e0d4] bg-white px-3 py-1 text-[10px] rounded-full text-gray-700">
                {studentInfo.email}
              </span>
            </div>
          </div>

          <Link
            href="/courses"
            className="bg-[#166236] text-white px-5 py-3 rounded-xl font-bold text-xs uppercase tracking-wider hover:bg-[#114e2a] transition-all shadow-xs"
          >
            Browse All Courses →
          </Link>
        </div>

        {/* Metric Tally 4-Grid — All 4 cards share consistent white card + #166236 green styling */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 font-sans">
          {/* Box 1 */}
          <div className="p-6 rounded-3xl border border-[#e6e0d4] bg-white shadow-xs hover:shadow-md transition-all flex flex-col justify-between">
            <div className="flex justify-between text-[11px] font-semibold text-gray-500 mb-4">
              <span>01 // ENROLLMENTS</span>
              <span>📖</span>
            </div>
            <div className="text-[10px] text-gray-500 uppercase font-bold mb-1">Enrolled Courses</div>
            <div className="text-4xl font-serif font-extrabold text-[#14241c] leading-none mb-3">
              {String(stats.enrolledCourses).padStart(2, "0")}
            </div>
            <div className="text-[10px] font-bold text-[#166236] uppercase">
              {stats.activeCourses} Active
            </div>
          </div>

          {/* Box 2 */}
          <div className="p-6 rounded-3xl border border-[#e6e0d4] bg-white shadow-xs hover:shadow-md transition-all flex flex-col justify-between">
            <div className="flex justify-between text-[11px] font-semibold text-gray-500 mb-4">
              <span>02 // CERTIFICATIONS</span>
              <span>📜</span>
            </div>
            <div className="text-[10px] text-gray-500 uppercase font-bold mb-1">Completed Courses</div>
            <div className="text-4xl font-serif font-extrabold text-[#14241c] leading-none mb-3">
              {String(stats.completedCourses).padStart(2, "0")}
            </div>
            <div className="text-[10px] font-bold text-[#166236] uppercase">
              {certificates.length} {certificates.length === 1 ? "Certificate" : "Certificates"}
            </div>
          </div>

          {/* Box 3 */}
          <div className="p-6 rounded-3xl border border-[#e6e0d4] bg-white shadow-xs hover:shadow-md transition-all flex flex-col justify-between">
            <div className="flex justify-between text-[11px] font-semibold text-gray-500 mb-4">
              <span>03 // ATTENDANCE RATE</span>
              <span>☑</span>
            </div>
            <div className="text-[10px] text-gray-500 uppercase font-bold mb-1">Attendance Average</div>
            <div className="text-4xl font-serif font-extrabold text-[#14241c] leading-none mb-3">
              {stats.averageAttendance}%
            </div>
            <div className="text-[10px] font-bold text-[#166236] uppercase">
              {stats.totalClassesMarked} Marked Sessions
            </div>
          </div>

          {/* Box 4 — Consistent #166236 status indicator styling */}
          <div className="p-6 rounded-3xl border border-[#e6e0d4] bg-white shadow-xs hover:shadow-md transition-all flex flex-col justify-between">
            <div className="flex justify-between text-[11px] font-semibold text-gray-500 mb-4">
              <span>04 // STATUS</span>
              <span>⚡</span>
            </div>
            <div className="text-[10px] text-gray-500 uppercase font-bold mb-1">Status Achieved</div>
            <div className="my-2">
              <span className="inline-block bg-emerald-50 text-[#166236] border border-[#166236]/25 px-3 py-1 rounded-full text-sm font-serif font-extrabold">
                {stats.completedCourses > 0
                  ? "Course Completed"
                  : stats.enrolledCourses > 0
                  ? "Active Student"
                  : "Not Enrolled"}
              </span>
            </div>
            <div className="text-[10px] font-bold uppercase text-[#166236]">Addinu Yusr Institute</div>
          </div>
        </div>
      </section>

      {/* Active Enrolled Courses Section (Items 19, 23, 24) */}
      <section className="p-6 md:p-10 lg:p-12 border-b border-[#e6e0d4] bg-[#faf8f5] max-w-7xl mx-auto w-full">
        <div className="flex flex-wrap justify-between items-center gap-3 font-sans mb-6 border-b border-[#e6e0d4] pb-3">
          <div>
            <div className="text-[10px] text-gray-500 font-bold uppercase mb-1">Active Studies</div>
            <h2 className="font-serif font-bold text-2xl md:text-3xl text-[#14241c] tracking-tight">
              My Enrolled Active Courses
            </h2>
          </div>
          <div className="text-xs font-semibold text-[#166236] uppercase">
            {stats.activeCourses} Active {stats.activeCourses === 1 ? "Course" : "Courses"}
          </div>
        </div>

        {/* Clear Student Guide on Accessing Course Content (Item 24) */}
        <div className="mb-6 rounded-2xl border border-[#166236]/20 bg-emerald-50/50 p-4 text-xs text-[#14241c] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <strong className="text-[#166236]">How to access course content &amp; track progress:</strong>{" "}
            Click <em>&quot;Open Course &amp; Materials&quot;</em> on any enrolled course card below to view uploaded notes, downloadable resources, syllabus lessons, and mark lessons as completed.
          </div>
        </div>

        {loading ? (
          <div className="rounded-3xl border border-[#e6e0d4] bg-white p-10 text-center text-xs text-gray-500">
            Loading your enrolled courses...
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-sans">
            {data?.currentCourses?.length > 0 ? (
              data.currentCourses.map((c: any, idx: number) => {
                const courseSlug = c.code?.toLowerCase() || c.courseId;
                return (
                  <div
                    key={c.courseId || c.id || c._id || `course-${idx}`}
                    className="rounded-3xl border border-[#e6e0d4] bg-white shadow-xs hover:shadow-md hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between overflow-hidden"
                  >
                    <div>
                      <div className="bg-[#faf8f5] border-b border-[#e6e0d4] p-4 flex justify-between items-center text-xs font-semibold">
                        <span className="text-[#166236] font-mono font-bold">Code: {c.code}</span>
                        <span className="bg-emerald-50 text-[#166236] border border-emerald-200 text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase">
                          Active
                        </span>
                      </div>

                      <div className="p-6">
                        <h3 className="font-serif font-bold text-xl text-[#14241c] mb-1 text-left">
                          {c.title}
                        </h3>
                        {c.primaryText && (
                          <div className="font-arabic text-xl font-bold text-[#166236] mb-3 text-left">
                            {c.primaryText}
                          </div>
                        )}
                        <p className="text-xs text-gray-600 leading-relaxed mb-4">
                          {c.description}
                        </p>

                        <div className="flex flex-wrap gap-2 mb-4 text-[11px]">
                          <span className="bg-[#faf8f5] border border-[#e6e0d4] px-2.5 py-1 rounded-full font-semibold text-[#14241c]">
                            {c.syllabusCount || 0} Syllabus Lessons
                          </span>
                          <span className="bg-[#faf8f5] border border-[#e6e0d4] px-2.5 py-1 rounded-full font-semibold text-[#166236]">
                            {c.materialsCount || 0} Learning Materials
                          </span>
                        </div>

                        {c.meetingLink && (
                          <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-3 mb-4 text-xs font-semibold text-[#166236]">
                            Live Classroom:{" "}
                            <a href={c.meetingLink} target="_blank" rel="noreferrer" className="underline hover:text-[#114e2a] break-all">
                              {c.meetingLink}
                            </a>
                          </div>
                        )}

                        <div className="space-y-1.5 mb-2">
                          <div className="flex justify-between text-[11px] font-semibold uppercase text-gray-600">
                            <span>Progress</span>
                            <span className="text-[#166236] font-bold">{c.progress || 0}%</span>
                          </div>
                          <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden">
                            <div
                              className="bg-[#166236] h-full rounded-full transition-all duration-500"
                              style={{ width: `${c.progress || 0}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-[#e6e0d4] bg-[#faf8f5]/60 p-4 flex gap-3">
                      <Link
                        href={`/courses/${courseSlug}`}
                        className="flex-1 bg-[#166236] text-white rounded-xl py-3 text-center font-bold text-xs uppercase tracking-wider hover:bg-[#114e2a] shadow-xs transition-all"
                      >
                        Open Course &amp; Materials →
                      </Link>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="col-span-2 rounded-3xl border border-[#e6e0d4] bg-white p-10 text-center font-sans shadow-xs">
                <div className="text-sm font-bold text-[#14241c] mb-2">
                  You have no active enrolled courses right now
                </div>
                <p className="text-xs text-gray-500 mb-5">
                  Explore our courses catalog to enroll in one-to-one or live group classes.
                </p>
                <Link
                  href="/courses"
                  className="inline-block bg-[#166236] text-white px-7 py-3 rounded-xl font-bold text-xs uppercase hover:bg-[#114e2a] transition-all shadow-xs"
                >
                  Browse Courses Catalog
                </Link>
              </div>
            )}
          </div>
        )}

        {/* Completed Courses if any */}
        {completedCourses.length > 0 && (
          <div className="mt-8">
            <h3 className="font-serif font-bold text-lg text-[#14241c] mb-3">
              Completed Courses ({completedCourses.length})
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {completedCourses.map((cc: any, idx: number) => (
                <div
                  key={cc.enrollmentId || idx}
                  className="p-4 rounded-2xl border border-emerald-200 bg-white flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-[11px] font-mono font-bold text-[#166236]">{cc.code}</div>
                    <div className="font-serif font-bold text-sm text-[#14241c]">{cc.title}</div>
                    <div className="text-[11px] text-gray-500">
                      Completed {cc.completedAt ? new Date(cc.completedAt).toLocaleDateString() : ""}
                    </div>
                  </div>
                  <Link
                    href={`/courses/${cc.code?.toLowerCase() || cc.courseId}`}
                    className="bg-emerald-50 text-[#166236] border border-emerald-200 px-3 py-2 rounded-xl text-[11px] font-bold hover:bg-[#166236] hover:text-white transition-colors shrink-0"
                  >
                    View Materials →
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Certificates & Achievements Section (Item 20) */}
      <section className="p-6 md:p-10 lg:p-12 border-b border-[#e6e0d4] bg-[#faf8f5] max-w-7xl mx-auto w-full">
        <div className="flex justify-between items-center font-sans mb-6 border-b border-[#e6e0d4] pb-3">
          <div>
            <div className="text-[10px] text-gray-500 font-bold uppercase mb-1">Academic Recognition</div>
            <h2 className="font-serif font-bold text-2xl text-[#14241c]">
              Certificates &amp; Achievements
            </h2>
          </div>
          <span className="text-xs font-bold text-[#166236]">{certificates.length} Awarded</span>
        </div>

        {certificates.length === 0 ? (
          <div className="rounded-3xl border border-[#e6e0d4] bg-white p-8 text-center text-xs text-gray-500 shadow-xs">
            No certificates have been issued yet. Complete an enrolled course and final review to earn your official certificate.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {certificates.map((cert: any) => (
              <div
                key={cert.id || cert.certificateNumber}
                className="rounded-3xl border border-[#e6e0d4] bg-white p-6 shadow-xs space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-3">
                  <span className="bg-emerald-50 text-[#166236] border border-emerald-200 px-3 py-1 rounded-full text-[11px] font-bold uppercase">
                    {cert.certificateType}
                  </span>
                  <span className="font-mono text-[11px] font-bold text-gray-500">
                    #{cert.certificateNumber}
                  </span>
                </div>

                <div>
                  <div className="text-[10px] font-bold uppercase text-gray-500">
                    Related Course / Achievement
                  </div>
                  <h3 className="font-serif font-bold text-lg text-[#14241c]">
                    {cert.courseCode ? `${cert.courseCode}: ` : ""}{cert.courseTitle}
                  </h3>
                </div>

                <div className="bg-[#faf8f5] border border-[#e6e0d4] rounded-2xl p-3.5 text-xs">
                  <div className="text-[10px] font-bold uppercase text-[#166236] mb-1">
                    Why It Was Awarded
                  </div>
                  <p className="text-gray-700 leading-relaxed">{cert.awardReason}</p>
                  {cert.remarks && cert.remarks !== cert.awardReason && (
                    <p className="text-[11px] text-gray-500 mt-1">Remarks: {cert.remarks}</p>
                  )}
                </div>

                <div className="flex flex-wrap justify-between text-[11px] text-gray-500 pt-1">
                  <span>
                    Awarded on:{" "}
                    <strong className="text-[#14241c]">
                      {cert.completionDate ? new Date(cert.completionDate).toLocaleDateString() : "N/A"}
                    </strong>
                  </span>
                  <span>
                    Approved by: <strong className="text-[#166236]">{cert.approvedBy}</strong>
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Detailed Attendance Records Section (Item 21) */}
      <section className="p-6 md:p-10 lg:p-12 border-b border-[#e6e0d4] bg-[#faf8f5] max-w-7xl mx-auto w-full">
        <div className="space-y-4 font-sans">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#e6e0d4] pb-3">
            <div>
              <div className="text-[10px] text-gray-500 font-bold uppercase mb-1">Attendance Log</div>
              <h2 className="font-serif font-bold text-2xl text-[#14241c]">
                Class Attendance Records
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
              <span className="bg-emerald-50 text-[#166236] border border-emerald-200 px-2.5 py-1 rounded-full">
                Present: {stats.presentClasses || 0}
              </span>
              <span className="bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-1 rounded-full">
                Late: {stats.lateClasses || 0}
              </span>
              <span className="bg-slate-100 text-slate-700 border border-slate-200 px-2.5 py-1 rounded-full">
                Excused: {stats.excusedClasses || 0}
              </span>
              <span className="bg-red-50 text-red-700 border border-red-200 px-2.5 py-1 rounded-full">
                Absent: {stats.absentClasses || 0}
              </span>
            </div>
          </div>

          {uniqueAttendanceCourses.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold text-gray-500 uppercase">Filter by Course:</span>
              <select
                value={attendanceCourseFilter}
                onChange={(e) => setAttendanceCourseFilter(e.target.value)}
                className="bg-white border border-[#e6e0d4] rounded-xl px-3 py-1.5 text-xs font-bold text-[#14241c] focus:outline-none focus:border-[#166236]"
              >
                <option value="ALL">All Courses</option>
                {uniqueAttendanceCourses.map((c) => (
                  <option key={c.key} value={c.key}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="rounded-3xl border border-[#e6e0d4] bg-white divide-y divide-gray-100 shadow-xs overflow-hidden text-xs">
            {filteredAttendance.length > 0 ? (
              filteredAttendance.map((rec: any, idx: number) => (
                <div
                  key={rec.id || `attendance-${idx}`}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-[#faf8f5] transition-colors"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-gray-500 font-bold mb-1">
                      <span>{new Date(rec.date).toLocaleDateString()}</span>
                      <span>•</span>
                      <span className="text-[#166236] font-mono">
                        {rec.courseCode ? `${rec.courseCode} — ` : ""}{rec.courseTitle}
                      </span>
                    </div>
                    {rec.remarks && (
                      <div className="text-[11px] text-gray-600">
                        Note: {rec.remarks}
                      </div>
                    )}
                  </div>

                  <span
                    className={`self-start sm:self-center px-3 py-1 rounded-full text-[10px] font-bold uppercase border ${
                      rec.status === "PRESENT"
                        ? "bg-emerald-50 text-[#166236] border-emerald-200"
                        : rec.status === "ABSENT"
                        ? "bg-red-50 text-red-700 border-red-200"
                        : rec.status === "LATE"
                        ? "bg-amber-50 text-amber-800 border-amber-200"
                        : "bg-slate-100 text-slate-700 border-slate-200"
                    }`}
                  >
                    {rec.status}
                  </span>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-xs font-medium text-gray-500">
                No attendance records logged yet.
              </div>
            )}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
