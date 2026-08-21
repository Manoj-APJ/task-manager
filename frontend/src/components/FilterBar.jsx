import React from 'react';
import { Search, Plus, Filter, X } from 'lucide-react';

export const FilterBar = ({
  status,
  setStatus,
  priority,
  setPriority,
  searchInput,
  setSearchInput,
  onOpenCreateModal
}) => {
  return (
    <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 p-4 glass-panel rounded-2xl">
      {/* Search Input */}
      <div className="relative flex-1">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          id="task-search-input"
          type="text"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Search tasks by title..."
          className="w-full pl-10 pr-9 py-2 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all"
        />
        {searchInput && (
          <button
            onClick={() => setSearchInput('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            aria-label="Clear search"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Filters & Action */}
      <div className="flex flex-wrap items-center gap-2.5">
        {/* Status Filter */}
        <div className="relative flex-1 sm:flex-initial">
          <select
            id="status-filter-select"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full appearance-none pl-3 pr-8 py-2 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 text-xs font-semibold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 cursor-pointer"
          >
            <option value="All">Status: All</option>
            <option value="Todo">Status: Todo</option>
            <option value="In Progress">Status: In Progress</option>
            <option value="Done">Status: Done</option>
          </select>
        </div>

        {/* Priority Filter */}
        <div className="relative flex-1 sm:flex-initial">
          <select
            id="priority-filter-select"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="w-full appearance-none pl-3 pr-8 py-2 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 text-xs font-semibold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 cursor-pointer"
          >
            <option value="All">Priority: All</option>
            <option value="Low">Priority: Low</option>
            <option value="Medium">Priority: Medium</option>
            <option value="High">Priority: High</option>
          </select>
        </div>

        {/* New Task Button */}
        <button
          id="new-task-btn"
          onClick={onOpenCreateModal}
          className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-md shadow-indigo-500/20 hover:shadow-indigo-500/30 active:scale-95 transition-all w-full sm:w-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New Task</span>
        </button>
      </div>
    </div>
  );
};
