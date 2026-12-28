export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      <svg
        width="26"
        height="26"
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect x="1.5" y="1.5" width="25" height="25" rx="6" fill="#151917" stroke="#2F3833" strokeWidth="1.25" />
        <path
          d="M18.6 9.6C17.4 8.5 15.8 7.9 14 7.9C10.4 7.9 7.5 10.6 7.5 14C7.5 17.4 10.4 20.1 14 20.1C15.8 20.1 17.4 19.5 18.6 18.4"
          stroke="#F2F4F3"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path d="M13.5 14H20.5" stroke="#22C55E" strokeWidth="2.1" strokeLinecap="round" />
        <circle cx="19.6" cy="14" r="1.4" fill="#22C55E" />
      </svg>
      {!compact && (
        <span className="font-display text-[16px] font-semibold tracking-[-0.015em] text-[#F2F4F3]">
          CALLNOID<span className="text-[#6C7670] font-normal">.com</span>
        </span>
      )}
    </div>
  );
}
