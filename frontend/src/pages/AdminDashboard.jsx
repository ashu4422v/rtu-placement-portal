import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { formatPackage, formatText } from '../utils/format';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import ErrorMessage from '../components/ErrorMessage';
import toast from 'react-hot-toast';

export default function AdminDashboard() {
  const [companies, setCompanies] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  const fetchCompanies = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { limit: 100 };
      if (search.trim()) params.search = search.trim();
      const res = await api.get('/companies', { params });
      setCompanies(res.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load companies.');
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCompanies();
    }, 300);
    return () => clearTimeout(timer);
  }, [fetchCompanies]);

  const handleDelete = async (id, name) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${name}"? This will also delete its HR contacts and visit records.`
    );
    if (!confirmed) return;

    setDeletingId(id);
    try {
      await api.delete(`/companies/${id}`);
      toast.success(`${name} deleted successfully`);
      setCompanies((prev) => prev.filter((c) => c._id !== id));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete company');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1E3A8A]">Admin Control Panel</h1>
          <p className="text-sm text-slate-500">
            Manage companies, eligibility rules, HR contacts, and campus visit records
          </p>
        </div>

        <Link
          to="/admin/companies/new"
          className="self-start sm:self-center px-4 py-2.5 bg-[#B45309] hover:bg-amber-700 text-white text-sm font-semibold rounded-lg shadow-sm transition"
        >
          + Add New Company
        </Link>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search companies by name, industry, or role..."
          className="w-full sm:w-96 px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
        />
      </div>

      {/* Companies Management Table */}
      {loading ? (
        <Loader text="Loading admin records..." />
      ) : error ? (
        <ErrorMessage message={error} onRetry={fetchCompanies} />
      ) : companies.length === 0 ? (
        <EmptyState
          title="No companies found"
          message="Click '+ Add New Company' to add your first recruiter record."
        />
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <th className="py-3 px-4 font-semibold">Company</th>
                  <th className="py-3 px-4 font-semibold">Industry</th>
                  <th className="py-3 px-4 font-semibold">Package</th>
                  <th className="py-3 px-4 font-semibold">Min CGPA</th>
                  <th className="py-3 px-4 font-semibold">Last Visit</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {companies.map((comp) => (
                  <tr key={comp._id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3.5 px-4">
                      <Link
                        to={`/companies/${comp._id}`}
                        className="font-bold text-slate-900 hover:text-[#1E3A8A] hover:underline"
                      >
                        {comp.name}
                      </Link>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">{formatText(comp.industry)}</td>
                    <td className="py-3.5 px-4 font-semibold text-[#1E3A8A]">
                      {formatPackage(comp.packageLPA)}
                    </td>
                    <td className="py-3.5 px-4 text-slate-700">{comp.minCGPA ?? 0}</td>
                    <td className="py-3.5 px-4 text-slate-600">{comp.lastVisitYear || '—'}</td>
                    <td className="py-3.5 px-4 text-right space-x-2 whitespace-nowrap">
                      <Link
                        to={`/admin/companies/${comp._id}/edit`}
                        className="inline-block px-3 py-1.5 rounded-md bg-blue-50 text-[#1E3A8A] border border-blue-200 text-xs font-semibold hover:bg-blue-100 transition"
                      >
                        Edit / Manage HR &amp; Visits
                      </Link>
                      <button
                        type="button"
                        disabled={deletingId === comp._id}
                        onClick={() => handleDelete(comp._id, comp.name)}
                        className="px-3 py-1.5 rounded-md bg-red-50 text-red-700 border border-red-200 text-xs font-semibold hover:bg-red-100 disabled:opacity-50 transition cursor-pointer"
                      >
                        {deletingId === comp._id ? 'Deleting...' : 'Delete'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}