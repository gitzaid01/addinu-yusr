export default function TopBanner() {
  const phoneText = "+966 50 478 1226";
  const phoneTel = "tel:+966504781226";

  return (
    <div className="bg-[#14241c] text-emerald-100/90 text-xs font-sans border-b border-[#14241c]/30">
      {/* Mobile View: Clean, non-promotional centered utility strip */}
      <div className="sm:hidden flex items-center justify-center py-2 px-3 text-[11px] gap-3">
        <span className="text-white font-medium">Addinu Yusr Online</span>
        <span className="text-emerald-700">•</span>
        <a
          href={phoneTel}
          className="inline-flex items-center space-x-1 text-emerald-200 hover:text-white underline decoration-emerald-400 font-semibold"
        >
          <span>Call: {phoneText}</span>
        </a>
      </div>

      {/* Desktop & Tablet: Clean Structured Strip (>= sm) */}
      <div className="hidden sm:flex py-2 px-6 justify-between items-center gap-2 max-w-7xl mx-auto">
        <div className="flex items-center space-x-3 text-[11px] text-emerald-100/90">
          <span>
            Portal: <strong className="text-white font-medium">Addinu Yusr Online</strong>
          </span>
          <span className="text-emerald-800">|</span>
          <span>
            Live Instruction: <strong className="text-emerald-300 font-medium">Google Meet &amp; Zoom</strong>
          </span>
        </div>

        <div className="flex items-center space-x-3 text-[11px] text-emerald-200/80 shrink-0">
          <a
            href={phoneTel}
            className="inline-flex items-center space-x-1.5 text-emerald-200 hover:text-white transition-colors font-medium group"
            title="Direct Phone Call"
          >
            <svg className="w-3.5 h-3.5 text-emerald-400 group-hover:scale-110 transition-transform" fill="currentColor" viewBox="0 0 24 24">
              <path d="M6.62 10.79a15.053 15.053 0 006.59 6.59l2.2-2.2a1 1 0 011.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.46.57 3.58a1 1 0 01-.24 1.01l-2.21 2.2z" />
            </svg>
            <span>Direct Call:</span>
            <strong className="text-white underline decoration-emerald-500/60 font-semibold">{phoneText}</strong>
          </a>
        </div>
      </div>
    </div>
  );
}
