import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center">
      <span className="text-5xl font-extrabold text-[#1E3A8A]">404</span>
      <h1 className="mt-2 text-2xl font-bold text-slate-900">Page Not Found</h1>
      <p className="mt-1 text-sm text-slate-500 max-w-md">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link
        to="/"
        className="mt-6 px-5 py-2.5 bg-[#1E3A8A] hover:bg-blue-800 text-white text-sm font-semibold rounded-lg transition"
      >
        Go Back Home
      </Link>
    </div>
  );
}