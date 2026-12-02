import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { formatText } from '../utils/format';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import ErrorMessage from '../components/ErrorMessage';

export default function HRDirectory() {
  const [hrList, setHrList] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedCompany, setSelectedCompany] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Load companies list for the filter dropdown
  useEffect(() => {
    const loadCompanies = async () => {
      try {
        const res = await api.get('/companies', { params: { limit: 100 } });
        setCompanies(res.data.data || []);
      } catch {
        // Dropdown filter is optional; ignore silent failure
      }
    };
    loadCompanies();
  }, []);

  const fetchHRs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 10 };
      if (search.trim()) params.q = search.trim();
      if (selectedCompany) params.company = selectedCompany;

      const res = await api.get('/hr', { params });
      setHrList(res.data.data || []);
      setTotalPages(res.data.totalPages || 1);
      setTotal(res.data.total || 0);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load HR directory.');
    } finally {
      setLoading(false);
    }
  }, [page, search, selectedCompany]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchHRs();
    }, 300);
    return () => clearTimeout(timer);
  }, [fetchHRs]);

  const handleReset = () => {
    setSearch('');
    setSelectedCompany('');
    setPage(1);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-[#1E3A8A]">HR Contacts Directory</h1>
          <p className="text-sm text-slate-500">
            Verified recruiter contacts across RTU campus hiring partners
          </p>
        </div>
        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-blue-50 text-[#1E3A8A] border border-blue-200 self-start sm:self-center">
          Total Contacts: {total}
        </span>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search HR by name or email..."
          className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
        />

        <select
          value={selectedCompany}
          onChange={(e) => {
            setSelectedCompany(e.target.value);
            setPage(1);
          }}
          className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
        >
          <option value="">All Companies</option>
          {companies.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={handleReset}
          className="px-4 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 text-sm font-medium rounded-lg transition cursor-pointer"
        >
          Reset Filters
        </button>
      </div>

      {/* Content Area */}
      {loading ? (
        <Loader text="Loading HR contacts..." />
      ) : error ? (
        <ErrorMessage message={error} onRetry={fetchHRs} />
      ) : hrList.length === 0 ? (
        <EmptyState
          title="No HR contacts found"
          message="Try clearing your search or selecting a different company."
        />
      ) : (
        <>
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                    <th className="py-3 px-4 font-semibold">HR Name</th>
                    <th className="py-3 px-4 font-semibold">Designation</th>
                    <th className="py-3 px-4 font-semibold">Company</th>
                    <th className="py-3 px-4 font-semibold">Contact Details</th>
                    <th className="py-3 px-4 font-semibold">Profile</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {hrList.map((hr) => (
                    <tr key={hr._id} className="hover:bg-slate-50/80 transition">
                      <td className="py-3.5 px-4 font-bold text-slate-900">{hr.name}</td>
                      <td className="py-3.5 px-4 text-slate-600">{formatText(hr.designation)}</td>
                      <td className="py-3.5 px-4">
                        {hr.company ? (
                          <Link
                            to={`/companies/${hr.company._id}`}
                            className="font-semibold text-[#1E3A8A] hover:underline"
                          >
                            {hr.company.name}
                          </Link>
                        ) : (
                          <span className="text-slate-400">N/A</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 space-y-1">
                        {hr.email && (
                          <div>
                            <a
                              href={`mailto:${hr.email}`}
                              className="text-[#1E3A8A] hover:underline break-all"
                            >
                              ✉ {hr.email}
                            </a>
                          </div>
                        )}
                        {hr.phone && (
                          <div>
                            <a href={`tel:${hr.phone}`} className="text-slate-700 hover:underline">
                              📞 {hr.phone}
                            </a>
                          </div>
                        )}
                        {!hr.email && !hr.phone && (
                          <span className="text-slate-400">Not provided</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        {hr.linkedin ? (
                          <a
                            href={
                              hr.linkedin.startsWith('http')
                                ? hr.linkedin
                                : `https://${hr.linkedin}`
                            }
                            target="_blank"
                            rel="noreferrer"
                            className="inline-block px-3 py-1 rounded-md bg-amber-50 text-[#B45309] border border-amber-200 text-xs font-semibold hover:bg-amber-100 transition"
                          >
                            LinkedIn ↗
                          </a>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-2">
              <p className="text-xs text-slate-500">
                Page <span className="font-semibold text-slate-700">{page}</span> of{' '}
                <span className="font-semibold text-slate-700">{totalPages}</span>
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}