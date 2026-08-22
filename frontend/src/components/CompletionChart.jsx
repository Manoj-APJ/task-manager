import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';
import { useTheme } from '../context/ThemeContext';
import { BarChart3 } from 'lucide-react';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const rawDate = label;
    const formattedDate = new Date(rawDate + 'T00:00:00').toLocaleDateString(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });

    return (
      <div className="bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 border border-zinc-700 dark:border-zinc-300 px-3 py-2 rounded shadow-lg text-[11px]">
        <p className="font-medium text-zinc-400 dark:text-zinc-500 mb-0.5">{formattedDate}</p>
        <p className="font-bold text-sm font-mono">
          {payload[0].value} {payload[0].value === 1 ? 'task completed' : 'tasks completed'}
        </p>
      </div>
    );
  }
  return null;
};

export const CompletionChart = ({ data = [] }) => {
  const { isDark } = useTheme();

  const chartData = data.map(item => {
    const d = new Date(item.date + 'T00:00:00');
    const dayLabel = d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric' });
    return {
      ...item,
      displayDate: dayLabel
    };
  });

  const totalCompletions = data.reduce((acc, curr) => acc + (curr.completedCount || 0), 0);

  return (
    <div className="bg-white dark:bg-[#202020] border border-[#e9e9e8] dark:border-[#2f2f2f] p-5 rounded-lg shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 pb-3 border-b border-[#e9e9e8] dark:border-[#2f2f2f]">
        <div className="flex items-center gap-2">
          <span className="text-base">📊</span>
          <div>
            <h3 className="text-xs font-semibold text-zinc-900 dark:text-white">
              Weekly Activity
            </h3>
            <p className="text-[11px] text-zinc-400 dark:text-zinc-500">
              Tasks completed in the past 7 days
            </p>
          </div>
        </div>

        <div className="text-[11px] font-mono px-2.5 py-1 rounded bg-[#f7f6f3] dark:bg-[#191919] text-zinc-600 dark:text-zinc-400 border border-[#e9e9e8] dark:border-[#2f2f2f] w-fit">
          Weekly Total: <span className="font-bold text-zinc-900 dark:text-white">{totalCompletions}</span>
        </div>
      </div>

      <div className="h-56 w-full pt-2">
        {chartData.length === 0 ? (
          <div className="h-full flex items-center justify-center text-xs text-zinc-400">
            No completed tasks recorded this week
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke={isDark ? '#2c2c2c' : '#f0efeb'}
              />
              <XAxis
                dataKey="date"
                tickFormatter={(val) => {
                  const d = new Date(val + 'T00:00:00');
                  return d.toLocaleDateString(undefined, { weekday: 'short' });
                }}
                stroke={isDark ? '#787774' : '#9b9a97'}
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                allowDecimals={false}
                stroke={isDark ? '#787774' : '#9b9a97'}
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: isDark ? '#262626' : '#f7f6f3' }} />
              <Bar
                dataKey="completedCount"
                fill={isDark ? '#e4e4e7' : '#3f3f46'}
                radius={[3, 3, 0, 0]}
                maxBarSize={36}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
};
