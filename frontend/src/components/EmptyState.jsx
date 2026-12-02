export default function EmptyState({
  title = 'No data found',
  message = 'There are no records to display right now.',
}) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-8 text-center">
      <h3 className="text-base font-bold text-slate-800">{title}</h3>
      <p className="mt-1 text-sm text-slate-500">{message}</p>
    </div>
  );
}