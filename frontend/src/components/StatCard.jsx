import React from 'react';
import { CheckCircle2, Clock, ListTodo, TrendingUp, Check } from 'lucide-react';

export const StatCard = ({
  title,
  value,
  subtitle,
  type = 'total',
  percentage,
  isSelected = false,
  onClick
}) => {
  const configs = {
    total: {
      icon: ListTodo,
      iconColor: 'text-zinc-700 dark:text-zinc-200',
      iconBg: 'bg-zinc-100 dark:bg-zinc-800 border border-zinc-200/80 dark:border-zinc-700',
      activeBorder: 'border-zinc-900 dark:border-zinc-100 ring-1 ring-zinc-900 dark:ring-zinc-100'
    },
    completed: {
      icon: CheckCircle2,
      iconColor: 'text-emerald-600 dark:text-emerald-400',
      iconBg: 'bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/60',
      activeBorder: 'border-emerald-500 dark:border-emerald-400 ring-1 ring-emerald-500 dark:ring-emerald-400'
    },
    pendingToday: {
      icon: Clock,
      iconColor: 'text-amber-600 dark:text-amber-400',
      iconBg: 'bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/60',
      activeBorder: 'border-amber-500 dark:border-amber-400 ring-1 ring-amber-500 dark:ring-amber-400'
    }
  };

  const config = configs[type] || configs.total;
  const Icon = config.icon;

  // Format title to sentence case
  const formattedTitle = title.charAt(0).toUpperCase() + title.slice(1);

  return (
    <div
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick?.();
        }
      }}
      className={`group relative bg-white dark:bg-[#202020] border p-4 sm:p-5 rounded-xl shadow-xs transition-all duration-150 cursor-pointer select-none text-left focus:outline-none flex flex-col justify-between h-full min-h-[110px] ${
        isSelected
          ? `${config.activeBorder} bg-zinc-50/80 dark:bg-[#252525] shadow-sm`
          : 'border-[#e9e9e8] dark:border-[#2f2f2f] hover:border-zinc-300 dark:hover:border-zinc-600 hover:bg-zinc-50/50 dark:hover:bg-[#242424]'
      }`}
    >
      {/* Top Row: Icon + Title + (Active / Percentage Badge) */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${config.iconBg}`}>
            <Icon className={`w-3.5 h-3.5 ${config.iconColor}`} />
          </div>
          <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 truncate">
            {formattedTitle}
          </span>
        </div>

        <div className="flex items-center gap-1.5 flex-shrink-0">
          {percentage !== undefined && (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-800/50 font-mono">
              <TrendingUp className="w-2.5 h-2.5" />
              {percentage}%
            </span>
          )}
          {isSelected && (
            <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900">
              Active
            </span>
          )}
        </div>
      </div>

      {/* Main Metric Value and Subtitle in consistent layout */}
      <div className="mt-3 space-y-1">
        <div className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-white font-mono leading-none">
          {value}
        </div>
        {subtitle && (
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 font-medium truncate pt-1">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
};
