import { Link } from 'react-router-dom';
import { formatPackage, formatText } from '../utils/format';

export default function CompanyCard({ company }) {
  const branches = Array.isArray(company.eligibleBranches) ? company.eligibleBranches : [];
  const roles = Array.isArray(company.roles) ? company.roles : [];

  return (
    <Link
      to={`/companies/${company._id}`}
      className="block bg-white rounded-xl border border-slate-200 hover:border-[#1E3A8A] shadow-sm hover:shadow-md transition p-5 space-y-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 line-clamp-1">{company.name}</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {formatText(company.industry)} • {formatText(company.location)}
          </p>
        </div>
        <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-[#1E3A8A] text-xs font-bold shrink-0">
          {formatPackage(company.packageLPA)}
        </span>
      </div>

      {roles.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {roles.slice(0, 3).map((role, idx) => (
            <span
              key={idx}
              className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-medium"
            >
              {role}
            </span>
          ))}
        </div>
      )}

      <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
        <span>
          Min CGPA: <strong className="text-slate-800">{company.minCGPA ?? 0}</strong>
        </span>
        <span
          className={
            company.backlogAllowed ? 'text-emerald-700 font-medium' : 'text-[#B45309] font-medium'
          }
        >
          {company.backlogAllowed ? 'Backlog Allowed' : 'No Backlog'}
        </span>
      </div>

      {branches.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {branches.map((b) => (
            <span
              key={b}
              className="px-2 py-0.5 rounded bg-amber-50 text-[#B45309] text-[11px] font-semibold"
            >
              {b}
            </span>
          ))}
        </div>
      )}
    </Link>
  );
}