import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  QrCode,
  Smartphone,
  Stethoscope,
  FlaskConical,
  FileCheck2,
  ShieldCheck,
  Clock,
  ArrowRight,
  CheckCircle2,
  User,
  Mail,
  ClipboardCheck,
  Building2,
  Activity,
} from 'lucide-react';
import { MarketingHeader } from '../../components/layout/MarketingHeader';
import { MarketingFooter } from '../../components/layout/MarketingFooter';
import './Marketing.scss';

export const HomePage = () => {
  const [newsletterSubmitted, setNewsletterSubmitted] = useState(false);
  const [subscriberName, setSubscriberName] = useState('');
  const [subscriberEmail, setSubscriberEmail] = useState('');

  const triageRows = [
    {
      token: '#T-08',
      initials: 'S.M.',
      doctorRoom: 'Dr. Sarah Jenkins • Room 102',
      statusType: 'amber',
      statusLabel: 'Waiting / Vitals',
      wait: '04 min',
    },
    {
      token: '#T-09',
      initials: 'J.W.',
      doctorRoom: 'Dr. Marcus Vance • Room 205',
      statusType: 'blue',
      statusLabel: 'Lab Ordered',
      wait: '12 min',
    },
    {
      token: '#T-10',
      initials: 'R.H.',
      doctorRoom: 'Dr. Sarah Jenkins • Room 102',
      statusType: 'green',
      statusLabel: 'Report Ready',
      wait: '00 min',
    },
    {
      token: '#T-11',
      initials: 'E.L.',
      doctorRoom: 'Dr. Elena Rostova • Room 108',
      statusType: 'amber',
      statusLabel: 'Waiting / Vitals',
      wait: '16 min',
    },
  ];

  const workflowSteps = [
    {
      num: '01',
      title: 'Dynamic Booking',
      desc: 'Patients book verified slots driven by physician shifts, breaks, and clinic holidays.',
      icon: Calendar,
    },
    {
      num: '02',
      title: 'QR Check-In',
      desc: 'Front desk scans arrival passes to dispatch date-scoped OPD tokens without collisions.',
      icon: QrCode,
    },
    {
      num: '03',
      title: 'Live Tracking',
      desc: 'Waiting-room TVs and mobile trackers keep patients updated with real-time ETAs.',
      icon: Smartphone,
    },
    {
      num: '04',
      title: 'Consultation',
      desc: 'Doctors review medical history, autosave clinical notes, and order lab panels.',
      icon: Stethoscope,
    },
    {
      num: '05',
      title: 'Digital Reports',
      desc: 'Labs publish encrypted PDFs with plain-language summaries directly to the portal.',
      icon: FileCheck2,
    },
  ];

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    if (subscriberEmail) {
      setNewsletterSubmitted(true);
    }
  };

  return (
    <div className="marketing-page">
      <MarketingHeader />

      {/* 1. STATIC & AUTHORITATIVE HERO */}
      <section className="clinical-hero">
        <div className="clinical-hero__container">
          <div className="clinical-eyebrow">
            <ShieldCheck size={14} strokeWidth={1.5} />
            <span>HIPAA-Ready • End-to-End Encrypted</span>
          </div>

          <h1 className="clinical-hero__title">
            Precision patient flow from check-in to lab report.
          </h1>

          <p className="clinical-hero__subtitle">
            Real-time OPD token queues, structured appointment routing, and instant
            diagnostic report delivery in one unified clinical workspace.
          </p>

          <div className="clinical-hero__actions">
            <Link to="/register" className="clinical-btn-primary">
              <span>Get Started</span>
              <ArrowRight size={16} strokeWidth={1.5} />
            </Link>
            <Link to="/how-it-works" className="clinical-btn-secondary">
              <span>Explore Clinical Workflow</span>
            </Link>
          </div>

          {/* Static Clinic Triage & OPD Queue Preview Card */}
          <div className="triage-preview">
            <div className="triage-preview__header">
              <div className="triage-preview__title-group">
                <span className="status-dot-static" />
                <div>
                  <strong>Clinic Triage &amp; OPD Queue</strong>
                  <span className="triage-preview__meta">
                    OUTPATIENT DESK • 10:42 AM UTC
                  </span>
                </div>
              </div>
              <div className="triage-preview__stats">
                <span className="mono-chip">TOKENS: 14</span>
                <span className="mono-chip mono-chip--teal">AVG WAIT: 11M</span>
              </div>
            </div>

            <div className="triage-preview__table-wrap">
              <table className="triage-table">
                <thead>
                  <tr>
                    <th>Token ID</th>
                    <th>Patient</th>
                    <th>Assigned Doctor / Room</th>
                    <th>Status</th>
                    <th>Wait Time</th>
                  </tr>
                </thead>
                <tbody>
                  {triageRows.map((row) => (
                    <tr key={row.token}>
                      <td>
                        <span className="token-badge">{row.token}</span>
                      </td>
                      <td>
                        <span className="patient-initials">{row.initials}</span>
                      </td>
                      <td>{row.doctorRoom}</td>
                      <td>
                        <span className={`status-pill status-pill--${row.statusType}`}>
                          {row.statusLabel}
                        </span>
                      </td>
                      <td>
                        <span className="mono-time">{row.wait}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* 2. TRUSTED CLINICS STRIP */}
      <section className="clinical-trusted">
        <div className="clinical-trusted__container">
          <p className="clinical-trusted__label">
            TRUSTED BY OUTPATIENT POLYCLINICS &amp; DIAGNOSTIC LABS
          </p>
          <div className="clinical-trusted__logos">
            <span className="clinical-trusted__item">
              <Building2 size={16} strokeWidth={1.5} /> PrimeCare Polyclinic
            </span>
            <span className="clinical-trusted__item">
              <Activity size={16} strokeWidth={1.5} /> MetroHealth OPD
            </span>
            <span className="clinical-trusted__item">
              <FlaskConical size={16} strokeWidth={1.5} /> Apex Pathology Labs
            </span>
            <span className="clinical-trusted__item">
              <ClipboardCheck size={16} strokeWidth={1.5} /> Northside Diagnostics
            </span>
          </div>
        </div>
      </section>

      {/* 3. BENTO GRID: BUILT FOR DAILY CLINICAL OPERATIONS */}
      <section className="clinical-bento">
        <div className="clinical-bento__container">
          <div className="clinical-section-header">
            <span className="clinical-pill">CLINICAL OPERATIONS</span>
            <h2>Built for daily clinical operations</h2>
            <p>
              Structured workflows that eliminate front-desk bottlenecks and keep
              physicians, lab technicians, and patients aligned.
            </p>
          </div>

          <div className="clinical-bento__grid">
            {/* Card 1: Live Queue Sync */}
            <div className="clinical-card">
              <div className="clinical-card__visual">
                <div className="static-segmented" aria-label="Queue mode display">
                  <span className="static-segmented__item static-segmented__item--active">
                    Walk-In OPD
                  </span>
                  <span className="static-segmented__divider">|</span>
                  <span className="static-segmented__item">
                    Scheduled Slots
                  </span>
                </div>

                <div className="mini-token-list">
                  <div className="mini-token-row">
                    <span className="token-badge">#T-08</span>
                    <div className="mini-token-row__info">
                      <strong>S.M. — General OPD</strong>
                      <span>Room 102 • Dr. Sarah Jenkins</span>
                    </div>
                    <span className="mono-time">04 min</span>
                    <span className="status-pill status-pill--amber">Waiting / Vitals</span>
                  </div>

                  <div className="mini-token-row">
                    <span className="token-badge">#T-09</span>
                    <div className="mini-token-row__info">
                      <strong>J.W. — Cardiology</strong>
                      <span>Room 205 • Dr. Marcus Vance</span>
                    </div>
                    <span className="mono-time">12 min</span>
                    <span className="status-pill status-pill--blue">Lab Ordered</span>
                  </div>
                </div>
              </div>

              <div className="clinical-card__body">
                <h3>Live Queue Sync</h3>
                <p>
                  Coordinate walk-in OPD triage and scheduled appointments with
                  date-scoped token sequencing and deterministic wait calculation.
                </p>
              </div>
            </div>

            {/* Card 2: Live Tracker Mode */}
            <div className="clinical-card">
              <div className="clinical-card__visual">
                <div className="patient-journey-card">
                  <div className="patient-journey-card__top">
                    <div>
                      <span className="mono-label">TOKEN #T-08</span>
                      <strong>Patient Journey Status</strong>
                    </div>
                    <span className="eta-badge">
                      <Clock size={12} strokeWidth={1.5} /> ETA 08 min
                    </span>
                  </div>

                  <div className="clinical-stepper">
                    <div className="stepper-item stepper-item--done">
                      <span className="stepper-node" />
                      <span>Checked In</span>
                    </div>
                    <div className="stepper-line stepper-line--done" />
                    <div className="stepper-item stepper-item--active">
                      <span className="stepper-node" />
                      <span>Vitals</span>
                    </div>
                    <div className="stepper-line" />
                    <div className="stepper-item">
                      <span className="stepper-node" />
                      <span>Consultation</span>
                    </div>
                    <div className="stepper-line" />
                    <div className="stepper-item">
                      <span className="stepper-node" />
                      <span>Report Ready</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="clinical-card__body">
                <h3>Live Tracker Mode</h3>
                <p>
                  Patients view their exact 4-stage clinical progress from their
                  phone with clear wait-time estimates and turn notifications.
                </p>
              </div>
            </div>

            {/* Card 3: Unified Clinical Workspace */}
            <div className="clinical-card clinical-card--wide">
              <div className="clinical-card__visual clinical-card__visual--handoff">
                <div className="handoff-diagram">
                  <div className="handoff-node">
                    <div className="handoff-node__icon">
                      <ClipboardCheck size={18} strokeWidth={1.5} />
                    </div>
                    <strong>Reception Desk</strong>
                    <span className="mono-meta">Check-In &amp; Token Issue</span>
                  </div>

                  <div className="handoff-connector" aria-hidden="true">
                    <span className="handoff-line" />
                    <ArrowRight size={14} strokeWidth={1.5} />
                    <span className="handoff-line" />
                  </div>

                  <div className="handoff-node handoff-node--primary">
                    <div className="handoff-node__icon">
                      <Stethoscope size={18} strokeWidth={1.5} />
                    </div>
                    <strong>Consulting Physician</strong>
                    <span className="mono-meta">Clinical Notes &amp; Orders</span>
                  </div>

                  <div className="handoff-connector" aria-hidden="true">
                    <span className="handoff-line" />
                    <ArrowRight size={14} strokeWidth={1.5} />
                    <span className="handoff-line" />
                  </div>

                  <div className="handoff-node">
                    <div className="handoff-node__icon">
                      <FlaskConical size={18} strokeWidth={1.5} />
                    </div>
                    <strong>Pathology Lab</strong>
                    <span className="mono-meta">Specimen &amp; Report Sync</span>
                  </div>
                </div>
              </div>

              <div className="clinical-card__body">
                <h3>Unified Clinical Workspace</h3>
                <p>
                  Connect reception check-ins, consulting physicians, and pathology
                  laboratories in one structured handoff with zero paper slips.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. 5-STEP WORKFLOW */}
      <section className="clinical-workflow">
        <div className="clinical-workflow__container">
          <div className="clinical-section-header">
            <span className="clinical-pill">CLINICAL WORKFLOW</span>
            <h2>Five steps from booking to report delivery</h2>
          </div>

          <div className="workflow-cards-grid">
            {workflowSteps.map((step) => {
              const IconComp = step.icon;
              return (
                <div key={step.num} className="workflow-porcelain-card">
                  <div className="workflow-porcelain-card__top">
                    <span className="workflow-index">{step.num}</span>
                    <div className="workflow-icon-box">
                      <IconComp size={18} strokeWidth={1.5} color="#0F766E" />
                    </div>
                  </div>
                  <h4>{step.title}</h4>
                  <p>{step.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. FINAL CTA / DEMO SIGNUP BANNER */}
      <section className="clinical-cta-section">
        <div className="clinical-cta-card">
          <span className="clinical-pill">CLINICAL DEPLOYMENT</span>
          <h2>Ready to standardize your clinic&apos;s patient flow?</h2>
          <p>
            Streamline OPD queues, eliminate double-bookings, and deliver encrypted
            diagnostic reports to every patient.
          </p>

          {newsletterSubmitted ? (
            <div className="clinical-newsletter-success">
              <CheckCircle2 size={20} strokeWidth={1.5} color="#15803D" />
              <div>
                <strong>Demo guide requested</strong>
                <span>We have sent our clinical workflow documentation to your email.</span>
              </div>
            </div>
          ) : (
            <form className="clinical-newsletter-form" onSubmit={handleNewsletterSubmit}>
              <div className="clinical-input-wrap">
                <User size={16} strokeWidth={1.5} className="input-icon" />
                <input
                  type="text"
                  placeholder="Clinician or Administrator Name"
                  value={subscriberName}
                  onChange={(e) => setSubscriberName(e.target.value)}
                  required
                />
              </div>

              <div className="clinical-input-wrap">
                <Mail size={16} strokeWidth={1.5} className="input-icon" />
                <input
                  type="email"
                  placeholder="Work Email Address"
                  value={subscriberEmail}
                  onChange={(e) => setSubscriberEmail(e.target.value)}
                  required
                />
              </div>

              <button type="submit" className="clinical-btn-primary">
                Request Demo Guide
              </button>
            </form>
          )}
        </div>
      </section>

      <MarketingFooter />
    </div>
  );
};
