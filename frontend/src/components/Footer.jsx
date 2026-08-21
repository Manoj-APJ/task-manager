import React from 'react';
import { Heart, Github, Sparkles } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="mt-16 pt-8 pb-12 border-t border-[#e9e9e8] dark:border-[#2f2f2f] text-center select-none">
      <div className="max-w-xl mx-auto space-y-3 px-4">
        {/* Tagline */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#f7f6f3] dark:bg-[#202020] border border-[#e9e9e8] dark:border-[#2f2f2f] text-[11px] font-medium text-zinc-600 dark:text-zinc-400 italic">
          <Sparkles className="w-3 h-3 text-amber-500 flex-shrink-0" />
          <span>&ldquo;What gets measured gets improved&rdquo;</span>
        </div>

        {/* Creator Attribution & GitHub Link */}
        <div className="flex items-center justify-center gap-2 text-xs text-zinc-500 dark:text-zinc-400 font-medium">
          <span>Made with</span>
          <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 animate-pulse inline" />
          <span>by</span>
          <span className="font-semibold text-zinc-900 dark:text-white">Manoj</span>
          <span className="text-zinc-300 dark:text-zinc-700">&bull;</span>
          <a
            href="https://github.com/manojrules/task_manager"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-zinc-700 dark:text-zinc-300 hover:text-indigo-600 dark:hover:text-indigo-400 hover:underline transition-colors"
          >
            <Github className="w-3.5 h-3.5" />
            <span>GitHub Repository</span>
          </a>
        </div>

        {/* System Version */}
        <p className="text-[10px] text-zinc-400 dark:text-zinc-500">
          TaskFlow Workspace v1.0.0 &bull; MERN Stack Architecture
        </p>
      </div>
    </footer>
  );
};
