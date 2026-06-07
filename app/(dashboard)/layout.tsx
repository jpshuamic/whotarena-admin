import Link from 'next/link';

const nav = [
  { href: '/', label: 'Dashboard' },
  { href: '/players', label: 'Players' },
  { href: '/games', label: 'Games' },
  { href: '/bots', label: 'Bots' },
  { href: '/finance', label: 'Finance' },
  { href: '/tournaments', label: 'Tournaments' },
  { href: '/promotions', label: 'Promotions' },
  { href: '/leaderboard', label: 'Leaderboard' },
  { href: '/analytics', label: 'Analytics' },
  { href: '/support', label: 'Support' },
  { href: '/content', label: 'Content' },
  { href: '/settings', label: 'Settings' },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen">
      <aside className="w-56 bg-[#1A2B3C] p-4">
        <p className="font-bold text-[#FFD700] mb-6">WhotArena</p>
        <nav className="flex flex-col gap-2 text-sm">
          {nav.map((item) => (
            <Link key={item.href} href={item.href} className="hover:text-[#1E90FF]">
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>
      <main className="flex-1">{children}</main>
    </div>
  );
}
