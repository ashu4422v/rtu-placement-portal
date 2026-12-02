import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { formatPackage } from '../utils/format';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';

export default function Stats() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchStats = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/stats/summary');
      setStats(res.data.data || res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load placement statistics.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  if (loading) return <Loader text="Loading placement analytics..." />;
  if (error) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8">
        <ErrorMessage message={error} onRetry={fetchStats} />
      </div>
    );
  }

  const totalCompanies = stats?.totalCompanies ?? 0;
  const totalHRs = stats?.totalHRs ?? 0;
  const totalVisits = stats?.totalVisits ?? 0;
  const topCompanies = Array.isArray(stats?.topCompanies) ? stats.topCompanies : [];
  const yearWise = Array.isArray(stats?.yearWise) ? stats.yearWise : [];

  const maxPackage = topCompanies.reduce(
    (max, item) => Math.max(max, Number(item.packageLPA) || 0),
    1
  );
  const maxSelected = yearWise.reduce(
    (max, item) => Math.max(max, Number(item.studentsSelected) || 0),
    1
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-[#1E3A8A]">Placement Statistics &amp; Insights</h1>
        <p className="text-sm text-slate-500">
          Overview of campus recruitment drives, packages, and hiring trends at RTU
        </p>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Registered Companies
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-[#1E3A8A]">{totalCompanies}</span>
            <Link to="/" className="text-xs font-medium text-[#B45309] hover:underline">
              View All &rarr;
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Verified HR Contacts
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-[#1E3A8A]">{totalHRs}</span>
            <Link to="/hr" className="text-xs font-medium text-[#B45309] hover:underline">
              Directory &rarr;
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Campus Drives Recorded
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-[#1E3A8A]">{totalVisits}</span>
            <span className="text-xs text-slate-400">Across all years</span>
          </div>
        </div>
      </div>

      {/* Charts & Breakdown Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Packages Card */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
          <h2 className="text-lg font-bold text-[#1E3A8A]">Top Packages Offered</h2>
          <p className="text-xs text-slate-500 mt-0.5">Highest CTC packages among listed recruiters</p>

          {topCompanies.length > 0 ? (
            <div className="mt-5 space-y-4">
              {topCompanies.map((comp) => {
                const pkg = Number(comp.packageLPA) || 0;
                const widthPercent = Math.max(8, Math.round((pkg / maxPackage) * 100));
                return (
                  <div key={comp._id || comp.name} className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <Link
                        to={`/companies/${comp._id}`}
                        className="font-semibold text-slate-800 hover:text-[#1E3A8A] hover:underline truncate pr-2"
                      >
                        {comp.name}
                      </Link>
                      <span className="font-bold text-[#1E3A8A] shrink-0">
                        {formatPackage(pkg)}
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#1E3A8A] rounded-full transition-all duration-500"
                        style={{ width: `${widthPercent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="mt-4 text-sm text-slate-500">No company package records available yet.</p>
          )}
        </div>

        {/* Year-Wise Selection Trend */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
          <h2 className="text-lg font-bold text-[#1E3A8A]">Year-Wise Selections</h2>
          <p className="text-xs text-slate-500 mt-0.5">Total students placed per recruitment year</p>

          {yearWise.length > 0 ? (
            <div className="mt-5 space-y-4">
              {yearWise.map((item) => {
                const count = Number(item.studentsSelected) || 0;
                const widthPercent = Math.max(8, Math.round((count / maxSelected) * 100));
                return (
                  <div key={item.year} className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="font-bold text-slate-800">Batch {item.year}</span>
                      <span className="font-semibold text-[#B45309]">
                        {count} {count === 1 ? 'Student' : 'Students'}
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#B45309] rounded-full transition-all duration-500"
                        style={{ width: `${widthPercent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="mt-4 text-sm text-slate-500">No year-wise visit data recorded yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}