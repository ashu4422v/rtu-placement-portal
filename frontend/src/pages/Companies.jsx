import { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import FilterBar from '../components/FilterBar';
import CompanyCard from '../components/CompanyCard';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import ErrorMessage from '../components/ErrorMessage';

const INITIAL_FILTERS = {
  search: '',
  branch: '',
  minPackage: '',
  maxCGPA: '',
  backlogAllowed: false,
};

export default function Companies() {
  const [companies, setCompanies] = useState([]);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  };

  const handleReset = () => {
    setFilters(INITIAL_FILTERS);
    setPage(1);
  };

  const fetchCompanies = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 9 };
      if (filters.search.trim()) params.search = filters.search.trim();
      if (filters.branch) params.branch = filters.branch;
      if (filters.minPackage) params.minPackage = filters.minPackage;
      if (filters.maxCGPA) params.maxCGPA = filters.maxCGPA;
      if (filters.backlogAllowed) params.backlogAllowed = 'true';

      const res = await api.get('/companies', { params });
      setCompanies(res.data.data || []);
      setTotalPages(res.data.totalPages || 1);
      setTotal(res.data.total || 0);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load companies.');
    } finally {
      setLoading(false);
    }
  }, [page, filters]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCompanies();
    }, 300);
    return () => clearTimeout(timer);
  }, [fetchCompanies]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-[#1E3A8A]">Campus Recruiters</h1>
          <p className="text-sm text-slate-500">
            Explore eligibility criteria, packages, and hiring history for RTU students
          </p>
        </div>
        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-blue-50 text-[#1E3A8A] border border-blue-200 self-start sm:self-center">
          Showing {companies.length} of {total} Companies
        </span>
      </div>

      <FilterBar filters={filters} onChange={handleFilterChange} onReset={handleReset} />

      {loading ? (
        <Loader text="Loading companies..." />
      ) : error ? (
        <ErrorMessage message={error} onRetry={fetchCompanies} />
      ) : companies.length === 0 ? (
        <EmptyState
          title="No matching companies"
          message="Try relaxing your CGPA, package, or branch filters."
        />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {companies.map((company) => (
              <CompanyCard key={company._id} company={company} />
            ))}
          </div>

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