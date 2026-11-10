/** Small stroke icons in the same style as the rest of the app. */
const base = {
  viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8,
  strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true,
};

export const LinkIcon = ({ className = "h-4 w-4" }: { className?: string }) => (
  <svg {...base} className={className}>
    <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" />
    <path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
  </svg>
);
export const UpIcon = ({ className = "h-4 w-4" }: { className?: string }) => (
  <svg {...base} className={className}><path d="m6 15 6-6 6 6" /></svg>
);
export const DownIcon = ({ className = "h-4 w-4" }: { className?: string }) => (
  <svg {...base} className={className}><path d="m6 9 6 6 6-6" /></svg>
);
export const TrashIcon = ({ className = "h-4 w-4" }: { className?: string }) => (
  <svg {...base} className={className}><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" /></svg>
);
export const PlusIcon = ({ className = "h-4 w-4" }: { className?: string }) => (
  <svg {...base} className={className}><path d="M12 5v14M5 12h14" /></svg>
);
export const CopyIcon = ({ className = "h-4 w-4" }: { className?: string }) => (
  <svg {...base} className={className}><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V6a2 2 0 0 1 2-2h9" /></svg>
);
export const DumbbellIcon = ({ className = "h-8 w-8" }: { className?: string }) => (
  <svg {...base} className={className}>
    <path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11" />
  </svg>
);
export const ImageIcon = ({ className = "h-5 w-5" }: { className?: string }) => (
  <svg {...base} className={className}><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="1.6" /><path d="m21 16-5-5-8 8" /></svg>
);
