import { useState } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';

export default function HRForm({ companyId, onAdded }) {
  const [form, setForm] = useState({
    name: '',
    designation: '',
    email: '',
    phone: '',
    linkedin: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error('HR name is required');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post(`/companies/${companyId}/hr`, {
        name: form.name.trim(),
        designation: form.designation.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        linkedin: form.linkedin.trim(),
      });
      const created = res.data.data || res.data;
      setForm({ name: '', designation: '', email: '', phone: '', linkedin: '' });
      toast.success('HR contact added!');
      if (onAdded) onAdded(created);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add HR contact');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <input
        type="text"
        required
        placeholder="HR Name *"
        value={form.name}
        onChange={(e) => setForm({ ...form, name: e.target.value })}
        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
      />
      <input
        type="text"
        placeholder="Designation (e.g. Talent Acquisition)"
        value={form.designation}
        onChange={(e) => setForm({ ...form, designation: e.target.value })}
        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <input
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
        />
        <input
          type="text"
          placeholder="Phone"
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
          className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
        />
      </div>
      <input
        type="text"
        placeholder="LinkedIn URL"
        value={form.linkedin}
        onChange={(e) => setForm({ ...form, linkedin: e.target.value })}
        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
      />
      <button
        type="submit"
        disabled={submitting}
        className="w-full py-2 bg-[#B45309] hover:bg-amber-700 disabled:opacity-60 text-white text-xs font-semibold rounded-lg transition cursor-pointer"
      >
        {submitting ? 'Adding...' : '+ Add HR Contact'}
      </button>
    </form>
  );
}