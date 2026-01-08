import React from 'react';

const Logo = ({ className = '' }) => {
  return (
    <div className={`flex items-center gap-3 ${className}`} data-testid="logo">
      <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center shadow-lg">
        <span className="text-white font-bold text-lg font-outfit">OX</span>
      </div>
      <span className="text-2xl font-bold font-outfit bg-gradient-to-r from-violet-400 to-blue-400 bg-clip-text text-transparent">
        OneXifly
      </span>
    </div>
  );
};

export default Logo;