import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Bell,
  Calendar,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileCheck2,
  FileText,
  FlaskConical,
  Heart,
  Layers,
  Lock,
  Monitor,
  QrCode,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import { MarketingHeader } from '../../components/layout/MarketingHeader';
import { MarketingFooter } from '../../components/layout/MarketingFooter';
import './Marketing.scss';

export const HomePage = () => {
  const [facilityName, setFacilityName] = useState('');
  const [workEmail, setWorkEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleOnboardSubmit = (e) => {
    e.preventDefault();
    if (facilityName.trim() && workEmail.trim()) {
      setSubmitted(true);
    }
  };

  return (
    <div className="marketing-page mail-design-theme">
      <MarketingHeader />

      {/* 1. HERO SECTION (Tight 2-Column + Dense Sculptural Centerpiece) */}
      <section className="md-hero">
        <div className="md-hero__container">
          <div className="md-hero__copy">
            <h1 className="md-hero__title">
              Designing patient flow
              <br />
              for real clinics
            </h1>
            <p className="md-hero__subtitle">
              Real-time outpatient queues, shift-aware appointment scheduling, zero-PII
              waiting-room TVs, and encrypted lab reports in one unified clinical platform.
            </p>
            <div className="md-hero__actions">
              <Link to="/login" className="md-btn-blue">
                <span>Explore Live Sandbox</span>
                <ChevronRight size={15} strokeWidth={2} />
              </Link>
            </div>
          </div>

          {/* Dense Sculptural Centerpiece with Grid + Layered Clinical Widgets */}
          <div className="md-hero__sculpture" aria-hidden="true">
            <div className="sculpture-grid-bg" />
            <div className="sculpture-ring">
              <span className="sculpture-ring__inner">+</span>
            </div>

            <div className="float-widget float-widget--top">
              <div className="float-widget__bar">
                <span className="sq-icon sq-icon--blue">
                  <Activity size={13} strokeWidth={2.2} />
                </span>
                <span className="mono-sm">OPD LIVE • A-14</span>
              </div>
              <div className="color-spectrum" />
            </div>

            <div className="float-widget float-widget--grid">
              <Stethoscope size={16} strokeWidth={2} />
            </div>

            <div className="float-widget float-widget--right">
              <div className="slider-pill">
                <span className="slider-track" />
                <span className="slider-thumb" />
              </div>
              <div className="dark-tag-pill">
                <span className="mono-xs">0</span>
                <span>Double-Bookings</span>
              </div>
            </div>

            <div className="float-widget float-widget--bottom">
              <Layers size={13} />
              <Clock size={13} />
              <QrCode size={13} />
              <FileCheck2 size={13} />
            </div>
          </div>
        </div>

        {/* Horizontal 5-Card Clinical App Dock Strip */}
        <div className="md-dock">
          <div className="md-dock__track">
            <Link to="/patient/appointments/book" className="dock-card dock-card--white">
              <div className="dock-card__icon dock-card__icon--blue">
                <Check size={20} strokeWidth={2.5} />
              </div>
              <div className="dock-card__meta">
                <strong>Booking Wizard</strong>
                <span>Shift-aware live slots &amp; QR pass</span>
              </div>
            </Link>

            <Link to="/app/reception/queue" className="dock-card dock-card--dark">
              <div className="dock-card__icon dock-card__icon--green">
                <Layers size={20} strokeWidth={2} />
              </div>
              <div className="dock-card__meta">
                <strong>OPD Queue</strong>
                <span>Atomic tokens &amp; triage</span>
              </div>
            </Link>

            <Link to="/patient" className="dock-card dock-card--white">
              <div className="dock-card__icon dock-card__icon--blue">
                <Heart size={20} strokeWidth={2} />
              </div>
              <div className="dock-card__meta">
                <strong>Care Portal</strong>
                <span>15m alerts &amp; Rx PDF</span>
              </div>
            </Link>

            <Link to="/app/admin/scheduling" className="dock-card dock-card--white">
              <div className="dock-card__icon dock-card__icon--blue">
                <span className="cal-num">31</span>
              </div>
              <div className="dock-card__meta">
                <strong>Schedules</strong>
                <span>Breaks, leaves &amp; policies</span>
              </div>
            </Link>

            <Link to="/app/lab" className="dock-card dock-card--blue">
              <div className="dock-card__icon dock-card__icon--glass">
                <FlaskConical size={20} strokeWidth={2} />
              </div>
              <div className="dock-card__meta">
                <strong>Lab Desk</strong>
                <span>HL7 import &amp; AI summaries</span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* 2. STAGGERED 3-COLUMN MASONRY BENTO GRID */}
      <section className="md-section">
        <div className="md-section__container">
          <div className="md-split-header">
            <div className="md-split-header__left">
              <h2>
                Running live clinic
                <br />
                operations
              </h2>
              <p>
                Real-time patient routing across reception, consultation rooms, and
                diagnostic laboratories with zero lobby bottlenecks.
              </p>
            </div>
            <div className="md-split-header__icons" aria-hidden="true">
              <span className="icon-chip"><Stethoscope size={15} /></span>
              <span className="icon-chip"><QrCode size={15} /></span>
              <span className="icon-chip"><FlaskConical size={15} /></span>
              <span className="icon-chip"><Monitor size={15} /></span>
              <span className="icon-chip"><Bell size={15} /></span>
              <span className="icon-chip"><Lock size={15} /></span>
            </div>
          </div>

          <div className="md-masonry">
            {/* Column 1 */}
            <div className="md-masonry__col">
              <Link to="/app/reception/queue" className="bento-tile bento-tile--dark">
                <div>
                  <span className="bento-tile__tag">Triage &amp; Routing</span>
                  <h3>Emergency Triage &amp; Priority Overrides</h3>
                  <p className="bento-tile__desc">
                    Routine, Urgent, and Emergency flags recalculate downstream wait times over WebSockets.
                  </p>
                </div>
                <span className="bento-tile__link">
                  Open Queue <ArrowRight size={13} />
                </span>
              </Link>

              <Link to="/app/reception/billing" className="bento-tile bento-tile--white">
                <div>
                  <span className="bento-tile__tag">Billing Ledger</span>
                  <h3>GST Invoices &amp; UPI Specimen Locks</h3>
                  <p className="bento-tile__desc">
                    Locks lab collection until paid or waived, with downloadable GST PDFs and webhooks.
                  </p>
                </div>
                <span className="bento-tile__link">
                  View Billing <ArrowRight size={13} />
                </span>
              </Link>
            </div>

            {/* Column 2 (Tall Featured Blue Card) */}
            <div className="md-masonry__col">
              <Link to="/display/all/all" className="bento-tile bento-tile--blue bento-tile--tall">
                <div>
                  <span className="bento-tile__tag">Live Sync • Offline Ready</span>
                  <h3>Drittech Patient Flow &amp; Zero-PII Waiting TV 2026</h3>
                  <p className="bento-tile__desc">
                    Token-only wall monitors with Web Audio chime synthesis, doctor delay banners, and Service Worker offline caching.
                  </p>
                </div>
                <span className="bento-tile__link">
                  Open TV Display <ArrowRight size={13} />
                </span>
              </Link>
              <Link to="/features" className="md-center-more">
                All clinical workflows <ArrowRight size={13} />
              </Link>
            </div>

            {/* Column 3 */}
            <div className="md-masonry__col">
              <Link to="/kiosk/checkin" className="bento-tile bento-tile--dark">
                <div>
                  <span className="bento-tile__tag">Self-Service</span>
                  <h3>QR Self-Check-In Tablet Terminal</h3>
                  <p className="bento-tile__desc">
                    Patients scan booking QR passes on arrival to verify time windows and print tokens.
                  </p>
                </div>
                <span className="bento-tile__link">
                  Open Kiosk <ArrowRight size={13} />
                </span>
              </Link>

              <Link to="/app/lab" className="bento-tile bento-tile--lime bento-tile--tall-sm">
                <div>
                  <span className="bento-tile__tag">Diagnostics</span>
                  <h3>HL7 Lab Ingestion &amp; Guardrailed AI Summaries</h3>
                  <p className="bento-tile__desc">
                    Auto-parse analyzer CSV/HL7 streams, verify reference ranges, and require 1-click tech sign-off.
                  </p>
                </div>
                <span className="bento-tile__link">
                  Open Lab Desk <ArrowRight size={13} />
                </span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3. SPLIT CLINICAL SYSTEM + STAGGERED 5-CARD CLUSTER */}
      <section className="md-section">
        <div className="md-section__container">
          <div className="md-feature-split">
            <div className="md-feature-split__visual" aria-hidden="true">
              <div className="sculpture-grid-bg" />
              <div className="extruded-letter">
                <span>Rx</span>
                <span className="extruded-ver">2.0</span>
              </div>
              <div className="code-snippet-float">
                <span className="code-dot code-dot--red" />
                <span className="code-dot code-dot--amber" />
                <span className="code-dot code-dot--green" />
                <div className="code-lines">
                  <span>SOAP: BP 118/76 • SpO2 99%</span>
                  <span>Allergy Check: Clear</span>
                </div>
              </div>
              <div className="pill-dots-float">
                <span className="dot-item dot-item--blue" />
                <span className="dot-item dot-item--dark" />
                <span className="dot-item dot-item--lime" />
              </div>
            </div>

            <div className="md-feature-split__copy">
              <h2>
                Evolving our
                <br />
                clinical workspace
              </h2>
              <p>
                Structured SOAP templates, drug-allergy safety checks, and instant
                lab-to-doctor priority return routing—engineered for outpatient speed.
              </p>
              <Link to="/features" className="md-btn-blue">
                <span>Explore Features</span>
              </Link>
            </div>
          </div>

          {/* Staggered 5-Card Overlapping Cluster */}
          <div className="md-cluster">
            <Link to="/app/doctor" className="cluster-card cluster-card--blue">
              <div className="cluster-card__head">
                <span className="cluster-icon cluster-icon--dark">
                  <Stethoscope size={16} />
                </span>
                <div>
                  <span className="cluster-sub">Doctor Console</span>
                  <h4>SOAP Templates &amp; Rx PDF</h4>
                </div>
              </div>
              <p className="cluster-desc">Department templates, vitals alerts, and drug-allergy conflict checks.</p>
              <span className="cluster-link">Details <ArrowRight size={12} /></span>
            </Link>

            <Link to="/app/lab/upload-report" className="cluster-card cluster-card--white cluster-card--offset">
              <div className="cluster-card__head">
                <span className="cluster-icon cluster-icon--blue">
                  <FlaskConical size={16} />
                </span>
                <div>
                  <span className="cluster-sub">Pathology LIS</span>
                  <h4>HL7 / CSV Import</h4>
                </div>
              </div>
              <p className="cluster-desc">Deterministic reference-range flags with 1-click tech sign-off.</p>
              <span className="cluster-link">Details <ArrowRight size={12} /></span>
            </Link>

            <Link to="/app/doctor" className="cluster-card cluster-card--dark">
              <div className="cluster-card__head">
                <span className="cluster-icon cluster-icon--blue">
                  <Layers size={16} />
                </span>
                <div>
                  <span className="cluster-sub">Sub-Queues</span>
                  <h4>Pending Lab Review</h4>
                </div>
              </div>
              <p className="cluster-desc">Holds doctor spot and auto-bumps patient back once report uploads.</p>
              <span className="cluster-link">Details <ArrowRight size={12} /></span>
            </Link>

            <Link to="/patient/appointments/book" className="cluster-card cluster-card--white">
              <div className="cluster-card__head">
                <span className="cluster-icon cluster-icon--blue">
                  <Calendar size={16} />
                </span>
                <div>
                  <span className="cluster-sub">Scheduling</span>
                  <h4>Shift-Aware Slots</h4>
                </div>
              </div>
              <p className="cluster-desc">Breaks, holidays, 3m slot locks, and zero double-bookings.</p>
              <span className="cluster-link">Details <ArrowRight size={12} /></span>
            </Link>

            <Link to="/patient/reports" className="cluster-card cluster-card--dark cluster-card--offset">
              <div className="cluster-card__head">
                <span className="cluster-icon cluster-icon--blue">
                  <FileCheck2 size={16} />
                </span>
                <div>
                  <span className="cluster-sub">Patient Portal</span>
                  <h4>Biomarker Trends</h4>
                </div>
              </div>
              <p className="cluster-desc">Historical lab parameter charts and 15-minute signed PDF URLs.</p>
              <span className="cluster-link">Details <ArrowRight size={12} /></span>
            </Link>
          </div>
        </div>
      </section>

      {/* 4. SECURITY & ARCHITECTURE SHOWCASE (2-Column) */}
      <section className="md-section">
        <div className="md-section__container">
          <div className="md-research-split">
            <div className="md-research-split__copy">
              <h2>
                Hardened security
                <br />
                &amp; auditability
              </h2>
              <p>
                Every prescription edit, queue override, and fee waiver is recorded in a
                SHA-256 hash-chained audit trail with scoped display tokens and field encryption.
              </p>
              <Link to="/security" className="md-btn-blue">
                <span>Security Architecture</span>
              </Link>
            </div>

            <div className="md-research-split__visual" aria-hidden="true">
              <div className="sculpture-grid-bg" />
              <div className="extruded-u">U</div>
              <div className="node-card node-card--top">
                <span className="node-badge node-badge--blue">
                  <ShieldCheck size={13} />
                </span>
                <span>RBAC + HttpOnly JWT</span>
              </div>
              <div className="node-card node-card--mid">
                <span className="node-badge node-badge--dark">
                  <Lock size={13} />
                </span>
                <span>SHA-256 Audit Chain</span>
              </div>
              <div className="node-card node-card--bot">
                <span className="node-badge node-badge--red">
                  <FileText size={13} />
                </span>
                <span>15m Signed PDF Links</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. MULTI-ROLE WORKSPACES + 3-CARD BOTTOM ROW */}
      <section className="md-section">
        <div className="md-section__container">
          <div className="md-team-split">
            <div className="md-team-split__visual" aria-hidden="true">
              <div className="sculpture-grid-bg" />
              <div className="extruded-plus">+</div>
              <span className="role-bubble role-bubble--1">Doctor</span>
              <span className="role-bubble role-bubble--2">Reception</span>
              <span className="role-bubble role-bubble--3">Lab Tech</span>
              <span className="role-bubble role-bubble--4">Admin</span>
            </div>

            <div className="md-team-split__copy">
              <h2>
                Built for the entire
                <br />
                clinical team
              </h2>
              <p>
                Purpose-built portals for doctors, receptionists, lab technicians,
                clinic admins, and patients—synchronized in real time over WebSockets.
              </p>
              <Link to="/login" className="md-btn-blue">
                <span>Open Role Switcher</span>
              </Link>
            </div>
          </div>

          <div className="md-role-trio">
            <Link to="/app/doctor" className="bento-tile bento-tile--dark">
              <div>
                <span className="bento-tile__tag">Workspace</span>
                <h3>Doctor Clinical Console &amp; Schedule</h3>
                <p className="bento-tile__desc">1-click patient calling, Running Late broadcasts, and SOAP notes.</p>
              </div>
              <span className="bento-tile__link">
                Open Console <ArrowRight size={13} />
              </span>
            </Link>

            <Link to="/app/reception" className="bento-tile bento-tile--blue bento-tile--raised">
              <div>
                <span className="bento-tile__tag">Workspace</span>
                <h3>Reception Queue &amp; Appointment Desk</h3>
                <p className="bento-tile__desc">Day/doctor calendar, walk-in intake, and instant QR check-in.</p>
              </div>
              <span className="bento-tile__link">
                Open Desk <ArrowRight size={13} />
              </span>
            </Link>

            <Link to="/patient" className="bento-tile bento-tile--white">
              <div>
                <span className="bento-tile__tag">Workspace</span>
                <h3>Patient Mobile Tracker &amp; Portal</h3>
                <p className="bento-tile__desc">5-step booking wizard, live ETA alerts, and encrypted reports.</p>
              </div>
              <span className="bento-tile__link">
                Open Portal <ArrowRight size={13} />
              </span>
            </Link>
          </div>

          <div className="md-trio-footer">
            <Link to="/how-it-works" className="md-center-more">
              View all workspaces <ArrowRight size={13} />
            </Link>
          </div>
        </div>
      </section>

      {/* 6. BOTTOM ONBOARDING / UPDATES STRIP */}
      <section className="md-bottom-cta">
        <div className="md-bottom-cta__container">
          <div className="md-bottom-cta__left">
            <h2>
              Deploy Drittech in
              <br />
              your facility
            </h2>
            <p>
              Request clinic onboarding or sandbox credentials for your medical center.
            </p>
          </div>

          <div className="md-bottom-cta__right">
            {submitted ? (
              <div className="md-onboard-success">
                <CheckCircle2 size={18} color="#005FF9" />
                <span>
                  Setup guide sent to <strong>{workEmail}</strong> for {facilityName}.
                </span>
              </div>
            ) : (
              <form className="md-onboard-form" onSubmit={handleOnboardSubmit}>
                <input
                  type="text"
                  placeholder="Clinic or Lab Name"
                  value={facilityName}
                  onChange={(e) => setFacilityName(e.target.value)}
                  required
                />
                <input
                  type="email"
                  placeholder="Work Email"
                  value={workEmail}
                  onChange={(e) => setWorkEmail(e.target.value)}
                  required
                />
                <button type="submit" className="md-btn-blue">
                  Get Started
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      <MarketingFooter />
    </div>
  );
};
