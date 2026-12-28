import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom';
import {
  Home,
  Compass,
  Users,
  Clapperboard,
  Bell,
  User,
  LogOut,
  Search,
} from 'lucide-react';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import BrandLogo from '../components/layout/BrandLogo';
import Avatar from '../components/common/Avatar';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../services/api';

export default function MainLayout() {
  const { user, profile, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');

  const { data: unreadCount = 0 } = useQuery({
    queryKey: ['notifications', 'unreadCount'],
    queryFn: async () => {
      try {
        const res = await api.get('/notifications?limit=1');
        return res.data?.meta?.unreadCount || 0;
      } catch {
        return 0;
      }
    },
    refetchInterval: 30000,
    enabled: Boolean(user),
  });

  const handleLogout = async () => {
    await logout();
    toast.info('You have been logged out.');
    navigate('/login');
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchTerm.trim();
    navigate(q ? `/explore?q=${encodeURIComponent(q)}` : '/explore');
  };

  const navItems = [
    { to: '/feed', label: 'Feed', icon: Home },
    { to: '/explore', label: 'Explore', icon: Compass },
    { to: '/connections', label: 'Connections', icon: Users },
    { to: '/casting', label: 'Casting', icon: Clapperboard },
    { to: '/notifications', label: 'Notifications', icon: Bell, badge: unreadCount },
  ];

  const desktopNavClass = ({ isActive }) =>
    `relative flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition ${
      isActive
        ? 'bg-navy-900 text-white'
        : 'text-slate-600 hover:bg-slate-100 hover:text-navy-900'
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 pb-16 md:pb-0">
      {/* Desktop & Mobile Top Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <BrandLogo to="/feed" />
            <form onSubmit={handleSearch} className="hidden lg:block relative w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search talent, castings..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-100 border border-transparent text-sm focus:bg-white focus:border-slate-300 focus:outline-none transition"
              />
            </form>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <NavLink key={item.to} to={item.to} className={desktopNavClass}>
                <item.icon className="w-4 h-4" />
                <span>{item.label}</span>
                {item.badge > 0 && (
                  <span className="ml-0.5 px-1.5 py-0.2 rounded-full bg-amber-500 text-navy-950 text-[10px] font-bold">
                    {item.badge > 99 ? '99+' : item.badge}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Right User Actions */}
          <div className="flex items-center gap-2">
            <Link
              to="/profile"
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl hover:bg-slate-100 transition"
              title="My Profile"
            >
              <Avatar src={profile?.profilePicture?.url} name={user?.fullName} size="sm" />
              <span className="hidden xl:block text-sm font-semibold text-navy-900 max-w-[120px] truncate">
                {user?.fullName}
              </span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition"
              title="Logout"
              aria-label="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        <Outlet />
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-slate-200 px-2 py-1.5">
        <div className="grid grid-cols-6 gap-1">
          {[...navItems, { to: '/profile', label: 'Profile', icon: User }].map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `relative flex flex-col items-center justify-center py-1 rounded-xl text-[10px] font-medium transition ${
                  isActive ? 'text-navy-900 bg-slate-100 font-semibold' : 'text-slate-500'
                }`
              }
            >
              <item.icon className="w-5 h-5" />
              <span className="mt-0.5 truncate">{item.label}</span>
              {item.badge > 0 && (
                <span className="absolute top-0.5 right-2 w-4 h-4 rounded-full bg-amber-500 text-navy-950 text-[9px] font-bold flex items-center justify-center">
                  {item.badge > 9 ? '9+' : item.badge}
                </span>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
