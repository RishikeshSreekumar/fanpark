import Link from "next/link";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="bg-gray-900 text-white px-4 py-3 flex items-center gap-6">
        <span className="font-bold text-yellow-400">Admin Panel</span>
        <nav className="flex gap-4 text-sm">
          <Link href="/admin/results" className="hover:text-yellow-300">Results</Link>
          <Link href="/admin/standings" className="hover:text-yellow-300">Standings</Link>
          <Link href="/admin/fixtures" className="hover:text-yellow-300">Fixtures</Link>
          <Link href="/admin/cache" className="hover:text-yellow-300">Cache</Link>
        </nav>
      </div>
      <div className="p-6">{children}</div>
    </div>
  );
}
