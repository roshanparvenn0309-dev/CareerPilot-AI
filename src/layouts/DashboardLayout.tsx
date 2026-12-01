import React, { useMemo, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  Briefcase,
  CheckCheck,
  Compass,
  FileSearch,
  Home,
  LayoutDashboard,
  LogOut,
  Map,
  Menu,
  MessageSquareCode,
  Moon,
  Search,
  Sun,
  Target,
  User,
  X,
} from 'lucide-react';
import { Logo } from '../components/Logo';
import { useApp } from '../context/AppContext';
import { SAMPLE_JOBS, TARGET_ROLES } from '../data/sampleData';

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  keywords: string;
}

const NAV_ITEMS: NavItem[] = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, keywords: 'overview kpi progress summary' },
  { to: '/resume', label: 'Resume Analyzer', icon: FileSearch, keywords: 'pdf docx upload rubric ats feedback' },
  { to: '/jobs', label: 'Job Matching', icon: Briefcase, keywords: 'roles companies match skills apply' },
  { to: '/skills', label: 'Skill Gap Detector', icon: Target, keywords: 'missing skills radar resources hours' },
  { to: '/roadmap', label: 'Learning Roadmap', icon: Map, keywords: 'weekly plan tasks checklist projects' },
  { to: '/interview', label: 'AI Mock Interview', icon: MessageSquareCode, keywords: 'java python sql oop dsa hr practice' },
  { to: '/analytics', label: 'Progress Analytics', icon: BarChart3, keywords: 'charts graphs trends scores history' },
  { to: '/profile', label: 'Student Profile', icon: User, keywords: 'account college cgpa skills preferences' },
];

