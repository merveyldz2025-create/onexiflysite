import React from 'react';
import { Link } from 'react-router-dom';
import Logo from './Logo';

const Header = () => {
  return (
    <header className="border-b border-white/10 bg-black/20 backdrop-blur-lg sticky top-0 z-50" data-testid="header">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link to="/" data-testid="header-logo-link">
            <Logo />
          </Link>
          
          <nav className="flex items-center gap-6">
            <Link 
              to="/profiller" 
              className="text-slate-300 hover:text-white transition-colors font-medium"
              data-testid="nav-profiles-link"
            >
              Profiller
            </Link>
            <Link 
              to="/hakkimizda" 
              className="text-slate-300 hover:text-white transition-colors font-medium"
              data-testid="nav-about-link"
            >
              Hakkımızda
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;