import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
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
} from 'lucide-react';
import { MarketingHeader } from '../../components/layout/MarketingHeader';
import { MarketingFooter } from '../../components/layout/MarketingFooter';
import './Marketing.scss';

export const HomePage = () => {
  const [queueTab, setQueueTab] = useState('walkins');
  const [newsletterSubmitted, setNewsletterSubmitted] = useState(false);
  const [subscriberName, setSubscriberName] = useState('');
  const [subscriberEmail, setSubscriberEmail] = useState('');

  const walkInTokens = [
    { token: '#T-14', patient: 'Sophia Martinez', dept: 'General OPD • Room 102', wait: '04 min', status: 'vitals', statusLabel: 'In Vitals' },
    { token: '#T-15', patient: 'James Wilson', dept: 'Cardiology • Room 205', wait: '12 min', status: 'lab', statusLabel: 'Lab Ordered' },
    { token: '#T-16', patient: 'Robert Henderson', dept: 'General OPD • Room 102', wait: '18 min', status: 'ready', statusLabel: 'Report Ready' },
  ];

  const appointmentTokens = [
    { token: '#A-08', patient: 'Elena Rostova', dept: 'Cardiology • 10:30 AM', wait: 'On Time', status: 'ready', statusLabel: 'Checked In' },
    { token: '#A-09', patient: 'Emma Watson-Lee', dept: 'Pediatrics • 10:45 AM', wait: '06 min', status: 'vitals', statusLabel: 'In Vitals' },
    { token: '#A-10', patient: 'David Kim', dept: 'Diagnostics • 11:00 AM', wait: '15 min', status: 'lab', statusLabel: 'Lab Ordered' },
  ];

  const activeQueueList = queueTab === 'walkins' ? walkInTokens : appointmentTokens;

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
    <div className="marketing-page clinical-light">
      <MarketingHeader />

      {/* 1. HERO SECTION */}
      <section className="clinical-hero">
        <div className="clinical-hero__grid-bg" aria-hidden="true" />
        <div className="clinical-hero__vignette" aria-hidden="true" />

        <div className="clinical-hero__container">
          <div className="clinical-eyebrow">
            <ShieldCheck size={14} strokeWidth={1.75} />
            <span>HIPAA-READY • END-TO-END ENCRYPTED</span>
          </div>

          <h1 className="clinical-hero__title">
            Precision patient flow from check-in to lab report.
          </h1>

          <p className="clinical-hero__subtitle">
            Real-time OPD token queues, automated appointment routing, and instant
            diagnostic lab sync in one unified clinical workspace.
          </p>

          <div className="clinical-hero__actions">
            <Link to="/register" className="clinical-btn-primary">
              <span>Book a Clinic Demo</span>
              <ArrowRight size={16} strokeWidth={1.75} />
            </Link>
            <Link to="/how-it-works" className="clinical-btn-secondary">
              <span>View Clinical Workflow</span>
            </Link>
          </div>

          {/* Realistic Light-Mode Clinic Triage & Live Queue Preview Card */}
          <div className="triage-preview">
            <div className="triage-preview__header">
              <div className="triage-preview__title-group">
                <span className="live-indicator" />
                <div>
                  <strong>Clinic Triage &amp; Live Queue</strong>
                  <span className="triage-preview__meta">
                    Polyclinic OPD • Synchronized 02s ago
                  </span>
                </div>
              </div>
              <div className="triage-preview__stats">
                <span className="mono-chip">ACTIVE TOKENS: 14</span>
                <span className="mono-chip mono-chip--teal">AVG WAIT: 11M</span>
              </div>
            </div>

            <div className="triage-preview__table-wrap">
              <table className="triage-table">
                <thead>
                  <tr>
                    <th>Token</th>
                    <th>Patient</th>
                    <th>Assigned Room &amp; Physician</th>
                    <th>Est. Wait</th>
                    <th>Clinical Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><span className="token-badge">#T-14</span></td>
                    <td>
                      <strong>Sophia Martinez</strong>
                      <span className="sub-id">PAT-2026-0002</span>
                    </td>
                    <td>Room 102 • Dr. Sarah Jenkins (General OPD)</td>
                    <td><span className="mono-time">04 mins</span></td>
                    <td><span className="status-pill status-pill--amber">In Vitals</span></td>
                  </tr>
                  <tr>
                    <td><span className="token-badge">#T-15</span></td>
                    <td>
                      <strong>James Wilson</strong>
                      <span className="sub-id">PAT-2026-0001</span>
                    </td>
                    <td>Room 205 • Dr. Marcus Vance (Cardiology)</td>
                    <td><span className="mono-time">12 mins</span></td>
                    <td><span className="status-pill status-pill--cobalt">Lab Ordered</span></td>
                  </tr>
                  <tr>
                    <td><span className="token-badge">#T-16</span></td>
                    <td>
                      <strong>Robert Henderson</strong>
                      <span className="sub-id">PAT-2026-0003</span>
                    </td>
                    <td>Room 102 • Dr. Sarah Jenkins (Follow-up)</td>
                    <td><span className="mono-time">00 mins</span></td>
                    <td><span className="status-pill status-pill--emerald">Report Ready</span></td>
                  </tr>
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
            TRUSTED BY OUTPATIENT POLYCLINICS &amp; DIAGNOSTIC CENTERS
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
              Purpose-built workflows that eliminate front-desk bottlenecks and keep
              physicians, lab technicians, and patients aligned.
            </p>
          </div>

          <div className="clinical-bento__grid">
            {/* Card 1: Live Queue Sync */}
            <div className="clinical-card">
              <div className="clinical-card__visual">
                <div className="queue-switcher" role="tablist" aria-label="Queue mode switcher">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={queueTab === 'walkins'}
                    className={`queue-switcher__btn ${queueTab === 'walkins' ? 'queue-switcher__btn--active' : ''}`}
                    onClick={() => setQueueTab('walkins')}
                  >
                    OPD Walk-Ins
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={queueTab === 'appointments'}
                    className={`queue-switcher__btn ${queueTab === 'appointments' ? 'queue-switcher__btn--active' : ''}`}
                    onClick={() => setQueueTab('appointments')}
                  >
                    Appointments
                  </button>
                </div>

                <div className="mini-token-list">
                  {activeQueueList.map((item) => (
                    <div key={item.token} className="mini-token-row">
                      <span className="token-badge">{item.token}</span>
                      <div className="mini-token-row__info">
                        <strong>{item.patient}</strong>
                        <span>{item.dept}</span>
                      </div>
                      <span className="mono-time">{item.wait}</span>
                      <span className={`status-pill status-pill--${item.status === 'ready' ? 'emerald' : item.status === 'lab' ? 'cobalt' : 'amber'}`}>
                        {item.statusLabel}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="clinical-card__body">
                <h3>Live Queue Sync</h3>
                <p>
                  Switch seamlessly between scheduled appointments and walk-in triage
                  with atomic token sequencing and real-time wait recalculation.
                </p>
              </div>
            </div>

            {/* Card 2: Live Tracker Mode */}
            <div className="clinical-card">
              <div className="clinical-card__visual">
                <div className="mobile-tracker-preview">
                  <div className="mobile-tracker-preview__top">
                    <div>
                      <span className="mono-label">TOKEN #T-14</span>
                      <strong>Live Visit Progress</strong>
                    </div>
                    <span className="eta-badge">
                      <Clock size={12} strokeWidth={1.75} /> ETA 08m
                    </span>
                  </div>

                  <div className="clinical-stepper">
                    <div className="stepper-item stepper-item--done">
                      <span className="stepper-node" />
                      <span>QR Check-In</span>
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
                      <span>Digital Report</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="clinical-card__body">
                <h3>Live Tracker Mode</h3>
                <p>
                  Patients monitor their exact clinical stage from their phone and
                  receive 15-minute turn approaching alerts before entering the room.
                </p>
              </div>
            </div>

            {/* Card 3: Unified Clinical Workspace */}
            <div className="clinical-card clinical-card--wide">
              <div className="clinical-card__visual clinical-card__visual--handoff">
                <div className="handoff-diagram">
                  <div className="handoff-node">
                    <div className="handoff-node__icon">
                      <ClipboardCheck size={20} strokeWidth={1.5} />
                    </div>
                    <strong>Reception Desk</strong>
                    <span className="mono-meta">Token Dispatch &amp; Triage</span>
                  </div>

                  <div className="handoff-connector" aria-hidden="true">
                    <svg viewBox="0 0 120 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <line x1="0" y1="12" x2="120" y2="12" stroke="#DCE4E1" strokeWidth="1.5" strokeDasharray="4 4" />
                      <circle className="pulse-orb" cx="0" cy="12" r="4" fill="#0F766E" />
                    </svg>
                  </div>

                  <div className="handoff-node handoff-node--primary">
                    <div className="handoff-node__icon">
                      <Stethoscope size={20} strokeWidth={1.5} />
                    </div>
                    <strong>Consulting Physician</strong>
                    <span className="mono-meta">Notes, Rx &amp; Lab Orders</span>
                  </div>

                  <div className="handoff-connector" aria-hidden="true">
                    <svg viewBox="0 0 120 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <line x1="0" y1="12" x2="120" y2="12" stroke="#DCE4E1" strokeWidth="1.5" strokeDasharray="4 4" />
                      <circle className="pulse-orb pulse-orb--delayed" cx="0" cy="12" r="4" fill="#1D4ED8" />
                    </svg>
                  </div>

                  <div className="handoff-node">
                    <div className="handoff-node__icon">
                      <FlaskConical size={20} strokeWidth={1.5} />
                    </div>
                    <strong>Diagnostic Lab</strong>
                    <span className="mono-meta">Specimen &amp; Report Sync</span>
                  </div>
                </div>
              </div>

              <div className="clinical-card__body">
                <h3>Unified Clinical Workspace</h3>
                <p>
                  Connect reception check-ins, physician consultations, and diagnostic
                  lab orders in one continuous digital handoff with zero paper slips.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. 5-STEP CLINICAL WORKFLOW */}
      <section className="clinical-workflow">
        <div className="clinical-workflow__container">
          <div className="clinical-section-header">
            <span className="clinical-pill">END-TO-END PROTOCOL</span>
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
                      <IconComp size={20} strokeWidth={1.5} color="#0F766E" />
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

      {/* 5. FINAL CTA / CLINICAL BRIEFING NEWSLETTER */}
      <section className="clinical-cta-section">
        <div className="clinical-cta-card">
          <span className="clinical-pill">DEPLOY IN MINUTES</span>
          <h2>Ready to modernize your clinic&apos;s patient flow?</h2>
          <p>
            Streamline OPD queues, eliminate double-bookings, and deliver encrypted
            diagnostic reports to every patient.
          </p>

          {newsletterSubmitted ? (
            <div className="clinical-newsletter-success">
              <CheckCircle2 size={20} strokeWidth={1.75} color="#15803D" />
              <div>
                <strong>Briefing requested</strong>
                <span>We&apos;ve sent our clinical workflow implementation guide to your inbox.</span>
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
