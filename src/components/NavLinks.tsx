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
    <nav className="flex items-center gap-0.5">
      {links.map(({ href, label }) => {
        const isActive = href === "/" ? pathname === "/" : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={`relative px-3 py-1.5 rounded-md text-sm font-medium transition-all duration-150 ${
              isActive
                ? "text-white bg-white/10"
                : "text-blue-200/80 hover:text-white hover:bg-white/[0.06]"
            }`}
          >
            {label}
            {isActive && (
              <span className="absolute -bottom-[7px] left-1/2 -translate-x-1/2 w-4 h-0.5 bg-orange-400 rounded-full" />
            )}
          </Link>
        );
      })}
    </nav>
  );
}
