export default function StatsPage() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Season Stats</h1>
        <p className="text-slate-500 text-xs sm:text-sm mt-0.5">
          Player and team performance stats
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-12 text-center">
          <div className="text-4xl mb-3">📊</div>
          <h2 className="text-lg font-bold text-slate-800 mb-1">Coming Soon</h2>
          <p className="text-slate-400 text-sm max-w-xs mx-auto">
            Season stats with top run scorers, wicket takers, strike rates, and more will be available here.
          </p>
        </div>
      </div>
    </div>
  );
}
