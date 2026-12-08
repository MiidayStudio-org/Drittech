import React, { useState, useEffect, useRef } from 'react';
import {
  QrCode,
  Camera,
  CheckCircle2,
  AlertCircle,
  Printer,
  RotateCcw,
  MapPin,
  Clock,
  Smartphone,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import apiClient from '../../services/apiClient';

export const KioskCheckInPage = () => {
  const [qrInput, setQrInput] = useState('');
  const [scanningCamera, setScanningCamera] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [ticket, setTicket] = useState(null);
  const [geoCoords, setGeoCoords] = useState(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  // Capture optional kiosk geofence coordinates
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setGeoCoords({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
        },
        () => {}
      );
    }
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const submitKioskCheckIn = async (payloadStr) => {
    const raw = (payloadStr || qrInput).trim();
    if (!raw) {
      setError('Please scan a QR pass or enter your Appointment ID.');
      return;
    }

    try {
      setLoading(true);
      setError('');
      const res = await apiClient.post('/public/kiosk/check-in', {
        qrPayload: raw,
        ...(geoCoords || {}),
      });
      if (res.success) {
        setTicket(res.data);
        setQrInput('');
        stopCamera();
      }
    } catch (err) {
      setError(err.message || 'Check-in verification failed');
    } finally {
      setLoading(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setScanningCamera(false);
  };

  const startCameraScanner = async () => {
    try {
      setError('');
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      streamRef.current = stream;
      setScanningCamera(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }

      if ('BarcodeDetector' in window) {
        const detector = new window.BarcodeDetector({ formats: ['qr_code'] });
        const scanLoop = async () => {
          if (!streamRef.current || !videoRef.current) return;
          try {
            const barcodes = await detector.detect(videoRef.current);
            if (barcodes.length > 0 && barcodes[0].rawValue) {
              submitKioskCheckIn(barcodes[0].rawValue);
              return;
            }
          } catch (e) {}
          if (streamRef.current) requestAnimationFrame(scanLoop);
        };
        requestAnimationFrame(scanLoop);
      }
    } catch (err) {
      setError('Camera access unavailable. Use a hardware QR scanner or paste your Appointment ID below.');
      setScanningCamera(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#090B10',
        color: '#FFFFFF',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem 1.25rem',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '640px',
          backgroundColor: '#121520',
          border: '1px solid #1E2538',
          borderRadius: '20px',
          padding: '2.25rem',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '14px',
              backgroundColor: 'rgba(15, 118, 110, 0.16)',
              border: '1px solid rgba(15, 118, 110, 0.35)',
              color: '#10B981',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '1rem',
            }}
          >
            <QrCode size={28} />
          </div>
          <h2 style={{ margin: '0 0 0.35rem', fontSize: '1.65rem' }}>Self-Service Check-In Kiosk</h2>
          <p style={{ margin: 0, color: '#94A3B8', fontSize: '0.9rem' }}>
            Scan your appointment QR pass to verify arrival and print your queue token.
          </p>
        </div>

        {error && (
          <div
            style={{
              padding: '0.875rem 1rem',
              backgroundColor: 'rgba(239, 68, 68, 0.12)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              borderRadius: '10px',
              color: '#F87171',
              display: 'flex',
              alignItems: 'center',
              gap: '0.6rem',
              marginBottom: '1.25rem',
              fontSize: '0.875rem',
            }}
          >
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {ticket ? (
          <div style={{ textAlign: 'center' }}>
            <div
              style={{
                padding: '1.75rem',
                backgroundColor: '#171B29',
                border: '2px dashed #10B981',
                borderRadius: '16px',
                marginBottom: '1.5rem',
              }}
            >
              <span style={{ fontSize: '0.75rem', color: '#94A3B8', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                YOUR QUEUE TOKEN
              </span>
              <div
                style={{
                  fontFamily: 'monospace',
                  fontSize: '3.25rem',
                  fontWeight: 800,
                  color: '#10B981',
                  margin: '0.5rem 0',
                }}
              >
                {ticket.tokenNumber}
              </div>
              <p style={{ margin: '0 0 0.75rem', fontSize: '1.05rem', fontWeight: 600 }}>
                {ticket.patientName}
              </p>
              <p style={{ margin: '0 0 1rem', fontSize: '0.875rem', color: '#94A3B8' }}>
                {ticket.departmentName} • {ticket.doctorName} ({ticket.roomNumber})
              </p>

              <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                <span className="badge badge--completed">
                  <Clock size={12} /> Est. Wait ~{ticket.estimatedWaitMinutes}m
                </span>
                <span className="badge badge--checked_in">
                  <MapPin size={12} /> {ticket.geofenceVerified ? 'Clinic Verified' : 'Kiosk Terminal'}
                </span>
                {ticket.timeWindowVerified && (
                  <span className="badge badge--confirmed">
                    <CheckCircle2 size={12} /> Window Verified
                  </span>
                )}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
              <Button variant="primary" icon={Printer} onClick={() => window.print()}>
                Print Token Ticket
              </Button>
              <Button
                variant="outline"
                icon={Smartphone}
                onClick={() => window.open(`/track/${ticket.trackingToken}`, '_blank')}
              >
                Open Mobile Tracker
              </Button>
              <Button variant="outline" icon={RotateCcw} onClick={() => setTicket(null)}>
                Next Patient
              </Button>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {scanningCamera && (
              <div style={{ position: 'relative', borderRadius: '12px', overflow: 'hidden', border: '1px solid #1E2538' }}>
                <video ref={videoRef} autoPlay playsInline style={{ width: '100%', maxHeight: '280px', objectFit: 'cover' }} />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={stopCamera}
                  style={{ position: 'absolute', top: '10px', right: '10px' }}
                >
                  Stop Camera
                </Button>
              </div>
            )}

            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <Button variant="outline" icon={Camera} onClick={startCameraScanner} disabled={scanningCamera}>
                {scanningCamera ? 'Camera Active...' : 'Scan QR with Camera'}
              </Button>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', color: '#94A3B8', marginBottom: '0.375rem', fontWeight: 600 }}>
                QR PAYLOAD OR APPOINTMENT ID (SUPPORTS USB BARCODE SCANNERS)
              </label>
              <input
                type="text"
                autoFocus
                placeholder="Paste QR JSON or enter Appointment ID..."
                value={qrInput}
                onChange={(e) => setQrInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') submitKioskCheckIn();
                }}
                style={{
                  width: '100%',
                  padding: '0.85rem 1rem',
                  backgroundColor: '#171B29',
                  border: '1px solid #1E2538',
                  borderRadius: '10px',
                  color: '#FFFFFF',
                  fontSize: '0.9375rem',
                }}
              />
            </div>

            <Button
              variant="primary"
              icon={CheckCircle2}
              loading={loading}
              onClick={() => submitKioskCheckIn()}
            >
              Verify &amp; Issue Queue Token
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};
