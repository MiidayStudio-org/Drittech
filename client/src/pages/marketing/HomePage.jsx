import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  User,
  Mail,
  ChevronRight,
  Mic,
  Video,
  Activity,
  Monitor,
  Layers,
  FlaskConical,
  PhoneOff,
} from 'lucide-react';
import { MarketingHeader } from '../../components/layout/MarketingHeader';
import { MarketingFooter } from '../../components/layout/MarketingFooter';
import './Marketing.scss';

const CursorIcon = ({ color = '#FFFFFF' }) => (
  <svg width="16" height="16" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M2.5 2L7.2 15.5L9.4 9.8L15.1 7.6L2.5 2Z"
      fill={color}
      stroke="#050507"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
  </svg>
);

export const HomePage = () => {
  const [queueSyncActive, setQueueSyncActive] = useState(true);
  const [newsletterSubmitted, setNewsletterSubmitted] = useState(false);
  const [subscriberName, setSubscriberName] = useState('');
  const [subscriberEmail, setSubscriberEmail] = useState('');

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    if (subscriberEmail) {
      setNewsletterSubmitted(true);
    }
  };

  return (
    <div className="marketing-page velt-dark">
      <MarketingHeader />

      {/* HERO SECTION: Pitch-black with subtle grid & floating role cursors */}
      <section className="velt-hero">
        <div className="velt-hero__grid-bg" aria-hidden="true" />
        <div className="velt-hero__vignette" aria-hidden="true" />

        {/* Floating Multiplayer Role Cursors */}
        <div className="velt-cursor velt-cursor--tl" aria-hidden="true">
          <div className="velt-cursor__arrow">
            <CursorIcon color="#22D3EE" />
          </div>
          <span className="velt-cursor__pill velt-cursor__pill--cyan">Doctor</span>
        </div>

        <div className="velt-cursor velt-cursor--tr" aria-hidden="true">
          <div className="velt-cursor__arrow">
            <CursorIcon color="#3B82F6" />
          </div>
          <span className="velt-cursor__pill velt-cursor__pill--blue">Patient</span>
        </div>

        <div className="velt-cursor velt-cursor--bl" aria-hidden="true">
          <div className="velt-cursor__arrow">
            <CursorIcon color="#22C55E" />
          </div>
          <span className="velt-cursor__pill velt-cursor__pill--green">Reception</span>
        </div>

        <div className="velt-cursor velt-cursor--br" aria-hidden="true">
          <div className="velt-cursor__arrow">
            <CursorIcon color="#EC4899" />
          </div>
          <span className="velt-cursor__pill velt-cursor__pill--pink">Lab Tech</span>
        </div>

        <div className="velt-hero__container">
          <h1 className="velt-hero__title">
            Coordinate patient flow
            <br />
            ridiculously fast.
          </h1>

          <p className="velt-hero__subtitle">
            Real-time outpatient queues, dynamic appointment booking, and instant
            diagnostic lab reports in one unified clinical platform.
          </p>

          <div className="velt-hero__actions">
            <Link to="/register" className="velt-btn-white">
              <span>Get started</span>
              <ChevronRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* TRUSTED BY BAR */}
      <section className="velt-trusted">
        <div className="velt-trusted__container">
          <p className="velt-trusted__label">Trusted by clinics &amp; labs at</p>
          <div className="velt-trusted__logos">
            <span className="velt-trusted__logo">primecare:</span>
            <span className="velt-trusted__logo velt-trusted__logo--badge">
              <span className="badge-box">M</span> MetroHealth
            </span>
            <span className="velt-trusted__logo">apexlabs</span>
            <span className="velt-trusted__logo">
              <Layers size={15} /> northside
            </span>
            <span className="velt-trusted__logo velt-trusted__logo--muted">
              ● CareGrid™
            </span>
          </div>
        </div>
      </section>

      {/* BUILDING BLOCKS BENTO SECTION */}
      <section className="velt-bento">
        <div className="velt-bento__container">
          <div className="velt-bento__header">
            <h2 className="velt-bento__title">
              Add powerful clinical flow building blocks
              <br />
              to your practice.
            </h2>
            <span className="velt-bento__pill">REALTIME PATIENT FLOW</span>
          </div>

          <div className="velt-bento__grid">
            {/* Card 1: Live Queue Sync */}
            <div className="velt-card">
              <div className="velt-card__visual velt-card__visual--coedit">
                <button
                  type="button"
                  className={`velt-toggle ${queueSyncActive ? 'velt-toggle--on' : ''}`}
                  onClick={() => setQueueSyncActive(!queueSyncActive)}
                  aria-label="Toggle live queue synchronization"
                >
                  <span className="velt-toggle__knob" />
                </button>

                <div className="velt-mini-cursor velt-mini-cursor--left">
                  <CursorIcon color="#FFFFFF" />
                  <span className="velt-mini-cursor__tag">Dr. Sarah</span>
                </div>

                <div className="velt-mini-cursor velt-mini-cursor--right">
                  <CursorIcon color="#FFFFFF" />
                  <span className="velt-mini-cursor__tag">Maya</span>
                </div>
              </div>

              <div className="velt-card__body">
                <h3>Live queue sync</h3>
                <p>
                  Enable seamless real-time queue coordination across reception,
                  doctors, and waiting rooms with atomic token state.
                </p>
              </div>
            </div>

            {/* Card 2: Live Patient Tracker */}
            <div className="velt-card">
              <div className="velt-card__visual velt-card__visual--flock">
                <div className="velt-inner-frame">
                  <div className="velt-inner-cursor velt-inner-cursor--top" aria-hidden="true">
                    <CursorIcon color="#94A3B8" />
                  </div>
                  <div className="velt-avatar-ring">
                    <img
                      src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&h=120&q=80"
                      alt="Patient tracking turn"
                    />
                  </div>
                  <div className="velt-inner-cursor velt-inner-cursor--bottom" aria-hidden="true">
                    <CursorIcon color="#E4E4E7" />
                  </div>
                </div>
              </div>

              <div className="velt-card__body">
                <h3>Live tracker mode</h3>
                <p>
                  Patients follow their live queue position from anywhere and
                  receive 15-minute turn approaching alerts on their phone.
                </p>
              </div>
            </div>

            {/* Card 3: Full Width Unified Clinical Huddle */}
            <div className="velt-card velt-card--wide">
              <div className="velt-card__visual velt-card__visual--huddle">
                <div className="velt-huddle-bar">
                  <span className="velt-huddle-bar__dot" />
                  <span className="velt-huddle-bar__icon"><Activity size={13} /></span>
                  <span className="velt-huddle-bar__icon"><Layers size={13} /></span>
                  <span className="velt-huddle-bar__icon"><FlaskConical size={13} /></span>
                  <span className="velt-huddle-bar__icon"><Monitor size={13} /></span>
                  <span className="velt-huddle-bar__pill">Live Sync</span>
                </div>

                <div className="velt-huddle-avatars">
                  <div className="velt-huddle-avatar">
                    <img
                      src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&h=120&q=80"
                      alt="Receptionist"
                    />
                  </div>
                  <div className="velt-huddle-avatar">
                    <img
                      src="https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=120&h=120&q=80"
                      alt="Lab Technician"
                    />
                  </div>
                  <div className="velt-huddle-avatar velt-huddle-avatar--featured">
                    <img
                      src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=180&h=180&q=80"
                      alt="Attending Physician"
                    />
                  </div>
                  <div className="velt-huddle-avatar">
                    <img
                      src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&h=120&q=80"
                      alt="Patient"
                    />
                  </div>
                  <div className="velt-huddle-avatar">
                    <img
                      src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=120&h=120&q=80"
                      alt="Clinic Admin"
                    />
                  </div>
                </div>
              </div>

              <div className="velt-card__body">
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
      <section className="velt-workflow">
        <div className="velt-workflow__container">
          <div className="velt-bento__header">
            <h2 className="velt-bento__title">Five steps from booking to report delivery</h2>
            <span className="velt-bento__pill">END-TO-END FLOW</span>
          </div>

          <div className="steps-flow-grid">
            <div className="step-card-dark">
              <div className="step-card-dark__num">01</div>
              <h4>Dynamic Booking</h4>
              <p>Patients book real-time slots respecting doctor shifts, breaks, and clinic holidays.</p>
            </div>
            <div className="step-card-dark">
              <div className="step-card-dark__num">02</div>
              <h4>QR Check-in</h4>
              <p>Reception scans QR or checks in walk-ins to issue atomic department tokens.</p>
            </div>
            <div className="step-card-dark">
              <div className="step-card-dark__num">03</div>
              <h4>Live Tracking</h4>
              <p>TV displays chime and mobile trackers notify patients 15 minutes before their turn.</p>
            </div>
            <div className="step-card-dark">
              <div className="step-card-dark__num">04</div>
              <h4>Consultation</h4>
              <p>Doctors review history, autosave clinical notes, and order lab diagnostics.</p>
            </div>
            <div className="step-card-dark">
              <div className="step-card-dark__num">05</div>
              <h4>Digital Reports</h4>
              <p>Lab publishes encrypted PDFs with plain-language summaries to the patient portal.</p>
            </div>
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
              <CheckCircle2 size={22} className="text-cyan" />
              <div>
                <strong>Thank you for subscribing!</strong>
                <p>We&apos;ve sent our clinical flow optimization playbook to your email.</p>
              </div>
            </div>
          ) : (
            <form className="newsletter-form" onSubmit={handleNewsletterSubmit}>
              <div className="newsletter-input-group">
                <div className="input-field">
                  <User size={16} className="input-icon" />
                  <input
                    type="text"
                    placeholder="Your Name"
                    value={subscriberName}
                    onChange={(e) => setSubscriberName(e.target.value)}
                    required
                  />
                </div>

                <div className="input-field">
                  <Mail size={16} className="input-icon" />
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
