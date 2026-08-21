import React, { useState, useMemo } from 'react';
import { TaskItem } from './TaskItem';
import { TaskRowSkeleton } from './Skeletons';
import { ArrowUpDown, ChevronLeft, ChevronRight, Inbox } from 'lucide-react';

export const TaskList = ({
  tasks = [],
  loading,
  totalCount,
  page,
  totalPages,
  onPageChange,
  onToggleComplete,
  onEdit,
  onDelete,
  onOpenCreateModal
}) => {
  // Client-side quick sort state for currently loaded page
  const [clientSortBy, setClientSortBy] = useState(null); // 'dueDate' | 'priority' | 'createdAt'
  const [clientSortAsc, setClientSortAsc] = useState(true);

  const priorityWeights = { High: 3, Medium: 2, Low: 1 };

  const sortedTasks = useMemo(() => {
    if (!clientSortBy) return tasks;

    return [...tasks].sort((a, b) => {
      let valA, valB;

      if (clientSortBy === 'dueDate') {
        valA = a.dueDate ? new Date(a.dueDate).getTime() : (clientSortAsc ? Infinity : -Infinity);
        valB = b.dueDate ? new Date(b.dueDate).getTime() : (clientSortAsc ? Infinity : -Infinity);
      } else if (clientSortBy === 'priority') {
        valA = priorityWeights[a.priority] || 0;
        valB = priorityWeights[b.priority] || 0;
      } else if (clientSortBy === 'createdAt') {
        valA = new Date(a.createdAt).getTime();
        valB = new Date(b.createdAt).getTime();
      }

      if (valA < valB) return clientSortAsc ? -1 : 1;
      if (valA > valB) return clientSortAsc ? 1 : -1;
      return 0;
    });
  }, [tasks, clientSortBy, clientSortAsc]);

  const handleSortHeader = (field) => {
    if (clientSortBy === field) {
      setClientSortAsc(prev => !prev);
    } else {
      setClientSortBy(field);
      setClientSortAsc(true);
    }
  };

  return (
    <div className="glass-panel rounded-2xl overflow-hidden">
      {/* Header with Quick Sort Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 gap-3">
        <div className="flex items-center gap-2">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Tasks
          </h3>
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
            {totalCount} total
          </span>
        </div>

        {/* Client-side Sort Triggers */}
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 flex-wrap">
          <span className="hidden sm:inline">Sort loaded page:</span>
          <button
            onClick={() => handleSortHeader('dueDate')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg border transition-colors ${
              clientSortBy === 'dueDate'
                ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-200 dark:border-indigo-800 text-indigo-600 dark:text-indigo-400'
                : 'border-slate-200 dark:border-slate-700/80 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <span>Due Date</span>
            <ArrowUpDown className="w-3 h-3" />
          </button>
          <button
            onClick={() => handleSortHeader('priority')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg border transition-colors ${
              clientSortBy === 'priority'
                ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-200 dark:border-indigo-800 text-indigo-600 dark:text-indigo-400'
                : 'border-slate-200 dark:border-slate-700/80 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <span>Priority</span>
            <ArrowUpDown className="w-3 h-3" />
          </button>
          <button
            onClick={() => handleSortHeader('createdAt')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg border transition-colors ${
              clientSortBy === 'createdAt'
                ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-200 dark:border-indigo-800 text-indigo-600 dark:text-indigo-400'
                : 'border-slate-200 dark:border-slate-700/80 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <span>Created</span>
            <ArrowUpDown className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Task List Items / Skeletons / Empty state */}
      <div className="p-4 space-y-2.5 min-h-[300px]">
        {loading ? (
          <>
            <TaskRowSkeleton />
            <TaskRowSkeleton />
            <TaskRowSkeleton />
            <TaskRowSkeleton />
            <TaskRowSkeleton />
          </>
        ) : sortedTasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 mb-4">
              <Inbox className="w-7 h-7" />
            </div>
            <h4 className="text-base font-bold text-slate-900 dark:text-white">
              No tasks found
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mt-1 mb-4">
              You don't have any tasks matching the current filter. Create a new task to get started.
            </p>
            <button
              onClick={onOpenCreateModal}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-md shadow-indigo-500/20 transition-all"
            >
              + Create First Task
            </button>
          </div>
        ) : (
          sortedTasks.map(task => (
            <TaskItem
              key={task._id}
              task={task}
              onToggleComplete={onToggleComplete}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))
        )}
      </div>

      {/* Pagination Bar */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
          <div>
            Page <span className="font-semibold text-slate-900 dark:text-white">{page}</span> of{' '}
            <span className="font-semibold text-slate-900 dark:text-white">{totalPages}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              id="prev-page-btn"
              disabled={page <= 1 || loading}
              onClick={() => onPageChange(page - 1)}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed font-semibold text-slate-700 dark:text-slate-300 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Prev</span>
            </button>
            <button
              id="next-page-btn"
              disabled={page >= totalPages || loading}
              onClick={() => onPageChange(page + 1)}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed font-semibold text-slate-700 dark:text-slate-300 transition-colors"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
