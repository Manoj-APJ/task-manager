import React from 'react';
import { Plus, Check, Calendar, Edit2, Trash2 } from 'lucide-react';

export const BoardView = ({
  tasks = [],
  loading,
  onToggleComplete,
  onEdit,
  onDelete,
  onOpenCreateModal
}) => {
  const columns = [
    { id: 'Todo', title: 'To Do', countColor: 'bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300' },
    { id: 'In Progress', title: 'In Progress', countColor: 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300' },
    { id: 'Done', title: 'Completed', countColor: 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300' }
  ];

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

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start select-none">
      {columns.map(col => {
        const colTasks = tasks.filter(t => t.status === col.id);

        return (
          <div
            key={col.id}
            className="flex flex-col bg-[#f7f6f3]/60 dark:bg-[#1a1a1a]/60 border border-[#e9e9e8] dark:border-[#2f2f2f] rounded-lg p-3 min-h-[350px]"
          >
            {/* Column Header */}
            <div className="flex items-center justify-between mb-3 px-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                  {col.title}
                </span>
                <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded-sm ${col.countColor}`}>
                  {colTasks.length}
                </span>
              </div>

              <button
                onClick={onOpenCreateModal}
                className="p-1 rounded-sm text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 hover:bg-zinc-200/60 dark:hover:bg-zinc-800"
                title="Add task in this column"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Task Cards */}
            <div className="space-y-2 flex-1">
              {colTasks.map(task => {
                const isDone = task.status === 'Done';

                return (
                  <div
                    key={task._id}
                    className="group bg-white dark:bg-[#202020] border border-[#e9e9e8] dark:border-[#2f2f2f] rounded-md p-3 shadow-xs hover:border-zinc-300 dark:hover:border-zinc-600 transition-all"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2 min-w-0">
                        <button
                          onClick={() => onToggleComplete(task)}
                          className={`mt-0.5 w-3.5 h-3.5 rounded-[3px] border flex items-center justify-center transition-all flex-shrink-0 ${
                            isDone
                              ? 'bg-zinc-900 border-zinc-900 text-white dark:bg-zinc-100 dark:border-zinc-100 dark:text-zinc-900'
                              : 'border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-800'
                          }`}
                        >
                          {isDone && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                        </button>

                        <h4
                          onClick={() => onEdit(task)}
                          className={`text-xs font-medium cursor-pointer hover:underline truncate ${
                            isDone ? 'line-through text-zinc-400 dark:text-zinc-500' : 'text-zinc-900 dark:text-zinc-100'
                          }`}
                        >
                          {task.title}
                        </h4>
                      </div>

                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => onEdit(task)}
                          className="p-1 rounded-sm text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200"
                        >
                          <Edit2 className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => onDelete(task._id)}
                          className="p-1 rounded-sm text-zinc-400 hover:text-rose-600"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    {task.description && (
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400 line-clamp-2 mt-1.5 pl-5.5">
                        {task.description}
                      </p>
                    )}

                    <div className="mt-2.5 pt-2 border-t border-[#e9e9e8]/50 dark:border-[#2f2f2f]/50 flex items-center justify-between gap-2 pl-5.5">
                      <span className={`text-[9px] font-medium px-1.5 py-0.5 rounded-sm ${getPriorityClass(task.priority)}`}>
                        {task.priority}
                      </span>

                      {task.dueDate && (
                        <span className="flex items-center gap-1 text-[10px] text-zinc-400">
                          <Calendar className="w-2.5 h-2.5" />
                          {new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}

              {colTasks.length === 0 && (
                <div className="h-24 border border-dashed border-[#e9e9e8] dark:border-[#2f2f2f] rounded-md flex items-center justify-center text-[11px] text-zinc-400">
                  No tasks
                </div>
              )}
            </div>

            {/* Quick add button at bottom */}
            <button
              onClick={onOpenCreateModal}
              className="mt-3 w-full flex items-center gap-1.5 px-2 py-1.5 rounded-sm text-xs text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white hover:bg-zinc-200/50 dark:hover:bg-zinc-800/50 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Task</span>
            </button>
          </div>
        );
      })}
    </div>
  );
};
