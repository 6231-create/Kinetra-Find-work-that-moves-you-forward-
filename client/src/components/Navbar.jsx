import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Bell,
  Menu,
  X,
  LogOut,
  LayoutDashboard,
  Settings,
  ChevronDown,
  ArrowRight,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout, unreadCount, getDashboardPath } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    setMobileOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-semibold transition-all duration-200 lg:px-4 ${
      isActive
        ? 'bg-[#EDE9FE] text-[#1B1524]'
        : 'text-[#645A72] hover:bg-[#EDE9FE]/50 hover:text-[#1B1524]'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-[#EAE4F2] bg-[#FAF9FC]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="group flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1B1524] text-white transition-transform duration-200 group-hover:scale-95">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <circle cx="5" cy="5" r="2.2" fill="#EDE9FE" />
              <circle cx="11.5" cy="5" r="2.2" fill="#FCE7F3" />
              <path
                d="M3 12C4.6 9.3 11.4 9.3 13 12"
                stroke="#FFFFFF"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <span className="font-ui text-lg font-extrabold tracking-tight text-[#1B1524]">
            Kine<span className="font-editorial italic font-semibold">tra</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex lg:gap-1.5">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/jobs" className={navLinkClass}>
            Browse Openings
          </NavLink>
          <NavLink to="/companies" className={navLinkClass}>
            Companies
          </NavLink>
          {user && (
            <NavLink to={getDashboardPath()} className={navLinkClass}>
              Dashboard
            </NavLink>
          )}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {!user ? (
            <>
              <Link
                to="/login"
                className="rounded-full px-4 py-2 text-sm font-semibold text-[#645A72] transition hover:bg-[#EDE9FE]/50 hover:text-[#1B1524]"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="btn-primary inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm"
              >
                Join Platform
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                to="/notifications"
                className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[#EAE4F2] bg-white text-[#1B1524] transition hover:border-[#1B1524]/40"
                title="Notifications"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-[#1B1524] px-1 text-[10px] font-bold text-[#FCE7F3]">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </Link>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMenuOpen((p) => !p)}
                  className="flex items-center gap-2.5 rounded-full border border-[#EAE4F2] bg-white py-1.5 pl-1.5 pr-3.5 text-sm font-semibold text-[#1B1524] transition hover:border-[#1B1524]/40"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1B1524] text-xs font-bold text-white">
                    {user.name?.charAt(0).toUpperCase()}
                  </span>
                  <span className="max-w-24 truncate lg:max-w-28">{user.name?.split(' ')[0]}</span>
                  <span className="hidden rounded-full bg-[#EDE9FE] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#5B21B6] lg:inline-block">
                    {user.role}
                  </span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 text-[#645A72] transition-transform duration-200 ${
                      menuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {menuOpen && (
                  <div
                    onMouseLeave={() => setMenuOpen(false)}
                    className="animate-scale-in absolute right-0 mt-2 w-60 rounded-2xl border border-[#EAE4F2] bg-white py-2 shadow-[0_20px_40px_-15px_rgba(27,21,36,0.16)]"
                  >
                    <div className="mx-3 mb-1.5 rounded-xl bg-[#FAF9FC] px-3.5 py-2.5">
                      <p className="truncate text-xs font-bold text-[#1B1524]">{user.name}</p>
                      <p className="truncate text-xs text-[#645A72]">{user.email}</p>
                    </div>
                    <Link
                      to={getDashboardPath()}
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-[#1B1524] transition hover:bg-[#FAF9FC]"
                    >
                      <LayoutDashboard className="h-4 w-4 text-[#5B21B6]" />
                      Dashboard
                    </Link>
                    {user.role !== 'admin' && (
                      <Link
                        to="/profile"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-[#1B1524] transition hover:bg-[#FAF9FC]"
                      >
                        <User className="h-4 w-4 text-[#BE185D]" />
                        {user.role === 'employer' ? 'Company Profile' : 'My Profile'}
                      </Link>
                    )}
                    <Link
                      to="/settings"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-[#1B1524] transition hover:bg-[#FAF9FC]"
                    >
                      <Settings className="h-4 w-4 text-[#645A72]" />
                      Account Settings
                    </Link>
                    <div className="mx-3 mt-1 border-t border-[#EAE4F2] pt-1">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2.5 rounded-xl px-2 py-2 text-left text-sm font-semibold text-rose-600 transition hover:bg-rose-50"
                      >
                        <LogOut className="h-4 w-4" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((p) => !p)}
          aria-label="Toggle navigation"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-[#EAE4F2] bg-white text-[#1B1524] md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="animate-fade-up border-t border-[#EAE4F2] bg-[#FAF9FC] px-4 py-5 md:hidden">
          <div className="flex flex-col gap-1.5">
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-4 py-2.5 text-sm font-semibold text-[#1B1524] hover:bg-[#EDE9FE]/50"
            >
              Home
            </Link>
            <Link
              to="/jobs"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-4 py-2.5 text-sm font-semibold text-[#1B1524] hover:bg-[#EDE9FE]/50"
            >
              Browse Openings
            </Link>
            <Link
              to="/companies"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-4 py-2.5 text-sm font-semibold text-[#1B1524] hover:bg-[#EDE9FE]/50"
            >
              Companies
            </Link>
            {user ? (
              <>
                <Link
                  to={getDashboardPath()}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-4 py-2.5 text-sm font-semibold text-[#5B21B6] hover:bg-[#EDE9FE]/50"
                >
                  Dashboard ({user.role})
                </Link>
                <Link
                  to="/notifications"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-4 py-2.5 text-sm font-semibold text-[#1B1524] hover:bg-[#EDE9FE]/50"
                >
                  Notifications {unreadCount > 0 ? `(${unreadCount})` : ''}
                </Link>
                <Link
                  to="/settings"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-4 py-2.5 text-sm font-semibold text-[#1B1524] hover:bg-[#EDE9FE]/50"
                >
                  Account Settings
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="mt-1 rounded-xl px-4 py-2.5 text-left text-sm font-semibold text-rose-600 hover:bg-rose-50"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <div className="mt-3 flex gap-2 border-t border-[#EAE4F2] pt-4">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="btn-secondary flex-1 rounded-full py-2.5 text-center text-sm"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="btn-primary flex-1 rounded-full py-2.5 text-center text-sm"
                >
                  Join Platform
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
