import React from 'react';
import { Heart, Github, Sparkles } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="mt-16 pt-8 pb-12 border-t border-[#e9e9e8] dark:border-[#2f2f2f] text-center select-none">
      <div className="max-w-xl mx-auto space-y-3 px-4">
        {/* Quote with matched, elegant typography */}
        <p className="text-xs text-zinc-400 dark:text-zinc-500 font-normal">
          &ldquo;What gets measured gets improved.&rdquo;
        </p>

        {/* Creator Attribution & View Source Code Link */}
        <div className="flex items-center justify-center gap-2 text-xs text-zinc-500 dark:text-zinc-400 font-medium">
          <span>Made with</span>
          <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 inline" />
          <span>by</span>
          <span className="font-semibold text-zinc-900 dark:text-white">Manoj</span>
          <span className="text-zinc-300 dark:text-zinc-700">&bull;</span>
          <a
            href="https://github.com/manojrules/task_manager"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white hover:underline transition-colors"
          >
            <Github className="w-3.5 h-3.5" />
            <span>View Source Code</span>
          </a>
        </div>

        {/* Brand Version */}
        <p className="text-[11px] text-zinc-400 dark:text-zinc-500">
          Taskie &bull; v1.0.0
        </p>
      </div>
    </footer>
  );
};
