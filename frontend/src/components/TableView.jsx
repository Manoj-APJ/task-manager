import React, { useState, useMemo } from 'react';
import {
  Check,
  Calendar,
  ArrowUpDown,
  MoreHorizontal,
  Edit2,
  Trash2,
  Plus,
  Inbox,
  Clock,
  AlertTriangle
} from 'lucide-react';
import { TaskRowSkeleton } from './Skeletons';

export const TableView = ({
  tasks = [],
  loading,
  onToggleComplete,
  onEdit,
  onDelete,
  onOpenCreateModal
}) => {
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

  const getPriorityClass = (priority) => {
    switch (priority) {
      case 'High':
        return 'notion-tag-high';
      case 'Medium':
        return 'notion-tag-medium';
      case 'Low':
        return 'notion-tag-low';
      default:
        return 'notion-tag-todo';
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case 'Done':
        return 'notion-tag-done';
      case 'In Progress':
        return 'notion-tag-progress';
      default:
        return 'notion-tag-todo';
    }
  };

  const formatDueDate = (dueDate, isDone) => {
    if (!dueDate) return { text: '—', isOverdue: false, isDueToday: false };
    const due = new Date(dueDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dueDay = new Date(due);
    dueDay.setHours(0, 0, 0, 0);

    const diffDays = Math.round((dueDay.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays < 0 && !isDone) {
      return {
        text: `Overdue (${due.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })})`,
        isOverdue: true,
        isDueToday: false
      };
    } else if (diffDays === 0) {
      return { text: 'Today', isOverdue: false, isDueToday: true };
    }
    return {
      text: due.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      isOverdue: false,
      isDueToday: false
    };
  };

  return (
    <div className="w-full bg-white dark:bg-[#202020] border border-[#e9e9e8] dark:border-[#2f2f2f] rounded-lg shadow-xs overflow-hidden">
      {/* Table Header Row */}
      <div className="grid grid-cols-12 px-4 py-2 border-b border-[#e9e9e8] dark:border-[#2f2f2f] bg-[#fbfbfa] dark:bg-[#191919] text-[11px] font-medium text-zinc-500 dark:text-zinc-400 select-none">
        <div className="col-span-6 sm:col-span-5 flex items-center gap-2">
          <span>Task Title</span>
        </div>

        <div className="col-span-3 sm:col-span-2 flex items-center gap-1.5">
          <span>Status</span>
        </div>

        <div
          onClick={() => handleSortHeader('priority')}
          className="col-span-3 sm:col-span-2 flex items-center gap-1 cursor-pointer hover:text-zinc-900 dark:hover:text-white"
        >
          <span>Priority</span>
          <ArrowUpDown className="w-3 h-3 text-zinc-400" />
        </div>

        <div
          onClick={() => handleSortHeader('dueDate')}
          className="hidden sm:flex col-span-2 items-center gap-1 cursor-pointer hover:text-zinc-900 dark:hover:text-white"
        >
          <span>Due Date</span>
          <ArrowUpDown className="w-3 h-3 text-zinc-400" />
        </div>

        <div className="hidden sm:block col-span-1 text-right">
          <span>Actions</span>
        </div>
      </div>

      {/* Table Body */}
      <div className="divide-y divide-[#e9e9e8]/70 dark:divide-[#2f2f2f]/70">
        {loading ? (
          <>
            <TaskRowSkeleton />
            <TaskRowSkeleton />
            <TaskRowSkeleton />
            <TaskRowSkeleton />
          </>
        ) : sortedTasks.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center justify-center">
            <div className="w-10 h-10 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-400 mb-2">
              <Inbox className="w-5 h-5" />
            </div>
            <p className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">No tasks found</p>
            <p className="text-[11px] text-zinc-400 mt-0.5">Click '+ New Task' above or below to create your first task.</p>
          </div>
        ) : (
          sortedTasks.map(task => {
            const isDone = task.status === 'Done';
            const dueInfo = formatDueDate(task.dueDate, isDone);

            return (
              <div
                key={task._id}
                className="group grid grid-cols-12 px-4 py-2.5 items-center hover:bg-[#f7f6f3] dark:hover:bg-[#262626] transition-colors text-xs"
              >
                {/* Title & Checkbox */}
                <div className="col-span-6 sm:col-span-5 flex items-center gap-2.5 min-w-0 pr-2">
                  <button
                    onClick={() => onToggleComplete(task)}
                    className={`w-4 h-4 rounded-[3px] border flex items-center justify-center transition-all flex-shrink-0 ${
                      isDone
                        ? 'bg-zinc-900 border-zinc-900 text-white dark:bg-zinc-100 dark:border-zinc-100 dark:text-zinc-900'
                        : 'border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-800 hover:border-zinc-400'
                    }`}
                  >
                    {isDone && <Check className="w-3 h-3 stroke-[3]" />}
                  </button>

                  <div className="min-w-0 flex-1">
                    <span
                      onClick={() => onEdit(task)}
                      className={`font-medium truncate block cursor-pointer hover:underline ${
                        isDone ? 'line-through text-zinc-400 dark:text-zinc-500' : 'text-zinc-900 dark:text-zinc-100'
                      }`}
                    >
                      {task.title}
                    </span>
                    {task.description && (
                      <p className="text-[10px] text-zinc-400 dark:text-zinc-500 truncate mt-0.5">
                        {task.description}
                      </p>
                    )}
                  </div>
                </div>

                {/* Status Badge */}
                <div className="col-span-3 sm:col-span-2">
                  <span className={`inline-flex items-center text-[10px] font-medium px-2 py-0.5 rounded-sm ${getStatusClass(task.status)}`}>
                    {task.status}
                  </span>
                </div>

                {/* Priority Badge */}
                <div className="col-span-3 sm:col-span-2">
                  <span className={`inline-flex items-center text-[10px] font-medium px-2 py-0.5 rounded-sm ${getPriorityClass(task.priority)}`}>
                    {task.priority}
                  </span>
                </div>

                {/* Due Date */}
                <div className="hidden sm:flex col-span-2 items-center gap-1.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                  {task.dueDate && <Calendar className="w-3 h-3 text-zinc-400 flex-shrink-0" />}
                  <span className={dueInfo.isOverdue ? 'text-rose-600 dark:text-rose-400 font-semibold' : dueInfo.isDueToday ? 'text-amber-600 dark:text-amber-400 font-semibold' : ''}>
                    {dueInfo.text}
                  </span>
                </div>

                {/* Actions */}
                <div className="hidden sm:flex col-span-1 items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => onEdit(task)}
                    className="p-1 rounded-sm text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 hover:bg-zinc-200/60 dark:hover:bg-zinc-700"
                    title="Edit task"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onDelete(task._id)}
                    className="p-1 rounded-sm text-zinc-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                    title="Delete task"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Inline "+ New Task" row */}
      <button
        onClick={onOpenCreateModal}
        className="w-full flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white hover:bg-[#f7f6f3] dark:hover:bg-[#262626] transition-colors border-t border-[#e9e9e8] dark:border-[#2f2f2f]"
      >
        <Plus className="w-3.5 h-3.5" />
        <span>New Task</span>
      </button>
    </div>
  );
};
