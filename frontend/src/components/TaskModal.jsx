import React, { useState, useEffect } from 'react';
import { X, Calendar, Tag, AlertCircle, CircleDot, FileText } from 'lucide-react';

export const TaskModal = ({ isOpen, onClose, onSubmit, initialData = null }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('Todo');
  const [priority, setPriority] = useState('Medium');
  const [dueDate, setDueDate] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isEditing = !!initialData;

  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title || '');
      setDescription(initialData.description || '');
      setStatus(initialData.status || 'Todo');
      setPriority(initialData.priority || 'Medium');
      if (initialData.dueDate) {
        const d = new Date(initialData.dueDate);
        setDueDate(d.toISOString().split('T')[0]);
      } else {
        setDueDate('');
      }
    } else {
      setTitle('');
      setDescription('');
      setStatus('Todo');
      setPriority('Medium');
      setDueDate('');
    }
    setError('');
  }, [initialData, isOpen]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Task title is required');
      return;
    }

    setError('');
    setSubmitting(true);

    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        status,
        priority,
        dueDate: dueDate ? new Date(dueDate).toISOString() : null
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to save task');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-100">
      <div
        className="w-full max-w-xl bg-white dark:bg-[#202020] border border-[#e9e9e8] dark:border-[#2f2f2f] rounded-xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150"
        role="dialog"
        aria-modal="true"
      >
        {/* Top Controls Bar */}
        <div className="flex items-center justify-between px-6 py-3 border-b border-[#e9e9e8] dark:border-[#2f2f2f] text-xs text-zinc-400">
          <div className="flex items-center gap-1.5 font-mono text-[11px]">
            <span>TaskFlow</span>
            <span>/</span>
            <span className="text-zinc-700 dark:text-zinc-300 font-medium">
              {isEditing ? 'Edit Page' : 'New Page'}
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-sm text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Notion Page Body Form */}
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          {error && (
            <div className="flex items-center gap-2 p-3 rounded-md bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 text-xs border border-rose-200 dark:border-rose-900/60 font-medium">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Page Icon & Title Input */}
          <div className="space-y-2">
            <div className="text-3xl">📄</div>
            <input
              id="notion-task-title-input"
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Untitled"
              className="w-full text-2xl font-bold text-zinc-900 dark:text-white placeholder-zinc-300 dark:placeholder-zinc-600 bg-transparent border-none focus:outline-none focus:ring-0 p-0"
            />
          </div>

          {/* Notion Properties Grid */}
          <div className="border-y border-[#e9e9e8] dark:border-[#2f2f2f] py-3 space-y-2.5 text-xs">
            {/* Status Property */}
            <div className="grid grid-cols-3 items-center">
              <div className="flex items-center gap-2 text-zinc-400 dark:text-zinc-500">
                <CircleDot className="w-3.5 h-3.5" />
                <span>Status</span>
              </div>
              <div className="col-span-2">
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="px-2 py-1 rounded-sm bg-[#f7f6f3] dark:bg-[#2c2c2c] border border-transparent hover:border-[#e9e9e8] dark:hover:border-[#333] text-zinc-800 dark:text-zinc-200 font-medium focus:outline-none cursor-pointer"
                >
                  <option value="Todo">To-do</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Done">Done</option>
                </select>
              </div>
            </div>

            {/* Priority Property */}
            <div className="grid grid-cols-3 items-center">
              <div className="flex items-center gap-2 text-zinc-400 dark:text-zinc-500">
                <Tag className="w-3.5 h-3.5" />
                <span>Priority</span>
              </div>
              <div className="col-span-2">
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="px-2 py-1 rounded-sm bg-[#f7f6f3] dark:bg-[#2c2c2c] border border-transparent hover:border-[#e9e9e8] dark:hover:border-[#333] text-zinc-800 dark:text-zinc-200 font-medium focus:outline-none cursor-pointer"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>
            </div>

            {/* Due Date Property */}
            <div className="grid grid-cols-3 items-center">
              <div className="flex items-center gap-2 text-zinc-400 dark:text-zinc-500">
                <Calendar className="w-3.5 h-3.5" />
                <span>Due Date</span>
              </div>
              <div className="col-span-2">
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="px-2 py-1 rounded-sm bg-[#f7f6f3] dark:bg-[#2c2c2c] border border-transparent hover:border-[#e9e9e8] dark:hover:border-[#333] text-zinc-800 dark:text-zinc-200 font-medium focus:outline-none cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Description / Notes Body */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs text-zinc-400 dark:text-zinc-500 mb-1">
              <FileText className="w-3.5 h-3.5" />
              <span>Notes & Details</span>
            </div>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Type notes, descriptions, or subtasks here..."
              className="w-full p-3 rounded-md bg-[#f7f6f3]/50 dark:bg-[#191919]/50 border border-[#e9e9e8] dark:border-[#2f2f2f] text-xs text-zinc-800 dark:text-zinc-200 placeholder-zinc-400 dark:placeholder-zinc-600 focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600 resize-none transition-all"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#e9e9e8] dark:border-[#2f2f2f]">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-sm text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:bg-[#efeeea] dark:hover:bg-[#2c2c2c] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-1.5 rounded-sm bg-zinc-900 dark:bg-zinc-100 hover:bg-zinc-800 dark:hover:bg-white text-white dark:text-zinc-900 text-xs font-semibold shadow-xs disabled:opacity-50 transition-all"
            >
              {submitting ? 'Saving...' : isEditing ? 'Save' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
