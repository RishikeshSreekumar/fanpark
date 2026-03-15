"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  {
    href: "/",
    label: "My Team",
    icon: (active: boolean) => (
      <svg
        viewBox="0 0 24 24"
        className="w-5 h-5"
        fill={active ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth={active ? 0 : 2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3 9.75L12 3l9 6.75V21a1 1 0 01-1 1H4a1 1 0 01-1-1V9.75z" />
        <path d="M9 22V12h6v10" strokeWidth={active ? 0 : 2} fill={active ? "white" : "none"} />
      </svg>
    ),
  },
  {
    href: "/fixtures",
    label: "Fixtures",
    icon: (active: boolean) => (
      <svg
        viewBox="0 0 24 24"
        className="w-5 h-5"
        fill={active ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth={active ? 0 : 2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="3" y="4" width="18" height="18" rx="2" />
        <path d="M16 2v4M8 2v4M3 10h18" strokeWidth={2} stroke="currentColor" fill="none" />
        <path d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01" strokeWidth={2.5} />
      </svg>
    ),
  },
  {
    href: "/table",
    label: "Table",
    icon: (active: boolean) => (
      <svg
        viewBox="0 0 24 24"
        className="w-5 h-5"
        fill={active ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth={active ? 0 : 2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3 3h18v4H3zM3 10h18v4H3zM3 17h18v4H3z" />
      </svg>
    ),
  },
  {
    href: "/scenario",
    label: "What-If",
    icon: (active: boolean) => (
      <svg
        viewBox="0 0 24 24"
        className="w-5 h-5"
        fill={active ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth={active ? 0 : 2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3" strokeWidth={2} stroke="currentColor" fill="none" />
        <circle cx="12" cy="17" r=".5" fill="currentColor" stroke="currentColor" strokeWidth={1} />
      </svg>
    ),
  },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="sm:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-slate-200 safe-area-inset-bottom">
      <div className="flex items-stretch h-16">
        {links.map(({ href, label, icon }) => {
          const isActive = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`flex-1 flex flex-col items-center justify-center gap-0.5 transition-colors ${
                isActive ? "text-blue-700" : "text-slate-400"
              }`}
            >
              {icon(isActive)}
              <span
                className={`text-[10px] font-semibold leading-none ${
                  isActive ? "text-blue-700" : "text-slate-400"
                }`}
              >
                {label}
              </span>
              {isActive && (
                <span className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-blue-600 rounded-b-full" />
              )}
            </Link>
          );
        })}
      </div>
      {/* Safe area spacer for iOS */}
      <div className="h-safe-bottom bg-white" />
    </nav>
  );
}
