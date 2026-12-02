export default function Footer() {
  return (
    <footer className="bg-white border-t border-slate-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-4 text-center text-sm text-slate-500">
        RTU Placement Intelligence Portal &copy; {new Date().getFullYear()} — Training &amp; Placement Cell, Kota
      </div>
    </footer>
  );
}