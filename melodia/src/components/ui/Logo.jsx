import React from "react";

export const Logo = ({ className = "" }) => {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {/* Animated Soundwave / Glow Logo Icon */}
      <div className="relative flex items-center justify-center w-10 h-10 shrink-0">
        {/* Circular glow effect */}
        <div className="absolute inset-0 bg-brand-500/40 blur-md rounded-full animate-pulse-slow"></div>
        
        {/* Circular frame with gradient border */}
        <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-brand-600 to-orange-400 p-[2px] shadow-lg">
          <div className="w-full h-full rounded-full bg-white dark:bg-black/90 flex items-center justify-center gap-[2.5px] overflow-hidden p-[8px]">
            {/* Dynamic Soundwave bars using CSS animations */}
            <div className="w-1.5 h-full bg-brand-500 rounded-full animate-soundwave-1 origin-center" />
            <div className="w-1.5 h-full bg-orange-400 rounded-full animate-soundwave-2 origin-center" />
            <div className="w-1.5 h-full bg-brand-500 rounded-full animate-soundwave-3 origin-center" />
            <div className="w-1.5 h-full bg-brand-600 rounded-full animate-soundwave-4 origin-center" />
          </div>
        </div>
      </div>

      {/* Brand Text */}
      <span className="font-display text-xl font-bold text-gray-900 dark:text-white whitespace-nowrap">
        Just<span className="text-gradient">Soulful</span>Store
      </span>
    </div>
  );
};

export default Logo;
