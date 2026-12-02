import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  User,
  Mail,
  ChevronRight,
  Activity,
  Monitor,
  Layers,
  FlaskConical,
  Calendar,
  QrCode,
  Smartphone,
  Stethoscope,
  FileCheck2,
} from 'lucide-react';
import { MarketingHeader } from '../../components/layout/MarketingHeader';
import { MarketingFooter } from '../../components/layout/MarketingFooter';
import './Marketing.scss';

export const HomePage = () => {
  const [queueSyncActive, setQueueSyncActive] = useState(true);
  const [newsletterSubmitted, setNewsletterSubmitted] = useState(false);
  const [subscriberName, setSubscriberName] = useState('');
  const [subscriberEmail, setSubscriberEmail] = useState('');

  const workflowSteps = [
    {
      num: '01',
      title: 'Dynamic Booking',
      desc: 'Patients book real-time slots respecting doctor shifts, breaks, and clinic holidays.',
      icon: Calendar,
    },
    {
      num: '02',
      title: 'QR Check-In',
      desc: 'Reception scans QR or checks in walk-ins to issue atomic department tokens.',
      icon: QrCode,
    },
    {
      num: '03',
      title: 'Live Tracking',
      desc: 'TV displays chime and mobile trackers notify patients 15 minutes before their turn.',
      icon: Smartphone,
    },
    {
      num: '04',
      title: 'Consultation',
      desc: 'Doctors review history, autosave clinical notes, and order lab diagnostics.',
      icon: Stethoscope,
    },
    {
      num: '05',
      title: 'Digital Reports',
      desc: 'Lab publishes encrypted PDFs with plain-language summaries to the patient portal.',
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

      {/* HERO SECTION: Static Clinical Alabaster with static status pills */}
      <section className="clinical-hero">
        {/* Static Clinical Status Pills */}
        <div className="hero-status-pill hero-status-pill--tl">
          <span className="status-dot status-dot--teal" />
          <span>Queue</span>
        </div>

        <div className="hero-status-pill hero-status-pill--tr">
          <span className="status-dot status-dot--amber" />
          <span>Walk-in</span>
        </div>

        <div className="hero-status-pill hero-status-pill--bl">
          <span className="status-dot status-dot--emerald" />
          <span>Completed</span>
        </div>

        <div className="hero-status-pill hero-status-pill--br">
          <span className="status-dot status-dot--blue" />
          <span>Lab Test</span>
        </div>

        <div className="clinical-hero__container">
          <h1 className="clinical-hero__title">
            Coordinate patient flow
            <br />
            ridiculously fast.
          </h1>

          <p className="clinical-hero__subtitle">
            Real-time outpatient queues, dynamic appointment booking, and instant
            diagnostic lab reports in one unified clinical platform.
          </p>

          <div className="clinical-hero__actions">
            <Link to="/register" className="clinical-btn-primary">
              <span>Get started</span>
              <ChevronRight size={16} strokeWidth={1.75} />
            </Link>
          </div>
        </div>
      </section>

      {/* TRUSTED BY BAR */}
      <section className="clinical-trusted">
        <div className="clinical-trusted__container">
          <p className="clinical-trusted__label">Trusted by clinics &amp; labs at</p>
          <div className="clinical-trusted__logos">
            <span className="clinical-trusted__logo">primecare:</span>
            <span className="clinical-trusted__logo clinical-trusted__logo--badge">
              <span className="badge-box">M</span> MetroHealth
            </span>
            <span className="clinical-trusted__logo">apexlabs</span>
            <span className="clinical-trusted__logo">
              <Layers size={15} strokeWidth={1.5} /> northside
            </span>
            <span className="clinical-trusted__logo clinical-trusted__logo--muted">
              CareGrid™
            </span>
          </div>
        </div>
      </section>

      {/* BUILDING BLOCKS BENTO SECTION */}
      <section className="clinical-bento">
        <div className="clinical-bento__container">
          <div className="clinical-bento__header">
            <h2 className="clinical-bento__title">
              Add powerful clinical flow building blocks
              <br />
              to your practice.
            </h2>
            <span className="clinical-bento__pill">REALTIME PATIENT FLOW</span>
          </div>

          <div className="clinical-bento__grid">
            {/* Card 1: Live queue sync */}
            <div className="clinical-card">
              <div className="clinical-card__visual clinical-card__visual--coedit">
                <button
                  type="button"
                  className={`clinical-toggle ${queueSyncActive ? 'clinical-toggle--on' : ''}`}
                  onClick={() => setQueueSyncActive(!queueSyncActive)}
                  aria-label="Toggle live queue synchronization"
                >
                  <span className="clinical-toggle__knob" />
                </button>

                <div className="clinical-mini-pill clinical-mini-pill--left">
                  <span className="status-dot status-dot--amber" />
                  <span>On Break</span>
                </div>

                <div className="clinical-mini-pill clinical-mini-pill--right">
                  <span className="status-dot status-dot--teal" />
                  <span>Queue</span>
                </div>
              </div>

              <div className="clinical-card__body">
                <h3>Live queue sync</h3>
                <p>
                  Enable seamless real-time queue coordination across reception,
                  doctors, and waiting rooms with atomic token state.
                </p>
              </div>
            </div>

            {/* Card 2: Live tracker mode */}
            <div className="clinical-card">
              <div className="clinical-card__visual clinical-card__visual--tracker">
                <div className="tracker-mint-frame">
                  <div className="tracker-avatar-ring">
                    <img
                      src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=180&h=180&q=80"
                      alt="Attending Physician"
                    />
                  </div>
                </div>
              </div>

              <div className="clinical-card__body">
                <h3>Live tracker mode</h3>
                <p>
                  Patients follow their live queue position from anywhere and
                  receive 15-minute turn approaching alerts on their phone.
                </p>
              </div>
            </div>

            {/* Card 3: Unified clinical workspace */}
            <div className="clinical-card clinical-card--wide">
              <div className="clinical-card__visual clinical-card__visual--workspace">
                <div className="workspace-toolbar">
                  <span className="workspace-toolbar__dot" />
                  <span className="workspace-toolbar__icon"><Activity size={14} strokeWidth={1.5} /></span>
                  <span className="workspace-toolbar__icon"><Layers size={14} strokeWidth={1.5} /></span>
                  <span className="workspace-toolbar__icon"><FlaskConical size={14} strokeWidth={1.5} /></span>
                  <span className="workspace-toolbar__icon"><Monitor size={14} strokeWidth={1.5} /></span>
                  <span className="workspace-toolbar__pill">Live Sync</span>
                </div>

                <div className="workspace-avatars">
                  <div className="workspace-avatar">
                    <img
                      src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&h=120&q=80"
                      alt="Receptionist"
                    />
                  </div>
                  <div className="workspace-avatar">
                    <img
                      src="https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=120&h=120&q=80"
                      alt="Lab Technician"
                    />
                  </div>
                  <div className="workspace-avatar workspace-avatar--featured">
                    <img
                      src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=180&h=180&q=80"
                      alt="Attending Physician"
                    />
                  </div>
                  <div className="workspace-avatar">
                    <img
                      src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&h=120&q=80"
                      alt="Patient"
                    />
                  </div>
                  <div className="workspace-avatar">
                    <img
                      src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=120&h=120&q=80"
                      alt="Clinic Admin"
                    />
                  </div>
                </div>
              </div>

              <div className="clinical-card__body">
                <h3>Unified clinical workspace</h3>
                <p>
                  Connect appointment booking, reception check-ins, doctor
                  consultations, waiting-room TVs, and encrypted lab reports in
                  one real-time flow.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS FLOW */}
      <section className="clinical-workflow">
        <div className="clinical-workflow__container">
          <div className="clinical-bento__header">
            <h2 className="clinical-bento__title">Five steps from booking to report delivery</h2>
            <span className="clinical-bento__pill">END-TO-END FLOW</span>
          </div>

          <div className="workflow-cards-grid">
            {workflowSteps.map((step) => {
              const IconComp = step.icon;
              return (
                <div key={step.num} className="workflow-porcelain-card">
                  <div className="workflow-porcelain-card__top">
                    <span className="workflow-index">{step.num}</span>
                    <div className="workflow-icon-badge">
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

      {/* NEWSLETTER / CTA */}
      <section className="marketing-newsletter">
        <div className="marketing-newsletter__container">
          <h2 className="newsletter-title">
            Ready to modernize your clinic&apos;s patient flow?
          </h2>
          <p className="newsletter-subtitle">
            Deploy Drittech in minutes. Streamline queues, eliminate double-bookings, and deliver secure digital care.
          </p>

          {newsletterSubmitted ? (
            <div className="newsletter-success">
              <CheckCircle2 size={20} strokeWidth={1.5} color="#15803D" />
              <div>
                <strong>Thank you for subscribing!</strong>
                <p>We&apos;ve sent our clinical flow optimization playbook to your email.</p>
              </div>
            </div>
          ) : (
            <form className="newsletter-form" onSubmit={handleNewsletterSubmit}>
              <div className="newsletter-input-group">
                <div className="input-field">
                  <User size={16} strokeWidth={1.5} className="input-icon" />
                  <input
                    type="text"
                    placeholder="Your Name"
                    value={subscriberName}
                    onChange={(e) => setSubscriberName(e.target.value)}
                    required
                  />
                </div>

                <div className="input-field">
                  <Mail size={16} strokeWidth={1.5} className="input-icon" />
                  <input
                    type="email"
                    placeholder="Your Email"
                    value={subscriberEmail}
                    onChange={(e) => setSubscriberEmail(e.target.value)}
                    required
                  />
                </div>

                <button type="submit" className="newsletter-submit-btn">
                  Subscribe
                </button>
              </div>
            </form>
          )}
        </div>
      </section>

      <MarketingFooter />
    </div>
  );
};
