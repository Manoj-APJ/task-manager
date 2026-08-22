import React from 'react';

export const StatCardSkeleton = () => (
  <div className="bg-white dark:bg-[#202020] border border-[#e9e9e8] dark:border-[#2f2f2f] p-4 sm:p-5 rounded-xl shadow-xs animate-pulse flex flex-col justify-between h-full min-h-[110px]">
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2.5">
        <div className="w-7 h-7 bg-zinc-200 dark:bg-zinc-800 rounded-lg"></div>
        <div className="w-20 h-3.5 bg-zinc-200 dark:bg-zinc-800 rounded-md"></div>
      </div>
      <div className="w-10 h-4 bg-zinc-200 dark:bg-zinc-800 rounded-full"></div>
    </div>
    <div className="mt-3 space-y-2">
      <div className="w-12 h-7 bg-zinc-200 dark:bg-zinc-800 rounded-md"></div>
      <div className="w-28 h-3 bg-zinc-100 dark:bg-zinc-800 rounded-md"></div>
    </div>
  </div>
);

export const ChartSkeleton = () => (
  <div className="bg-white dark:bg-[#202020] border border-[#e9e9e8] dark:border-[#2f2f2f] p-5 rounded-lg shadow-xs animate-pulse">
    <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#e9e9e8] dark:border-[#2f2f2f]">
      <div className="w-36 h-4 bg-zinc-200 dark:bg-zinc-800 rounded-md"></div>
      <div className="w-24 h-4 bg-zinc-200 dark:bg-zinc-800 rounded-md"></div>
    </div>
    <div className="h-56 w-full bg-zinc-100/50 dark:bg-zinc-800/40 rounded-lg flex items-end justify-between p-4 gap-3">
      <div className="w-full h-1/4 bg-zinc-200 dark:bg-zinc-700 rounded-t-sm"></div>
      <div className="w-full h-1/2 bg-zinc-200 dark:bg-zinc-700 rounded-t-sm"></div>
      <div className="w-full h-3/4 bg-zinc-200 dark:bg-zinc-700 rounded-t-sm"></div>
      <div className="w-full h-1/3 bg-zinc-200 dark:bg-zinc-700 rounded-t-sm"></div>
      <div className="w-full h-2/3 bg-zinc-200 dark:bg-zinc-700 rounded-t-sm"></div>
      <div className="w-full h-4/5 bg-zinc-200 dark:bg-zinc-700 rounded-t-sm"></div>
      <div className="w-full h-1/2 bg-zinc-200 dark:bg-zinc-700 rounded-t-sm"></div>
    </div>
  </div>
);

export const TaskRowSkeleton = () => (
  <div className="grid grid-cols-12 px-4 py-3 items-center gap-2 animate-pulse">
    <div className="col-span-6 sm:col-span-5 flex items-center gap-2.5">
      <div className="w-4 h-4 bg-zinc-200 dark:bg-zinc-800 rounded-[3px]"></div>
      <div className="w-3/5 h-3.5 bg-zinc-200 dark:bg-zinc-800 rounded-md"></div>
    </div>
    <div className="col-span-3 sm:col-span-2">
      <div className="w-14 h-4.5 bg-zinc-200 dark:bg-zinc-800 rounded-sm"></div>
    </div>
    <div className="col-span-3 sm:col-span-2">
      <div className="w-14 h-4.5 bg-zinc-200 dark:bg-zinc-800 rounded-sm"></div>
    </div>
    <div className="hidden sm:block col-span-2">
      <div className="w-16 h-3.5 bg-zinc-100 dark:bg-zinc-800 rounded-md"></div>
    </div>
    <div className="hidden sm:block col-span-1">
      <div className="w-8 h-4 bg-zinc-100 dark:bg-zinc-800 rounded-md ml-auto"></div>
    </div>
  </div>
);
