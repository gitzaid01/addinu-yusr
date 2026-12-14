"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import TopBanner from "@/app/components/Home/TopBanner";
import Header from "@/app/components/Home/Header";
import Footer from "@/app/components/Home/Footer";
import { courseService } from "@/lib/api";

type LevelFilter = "ALL" | "BEGINNER" | "INTERMEDIATE" | "ADVANCED";

const LEVEL_FILTERS: { id: LevelFilter; label: string }[] = [
  { id: "ALL", label: "All Levels" },
  { id: "BEGINNER", label: "Beginner / Basic" },
  { id: "INTERMEDIATE", label: "Intermediate" },
  { id: "ADVANCED", label: "Advanced" },
];

function matchesLevelFilter(courseLevel: string | undefined, filter: LevelFilter): boolean {
  if (filter === "ALL") return true;
  const norm = (courseLevel || "").toUpperCase();
  if (filter === "BEGINNER") {
    return norm.includes("FOUNDATIONAL") || norm.includes("BEGINNER") || norm.includes("BASIC");
  }
  if (filter === "INTERMEDIATE") {
    return norm.includes("INTERMEDIATE");
  }
  if (filter === "ADVANCED") {
    return norm.includes("ADVANCED");
  }
  return true;
}

function formatLevelLabel(level?: string): string {
  const norm = (level || "FOUNDATIONAL").toUpperCase();
  if (norm === "FOUNDATIONAL" || norm === "BEGINNER" || norm === "BASIC") {
    return "Beginner / Basic";
  }
  if (norm === "INTERMEDIATE") return "Intermediate";
  if (norm === "ADVANCED") return "Advanced";
  return level || "Beginner / Basic";
}

