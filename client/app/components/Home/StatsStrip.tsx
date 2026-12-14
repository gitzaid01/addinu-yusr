const STATS = [
  {
    index: "01",
    value: "09",
    label: "Core Academic Pathways",
    description: "From beginner Qaida to Tajweed, Arabic grammar, Sunnah Tarbiyah, and Duas.",
    tags: ["QUR'AN", "TAJWEED", "ARABIC", "SEERAH"],
  },
  {
    index: "02",
    value: "Classes",
    label: "One-to-One & Group Classes",
    description: "Interactive live classes where students learn individually or in collaborative peer groups.",
    tags: ["SHARED LEARNING", "ACTIVE CLASSES"],
  },
  {
    index: "03",
    value: "100%",
    label: "Live Virtual Instruction",
    description: "Direct real-time pronunciation correction with certified instructors.",
    tags: ["LIVE FEEDBACK", "SCREEN SHARING"],
  },
  {
    index: "04",
    value: "Global",
    label: "Worldwide Availability",
    description: "Flexible morning and evening slots accommodating any timezone.",
    tags: ["MALE & FEMALE INSTRUCTORS", "ALL AGES"],
  },
];

export default function StatsStrip() {
  return (
    <section className="bg-[#faf8f5] border-b border-[#e6e0d4] py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {STATS.map((stat) => (
            <div
              key={stat.index}
              className="p-6 rounded-3xl border border-[#e6e0d4] bg-white hover:border-[#166236]/30 hover:shadow-xs transition-all duration-200 flex flex-col justify-between text-center sm:text-left"
            >
              {/* Header info */}
              <div className="flex justify-center sm:justify-between items-center text-[11px] font-sans font-medium text-gray-500 mb-4">
                <span>FACULTY PILLAR // {stat.index}</span>
              </div>

              {/* Value */}
              <div>
                <div className="font-serif font-extrabold text-3xl sm:text-4xl text-[#14241c] tracking-tight leading-none mb-2">
                  {stat.value}
                </div>
                <div className="font-sans font-bold text-xs uppercase tracking-wider text-[#166236] mb-2">
                  {stat.label}
                </div>
                <p className="font-sans text-xs text-gray-600 leading-relaxed mb-4">
                  {stat.description}
                </p>
              </div>

              {/* Tags - Consistent style and colour scheme across all four pillars */}
              <div className="flex flex-wrap justify-center sm:justify-start gap-1.5 pt-2 border-t border-gray-100">
                {stat.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-[9px] font-sans font-bold uppercase px-2.5 py-0.5 rounded-full bg-emerald-50 text-[#166236] border border-emerald-200"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
