const BRANCHES = ['CSE', 'IT', 'ECE', 'EE', 'ME', 'CE', 'EIC', 'PE'];

export default function FilterBar({ filters, onChange, onReset }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {/* Search Input */}
        <input
          type="text"
          value={filters.search}
          onChange={(e) => onChange('search', e.target.value)}
          placeholder="Search company, role, industry..."
          className="lg:col-span-2 px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
        />

        {/* Branch Dropdown */}
        <select
          value={filters.branch}
          onChange={(e) => onChange('branch', e.target.value)}
          className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
        >
          <option value="">All Branches</option>
          {BRANCHES.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>

        {/* Min Package (LPA) */}
        <input
          type="number"
          step="0.5"
          min="0"
          value={filters.minPackage}
          onChange={(e) => onChange('minPackage', e.target.value)}
          placeholder="Min Package (LPA)"
          className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
        />

        {/* Student CGPA */}
        <input
          type="number"
          step="0.1"
          min="0"
          max="10"
          value={filters.maxCGPA}
          onChange={(e) => onChange('maxCGPA', e.target.value)}
          placeholder="Your CGPA (e.g. 7.5)"
          className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={filters.backlogAllowed}
            onChange={(e) => onChange('backlogAllowed', e.target.checked)}
            className="rounded border-slate-300 text-[#1E3A8A]"
          />
          Show only companies allowing active backlogs
        </label>

        <button
          type="button"
          onClick={onReset}
          className="px-3.5 py-1.5 text-xs font-semibold text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 transition cursor-pointer"
        >
          Reset Filters
        </button>
      </div>
    </div>
  );
}