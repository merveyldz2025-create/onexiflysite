import React from 'react';

const SkeletonCard = () => {
  return (
    <div className="glass-card overflow-hidden animate-pulse">
      <div className="p-4 pb-3">
        <div className="relative w-full aspect-square mb-3">
          <div className="w-full h-full bg-white/10 rounded-full"></div>
        </div>
        <div className="h-4 bg-white/10 rounded mb-2 w-3/4 mx-auto"></div>
        <div className="h-3 bg-white/10 rounded mb-2 w-1/2 mx-auto"></div>
        <div className="flex gap-1 justify-center">
          <div className="h-5 bg-white/10 rounded-full w-12"></div>
          <div className="h-5 bg-white/10 rounded-full w-16"></div>
        </div>
      </div>
    </div>
  );
};

export default SkeletonCard;