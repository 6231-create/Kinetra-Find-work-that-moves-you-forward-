import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  User,
  FileText,
  Briefcase,
  Building2,
  PlusCircle,
  Users,
  Bell,
  Settings,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ROLE_MENUS = {
  candidate: [
    { to: '/candidate/dashboard', label: 'Overview', icon: LayoutDashboard },
    { to: '/candidate/profile', label: 'Profile & Resume', icon: User },
    { to: '/candidate/applications', label: 'My Applications', icon: FileText },
    { to: '/jobs', label: 'Browse Openings', icon: Briefcase },
    { to: '/notifications', label: 'Notifications', icon: Bell },
    { to: '/settings', label: 'Account Settings', icon: Settings },
  ],
  employer: [
    { to: '/employer/dashboard', label: 'Overview', icon: LayoutDashboard },
    { to: '/employer/company', label: 'Company Profile', icon: Building2 },
    { to: '/employer/jobs/new', label: 'Post New Opening', icon: PlusCircle },
    { to: '/employer/applicants', label: 'Manage Applicants', icon: Users },
    { to: '/notifications', label: 'Notifications', icon: Bell },
    { to: '/settings', label: 'Account Settings', icon: Settings },
  ],
  admin: [
    { to: '/admin/dashboard', label: 'Admin Console', icon: ShieldCheck },
    { to: '/jobs', label: 'Public Listings', icon: Briefcase },
    { to: '/companies', label: 'Companies', icon: Building2 },
    { to: '/notifications', label: 'Notifications', icon: Bell },
    { to: '/settings', label: 'Account Settings', icon: Settings },
  ],
};

export default function DashboardLayout({ title, subtitle, actions, children }) {
  const { user, unreadCount } = useAuth();
  const menuItems = ROLE_MENUS[user?.role] || [];

  return (
    <div className="min-h-[calc(100vh-64px)] bg-[#FAF9FC]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <aside className="lg:col-span-3">
            <div className="sticky top-24 overflow-hidden rounded-[20px] border border-[#EAE4F2] bg-white">
              <div className="border-b border-[#EAE4F2] bg-gradient-to-br from-[#EDE9FE]/70 via-white to-[#FCE7F3]/50 p-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#1B1524] text-base font-extrabold text-white">
                    {user?.name?.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <span className="inline-block rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#5B21B6] border border-[#EAE4F2]">
                      {user?.role}
                    </span>
                    <p className="mt-1 truncate text-sm font-extrabold text-[#1B1524]">
                      {user?.name}
                    </p>
                    <p className="truncate text-xs text-[#645A72]">{user?.email}</p>
                  </div>
                </div>
              </div>

              <nav className="flex flex-row flex-wrap gap-1.5 p-3 lg:flex-col">
                {menuItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      className={({ isActive }) =>
                        `flex shrink-0 items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all ${
                          isActive
                            ? 'bg-[#1B1524] text-white'
                            : 'text-[#645A72] hover:bg-[#FAF9FC] hover:text-[#1B1524]'
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <span className="flex items-center gap-2.5">
                            <Icon
                              className={`h-4 w-4 ${
                                isActive ? 'text-[#EDE9FE]' : 'text-[#5B21B6]'
                              }`}
                            />
                            {item.label}
                          </span>
                          {item.to === '/notifications' && unreadCount > 0 && (
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                isActive
                                  ? 'bg-[#FCE7F3] text-[#1B1524]'
                                  : 'bg-[#1B1524] text-white'
                              }`}
                            >
                              {unreadCount}
                            </span>
                          )}
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </nav>
            </div>
          </aside>

          <main className="lg:col-span-9">
            <div className="mb-6 flex flex-col justify-between gap-4 rounded-[20px] border border-[#EAE4F2] bg-white p-6 sm:flex-row sm:items-center">
              <div>
                <h1 className="font-editorial text-2xl font-bold text-[#1B1524] sm:text-3xl">
                  {title}
                </h1>
                {subtitle && <p className="mt-1 text-sm text-[#645A72]">{subtitle}</p>}
              </div>
              {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
            </div>
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
