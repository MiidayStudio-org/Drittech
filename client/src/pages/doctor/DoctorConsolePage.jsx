import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Stethoscope,
  Users,
  Clock,
  PhoneCall,
  CheckCircle2,
  FileText,
  AlertCircle,
  Activity,
  Layers,
  ChevronRight,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { queueService } from '../../services/queueService';
import apiClient from '../../services/apiClient';
import { useSocket } from '../../context/SocketContext';
import './Doctor.scss';

export const DoctorConsolePage = () => {
  const [waitingQueue, setWaitingQueue] = useState([]);
  const [pendingLabQueue, setPendingLabQueue] = useState([]);
  const [currentConsultation, setCurrentConsultation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [callingNext, setCallingNext] = useState(false);
  const [callMessage, setCallMessage] = useState('');
  const { socket } = useSocket();
  const navigate = useNavigate();

  const fetchDoctorState = async () => {
    try {
      setLoading(true);
      const [queueRes, pendingLabRes, consultRes] = await Promise.all([
        queueService.getQueue({ status: 'waiting' }),
        queueService.getQueue({ status: 'pending_lab_review' }),
        apiClient.get('/consultations', { params: { status: 'draft' } }),
      ]);

      if (queueRes.success) {
        setWaitingQueue(queueRes.data);
      }
      if (pendingLabRes.success) {
        setPendingLabQueue(pendingLabRes.data);
      }
      if (consultRes.success && consultRes.data.length > 0) {
        setCurrentConsultation(consultRes.data[0]);
      } else {
        setCurrentConsultation(null);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctorState();
  }, []);

  useEffect(() => {
    if (socket) {
      socket.on('queue:updated', fetchDoctorState);
      socket.on('queue:entry-created', fetchDoctorState);
      socket.on('queue:priority-review', fetchDoctorState);

      return () => {
        socket.off('queue:updated', fetchDoctorState);
        socket.off('queue:entry-created', fetchDoctorState);
        socket.off('queue:priority-review', fetchDoctorState);
      };
    }
  }, [socket]);

  const handleCallNext = async () => {
    try {
      setCallingNext(true);
      setCallMessage('');
      const res = await queueService.callNextPatient();

      if (res.success && res.data) {
        // Automatically start or get active consultation
        const startRes = await apiClient.post('/consultations', {
          patientId: res.data.patientId._id,
          queueEntryId: res.data._id,
        });

        if (startRes.success) {
          navigate(`/app/doctor/consultation/${startRes.data._id}`);
        }
      } else {
        setCallMessage('No eligible waiting patients in your queue right now.');
      }
    } catch (err) {
      alert(err.message || 'Failed to call patient');
    } finally {
      setCallingNext(false);
    }
  };

  const handleBroadcastDelay = async (delayMinutes, reason) => {
    try {
      const res = await apiClient.post('/appointments/doctor-delay', {
        delayMinutes,
        reason,
      });
      if (res.success) {
        setCallMessage(res.message);
        setTimeout(() => setCallMessage(''), 5000);
      }
    } catch (err) {
      alert(err.message || 'Failed to broadcast delay');
    }
  };

  return (
    <div className="doctor-console">
      {/* Top Action Header: Big "Call Next Patient" Action */}
      <div className="doctor-call-banner">
        <div className="doctor-call-banner__info">
          <h2>Clinical Consultation Station</h2>
          <p>
            {waitingQueue.length} patient{waitingQueue.length === 1 ? '' : 's'} waiting in line for consultation.
          </p>
        </div>

        <div className="doctor-call-banner__action" style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <Button
            size="sm"
            variant="outline"
            icon={Clock}
            onClick={() => handleBroadcastDelay(15, 'Running 15 minutes behind schedule')}
          >
            Running 15m Late
          </Button>
          <Button
            size="sm"
            variant="outline"
            icon={AlertCircle}
            onClick={() => handleBroadcastDelay(30, 'Emergency clinical delay')}
            style={{ color: '#FBBF24', borderColor: 'rgba(245, 158, 11, 0.35)' }}
          >
            Emergency 30m Delay
          </Button>
          <Button
            size="lg"
            variant="primary"
            loading={callingNext}
            icon={PhoneCall}
            onClick={handleCallNext}
            className="call-next-btn"
          >
            Call Next Patient
          </Button>
        </div>
      </div>

      {callMessage && (
        <div className="auth-card__alert auth-card__alert--warning">
          <AlertCircle size={18} />
          <span>{callMessage}</span>
        </div>
      )}

      {/* Active In-Progress Consultation Card (If one is already ongoing) */}
      {currentConsultation && (
        <div className="card active-consult-card">
          <div className="active-consult-card__badge">
            <span className="pulse-dot" /> ACTIVE IN-PROGRESS CONSULTATION
          </div>
          <div className="active-consult-card__body">
            <div>
              <h3>{currentConsultation.patientId?.fullName}</h3>
              <p>
                Patient ID: {currentConsultation.patientId?.patientIdentifier} •{' '}
                {currentConsultation.patientId?.age} yrs • Blood:{' '}
                {currentConsultation.patientId?.bloodGroup}
              </p>
              <span className="complaint-snippet">
                Chief Complaint: {currentConsultation.chiefComplaint || 'Consultation in session...'}
              </span>
            </div>
            <Link to={`/app/doctor/consultation/${currentConsultation._id}`}>
              <Button variant="primary" icon={ChevronRight}>
                Resume Consultation Notes
              </Button>
            </Link>
          </div>
        </div>
      )}

      {/* Pending Lab Review (Held Spots) */}
      {pendingLabQueue.length > 0 && (
        <div className="card" style={{ borderColor: '#1E2538', marginBottom: '1.25rem' }}>
          <div className="flex items-center justify-between mb-3">
            <div>
              <h4 style={{ margin: 0 }}>Pending Lab Review (Held Spots)</h4>
              <p className="text-muted" style={{ fontSize: '0.8125rem', margin: 0 }}>
                Automatically promoted to Priority Review once diagnostic reports are uploaded
              </p>
            </div>
            <span className="badge badge--pending">{pendingLabQueue.length} In Lab</span>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
            {pendingLabQueue.map((entry) => (
              <div
                key={entry._id}
                style={{
                  padding: '0.65rem 1rem',
                  backgroundColor: '#171B29',
                  border: '1px solid #1E2538',
                  borderRadius: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                }}
              >
                <span className="font-mono font-bold" style={{ color: '#FBBF24' }}>{entry.tokenNumber}</span>
                <strong style={{ fontSize: '0.875rem' }}>{entry.patientId?.fullName}</strong>
                <span className="badge badge--pending">Pending Lab</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Waiting Patient Queue */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h4 style={{ margin: 0 }}>Eligible Waiting Patients</h4>
            <p className="text-muted" style={{ fontSize: '0.8125rem' }}>
              Ordered by triage priority and arrival timestamp
            </p>
          </div>
          <span className="badge badge--waiting">{waitingQueue.length} Waiting</span>
        </div>

        <div className="table-responsive">
          <table className="cf-table">
            <thead>
              <tr>
                <th>Token</th>
                <th>Patient Name</th>
                <th>Priority</th>
                <th>Arrival Time</th>
                <th>Estimated Wait</th>
                <th>Chief Complaint / Intake Note</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {waitingQueue.length > 0 ? (
                waitingQueue.map((entry) => (
                  <tr key={entry._id}>
                    <td>
                      <span className="font-mono font-bold text-primary" style={{ fontSize: '1.05rem' }}>
                        {entry.tokenNumber}
                      </span>
                    </td>
                    <td>
                      <div className="patient-cell">
                        <strong>{entry.patientId?.fullName}</strong>
                        <span>
                          {entry.patientId?.age} yrs • {entry.patientId?.gender}
                        </span>
                      </div>
                    </td>
                    <td>
                      <span className={`priority-tag priority-tag--${entry.priority}`}>
                        {entry.priority}
                      </span>
                    </td>
                    <td>
                      {new Date(entry.checkInTime).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td>~{entry.estimatedWaitMinutes} mins</td>
                    <td>
                      <span className="intake-notes-text">
                        {entry.notes || 'Routine consultation check-in'}
                      </span>
                    </td>
                    <td>
                      <Button
                        size="sm"
                        variant="secondary"
                        icon={PhoneCall}
                        onClick={async () => {
                          const startRes = await apiClient.post('/consultations', {
                            patientId: entry.patientId._id,
                            queueEntryId: entry._id,
                          });
                          if (startRes.success) {
                            navigate(`/app/doctor/consultation/${startRes.data._id}`);
                          }
                        }}
                      >
                        Call
                      </Button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-muted">
                    No waiting patients currently in queue.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
