import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Sidebar } from '../components/Sidebar';
import { TableView } from '../components/TableView';
import { BoardView } from '../components/BoardView';
import { CompletionChart } from '../components/CompletionChart';
import { StatCard } from '../components/StatCard';
import { TaskModal } from '../components/TaskModal';
import { Toast } from '../components/Toast';
import { Footer } from '../components/Footer';
import { StatCardSkeleton, ChartSkeleton } from '../components/Skeletons';
import { useDebounce } from '../hooks/useDebounce';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../api/client';
import {
  Search,
  Plus,
  Table as TableIcon,
  Kanban,
  BarChart3,
  X,
  ChevronLeft,
  ChevronRight,
  Menu,
  RotateCcw,
  Sparkles
} from 'lucide-react';

export const DashboardPage = () => {
  const { user } = useAuth();

  // Extract clean display name
  const userName = React.useMemo(() => {
    if (user?.name) return user.name;
    if (user?.email) {
      const localPart = user.email.split('@')[0];
      const clean = localPart.split(/[._-]/)[0];
      return clean.charAt(0).toUpperCase() + clean.slice(1);
    }
    return 'there';
  }, [user]);

  // Sidebar State
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Views: 'table' | 'board' | 'analytics'
  const [activeTab, setActiveTab] = useState('table');

  // Active Filter preset: 'all' | 'today' | 'high' | 'done'
  const [filterPreset, setFilterPreset] = useState('all');

  // Filters & Search
  const [status, setStatus] = useState('All');
  const [priority, setPriority] = useState('All');
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebounce(searchInput, 300);
  const searchInputRef = useRef(null);

  // Pagination
  const [page, setPage] = useState(1);
  const [limit] = useState(15);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Tasks State
  const [tasks, setTasks] = useState([]);
  const [tasksLoading, setTasksLoading] = useState(true);

  // Analytics State
  const [summary, setSummary] = useState(null);
  const [dailyData, setDailyData] = useState([]);
  const [analyticsLoading, setAnalyticsLoading] = useState(true);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  // Toast / Alert Notification
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'error') => {
    setToast({ message, type });
  };

  // Keyboard shortcut (⌘K / Ctrl+K) to focus search
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Sync quick filter preset with dropdown states
  useEffect(() => {
    if (filterPreset === 'all') {
      setStatus('All');
      setPriority('All');
    } else if (filterPreset === 'today') {
      setStatus('All');
      setPriority('All');
    } else if (filterPreset === 'high') {
      setStatus('All');
      setPriority('High');
    } else if (filterPreset === 'done') {
      setStatus('Done');
      setPriority('All');
    }
    setPage(1);
  }, [filterPreset]);

  // 1. Fetch Analytics
  const fetchAnalytics = useCallback(async () => {
    try {
      setAnalyticsLoading(true);
      const [summaryRes, dailyRes] = await Promise.all([
        apiFetch('/tasks/analytics/summary'),
        apiFetch('/tasks/analytics/daily?days=7')
      ]);
      setSummary(summaryRes);
      setDailyData(dailyRes);
    } catch (err) {
      console.error('Failed to fetch analytics:', err);
    } finally {
      setAnalyticsLoading(false);
    }
  }, []);

  // 2. Fetch Tasks
  const fetchTasks = useCallback(async () => {
    try {
      setTasksLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        sortBy: 'createdAt',
        order: 'desc'
      });

      if (status && status !== 'All') params.append('status', status);
      if (priority && priority !== 'All') params.append('priority', priority);
      if (filterPreset === 'today') params.append('dueToday', 'true');
      if (debouncedSearch.trim()) params.append('search', debouncedSearch.trim());

      const data = await apiFetch(`/tasks?${params.toString()}`);
      setTasks(data.tasks || []);
      setTotalCount(data.totalCount || 0);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      showToast(err.message || 'Failed to load tasks', 'error');
    } finally {
      setTasksLoading(false);
    }
  }, [page, limit, status, priority, filterPreset, debouncedSearch]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  // Handle clicking Stat Cards to trigger view filters
  const handleStatCardClick = (preset) => {
    setFilterPreset(preset);
    if (activeTab === 'analytics') {
      setActiveTab('table');
    }
  };

  // Optimistic Toggle Complete
  const handleToggleComplete = async (targetTask) => {
    const isCurrentlyDone = targetTask.status === 'Done';
    const optimisticStatus = isCurrentlyDone ? 'Todo' : 'Done';
    const optimisticCompletedAt = isCurrentlyDone ? null : new Date().toISOString();

    const previousTasks = [...tasks];
    const previousSummary = summary ? { ...summary } : null;

    setTasks(prev =>
      prev.map(t =>
        t._id === targetTask._id
          ? { ...t, status: optimisticStatus, completedAt: optimisticCompletedAt }
          : t
      )
    );

    if (summary) {
      const completedDelta = isCurrentlyDone ? -1 : 1;
      const newCompleted = Math.max(0, summary.completed + completedDelta);
      const newPending = Math.max(0, summary.pending - completedDelta);
      const newPct = summary.total > 0 ? Math.round((newCompleted / summary.total) * 100) : 0;

      setSummary({
        ...summary,
        completed: newCompleted,
        pending: newPending,
        completionPercentage: newPct
      });
    }

    try {
      const updated = await apiFetch(`/tasks/${targetTask._id}/complete`, {
        method: 'PATCH'
      });
      setTasks(prev => prev.map(t => (t._id === targetTask._id ? updated : t)));
      fetchAnalytics();
    } catch (err) {
      setTasks(previousTasks);
      if (previousSummary) setSummary(previousSummary);
      showToast(`Failed to update task: ${err.message}. Rolled back.`, 'error');
    }
  };

  // Optimistic Delete
  const handleDeleteTask = async (taskId) => {
    const previousTasks = [...tasks];
    const previousSummary = summary ? { ...summary } : null;

    setTasks(prev => prev.filter(t => t._id !== taskId));
    setTotalCount(prev => Math.max(0, prev - 1));

    try {
      await apiFetch(`/tasks/${taskId}`, {
        method: 'DELETE'
      });
      showToast('Task deleted', 'info');
      fetchAnalytics();
      if (tasks.length === 1 && page > 1) {
        setPage(p => p - 1);
      }
    } catch (err) {
      setTasks(previousTasks);
      if (previousSummary) setSummary(previousSummary);
      showToast(`Failed to delete task: ${err.message}. Rolled back.`, 'error');
    }
  };

  // Create / Edit submission
  const handleModalSubmit = async (taskData) => {
    if (editingTask) {
      const updated = await apiFetch(`/tasks/${editingTask._id}`, {
        method: 'PUT',
        body: taskData
      });
      setTasks(prev => prev.map(t => (t._id === editingTask._id ? updated : t)));
      showToast('Task updated', 'success');
    } else {
      await apiFetch('/tasks', {
        method: 'POST',
        body: taskData
      });
      showToast('Task created', 'success');
      fetchTasks();
    }
    fetchAnalytics();
  };

  const handleOpenCreateModal = () => {
    setEditingTask(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const hasActiveFilters = filterPreset !== 'all' || status !== 'All' || priority !== 'All' || searchInput.trim() !== '';

  return (
    <div className="min-h-screen bg-[#fbfbfa] dark:bg-[#191919] text-zinc-900 dark:text-zinc-100 flex">
      {/* Notion Collapsible Left Sidebar */}
      <Sidebar
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        filterPreset={filterPreset}
        setFilterPreset={setFilterPreset}
        onNewTask={handleOpenCreateModal}
        stats={summary}
      />

      {/* Main Canvas */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto">
        {/* Top Breadcrumb Bar - Consistent h-14 matching sidebar */}
        <header className="sticky top-0 z-30 h-14 bg-white/80 dark:bg-[#191919]/80 backdrop-blur-xs border-b border-[#e9e9e8] dark:border-[#2f2f2f] px-4 sm:px-8 flex items-center justify-between">
          <div className="flex items-center gap-2.5 select-none">
            {!isSidebarOpen && (
              <button
                onClick={() => setIsSidebarOpen(true)}
                className="p-1.5 rounded-md text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                title="Open Sidebar"
              >
                <Menu className="w-4 h-4" />
              </button>
            )}
            <div className="flex items-center gap-1.5 text-xs text-zinc-400 font-medium">
              <span>Taskie</span>
              <span>/</span>
              <span className="text-zinc-800 dark:text-zinc-200 font-semibold">Hi, {userName}</span>
              <span>/</span>
              <span className="text-zinc-500 capitalize">{activeTab}</span>
            </div>
          </div>
        </header>

        {/* Workspace Canvas */}
        <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-8 py-8 space-y-6">
          {/* Toast / Notification Banner */}
          {toast && (
            <Toast
              message={toast.message}
              type={toast.type}
              onClose={() => setToast(null)}
            />
          )}

          {/* Page Header with Integrated Search and "+ New Task" Button */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-3 border-b border-[#e9e9e8] dark:border-[#2f2f2f] select-none">
            {/* Title & Description */}
            <div className="space-y-1">
              <div className="text-3xl mb-1 flex items-center gap-2">
                <span>👋</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-white tracking-tight">
                Hi, {userName}
              </h1>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Organize, track, and complete your tasks with ease.
              </p>
            </div>

            {/* Search and Action Bar */}
            <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap">
              {/* Search input with ⌘K Badge */}
              <div className="relative flex-1 sm:flex-initial">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search tasks..."
                  className="w-full sm:w-60 pl-8 pr-12 py-1.5 text-xs rounded-lg bg-white dark:bg-[#202020] border border-[#e9e9e8] dark:border-[#2f2f2f] focus:border-zinc-400 dark:focus:border-zinc-500 focus:outline-none transition-all placeholder-zinc-400 shadow-xs"
                />
                <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1 pointer-events-none">
                  {searchInput ? (
                    <button
                      onClick={() => setSearchInput('')}
                      className="pointer-events-auto text-zinc-400 hover:text-zinc-600"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  ) : (
                    <span className="hidden sm:inline-flex items-center text-[10px] font-mono text-zinc-400 dark:text-zinc-500 px-1 rounded bg-zinc-100 dark:bg-zinc-800 border border-zinc-200/60 dark:border-zinc-700/60">
                      ⌘K
                    </span>
                  )}
                </div>
              </div>

              {/* Prominent "+ New Task" Button */}
              <button
                onClick={handleOpenCreateModal}
                className="flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-zinc-900 dark:bg-zinc-100 hover:bg-zinc-800 dark:hover:bg-white text-white dark:text-zinc-900 text-xs font-semibold shadow-xs hover:shadow-sm active:scale-95 transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>New Task</span>
              </button>
            </div>
          </div>

          {/* Interactive Stat Cards: Clicking filters the workspace */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 items-stretch">
            {analyticsLoading ? (
              <>
                <StatCardSkeleton />
                <StatCardSkeleton />
                <StatCardSkeleton />
              </>
            ) : (
              <>
                <StatCard
                  title="Total tasks"
                  value={summary?.total ?? 0}
                  subtitle="All tasks in workspace"
                  type="total"
                  isSelected={filterPreset === 'all'}
                  onClick={() => handleStatCardClick('all')}
                />
                <StatCard
                  title="Completed"
                  value={summary?.completed ?? 0}
                  subtitle="Tasks marked as done"
                  type="completed"
                  percentage={summary?.completionPercentage ?? 0}
                  isSelected={filterPreset === 'done'}
                  onClick={() => handleStatCardClick('done')}
                />
                <StatCard
                  title="Pending today"
                  value={summary?.pendingToday ?? 0}
                  subtitle="Tasks due today"
                  type="pendingToday"
                  isSelected={filterPreset === 'today'}
                  onClick={() => handleStatCardClick('today')}
                />
              </>
            )}
          </div>

          {/* Active Filter Indicator & Reset Bar */}
          {hasActiveFilters && (
            <div className="flex items-center justify-between px-3 py-1.5 rounded-md bg-[#f7f6f3] dark:bg-[#202020] border border-[#e9e9e8] dark:border-[#2f2f2f] text-xs text-zinc-600 dark:text-zinc-400">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                  Active Filter:
                </span>
                <span className="capitalize font-medium text-indigo-600 dark:text-indigo-400">
                  {filterPreset === 'all'
                    ? (status !== 'All' ? `Status: ${status}` : '') + (priority !== 'All' ? ` Priority: ${priority}` : '')
                    : filterPreset === 'today'
                    ? 'Pending Due Today'
                    : filterPreset === 'done'
                    ? 'Completed Tasks'
                    : filterPreset === 'high'
                    ? 'High Priority Tasks'
                    : filterPreset}
                </span>
                {searchInput.trim() && (
                  <span className="text-zinc-400 font-mono">
                    &bull; Search: "{searchInput.trim()}"
                  </span>
                )}
              </div>

              <button
                onClick={() => {
                  setFilterPreset('all');
                  setStatus('All');
                  setPriority('All');
                  setSearchInput('');
                }}
                className="flex items-center gap-1 text-[11px] font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset all</span>
              </button>
            </div>
          )}

          {/* Notion View Switcher Tabs & Filters */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-b border-[#e9e9e8] dark:border-[#2f2f2f] select-none">
            {/* View Tabs */}
            <div className="flex items-center gap-1">
              <button
                onClick={() => setActiveTab('table')}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border-b-2 transition-colors ${
                  activeTab === 'table'
                    ? 'border-zinc-900 dark:border-white text-zinc-900 dark:text-white font-semibold'
                    : 'border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300'
                }`}
              >
                <TableIcon className="w-3.5 h-3.5" />
                <span>Table</span>
              </button>

              <button
                onClick={() => setActiveTab('board')}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border-b-2 transition-colors ${
                  activeTab === 'board'
                    ? 'border-zinc-900 dark:border-white text-zinc-900 dark:text-white font-semibold'
                    : 'border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300'
                }`}
              >
                <Kanban className="w-3.5 h-3.5" />
                <span>Board</span>
              </button>

              <button
                onClick={() => setActiveTab('analytics')}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border-b-2 transition-colors ${
                  activeTab === 'analytics'
                    ? 'border-zinc-900 dark:border-white text-zinc-900 dark:text-white font-semibold'
                    : 'border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300'
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5" />
                <span>Analytics</span>
              </button>
            </div>

            {/* Filter Dropdowns */}
            <div className="flex items-center gap-2 pb-1.5">
              <select
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value);
                  setFilterPreset('all');
                }}
                className="px-2.5 py-1 text-xs rounded-md bg-white dark:bg-[#202020] border border-[#e9e9e8] dark:border-[#2f2f2f] text-zinc-700 dark:text-zinc-300 focus:outline-none cursor-pointer shadow-xs"
              >
                <option value="All">Status: All</option>
                <option value="Todo">Status: To-do</option>
                <option value="In Progress">Status: In Progress</option>
                <option value="Done">Status: Done</option>
              </select>

              <select
                value={priority}
                onChange={(e) => {
                  setPriority(e.target.value);
                  setFilterPreset('all');
                }}
                className="px-2.5 py-1 text-xs rounded-md bg-white dark:bg-[#202020] border border-[#e9e9e8] dark:border-[#2f2f2f] text-zinc-700 dark:text-zinc-300 focus:outline-none cursor-pointer shadow-xs"
              >
                <option value="All">Priority: All</option>
                <option value="Low">Priority: Low</option>
                <option value="Medium">Priority: Medium</option>
                <option value="High">Priority: High</option>
              </select>
            </div>
          </div>

          {/* Active View Content */}
          <div>
            {activeTab === 'table' && (
              <div className="space-y-3">
                <TableView
                  tasks={tasks}
                  loading={tasksLoading}
                  onToggleComplete={handleToggleComplete}
                  onEdit={handleOpenEditModal}
                  onDelete={handleDeleteTask}
                  onOpenCreateModal={handleOpenCreateModal}
                />

                {/* Pagination Controls */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-between px-2 pt-2 text-xs text-zinc-400 select-none">
                    <div>
                      Page <span className="font-semibold text-zinc-700 dark:text-zinc-300">{page}</span> of{' '}
                      <span className="font-semibold text-zinc-700 dark:text-zinc-300">{totalPages}</span> ({totalCount} items)
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        disabled={page <= 1 || tasksLoading}
                        onClick={() => setPage(p => p - 1)}
                        className="px-2 py-1 rounded-sm border border-[#e9e9e8] dark:border-[#2f2f2f] hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-40"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                      </button>
                      <button
                        disabled={page >= totalPages || tasksLoading}
                        onClick={() => setPage(p => p + 1)}
                        className="px-2 py-1 rounded-sm border border-[#e9e9e8] dark:border-[#2f2f2f] hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-40"
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'board' && (
              <BoardView
                tasks={tasks}
                loading={tasksLoading}
                onToggleComplete={handleToggleComplete}
                onEdit={handleOpenEditModal}
                onDelete={handleDeleteTask}
                onOpenCreateModal={handleOpenCreateModal}
              />
            )}

            {activeTab === 'analytics' && (
              <div className="space-y-4">
                {analyticsLoading ? (
                  <ChartSkeleton />
                ) : (
                  <CompletionChart data={dailyData} />
                )}
              </div>
            )}
          </div>

          {/* Footer Component with Tagline and Attribution */}
          <Footer />
        </main>
      </div>

      {/* Notion Task Modal */}
      <TaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleModalSubmit}
        initialData={editingTask}
      />
    </div>
  );
};
