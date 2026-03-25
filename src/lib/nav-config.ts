// Navigation route groups — single source of truth for desktop + mobile nav

export interface NavChild {
  href: string;
  label: string;
  badge?: string; // e.g. "Soon" for upcoming features
}

export interface NavGroup {
  id: string;
  label: string;
  href: string; // default route (or direct link if no children)
  matchPaths: string[]; // pathname prefixes that belong to this group
  children: NavChild[] | null;
}

export const NAV_GROUPS: NavGroup[] = [
  {
    id: "my-team",
    label: "My Team",
    href: "/",
    matchPaths: ["/"],
    children: null,
  },
  {
    id: "season",
    label: "Season",
    href: "/fixtures",
    matchPaths: ["/fixtures", "/table", "/playoffs", "/stats"],
    children: [
      { href: "/fixtures", label: "Fixtures" },
      { href: "/table", label: "Standings" },
      { href: "/playoffs", label: "Playoffs" },
      { href: "/stats", label: "Stats", badge: "Soon" },
    ],
  },
  {
    id: "tools",
    label: "Tools",
    href: "/scenario",
    matchPaths: ["/scenario", "/calculator"],
    children: [
      { href: "/scenario", label: "What-If" },
      { href: "/calculator", label: "Calculator" },
    ],
  },
];

/** Determine which nav group is active based on the current pathname */
export function getActiveGroup(pathname: string): NavGroup | null {
  // Exact match for home
  if (pathname === "/") return NAV_GROUPS.find((g) => g.id === "my-team") ?? null;

  for (const group of NAV_GROUPS) {
    if (group.id === "my-team") continue; // already handled above
    if (group.matchPaths.some((p) => pathname.startsWith(p))) return group;
  }
  return null;
}
