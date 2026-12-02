import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, ArrowRight } from 'lucide-react';
import { Button } from '../ui/Button';
import { useAuth } from '../../context/AuthContext';
import './MarketingHeader.scss';

export const MarketingHeader = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const { isAuthenticated, role } = useAuth();

  const getDashboardPath = () => {
    switch (role) {
      case 'doctor':
        return '/app/doctor';
      case 'receptionist':
        return '/app/reception';
      case 'lab_technician':
        return '/app/lab';
      case 'patient':
        return '/patient';
      default:
        return '/app/admin';
    }
  };

  const navLinks = [
    { label: 'Features', href: '/features' },
    { label: 'Clinics', href: '/solutions/clinics' },
    { label: 'Diagnostic Labs', href: '/solutions/diagnostic-centers' },
    { label: 'How It Works', href: '/how-it-works' },
    { label: 'Security', href: '/security' },
    { label: 'About', href: '/about' },
    { label: 'Contact', href: '/contact' },
  ];

  return (
    <header className="marketing-header">
      <div className="marketing-header__container">
        <Link to="/" className="marketing-header__logo">
          <div className="marketing-header__logo-icon">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
            </svg>
          </div>
          <span className="marketing-header__logo-text">Drittech</span>
        </Link>

        <nav className="marketing-header__nav">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              to={link.href}
              className={`marketing-header__link ${
                location.pathname === link.href ? 'marketing-header__link--active' : ''
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="marketing-header__actions">
          {isAuthenticated ? (
            <Link to={getDashboardPath()} className="btn-getstarted">
              <span>Dashboard</span>
              <ArrowRight size={15} />
            </Link>
          ) : (
            <>
              <Link to="/login" className="btn-signin">
                Sign in
              </Link>
              <Link to="/register" className="btn-getstarted">
                Get Started
              </Link>
            </>
          )}
        </div>

        <button
          className="marketing-header__mobile-toggle"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle Navigation Menu"
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="marketing-header__mobile-menu">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              to={link.href}
              className="marketing-header__mobile-link"
              onClick={() => setMobileMenuOpen(false)}
            >
              {link.label}
            </Link>
          ))}
          <div className="marketing-header__mobile-actions">
            {isAuthenticated ? (
              <Link to={getDashboardPath()} onClick={() => setMobileMenuOpen(false)}>
                <Button variant="primary" className="w-full">
                  Go to Dashboard
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="outline" className="w-full">
                    Sign In
                  </Button>
                </Link>
                <Link to="/register" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="primary" className="w-full">
                    Get Started
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
