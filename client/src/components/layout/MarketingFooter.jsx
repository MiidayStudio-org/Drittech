import React from 'react';
import { Link } from 'react-router-dom';
import { Activity, ShieldCheck } from 'lucide-react';
import './MarketingFooter.scss';

export const MarketingFooter = () => {
  return (
    <footer className="marketing-footer">
      <div className="marketing-footer__container">
        <div className="marketing-footer__grid">
          <div className="marketing-footer__brand">
            <Link to="/" className="marketing-footer__logo">
              <div className="marketing-footer__logo-icon">
                <Activity size={18} strokeWidth={1.75} color="#0F766E" />
              </div>
              <span className="marketing-footer__logo-text">Drittech</span>
            </Link>
            <p className="marketing-footer__tagline">
              Editorial clinical flow, outpatient queue coordination, and digital diagnostic delivery for polyclinics and pathology laboratories.
            </p>
            <div className="marketing-footer__status-pill">
              <span className="status-dot" />
              <span>All Clinical Systems Operational • 99.98% Uptime</span>
            </div>
          </div>

          <div className="marketing-footer__column">
            <h4>Product</h4>
            <ul>
              <li><Link to="/features">Platform Features</Link></li>
              <li><Link to="/how-it-works">Clinical Workflow</Link></li>
              <li><Link to="/solutions/clinics">For Polyclinics</Link></li>
              <li><Link to="/solutions/diagnostic-centers">For Diagnostic Labs</Link></li>
              <li><Link to="/security">Security Architecture</Link></li>
            </ul>
          </div>

          <div className="marketing-footer__column">
            <h4>Live Workspaces</h4>
            <ul>
              <li><Link to="/login">Clinic Admin Console</Link></li>
              <li><Link to="/login">Receptionist Queue Desk</Link></li>
              <li><Link to="/login">Doctor Clinical Workspace</Link></li>
              <li><Link to="/login">Diagnostic Lab Desk</Link></li>
              <li><Link to="/track/track_james_wilson_demo_token_123">Patient Mobile Tracker</Link></li>
              <li><Link to="/display/all/all" target="_blank">Waiting-Room TV Display</Link></li>
            </ul>
          </div>

          <div className="marketing-footer__column">
            <h4>Company &amp; Compliance</h4>
            <ul>
              <li><Link to="/about">About Drittech</Link></li>
              <li><Link to="/contact">Contact &amp; Support</Link></li>
              <li><Link to="/privacy">Privacy Policy</Link></li>
              <li><Link to="/terms">Terms of Service</Link></li>
            </ul>
          </div>
        </div>

        <div className="marketing-footer__bottom">
          <p>© {new Date().getFullYear()} Drittech Health Systems. All rights reserved.</p>
          <div className="marketing-footer__compliance">
            <ShieldCheck size={15} strokeWidth={1.5} color="#0F766E" />
            <span>HIPAA-Ready Architecture • End-to-End Encrypted • Audit Logged</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
