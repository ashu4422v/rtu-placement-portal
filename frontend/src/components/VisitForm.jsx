import { useState } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';

export default function VisitForm({ companyId, onAdded }) {
  const [form, setForm] = useState({
    year: new Date().getFullYear(),
    studentsSelected: '',
    highestPackageLPA: '',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.year) {
      toast.error('Visit year is required');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        year: Number(form.year),
        studentsSelected: Number(form.studentsSelected) || 0,
        highestPackageLPA: form.highestPackageLPA
          ? Number(form.highestPackageLPA)
          : undefined,
        notes: form.notes.trim(),
      };
      const res = await api.post(`/companies/${companyId}/visits`, payload);
      const created = res.data.data || res.data;
      setForm({
        year: new Date().getFullYear(),
        studentsSelected: '',
        highestPackageLPA: '',
        notes: '',
      });
      toast.success('Campus visit recorded!');
      if (onAdded) onAdded(created);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add visit record');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="grid grid-cols-3 gap-2">
        <input
          type="number"
          required
          placeholder="Year *"
          value={form.year}
          onChange={(e) => setForm({ ...form, year: e.target.value })}
          className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
        />
        <input
          type="number"
          placeholder="Selected"
          value={form.studentsSelected}
          onChange={(e) => setForm({ ...form, studentsSelected: e.target.value })}
          className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
        />
        <input
          type="number"
          step="0.1"
          placeholder="Max LPA"
          value={form.highestPackageLPA}
          onChange={(e) => setForm({ ...form, highestPackageLPA: e.target.value })}
          className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
        />
      </div>
      <input
        type="text"
        placeholder="Drive notes (e.g. Virtual + On-campus)"
        value={form.notes}
        onChange={(e) => setForm({ ...form, notes: e.target.value })}
        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
      />
      <button
        type="submit"
        disabled={submitting}
        className="w-full py-2 bg-[#B45309] hover:bg-amber-700 disabled:opacity-60 text-white text-xs font-semibold rounded-lg transition cursor-pointer"
      >
        {submitting ? 'Saving...' : '+ Add Visit Record'}
      </button>
    </form>
  );
}