export function DashboardLayout() {
  const { theme, toggleTheme, profile, activities, markAllActivitiesRead, metrics, aiConfigured, logoutAccount } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    setSidebarOpen(false);
    logoutAccount();
    navigate('/login', { replace: true, state: { loggedOut: true } });
  };

  const currentNav = NAV_ITEMS.find((item) => location.pathname.startsWith(item.to));
  const pageTitle = currentNav?.label || 'Workspace';

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];

    const moduleMatches = NAV_ITEMS.filter(
      (item) => item.label.toLowerCase().includes(q) || item.keywords.toLowerCase().includes(q)
    ).map((item) => ({
      id: `mod-${item.to}`,
      title: item.label,
      subtitle: 'Platform Module',
      to: item.to,
    }));

    const jobMatches = SAMPLE_JOBS.filter(
      (job) =>
        job.title.toLowerCase().includes(q) ||
        job.company.toLowerCase().includes(q) ||
        job.requiredSkills.some((s) => s.toLowerCase().includes(q))
    )
      .slice(0, 3)
      .map((job) => ({
        id: `job-${job.id}`,
        title: job.title,
        subtitle: `${job.company} · Job Match`,
        to: `/jobs?q=${encodeURIComponent(q)}`,
      }));

    const roleMatches = TARGET_ROLES.filter((r) => r.toLowerCase().includes(q)).map((r) => ({
      id: `role-${r}`,
      title: r,
      subtitle: 'Skill Gap Analysis Role',
      to: `/skills?role=${encodeURIComponent(r)}`,
    }));

    return [...moduleMatches, ...jobMatches, ...roleMatches].slice(0, 6);
  }, [searchQuery]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 flex">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Left Sidebar Navigation */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 shrink-0 border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5 dark:border-slate-800">
          <Link to="/" className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-md">
            <Logo size="md" />
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 lg:hidden cursor-pointer"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Workspace navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-slate-900 text-white dark:bg-indigo-600 dark:text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 p-4 space-y-3 dark:border-slate-800">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/60 space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200">
              <Compass className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
              <span>
                {aiConfigured === true
                  ? 'Server AI Ready · Demo Storage'
                  : aiConfigured === false
                    ? 'Server AI Key Unset · Demo Storage'
                    : 'Demo Mode · Local Persistence'}
              </span>
            </div>
            <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
              AI calls run on Node.js Express; profile &amp; progress save locally in browser storage.
            </p>
          </div>

          <div className="space-y-1">
            <Link
              to="/"
              className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 transition-colors"
            >
              <Home className="h-3.5 w-3.5" />
              <span>Back to Home</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:text-rose-400 dark:hover:bg-rose-950/40 dark:hover:text-rose-300 transition-colors cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Log Out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Navigation Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-sm sm:px-6 dark:border-slate-800 dark:bg-slate-900/95">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 lg:hidden dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>CareerPilot AI</span>
                <span aria-hidden="true">/</span>
                <span className="truncate font-medium text-slate-900 dark:text-slate-100">{pageTitle}</span>
              </div>
            </div>
          </div>

          {/* Search Bar + Actions */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Search Box */}
            <div className="relative hidden md:block w-64 lg:w-80">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 160)}
                placeholder="Search modules, skills, or sample roles..."
                aria-label="Search CareerPilot AI"
                className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-indigo-400 dark:focus:bg-slate-900"
              />
              {searchFocused && searchQuery.trim().length > 0 && (
                <div className="absolute left-0 right-0 top-11 z-50 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg dark:border-slate-700 dark:bg-slate-900">
                  {searchResults.length === 0 ? (
                    <p className="px-3 py-2 text-xs text-slate-500 dark:text-slate-400">
                      No matching modules or roles found.
                    </p>
                  ) : (
                    searchResults.map((res) => (
                      <button
                        key={res.id}
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          navigate(res.to);
                          setSearchQuery('');
                          setSearchFocused(false);
                        }}
                        className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <span className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                          {res.title}
                        </span>
                        <span className="ml-2 shrink-0 text-xs text-slate-500 dark:text-slate-400">
                          {res.subtitle}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white transition-colors cursor-pointer"
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white transition-colors cursor-pointer"
                aria-label="Open notifications"
              >
                <Bell className="h-4 w-4" />
                {metrics.unreadNotifications > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-indigo-600 px-1 text-[10px] font-semibold text-white tabular-nums">
                    {metrics.unreadNotifications}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 top-11 z-50 w-80 rounded-xl border border-slate-200 bg-white p-3 shadow-xl dark:border-slate-700 dark:bg-slate-900">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 dark:border-slate-800">
                    <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Activity Notifications
                    </span>
                    <button
                      type="button"
                      onClick={markAllActivitiesRead}
                      className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 cursor-pointer"
                    >
                      <CheckCheck className="h-3.5 w-3.5" />
                      Mark all read
                    </button>
                  </div>
                  <div className="mt-2 max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                    {activities.slice(0, 6).map((act) => (
                      <div key={act.id} className="py-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <p
                            className={`text-xs font-semibold ${
                              act.read ? 'text-slate-600 dark:text-slate-400' : 'text-slate-900 dark:text-slate-100'
                            }`}
                          >
                            {act.title}
                          </p>
                          <span className="text-[11px] text-slate-400 tabular-nums shrink-0">
                            {new Date(act.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 line-clamp-2">{act.detail}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* User Profile Button */}
            <Link
              to="/profile"
              className="flex items-center gap-2.5 rounded-lg border border-slate-200 py-1 pl-1.5 pr-2.5 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800 transition-colors"
            >
              <img
                src={profile.avatarUrl}
                alt={profile.fullName}
                referrerPolicy="no-referrer"
                className="h-7 w-7 rounded-md object-cover bg-slate-200 dark:bg-slate-800 shrink-0"
              />
              <div className="hidden sm:block text-left leading-tight">
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 max-w-[110px] truncate">
                  {profile.fullName}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 max-w-[110px] truncate">
                  {profile.preferredRole}
                </p>
              </div>
            </Link>

            {/* Logout Action */}
            <button
              type="button"
              onClick={handleLogout}
              title="Log out"
              aria-label="Log out"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 text-xs font-medium text-slate-600 hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-rose-950/40 dark:hover:border-rose-900/60 dark:hover:text-rose-300 transition-colors cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden md:inline">Logout</span>
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 max-w-[1360px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
