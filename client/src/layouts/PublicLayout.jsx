import { Link, NavLink, Outlet } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import BrandLogo from '../components/layout/BrandLogo';
import { useAuth } from '../context/AuthContext';

export default function PublicLayout() {
  const { isAuthenticated } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition ${
      isActive ? 'text-amber-600' : 'text-slate-600 hover:text-navy-900'
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <BrandLogo to={isAuthenticated ? '/feed' : '/'} />

          <nav className="hidden md:flex items-center gap-7">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/about" className={navLinkClass}>
              About
            </NavLink>
            <NavLink to="/contact" className={navLinkClass}>
              Contact
            </NavLink>
          </nav>

          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <Link
                to="/feed"
                className="px-4 py-2 rounded-xl bg-navy-900 text-white text-sm font-semibold hover:bg-navy-800 transition"
              >
                Go to Feed
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-navy-900 hover:bg-slate-100 transition"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 rounded-xl bg-navy-900 text-white text-sm font-semibold hover:bg-navy-800 transition shadow-xs"
                >
                  Join Cast Hub
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3">
            <div className="flex flex-col gap-2">
              <NavLink to="/" end onClick={() => setMobileOpen(false)} className="py-1.5 text-sm font-medium text-slate-700">
                Home
              </NavLink>
              <NavLink to="/about" onClick={() => setMobileOpen(false)} className="py-1.5 text-sm font-medium text-slate-700">
                About
              </NavLink>
              <NavLink to="/contact" onClick={() => setMobileOpen(false)} className="py-1.5 text-sm font-medium text-slate-700">
                Contact
              </NavLink>
            </div>
            <div className="pt-2 border-t border-slate-100 flex gap-2">
              {isAuthenticated ? (
                <Link
                  to="/feed"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2.5 rounded-xl bg-navy-900 text-white text-sm font-semibold"
                >
                  Go to Feed
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 text-center py-2.5 rounded-xl border border-slate-200 text-navy-900 text-sm font-semibold"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 text-center py-2.5 rounded-xl bg-navy-900 text-white text-sm font-semibold"
                  >
                    Join Now
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-navy-950 text-slate-400 border-t border-navy-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <BrandLogo dark />
          <div className="flex items-center gap-6 text-sm">
            <Link to="/about" className="hover:text-white transition">About</Link>
            <Link to="/contact" className="hover:text-white transition">Contact</Link>
            <Link to="/register" className="hover:text-white transition">Join Cast Hub</Link>
          </div>
          <p className="text-xs text-slate-500">
            &copy; {new Date().getFullYear()} Cast Hub Sri Lanka. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
