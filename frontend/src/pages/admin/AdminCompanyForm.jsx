import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import Loader from '../components/Loader';
import toast from 'react-hot-toast';

const ALL_BRANCHES = ['CSE', 'IT', 'ECE', 'EE', 'ME', 'CE', 'EIC', 'PE'];

export default function CompanyForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: '',
    industry: '',
    website: '',
    location: '',
    description: '',
    packageLPA: '',
    minCGPA: '',
    backlogAllowed: false,
    eligibleBranches: ['CSE', 'IT', 'ECE'],
    rolesText: '',
    roundsText: '',
    lastVisitYear: new Date().getFullYear(),
  });

  // Related HR & Visits (available in Edit mode)
  const [hrList, setHrList] = useState([]);
  const [visits, setVisits] = useState([]);

  const [hrForm, setHrForm] = useState({
    name: '',
    designation: '',
    email: '',
    phone: '',
    linkedin: '',
  });
  const [addingHr, setAddingHr] = useState(false);

  const [visitForm, setVisitForm] = useState({
    year: new Date().getFullYear(),
    studentsSelected: '',
    highestPackageLPA: '',
    notes: '',
  });
  const [addingVisit, setAddingVisit] = useState(false);

  const loadCompanyDetails = useCallback(async () => {
    if (!isEdit) return;
    setLoading(true);
    try {
      const res = await api.get(`/companies/${id}`);
      const data = res.data.data || res.data;
      setForm({
        name: data.name || '',
        industry: data.industry || '',
        website: data.website || '',
        location: data.location || '',
        description: data.description || '',
        packageLPA: data.packageLPA ?? '',
        minCGPA: data.minCGPA ?? '',
        backlogAllowed: Boolean(data.backlogAllowed),
        eligibleBranches: Array.isArray(data.eligibleBranches) ? data.eligibleBranches : [],
        rolesText: Array.isArray(data.roles) ? data.roles.join(', ') : '',
        roundsText: Array.isArray(data.selectionRounds) ? data.selectionRounds.join(', ') : '',
        lastVisitYear: data.lastVisitYear || '',
      });
      setHrList(Array.isArray(data.hr) ? data.hr : []);
      setVisits(Array.isArray(data.visits) ? data.visits : []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load company');
      navigate('/admin');
    } finally {
      setLoading(false);
    }
  }, [id, isEdit, navigate]);

  useEffect(() => {
    loadCompanyDetails();
  }, [loadCompanyDetails]);

  const toggleBranch = (branch) => {
    setForm((prev) => ({
      ...prev,
      eligibleBranches: prev.eligibleBranches.includes(branch)
        ? prev.eligibleBranches.filter((b) => b !== branch)
        : [...prev.eligibleBranches, branch],
    }));
  };

  const handleSaveCompany = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.packageLPA) {
      toast.error('Company name and Package (LPA) are required');
      return;
    }

    const payload = {
      name: form.name.trim(),
      industry: form.industry.trim(),
      website: form.website.trim(),
      location: form.location.trim(),
      description: form.description.trim(),
      packageLPA: Number(form.packageLPA),
      minCGPA: form.minCGPA === '' ? 0 : Number(form.minCGPA),
      backlogAllowed: Boolean(form.backlogAllowed),
      eligibleBranches: form.eligibleBranches,
      roles: form.rolesText
        .split(',')
        .map((r) => r.trim())
        .filter(Boolean),
      selectionRounds: form.roundsText
        .split(',')
        .map((r) => r.trim())
        .filter(Boolean),
      lastVisitYear: form.lastVisitYear ? Number(form.lastVisitYear) : undefined,
    };

    setSaving(true);
    try {
      if (isEdit) {
        await api.put(`/companies/${id}`, payload);
        toast.success('Company updated successfully!');
      } else {
        const res = await api.post('/companies', payload);
        const created = res.data.data || res.data;
        toast.success('Company created! You can now add HR contacts & visit records below.');
        navigate(`/admin/companies/${created._id}/edit`, { replace: true });
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save company');
    } finally {
      setSaving(false);
    }
  };

  const handleAddHR = async (e) => {
    e.preventDefault();
    if (!hrForm.name.trim()) {
      toast.error('HR name is required');
      return;
    }
    setAddingHr(true);
    try {
      const res = await api.post(`/companies/${id}/hr`, hrForm);
      const newHr = res.data.data || res.data;
      setHrList((prev) => [newHr, ...prev]);
      setHrForm({ name: '', designation: '', email: '', phone: '', linkedin: '' });
      toast.success('HR contact added!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add HR contact');
    } finally {
      setAddingHr(false);
    }
  };

  const handleDeleteHR = async (hrId) => {
    try {
      await api.delete(`/hr/${hrId}`);
      setHrList((prev) => prev.filter((item) => item._id !== hrId));
      toast.success('HR contact removed');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete HR');
    }
  };

  const handleAddVisit = async (e) => {
    e.preventDefault();
    if (!visitForm.year) {
      toast.error('Visit year is required');
      return;
    }
    setAddingVisit(true);
    try {
      const payload = {
        year: Number(visitForm.year),
        studentsSelected: Number(visitForm.studentsSelected) || 0,
        highestPackageLPA: visitForm.highestPackageLPA
          ? Number(visitForm.highestPackageLPA)
          : undefined,
        notes: visitForm.notes.trim(),
      };
      const res = await api.post(`/companies/${id}/visits`, payload);
      const newVisit = res.data.data || res.data;
      setVisits((prev) => [newVisit, ...prev].sort((a, b) => b.year - a.year));
      setVisitForm({
        year: new Date().getFullYear(),
        studentsSelected: '',
        highestPackageLPA: '',
        notes: '',
      });
      toast.success('Campus visit recorded!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add visit record');
    } finally {
      setAddingVisit(false);
    }
  };

  const handleDeleteVisit = async (visitId) => {
    try {
      await api.delete(`/visits/${visitId}`);
      setVisits((prev) => prev.filter((item) => item._id !== visitId));
      toast.success('Visit record deleted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete visit');
    }
  };

  if (loading) return <Loader text="Loading company form..." />;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
      {/* Navigation */}
      <div className="flex items-center justify-between">
        <Link to="/admin" className="text-sm font-medium text-[#1E3A8A] hover:underline">
          &larr; Back to Admin Dashboard
        </Link>
        {isEdit && (
          <Link
            to={`/companies/${id}`}
            className="text-sm font-medium text-[#B45309] hover:underline"
          >
            View Public Page &rarr;
          </Link>
        )}
      </div>

      {/* Main Company Form */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <h1 className="text-xl font-bold text-[#1E3A8A]">
          {isEdit ? `Edit Company: ${form.name}` : 'Add New Recruiter Company'}
        </h1>

        <form onSubmit={handleSaveCompany} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700">Company Name *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Infosys Ltd."
                className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">Industry</label>
              <input
                type="text"
                value={form.industry}
                onChange={(e) => setForm({ ...form, industry: e.target.value })}
                placeholder="e.g. IT / Software, Core Mechanical"
                className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">Package (LPA) *</label>
              <input
                type="number"
                step="0.1"
                required
                value={form.packageLPA}
                onChange={(e) => setForm({ ...form, packageLPA: e.target.value })}
                placeholder="e.g. 6.5"
                className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">Minimum CGPA</label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="10"
                value={form.minCGPA}
                onChange={(e) => setForm({ ...form, minCGPA: e.target.value })}
                placeholder="e.g. 7.0"
                className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">Location</label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="e.g. Jaipur / Bengaluru"
                className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">Website URL</label>
              <input
                type="text"
                value={form.website}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
                placeholder="https://company.com"
                className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">About Company</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Brief overview of company profile and work culture..."
              className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700">
                Roles Offered (comma separated)
              </label>
              <input
                type="text"
                value={form.rolesText}
                onChange={(e) => setForm({ ...form, rolesText: e.target.value })}
                placeholder="SDE-1, System Engineer, Analyst"
                className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">
                Selection Rounds (comma separated)
              </label>
              <input
                type="text"
                value={form.roundsText}
                onChange={(e) => setForm({ ...form, roundsText: e.target.value })}
                placeholder="Aptitude Test, Technical Interview, HR"
                className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
          </div>

          <div>
            <span className="block text-sm font-medium text-slate-700 mb-2">Eligible Branches</span>
            <div className="flex flex-wrap gap-2">
              {ALL_BRANCHES.map((branch) => {
                const active = form.eligibleBranches.includes(branch);
                return (
                  <button
                    key={branch}
                    type="button"
                    onClick={() => toggleBranch(branch)}
                    className={`px-3 py-1 rounded-md text-xs font-semibold border transition cursor-pointer ${
                      active
                        ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]'
                        : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    {branch}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-6 pt-1">
            <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.backlogAllowed}
                onChange={(e) => setForm({ ...form, backlogAllowed: e.target.checked })}
                className="rounded border-slate-300 text-[#1E3A8A]"
              />
              Active Backlog Allowed
            </label>

            <div className="flex items-center gap-2">
              <label className="text-sm text-slate-700">Last Visit Year:</label>
              <input
                type="number"
                value={form.lastVisitYear}
                onChange={(e) => setForm({ ...form, lastVisitYear: e.target.value })}
                className="w-24 px-2.5 py-1 border border-slate-300 rounded-lg text-sm"
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 bg-[#1E3A8A] hover:bg-blue-800 disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition cursor-pointer"
            >
              {saving ? 'Saving...' : isEdit ? 'Update Company Details' : 'Create Company'}
            </button>
          </div>
        </form>
      </div>

      {/* HR Contacts & Visit History Management (Only in Edit Mode) */}
      {isEdit && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Manage HR Contacts */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#1E3A8A]">Manage HR Contacts</h2>

            <form onSubmit={handleAddHR} className="space-y-3 border-b border-slate-100 pb-4">
              <input
                type="text"
                required
                placeholder="HR Name *"
                value={hrForm.name}
                onChange={(e) => setHrForm({ ...hrForm, name: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
              <input
                type="text"
                placeholder="Designation (e.g. Talent Acquisition)"
                value={hrForm.designation}
                onChange={(e) => setHrForm({ ...hrForm, designation: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="email"
                  placeholder="Email"
                  value={hrForm.email}
                  onChange={(e) => setHrForm({ ...hrForm, email: e.target.value })}
                  className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
                <input
                  type="text"
                  placeholder="Phone"
                  value={hrForm.phone}
                  onChange={(e) => setHrForm({ ...hrForm, phone: e.target.value })}
                  className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <input
                type="text"
                placeholder="LinkedIn URL"
                value={hrForm.linkedin}
                onChange={(e) => setHrForm({ ...hrForm, linkedin: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
              <button
                type="submit"
                disabled={addingHr}
                className="w-full py-2 bg-[#B45309] hover:bg-amber-700 text-white text-xs font-semibold rounded-lg transition cursor-pointer"
              >
                {addingHr ? 'Adding...' : '+ Add HR Contact'}
              </button>
            </form>

            <div className="space-y-2">
              {hrList.length === 0 ? (
                <p className="text-xs text-slate-500">No HR contacts added yet.</p>
              ) : (
                hrList.map((hr) => (
                  <div
                    key={hr._id}
                    className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs"
                  >
                    <div>
                      <p className="font-bold text-slate-800">{hr.name}</p>
                      <p className="text-slate-500">{hr.email || hr.phone || hr.designation}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteHR(hr._id)}
                      className="text-red-600 hover:underline font-semibold cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Manage Visit History */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#1E3A8A]">Manage Campus Visits</h2>

            <form onSubmit={handleAddVisit} className="space-y-3 border-b border-slate-100 pb-4">
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="number"
                  required
                  placeholder="Year *"
                  value={visitForm.year}
                  onChange={(e) => setVisitForm({ ...visitForm, year: e.target.value })}
                  className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
                <input
                  type="number"
                  placeholder="Selected"
                  value={visitForm.studentsSelected}
                  onChange={(e) =>
                    setVisitForm({ ...visitForm, studentsSelected: e.target.value })
                  }
                  className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
                <input
                  type="number"
                  step="0.1"
                  placeholder="Max LPA"
                  value={visitForm.highestPackageLPA}
                  onChange={(e) =>
                    setVisitForm({ ...visitForm, highestPackageLPA: e.target.value })
                  }
                  className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <input
                type="text"
                placeholder="Drive notes (e.g. Virtual + On-campus)"
                value={visitForm.notes}
                onChange={(e) => setVisitForm({ ...visitForm, notes: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
              <button
                type="submit"
                disabled={addingVisit}
                className="w-full py-2 bg-[#B45309] hover:bg-amber-700 text-white text-xs font-semibold rounded-lg transition cursor-pointer"
              >
                {addingVisit ? 'Saving...' : '+ Add Visit Record'}
              </button>
            </form>

            <div className="space-y-2">
              {visits.length === 0 ? (
                <p className="text-xs text-slate-500">No campus visits recorded yet.</p>
              ) : (
                visits.map((v) => (
                  <div
                    key={v._id}
                    className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs"
                  >
                    <div>
                      <p className="font-bold text-slate-800">
                        Year {v.year} — {v.studentsSelected} Selected
                      </p>
                      <p className="text-slate-500">{v.notes || 'Campus recruitment drive'}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteVisit(v._id)}
                      className="text-red-600 hover:underline font-semibold cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}