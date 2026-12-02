import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    toast.success('Logged out successfully');
    navigate('/login');
  };

  const navLinkClass = ({ isActive }) =>
    `px-3 py-2 rounded-md text-sm font-medium transition ${
      isActive
        ? 'bg-blue-800 text-white'
        : 'text-blue-100 hover:bg-blue-800 hover:text-white'
    }`;

  return (
    <nav className="bg-[#1E3A8A] text-white shadow-md sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to={user ? '/' : '/login'} className="flex items-center gap-2 font-bold text-lg tracking-tight">
            <span className="bg-[#B45309] text-white px-2 py-0.5 rounded text-sm">RTU</span>
            <span>Placement Portal</span>
          </Link>

          {/* Desktop Links */}
          {user && (
            <div className="hidden md:flex items-center space-x-2">
              <NavLink to="/" end className={navLinkClass}>
                Companies
              </NavLink>
              <NavLink to="/hr" className={navLinkClass}>
                HR Directory
              </NavLink>
              <NavLink to="/stats" className={navLinkClass}>
                Stats
              </NavLink>
              {isAdmin && (
                <NavLink
                  to="/admin"
                  className={({ isActive }) =>
                    `px-3 py-2 rounded-md text-sm font-medium transition ${
                      isActive
                        ? 'bg-[#B45309] text-white'
                        : 'bg-amber-700/80 text-white hover:bg-[#B45309]'
                    }`
                  }
                >
                  Admin
                </NavLink>
              )}
            </div>
          )}

          {/* Desktop User Info & Logout */}
          <div className="hidden md:flex items-center gap-4">
            {user ? (
              <>
                <span className="text-sm text-blue-100">
                  Hi, <strong className="text-white">{user.name}</strong>
                </span>
                <button
                  onClick={handleLogout}
                  className="bg-white text-[#1E3A8A] hover:bg-blue-50 px-3 py-1.5 rounded-md text-sm font-semibold transition cursor-pointer"
                >
                  Logout
                </button>
              </>
            ) : (
              <div className="flex gap-2">
                <Link
                  to="/login"
                  className="text-blue-100 hover:text-white px-3 py-1.5 text-sm font-medium"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="bg-[#B45309] hover:bg-amber-700 text-white px-3 py-1.5 rounded-md text-sm font-medium"
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Hamburger Button */}
          <div className="md:hidden">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Toggle Menu"
              className="p-2 rounded-md text-blue-100 hover:text-white hover:bg-blue-800 focus:outline-none"
            >
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {menuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {menuOpen && (
        <div className="md:hidden bg-blue-900 px-4 pt-2 pb-4 space-y-2 border-t border-blue-800">
          {user ? (
            <>
              <div className="text-xs text-blue-200 pb-2 border-b border-blue-800">
                Signed in as <strong className="text-white">{user.name}</strong> ({user.role})
              </div>
              <NavLink to="/" end onClick={() => setMenuOpen(false)} className="block px-3 py-2 rounded text-white hover:bg-blue-800">
                Companies
              </NavLink>
              <NavLink to="/hr" onClick={() => setMenuOpen(false)} className="block px-3 py-2 rounded text-white hover:bg-blue-800">
                HR Directory
              </NavLink>
              <NavLink to="/stats" onClick={() => setMenuOpen(false)} className="block px-3 py-2 rounded text-white hover:bg-blue-800">
                Stats
              </NavLink>
              {isAdmin && (
                <NavLink to="/admin" onClick={() => setMenuOpen(false)} className="block px-3 py-2 rounded bg-[#B45309] text-white font-medium">
                  Admin Panel
                </NavLink>
              )}
              <button
                onClick={handleLogout}
                className="w-full text-left px-3 py-2 rounded text-red-200 hover:bg-blue-800 font-medium"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={() => setMenuOpen(false)} className="block px-3 py-2 rounded text-white hover:bg-blue-800">
                Login
              </Link>
              <Link to="/register" onClick={() => setMenuOpen(false)} className="block px-3 py-2 rounded bg-[#B45309] text-white">
                Register
              </Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}