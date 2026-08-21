import React, { useState } from 'react';
import { Calendar, Check, Edit2, Trash2, Clock, AlertTriangle } from 'lucide-react';

export const TaskItem = ({ task, onToggleComplete, onEdit, onDelete }) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const isDone = task.status === 'Done';

  const priorityStyles = {
    Low: 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border-blue-200/60 dark:border-blue-800/60',
    Medium: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200/60 dark:border-amber-800/60',
    High: 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border-rose-200/60 dark:border-rose-900/60'
  };

  const statusStyles = {
    Todo: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700',
    'In Progress': 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 border-indigo-200/60 dark:border-indigo-800/60',
    Done: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200/60 dark:border-emerald-800/60'
  };

  // Due date formatting and status
  let dueDateText = null;
  let isOverdue = false;
  let isDueToday = false;

  if (task.dueDate) {
    const due = new Date(task.dueDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const dueDay = new Date(due);
    dueDay.setHours(0, 0, 0, 0);

    const diffDays = Math.round((dueDay.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays < 0 && !isDone) {
      isOverdue = true;
      dueDateText = `Overdue (${due.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })})`;
    } else if (diffDays === 0) {
      isDueToday = true;
      dueDateText = 'Due Today';
    } else {
      dueDateText = due.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    }
  }

  const handleDelete = async () => {
    if (isDeleting) return;
    setIsDeleting(true);
    try {
      await onDelete(task._id);
    } catch (err) {
      setIsDeleting(false);
    }
  };

  return (
    <div className={`group flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl border transition-all duration-150 gap-3 ${
      isDone
        ? 'bg-slate-50/50 dark:bg-slate-900/30 border-slate-200/50 dark:border-slate-800/50 opacity-75'
        : 'bg-white dark:bg-slate-900/80 border-slate-200 dark:border-slate-800 hover:border-indigo-200 dark:hover:border-indigo-900/50 hover:shadow-sm'
    }`}>
      {/* Left Column: Checkbox, Title, Description, Meta badges */}
      <div className="flex items-start gap-3.5 flex-1 min-w-0">
        {/* Custom Toggle Checkbox */}
        <button
          onClick={() => onToggleComplete(task)}
          aria-label={isDone ? 'Mark as incomplete' : 'Mark as complete'}
          className={`mt-0.5 w-5 h-5 rounded-lg border flex items-center justify-center transition-all flex-shrink-0 ${
            isDone
              ? 'bg-emerald-500 border-emerald-500 text-white shadow-sm shadow-emerald-500/20'
              : 'border-slate-300 dark:border-slate-700 hover:border-indigo-500 dark:hover:border-indigo-400 bg-white dark:bg-slate-800'
          }`}
        >
          {isDone && <Check className="w-3.5 h-3.5 stroke-[3]" />}
        </button>

        {/* Text Details */}
        <div className="space-y-1 min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h4 className={`text-sm font-semibold truncate ${
              isDone ? 'line-through text-slate-400 dark:text-slate-500' : 'text-slate-900 dark:text-white'
            }`}>
              {task.title}
            </h4>
          </div>

          {task.description && (
            <p className={`text-xs line-clamp-2 ${
              isDone ? 'text-slate-400 dark:text-slate-600' : 'text-slate-500 dark:text-slate-400'
            }`}>
              {task.description}
            </p>
          )}

          {/* Mobile visible badges */}
          <div className="flex sm:hidden flex-wrap items-center gap-2 pt-1">
            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${priorityStyles[task.priority] || priorityStyles.Medium}`}>
              {task.priority}
            </span>
            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${statusStyles[task.status] || statusStyles.Todo}`}>
              {task.status}
            </span>
            {dueDateText && (
              <span className={`flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                isOverdue
                  ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border-rose-200'
                  : isDueToday
                  ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200'
                  : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 border-slate-200 dark:border-slate-700'
              }`}>
                <Calendar className="w-2.5 h-2.5" />
                {dueDateText}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Right Column: Desktop Badges & Actions */}
      <div className="flex items-center justify-between sm:justify-end gap-3 flex-shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-slate-800">
        {/* Badges on desktop */}
        <div className="hidden sm:flex items-center gap-2">
          {dueDateText && (
            <span className={`flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full border ${
              isOverdue
                ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border-rose-200 dark:border-rose-900/60'
                : isDueToday
                ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200 dark:border-amber-900/60'
                : 'bg-slate-100 text-slate-600 dark:bg-slate-800/80 dark:text-slate-400 border-slate-200 dark:border-slate-700'
            }`}>
              {isOverdue ? <AlertTriangle className="w-3 h-3 text-rose-500" /> : <Calendar className="w-3 h-3 text-slate-400" />}
              {dueDateText}
            </span>
          )}

          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${priorityStyles[task.priority] || priorityStyles.Medium}`}>
            {task.priority}
          </span>

          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${statusStyles[task.status] || statusStyles.Todo}`}>
            {task.status}
          </span>
        </div>

        {/* Edit & Delete Action Buttons */}
        <div className="flex items-center gap-1.5 ml-auto sm:ml-0">
          <button
            onClick={() => onEdit(task)}
            aria-label="Edit task"
            className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 transition-colors"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            onClick={handleDelete}
            aria-label="Delete task"
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
