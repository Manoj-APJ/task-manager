import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  LayoutDashboard,
  CheckCircle2,
  Clock,
  BarChart3,
  Moon,
  Sun,
  LogOut,
  Plus,
  ChevronLeft,
  ChevronRight,
  Kanban,
  Table as TableIcon,
  Sparkles,
  Calendar,
  AlertCircle
} from 'lucide-react';

export const Sidebar = ({
  isOpen,
  setIsOpen,
  activeTab,
  setActiveTab,
  filterPreset,
  setFilterPreset,
  onNewTask,
  stats
}) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/30 backdrop-blur-xs md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside
        className={`fixed md:sticky top-0 left-0 z-50 h-screen bg-[#f7f6f3] dark:bg-[#1f1f1f] border-r border-[#e9e9e8] dark:border-[#2f2f2f] flex flex-col transition-all duration-200 ease-in-out select-none ${
          isOpen ? 'w-64 translate-x-0' : 'w-0 -translate-x-full md:w-16 md:translate-x-0 overflow-hidden'
        }`}
      >
        {/* Workspace Profile Header */}
        <div className="h-14 px-3 flex items-center justify-between border-b border-[#e9e9e8] dark:border-[#2f2f2f] flex-shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-md bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-bold flex items-center justify-center text-xs flex-shrink-0 shadow-xs">
              ⚡
            </div>
            {isOpen && (
              <div className="min-w-0 flex-1">
                <h2 className="text-xs font-semibold text-zinc-900 dark:text-white truncate">
                  Taskie Workspace
                </h2>
                <p className="text-[10px] text-zinc-500 dark:text-zinc-400 truncate">
                  {user?.email || 'user@workspace'}
                </p>
              </div>
            )}
          </div>

          <button
            onClick={() => setIsOpen(!isOpen)}
            className="p-1 rounded-md text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-200/60 dark:hover:bg-zinc-800 transition-colors"
            title={isOpen ? 'Collapse Sidebar' : 'Expand Sidebar'}
          >
            {isOpen ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>
        </div>

        {/* Quick Actions & Navigation */}
        <div className="flex-1 overflow-y-auto px-2 py-3 space-y-6">
          {/* New Page / Task Button */}
          <div>
            <button
              onClick={onNewTask}
              className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-[#efeeea] dark:hover:bg-[#2c2c2c] transition-colors border border-transparent hover:border-[#e9e9e8] dark:hover:border-[#333] ${
                !isOpen ? 'justify-center' : ''
              }`}
            >
              <Plus className="w-4 h-4 text-zinc-500 dark:text-zinc-400" />
              {isOpen && <span>New task</span>}
            </button>
          </div>

          {/* Views Section */}
          <div className="space-y-0.5">
            {isOpen && (
              <div className="px-2 pb-1.5 text-[10px] font-semibold tracking-wider text-zinc-400 dark:text-zinc-500 uppercase">
                Views
              </div>
            )}

            <button
              onClick={() => setActiveTab('table')}
              className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                activeTab === 'table'
                  ? 'bg-zinc-200/80 dark:bg-zinc-800 text-zinc-900 dark:text-white font-semibold'
                  : 'text-zinc-600 dark:text-zinc-400 hover:bg-[#efeeea] dark:hover:bg-[#2c2c2c]'
              } ${!isOpen ? 'justify-center' : ''}`}
              title="Table View"
            >
              <TableIcon className="w-4 h-4 text-zinc-500 dark:text-zinc-400" />
              {isOpen && <span>Table View</span>}
            </button>

            <button
              onClick={() => setActiveTab('board')}
              className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                activeTab === 'board'
                  ? 'bg-zinc-200/80 dark:bg-zinc-800 text-zinc-900 dark:text-white font-semibold'
                  : 'text-zinc-600 dark:text-zinc-400 hover:bg-[#efeeea] dark:hover:bg-[#2c2c2c]'
              } ${!isOpen ? 'justify-center' : ''}`}
              title="Board View"
            >
              <Kanban className="w-4 h-4 text-zinc-500 dark:text-zinc-400" />
              {isOpen && <span>Board (Kanban)</span>}
            </button>

            <button
              onClick={() => setActiveTab('analytics')}
              className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                activeTab === 'analytics'
                  ? 'bg-zinc-200/80 dark:bg-zinc-800 text-zinc-900 dark:text-white font-semibold'
                  : 'text-zinc-600 dark:text-zinc-400 hover:bg-[#efeeea] dark:hover:bg-[#2c2c2c]'
              } ${!isOpen ? 'justify-center' : ''}`}
              title="Activity & Analytics"
            >
              <BarChart3 className="w-4 h-4 text-zinc-500 dark:text-zinc-400" />
              {isOpen && <span>7-Day Analytics</span>}
            </button>
          </div>

          {/* Quick Filter Presets */}
          <div className="space-y-0.5">
            {isOpen && (
              <div className="px-2 pb-1.5 text-[10px] font-semibold tracking-wider text-zinc-400 dark:text-zinc-500 uppercase">
                Quick Filters
              </div>
            )}

            <button
              onClick={() => setFilterPreset('all')}
              className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                filterPreset === 'all'
                  ? 'bg-zinc-200/80 dark:bg-zinc-800 text-zinc-900 dark:text-white'
                  : 'text-zinc-600 dark:text-zinc-400 hover:bg-[#efeeea] dark:hover:bg-[#2c2c2c]'
              } ${!isOpen ? 'justify-center' : ''}`}
              title="All Tasks"
            >
              <div className="flex items-center gap-2.5">
                <LayoutDashboard className="w-4 h-4 text-zinc-500 dark:text-zinc-400" />
                {isOpen && <span>All Tasks</span>}
              </div>
              {isOpen && stats && (
                <span className="text-[11px] font-mono text-zinc-400">
                  {stats.total ?? 0}
                </span>
              )}
            </button>

            <button
              onClick={() => setFilterPreset('today')}
              className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                filterPreset === 'today'
                  ? 'bg-zinc-200/80 dark:bg-zinc-800 text-zinc-900 dark:text-white'
                  : 'text-zinc-600 dark:text-zinc-400 hover:bg-[#efeeea] dark:hover:bg-[#2c2c2c]'
              } ${!isOpen ? 'justify-center' : ''}`}
              title="Due Today"
            >
              <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-amber-500" />
                {isOpen && <span>Due Today</span>}
              </div>
              {isOpen && stats && (
                <span className="text-[11px] font-mono px-1.5 py-0.2 rounded bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 font-semibold">
                  {stats.pendingToday ?? 0}
                </span>
              )}
            </button>

            <button
              onClick={() => setFilterPreset('high')}
              className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                filterPreset === 'high'
                  ? 'bg-zinc-200/80 dark:bg-zinc-800 text-zinc-900 dark:text-white'
                  : 'text-zinc-600 dark:text-zinc-400 hover:bg-[#efeeea] dark:hover:bg-[#2c2c2c]'
              } ${!isOpen ? 'justify-center' : ''}`}
              title="High Priority"
            >
              <div className="flex items-center gap-2.5">
                <AlertCircle className="w-4 h-4 text-rose-500" />
                {isOpen && <span>High Priority</span>}
              </div>
            </button>

            <button
              onClick={() => setFilterPreset('done')}
              className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                filterPreset === 'done'
                  ? 'bg-zinc-200/80 dark:bg-zinc-800 text-zinc-900 dark:text-white'
                  : 'text-zinc-600 dark:text-zinc-400 hover:bg-[#efeeea] dark:hover:bg-[#2c2c2c]'
              } ${!isOpen ? 'justify-center' : ''}`}
              title="Completed"
            >
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                {isOpen && <span>Completed</span>}
              </div>
              {isOpen && stats && (
                <span className="text-[11px] font-mono text-zinc-400">
                  {stats.completed ?? 0}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Footer: Dark Mode Toggle & Logout */}
        <div className="p-2 border-t border-[#e9e9e8] dark:border-[#2f2f2f] space-y-1 flex-shrink-0">
          <button
            onClick={toggleTheme}
            className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-xs text-zinc-600 dark:text-zinc-400 hover:bg-[#efeeea] dark:hover:bg-[#2c2c2c] transition-colors ${
              !isOpen ? 'justify-center' : ''
            }`}
            title="Toggle Light/Dark Theme"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-zinc-500" />}
            {isOpen && <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>}
          </button>

          <button
            onClick={logout}
            className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors ${
              !isOpen ? 'justify-center' : ''
            }`}
            title="Sign out"
          >
            <LogOut className="w-4 h-4" />
            {isOpen && <span>Log out</span>}
          </button>
        </div>
      </aside>
    </>
  );
};
