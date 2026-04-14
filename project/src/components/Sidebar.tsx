'use client';

import { useStore } from '@/store';
import { cn } from '@/utils/helpers';
import {
  LayoutDashboard, FolderKanban, CheckSquare, Users, BarChart3,
  AlertTriangle, Clock, FileText, Menu, X, Briefcase,
} from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';

const navItems = [
  { id: 'dashboard', label: 'Дашборд', icon: LayoutDashboard, path: '/' },
  { id: 'projects', label: 'Проекты', icon: FolderKanban, path: '/projects' },
  { id: 'tasks', label: 'Задачи', icon: CheckSquare, path: '/tasks' },
  { id: 'team', label: 'Команда', icon: Users, path: '/team' },
  { id: 'resources', label: 'Ресурсы', icon: Briefcase, path: '/resources' },
  { id: 'risks', label: 'Риски', icon: AlertTriangle, path: '/risks' },
  { id: 'analytics', label: 'Аналитика', icon: BarChart3, path: '/analytics' },
  { id: 'time', label: 'Учёт времени', icon: Clock, path: '/time' },
  { id: 'templates', label: 'Шаблоны', icon: FileText, path: '/templates' },
];

export default function Sidebar() {
  const { notifications, sidebarOpen, setSidebarOpen, setCurrentPage } = useStore();
  const pathname = usePathname();
  const router = useRouter();
  const unreadCount = notifications.filter((n) => !n.read).length;

  // Open sidebar on desktop after mount
  useEffect(() => {
    if (window.innerWidth >= 1024) setSidebarOpen(true);
  }, [setSidebarOpen]);

  const handleNavigate = (path: string, pageId: string) => {
    setCurrentPage(pageId);
    router.push(path);
    if (window.innerWidth < 1024) setSidebarOpen(false);
  };

  const isActive = (path: string) => {
    if (path === '/') return pathname === '/';
    return pathname === path || pathname.startsWith(path + '/');
  };

  return (
    <>
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={cn(
          'fixed top-0 left-0 z-50 h-full bg-slate-900 text-white transition-all duration-300 flex flex-col',
          sidebarOpen ? 'w-64' : 'w-16'
        )}
        style={{ transform: sidebarOpen ? 'translateX(0)' : 'translateX(-100%)' }}
      >
        <div className="flex items-center justify-between p-4 border-b border-slate-700">
          {sidebarOpen && (
            <div className="flex items-center gap-2">
              <FolderKanban className="w-6 h-6 text-blue-400" />
              <span className="font-bold text-lg">TeamHelper</span>
            </div>
          )}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1 rounded hover:bg-slate-700 transition"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        <nav className="flex-1 py-4 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <button
                key={item.id}
                onClick={() => handleNavigate(item.path, item.id)}
                className={cn(
                  'w-full flex items-center gap-3 px-4 py-2.5 text-sm transition relative',
                  active
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                )}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                {sidebarOpen && <span>{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {sidebarOpen && (
          <div className="p-4 border-t border-slate-700 text-xs text-slate-400">
            <p>TeamHelper v1.0</p>
            <p>© 2026</p>
          </div>
        )}
      </aside>
    </>
  );
}
