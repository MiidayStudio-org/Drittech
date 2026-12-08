import React, { useState, useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Lock, ShieldAlert } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { Button } from '../ui/Button';
import { useAuth } from '../../context/AuthContext';
import apiClient from '../../services/apiClient';

const INACTIVITY_TIMEOUT_MS = 7 * 60 * 1000; // 7 minutes for shared clinical terminals

export const DashboardLayout = () => {
  const location = useLocation();
  const { role, user, logout } = useAuth();
  const [isLocked, setIsLocked] = useState(false);
  const [unlockPassword, setUnlockPassword] = useState('');
  const [unlockError, setUnlockError] = useState('');
  const [unlocking, setUnlocking] = useState(false);
  const timerRef = useRef(null);

  const enforcesAutoLock = role === 'receptionist' || role === 'doctor';

  useEffect(() => {
    if (!enforcesAutoLock) return;

    const resetTimer = () => {
      if (isLocked) return;
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        setIsLocked(true);
      }, INACTIVITY_TIMEOUT_MS);
    };

    const events = ['mousemove', 'keydown', 'click', 'scroll'];
    events.forEach((ev) => window.addEventListener(ev, resetTimer, { passive: true }));
    resetTimer();

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      events.forEach((ev) => window.removeEventListener(ev, resetTimer));
    };
  }, [enforcesAutoLock, isLocked]);

  const handleUnlock = async (e) => {
    e.preventDefault();
    if (!unlockPassword) return;
    try {
      setUnlocking(true);
      setUnlockError('');
      await apiClient.post('/auth/login', {
        email: user?.email,
        password: unlockPassword,
      });
      setIsLocked(false);
      setUnlockPassword('');
    } catch (err) {
      setUnlockError('Invalid password. Please try again.');
    } finally {
      setUnlocking(false);
    }
  };

  // Determine dynamic title based on active path
  const getHeaderMeta = () => {
    const p = location.pathname;
    if (p.includes('/admin/queue') || p.includes('/reception/queue') || p.includes('/doctor/queue')) {
      return { title: 'Live Patient Queue', subtitle: 'Real-time patient flow, wait-time estimation, and room dispatch' };
    }
    if (p.includes('/doctor/consultation')) {
      return { title: 'Clinical Consultation Workspace', subtitle: 'Doctor assessment, diagnosis, prescription, and diagnostics' };
    }
    if (p.includes('/reception/register-patient')) {
      return { title: 'Patient Registration & Check-in', subtitle: 'Instant token generation and queue assignment' };
    }
    if (p.includes('/lab/upload-report')) {
      return { title: 'Diagnostic Report Upload', subtitle: 'Secure verification, AI plain-language summary, and publishing' };
    }
    if (p.includes('/lab')) {
      return { title: 'Diagnostic Laboratory Center', subtitle: 'Order processing, sample tracking, and pathology reports' };
    }
    if (p.includes('/admin/analytics')) {
      return { title: 'Clinic Flow Analytics', subtitle: 'Patient volume, wait times, provider utilization, and turnaround metrics' };
    }
    if (p.includes('/admin/audit-logs')) {
      return { title: 'System & Clinical Audit Trail', subtitle: 'Security and data governance logs' };
    }
    if (p.includes('/patient/reports')) {
      return { title: 'Diagnostic Lab Reports', subtitle: 'Encrypted patient records and verified lab results' };
    }
    if (p.includes('/patient')) {
      return { title: 'Patient Health Portal', subtitle: 'Your active tokens, visits, and reports' };
    }

    return {
      title: `${role ? role.replace('_', ' ').toUpperCase() : 'MANAGEMENT'} CONSOLE`,
      subtitle: 'Drittech Clinic & Diagnostic Center Operations',
    };
  };

  const meta = getHeaderMeta();

  return (
    <div className="app-container">
      <Sidebar />
      <main className="dashboard-main">
        <Topbar title={meta.title} subtitle={meta.subtitle} />
        <div className="content-container">
          <Outlet />
        </div>
      </main>

      {isLocked && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(9, 11, 16, 0.94)',
            backdropFilter: 'blur(12px)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem',
          }}
        >
          <form
            onSubmit={handleUnlock}
            style={{
              width: '100%',
              maxWidth: '400px',
              backgroundColor: '#121520',
              border: '1px solid #1E2538',
              borderRadius: '16px',
              padding: '2rem',
              textAlign: 'center',
            }}
          >
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '12px',
                backgroundColor: 'rgba(245, 158, 11, 0.14)',
                color: '#FBBF24',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1rem',
              }}
            >
              <Lock size={24} />
            </div>
            <h3 style={{ margin: '0 0 0.4rem', color: '#FFFFFF' }}>Terminal Auto-Locked</h3>
            <p style={{ margin: '0 0 1.25rem', fontSize: '0.85rem', color: '#94A3B8' }}>
              Session locked after inactivity on shared {role} terminal ({user?.email}).
            </p>

            {unlockError && (
              <div style={{ color: '#F87171', fontSize: '0.8rem', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem' }}>
                <ShieldAlert size={14} /> {unlockError}
              </div>
            )}

            <input
              type="password"
              placeholder="Enter your password to unlock"
              value={unlockPassword}
              onChange={(e) => setUnlockPassword(e.target.value)}
              autoFocus
              style={{
                width: '100%',
                padding: '0.75rem',
                backgroundColor: '#171B29',
                border: '1px solid #1E2538',
                borderRadius: '8px',
                color: '#FFFFFF',
                marginBottom: '1rem',
              }}
            />

            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
              <Button type="button" variant="outline" onClick={logout}>
                Sign Out
              </Button>
              <Button type="submit" variant="primary" loading={unlocking}>
                Unlock Session
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
