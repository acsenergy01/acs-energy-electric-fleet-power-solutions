
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AppRoute } from '../types';
import { Menu, X } from 'lucide-react';

const Navigation: React.FC = () => {
  const [isOpen, setIsOpen] = React.useState(false);
  const location = useLocation();

  const navLinks = [
    { label: 'How it Works', path: AppRoute.HowItWorks },
    { label: 'For Fleets', path: AppRoute.ForFleets },
    { label: 'FAQ', path: AppRoute.FAQ },
    { label: 'Contact', path: AppRoute.Contact },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-100 py-3">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center">
          {/* Logo */}
          <Link to={AppRoute.Home} className="flex items-center">
            <img 
              src="/acs-energy-logo.png" 
              alt="ACS Energy - Renewable Power for Electric Fleets" 
              className="h-12 md:h-14 w-auto object-contain"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
                const parent = e.currentTarget.parentElement;
                if (parent && !parent.querySelector('.logo-fallback')) {
                  const fallback = document.createElement('span');
                  fallback.className = 'logo-fallback text-xl font-bold tracking-tight text-[#0a192f]';
                  fallback.innerHTML = 'ACS <span class="text-emerald-500">ENERGY</span>';
                  parent.appendChild(fallback);
                }
              }}
            />
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className="text-sm font-medium text-slate-600 hover:text-emerald-600 transition-colors"
              >
                {link.label}
              </Link>
            ))}
            <div className="flex items-center space-x-4 pl-4 border-l border-gray-200">
              <Link to={AppRoute.Login} className="text-sm font-medium text-slate-600 hover:text-slate-900">
                Login
              </Link>
              <Link
                to={AppRoute.Assessment}
                className="bg-[#0a192f] text-white px-5 py-2.5 rounded-full text-sm font-semibold hover:bg-slate-800 transition-all shadow-md hover:shadow-lg"
              >
                Get Savings Assessment
              </Link>
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-slate-600 hover:text-slate-900 focus:outline-none"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      {isOpen && (
        <div className="md:hidden bg-white border-b border-gray-100">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setIsOpen(false)}
                className="block px-3 py-2 text-base font-medium text-slate-600 hover:bg-slate-50 rounded-md"
              >
                {link.label}
              </Link>
            ))}
            <Link
              to={AppRoute.Assessment}
              onClick={() => setIsOpen(false)}
              className="block px-3 py-2 text-base font-semibold text-emerald-600 hover:bg-emerald-50 rounded-md"
            >
              Get Assessment
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navigation;
