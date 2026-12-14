import Link from "next/link";

export default function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-[#e6e0d4] bg-[#faf8f5]">
      <div className="relative z-10 px-6 py-10 sm:p-12 lg:p-16 max-w-6xl mx-auto">
        <div className="max-w-3xl mx-auto text-center flex flex-col items-center">
          {/* Centered Institute Logo (Replacing AI-generated hero image) */}
          <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-3xl bg-white border border-[#e6e0d4] shadow-sm p-2.5 mb-6 flex items-center justify-center overflow-hidden">
            <img
              src="/logo.jpg"
              alt="Addinu Yusr Institute Logo"
              className="w-full h-full object-contain"
            />
          </div>

          {/* Centered Academic Headline / Tagline */}
          <h1 className="font-serif font-extrabold text-3xl sm:text-5xl lg:text-6xl text-[#14241c] leading-[1.14] tracking-tight mb-5 text-center">
            Authentic Islamic Learning,
            <br />
            <span className="text-[#166236] font-serif">Rooted in Tradition</span>,
            <br />
            Accessible for Everyone.
          </h1>

          {/* Subtitle / Descriptive Text */}
          <p className="text-[#3c4e43] font-sans text-sm sm:text-base leading-relaxed mb-8 max-w-2xl mx-auto text-center">
            A structured online academy offering verified instruction in Qur&apos;anic recitation, Tajweed, classical Arabic grammar, and sacred Islamic knowledge taught live by qualified instructors in one-to-one and group classes.
          </p>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5 mb-8 w-full sm:w-auto">
            <Link
              href="/courses"
              className="bg-[#166236] text-white rounded-2xl px-8 py-4 font-sans font-bold text-sm tracking-wide hover:bg-[#114e2a] transition-all flex items-center justify-center space-x-3 shadow-xs hover:shadow-md hover:-translate-y-0.5 duration-200"
            >
              <span>Explore All Courses</span>
              <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </Link>

            <Link
              href="/login"
              className="bg-white text-[#14241c] border border-[#e6e0d4] rounded-2xl px-7 py-4 font-sans font-semibold text-sm hover:border-[#166236]/40 transition-all flex items-center justify-center space-x-2 shadow-xs hover:shadow-md hover:-translate-y-0.5 duration-200"
            >
              <span>Student Portal Login</span>
            </Link>
          </div>

          {/* Factual Highlights / Feature Labels */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 w-full max-w-3xl mx-auto">
            <div className="bg-white border border-[#e6e0d4] rounded-xl p-3 text-center shadow-2xs">
              <div className="text-xs font-bold text-[#14241c]">Live Group Classes</div>
              <div className="text-[11px] text-gray-500 mt-0.5">Interactive peer classes</div>
            </div>
            <div className="bg-white border border-[#e6e0d4] rounded-xl p-3 text-center shadow-2xs">
              <div className="text-xs font-bold text-[#14241c]">Certified Faculty</div>
              <div className="text-[11px] text-gray-500 mt-0.5">Male &amp; female instructors</div>
            </div>
            <div className="bg-white border border-[#e6e0d4] rounded-xl p-3 text-center shadow-2xs">
              <div className="text-xs font-bold text-[#14241c]">Flexible Hours</div>
              <div className="text-[11px] text-gray-500 mt-0.5">Global timezone slots</div>
            </div>
            <div className="bg-white border border-[#e6e0d4] rounded-xl p-3 text-center shadow-2xs">
              <div className="text-xs font-bold text-[#14241c]">Certified Courses</div>
              <div className="text-[11px] text-gray-500 mt-0.5">Structured certificates</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