export default function CoursesPage() {
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [levelFilter, setLevelFilter] = useState<LevelFilter>("ALL");
  const [filterMenuOpen, setFilterMenuOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await courseService.getPublicCourses();
      setCourses(data);
    } catch (err: any) {
      setError(err.message || "Failed to load courses from API");
    } finally {
      setLoading(false);
    }
  };

  const filteredCourses = courses.filter((c) => {
    const matchesLevel = matchesLevelFilter(c.level, levelFilter);
    if (!matchesLevel) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      c.title?.toLowerCase().includes(q) ||
      c.code?.toLowerCase().includes(q) ||
      c.description?.toLowerCase().includes(q) ||
      c.primaryText?.toLowerCase().includes(q) ||
      c.dept?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="min-h-screen bg-[#faf8f5] text-[#14241c] font-sans antialiased flex flex-col selection:bg-[#166236] selection:text-white">
      <TopBanner />
      <Header activeTab="COURSES" />

      {/* Page Breadcrumb & Highlighted Class Info */}
      <div className="bg-[#faf8f5] border-b border-[#e6e0d4] px-4 md:px-8 py-3.5 flex flex-col sm:flex-row justify-between items-center gap-3 font-sans text-xs text-gray-700">
        <div className="flex items-center space-x-2">
          <span className="font-bold text-[#166236]">Addinu Yusr Institute</span>
          <span className="text-gray-300">//</span>
          <span className="text-gray-600 font-medium">Official Curriculum Directory</span>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <span className="inline-flex items-center space-x-1.5 bg-emerald-50 border border-[#166236]/30 text-[#166236] px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold shadow-2xs">
            <span>✓</span>
            <span>Qualified Instructors</span>
          </span>
          <span className="inline-flex items-center space-x-1.5 bg-[#166236] text-white px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold shadow-2xs">
            <span>Live One-to-One &amp; Group Classrooms</span>
          </span>
        </div>
      </div>

      {/* Main Title Section */}
      <section className="p-6 md:p-10 lg:p-12 border-b border-[#e6e0d4] bg-[#faf8f5] max-w-7xl mx-auto w-full">
        <div className="flex flex-col lg:flex-row justify-between items-center lg:items-end gap-6 mb-8 text-center lg:text-left">
          <div>
            <div className="bg-[#166236] text-white font-sans text-[10px] font-bold px-3 py-1 inline-block uppercase mb-3 rounded-full shadow-xs">
              Academic Curriculum
            </div>
            <h1 className="font-serif font-extrabold text-3xl sm:text-5xl md:text-6xl text-[#14241c] tracking-tight leading-none mb-4">
              Course Catalog &amp; Pathways
            </h1>
            <p className="font-sans text-sm md:text-base text-gray-600 max-w-3xl leading-relaxed">
              Explore structured Islamic sciences curricula taught live in both One-to-One and Group Classes with dedicated mentorship.
            </p>
          </div>

          {/* Institutional stamp */}
          <div className="rounded-3xl border border-[#e6e0d4] bg-white p-5 text-left shadow-xs min-w-[220px]">
            <p className="font-arabic text-xl font-bold text-[#166236] text-left">
              رِوَايَةً وَدِرَايَةً
            </p>
            <p className="text-[11px] font-bold text-gray-500 uppercase mt-1">
              Transmission &amp; Understanding
            </p>
          </div>
        </div>

        {/* Search & Funnel Filter Bar */}
        <div className="space-y-3 font-sans">
          <div className="flex flex-col sm:flex-row gap-3 relative">
            <div className="flex-1">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by course title, code, or topic (e.g. Tajweed, Nazrah, Arabic, Sunnah Tarbiyah, Duas)..."
                className="w-full bg-white border border-[#e6e0d4] rounded-2xl px-5 py-3.5 text-xs text-[#14241c] placeholder-gray-400 font-medium focus:outline-none focus:border-[#166236] focus:ring-2 focus:ring-[#166236]/20 transition-all shadow-xs"
              />
            </div>
            <div className="relative">
              <button
                type="button"
                onClick={() => setFilterMenuOpen((prev) => !prev)}
                aria-expanded={filterMenuOpen}
                className="w-full sm:w-auto bg-[#166236] text-white rounded-2xl px-7 py-3.5 font-bold text-xs uppercase tracking-wider hover:bg-[#114e2a] transition-all shadow-xs flex items-center justify-center space-x-2 cursor-pointer"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2.2}
                    d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
                  />
                </svg>
                <span>Filter Courses</span>
                {levelFilter !== "ALL" && (
                  <span className="bg-white text-[#166236] text-[10px] px-2 py-0.5 rounded-full font-extrabold">
                    {LEVEL_FILTERS.find((f) => f.id === levelFilter)?.label}
                  </span>
                )}
              </button>

              {filterMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white border border-[#e6e0d4] shadow-xl z-20 p-2 space-y-1">
                  {LEVEL_FILTERS.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => {
                        setLevelFilter(f.id);
                        setFilterMenuOpen(false);
                      }}
                      className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center justify-between ${
                        levelFilter === f.id
                          ? "bg-[#166236] text-white"
                          : "text-[#14241c] hover:bg-[#faf8f5]"
                      }`}
                    >
                      <span>{f.label}</span>
                      {levelFilter === f.id && <span>✓</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Visible Quick Filter Pills */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-[11px] font-bold text-gray-500 uppercase mr-1 flex items-center gap-1">
              <svg className="w-3.5 h-3.5 text-[#166236]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
                />
              </svg>
              Level:
            </span>
            {LEVEL_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setLevelFilter(f.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                  levelFilter === f.id
                    ? "bg-[#166236] text-white border-[#166236] shadow-2xs"
                    : "bg-white text-[#14241c] border-[#e6e0d4] hover:border-[#166236]/40"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Courses Grid */}
      <section className="p-6 md:p-10 lg:p-12 border-b border-[#e6e0d4] bg-[#faf8f5] flex-1 max-w-7xl mx-auto w-full">
        {loading ? (
          <div className="rounded-3xl border border-[#e6e0d4] bg-white p-12 text-center font-sans font-medium text-sm text-gray-600 shadow-xs">
            Loading accredited courses from database...
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center font-sans font-semibold text-xs text-red-700">
            {error}
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="rounded-3xl border border-[#e6e0d4] bg-white p-12 text-center font-sans text-xs text-gray-500 shadow-xs space-y-3">
            <div>No courses found matching your search or filter.</div>
            {levelFilter !== "ALL" && (
              <button
                type="button"
                onClick={() => {
                  setLevelFilter("ALL");
                  setSearch("");
                }}
                className="bg-[#166236] text-white px-4 py-2 rounded-xl font-bold text-xs cursor-pointer"
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCourses.map((c) => (
              <div
                key={c.id || c._id}
                className="rounded-3xl border border-[#e6e0d4] bg-white flex flex-col justify-between shadow-xs hover:shadow-md hover:-translate-y-1 transition-all duration-200 overflow-hidden"
              >
                <div>
                  {/* Header Strip - Website Theme Colours */}
                  <div className="bg-[#faf8f5] border-b border-[#e6e0d4] p-4 flex items-center justify-between font-sans text-xs font-semibold">
                    <div className="flex items-center space-x-2">
                      <span className="w-2 h-2 rounded-full bg-[#166236]"></span>
                      <span className="truncate max-w-[180px] text-[#14241c]">{c.dept || c.category || "Islamic Studies"}</span>
                    </div>
                    <span className="bg-emerald-50 text-[#166236] border border-[#166236]/25 text-[10px] px-2.5 py-0.5 rounded-full font-mono font-bold">
                      {c.code}
                    </span>
                  </div>

                  {/* Course Title & Matched Arabic Subject */}
                  <div className="p-6 font-sans">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase bg-emerald-50 text-[#166236] border border-emerald-200">
                        {formatLevelLabel(c.level)}
                      </span>
                      <span className="text-[10px] font-semibold text-[#166236] bg-[#faf5eb] border border-[#c29d59]/40 px-2.5 py-0.5 rounded-full">
                        1-on-1 &amp; Group
                      </span>
                    </div>

                    <h3 className="font-serif font-bold text-xl text-[#14241c] leading-snug mb-1.5 text-left">
                      {c.title}
                    </h3>

                    {c.primaryText && (
                      <div className="font-arabic text-xl font-bold text-[#166236] mb-3 text-left leading-snug">
                        {c.primaryText}
                      </div>
                    )}

                    <p className="text-xs text-gray-600 leading-relaxed mb-4 line-clamp-3">
                      {c.description}
                    </p>

                    {/* Lessons & Duration Grid */}
                    <div className="grid grid-cols-2 divide-x divide-[#e6e0d4] border border-[#e6e0d4] rounded-2xl bg-[#faf8f5] text-center text-xs py-3">
                      <div>
                        <div className="text-[10px] text-gray-500 uppercase font-semibold">Lessons</div>
                        <div className="font-bold text-sm text-[#14241c]">{c.totalLessons || 20}</div>
                      </div>
                      <div>
                        <div className="text-[10px] text-gray-500 uppercase font-semibold">Duration</div>
                        <div className="font-bold text-sm text-[#14241c]">{c.duration || "30 Hours"}</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action Button */}
                <div className="border-t border-[#e6e0d4] bg-[#faf8f5]/60 p-4">
                  <Link
                    href={`/courses/${c.code?.toLowerCase() || c.id || c._id}`}
                    className="w-full bg-[#166236] text-white rounded-xl py-3 text-center font-sans font-semibold text-xs tracking-wide hover:bg-[#114e2a] block shadow-xs transition-all"
                  >
                    View Syllabus &amp; Enroll →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <Footer />
    </div>
  );
}
