"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "My Team" },
  { href: "/fixtures", label: "Fixtures" },
  { href: "/table", label: "Table" },
  { href: "/scenario", label: "What-If" },
];

export function NavLinks() {
  const pathname = usePathname();
  return (
    <nav className="flex items-center gap-1">
      {links.map(({ href, label }) => {
        const isActive = href === "/" ? pathname === "/" : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={`relative px-3.5 py-2 rounded-lg text-sm font-semibold transition-all duration-150 text-blue-200 hover:bg-white/[0.07] hover:text-white hover:-translate-y-px`}
          >
            {label}
            {isActive && (
              <span className="absolute -bottom-[4px] left-1/2 rounded-t-full -translate-x-1/2 w-full h-1 bg-orange-400" />
            )}
          </Link>
        );
      })}
    </nav>
  );
}
