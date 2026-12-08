import React, { useState, useEffect } from 'react';
import {
  Receipt,
  CreditCard,
  Download,
  Plus,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { billingService } from '../../services/billingService';
import { patientService } from '../../services/patientService';
import apiClient from '../../services/apiClient';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';

export const BillingPage = () => {
  const { role } = useAuth();
  const { socket } = useSocket();
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  // Create invoice modal
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [patients, setPatients] = useState([]);
  const [labOrders, setLabOrders] = useState([]);
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [selectedLabOrderId, setSelectedLabOrderId] = useState('');
  const [description, setDescription] = useState('Diagnostic Lab Panel Deposit');
  const [unitPrice, setUnitPrice] = useState(500);
  const [gstRate, setGstRate] = useState(18);
  const [submitting, setSubmitting] = useState(false);

  const isStaff = ['super_admin', 'clinic_admin', 'receptionist', 'doctor', 'lab_technician'].includes(role);

  const fetchInvoices = async () => {
    try {
      setLoading(true);
      const res = await billingService.getInvoices();
      if (res.success) setInvoices(res.data);
    } catch (err) {
      setError(err.message || 'Failed to load invoices');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoices();
    if (isStaff) {
      Promise.all([
        patientService.getPatients({ limit: 50 }),
        apiClient.get('/lab/orders'),
      ]).then(([pRes, lRes]) => {
        if (pRes.success) setPatients(pRes.data);
        if (lRes.success) setLabOrders(lRes.data);
      }).catch(() => {});
    }
  }, [isStaff]);

  useEffect(() => {
    if (!socket) return;
    const refresh = () => fetchInvoices();
    socket.on('invoice:created', refresh);
    socket.on('invoice:paid', refresh);
    return () => {
      socket.off('invoice:created', refresh);
      socket.off('invoice:paid', refresh);
    };
  }, [socket]);

  const handlePay = async (id, method = 'upi') => {
    try {
      const res = await billingService.payInvoice(id, { paymentMethod: method });
      if (res.success) {
        setFeedback('Payment recorded. Any locked lab specimen collection is now unlocked.');
        fetchInvoices();
        setTimeout(() => setFeedback(''), 4000);
      }
    } catch (err) {
      setError(err.message || 'Payment failed');
    }
  };

  const handleWaive = async (id) => {
    try {
      const res = await billingService.waiveInvoice(id, { reason: 'Administrative waiver' });
      if (res.success) {
        setFeedback('Invoice waived and lab orders unlocked.');
        fetchInvoices();
        setTimeout(() => setFeedback(''), 4000);
      }
    } catch (err) {
      setError(err.message || 'Waiver failed');
    }
  };

  const handleCreateInvoice = async () => {
    if (!selectedPatientId || !description) return;
    try {
      setSubmitting(true);
      const res = await billingService.createInvoice({
        patientId: selectedPatientId,
        labOrderIds: selectedLabOrderId ? [selectedLabOrderId] : [],
        items: [
          {
            description,
            category: selectedLabOrderId ? 'lab' : 'deposit',
            quantity: 1,
            unitPrice: Number(unitPrice),
            gstRate: Number(gstRate),
          },
        ],
      });
      if (res.success) {
        setIsCreateOpen(false);
        setFeedback(`Invoice ${res.data.invoiceNumber} created.`);
        fetchInvoices();
        setTimeout(() => setFeedback(''), 4000);
      }
    } catch (err) {
      setError(err.message || 'Failed to create invoice');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h3 style={{ margin: 0, fontSize: '1.375rem' }}>Billing, Pre-Consultation Deposits &amp; GST Invoices</h3>
          <p className="text-muted" style={{ margin: '4px 0 0', fontSize: '0.875rem' }}>
            Diagnostic specimen collection is automatically locked until linked invoices are paid or waived.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <Button variant="outline" icon={RefreshCw} onClick={fetchInvoices}>Refresh</Button>
          {isStaff && (
            <Button variant="primary" icon={Plus} onClick={() => setIsCreateOpen(true)}>
              Create GST Invoice
            </Button>
          )}
        </div>
      </div>

      {feedback && (
        <div style={{ padding: '0.875rem 1rem', backgroundColor: 'rgba(16, 185, 129, 0.12)', border: '1px solid rgba(16, 185, 129, 0.3)', borderRadius: '10px', color: '#10B981', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <CheckCircle2 size={18} />
          <span>{feedback}</span>
        </div>
      )}

      {error && (
        <div style={{ padding: '0.875rem 1rem', backgroundColor: 'rgba(239, 68, 68, 0.12)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '10px', color: '#F87171', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <div className="card">
        <div className="table-responsive">
          <table className="cf-table">
            <thead>
              <tr>
                <th>Invoice #</th>
                <th>Patient</th>
                <th>Linked Lab Orders</th>
                <th>Subtotal / GST</th>
                <th>Total</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="text-center py-8 text-muted">Loading invoices...</td></tr>
              ) : invoices.length > 0 ? (
                invoices.map((inv) => (
                  <tr key={inv._id}>
                    <td><strong className="font-mono" style={{ color: '#60A5FA' }}>{inv.invoiceNumber}</strong></td>
                    <td>
                      <div className="patient-cell">
                        <strong>{inv.patientId?.fullName}</strong>
                        <span>{inv.patientId?.patientIdentifier}</span>
                      </div>
                    </td>
                    <td>
                      {inv.labOrderIds?.length > 0
                        ? inv.labOrderIds.map((o) => o.orderNumber).join(', ')
                        : 'Consultation / Deposit'}
                    </td>
                    <td style={{ fontSize: '0.8125rem' }}>
                      INR {inv.subtotal?.toFixed(2)} + GST {(inv.cgst + inv.sgst).toFixed(2)}
                    </td>
                    <td><strong>INR {inv.totalAmount?.toFixed(2)}</strong></td>
                    <td>
                      <Badge status={inv.status === 'paid' || inv.status === 'waived' ? 'completed' : 'pending'}>
                        {inv.status}
                      </Badge>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                        {inv.status === 'pending' && (
                          <>
                            <Button variant="primary" size="sm" icon={CreditCard} onClick={() => handlePay(inv._id, 'upi')}>
                              Pay UPI
                            </Button>
                            {isStaff && (
                              <Button variant="outline" size="sm" icon={ShieldCheck} onClick={() => handleWaive(inv._id)}>
                                Waive
                              </Button>
                            )}
                          </>
                        )}
                        <a
                          href={billingService.getInvoicePdfUrl(inv._id)}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ textDecoration: 'none' }}
                        >
                          <Button variant="outline" size="sm" icon={Download}>
                            GST PDF
                          </Button>
                        </a>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan={7} className="text-center py-8 text-muted">No invoices found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Create GST Invoice / Lab Deposit"
        subtitle="Lock specimen collection until payment or administrative waiver"
        maxWidth="520px"
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', width: '100%' }}>
            <Button variant="outline" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
            <Button variant="primary" loading={submitting} onClick={handleCreateInvoice}>Generate Invoice</Button>
          </div>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', color: '#94A3B8', marginBottom: '0.25rem' }}>PATIENT *</label>
            <select
              value={selectedPatientId}
              onChange={(e) => setSelectedPatientId(e.target.value)}
              style={{ width: '100%', padding: '0.6rem', backgroundColor: '#171B29', border: '1px solid #1E2538', borderRadius: '8px', color: '#fff' }}
            >
              <option value="">Select Patient</option>
              {patients.map((p) => (
                <option key={p._id} value={p._id}>{p.fullName} ({p.patientIdentifier})</option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', color: '#94A3B8', marginBottom: '0.25rem' }}>LINK LAB ORDER (OPTIONAL - LOCKS COLLECTION)</label>
            <select
              value={selectedLabOrderId}
              onChange={(e) => setSelectedLabOrderId(e.target.value)}
              style={{ width: '100%', padding: '0.6rem', backgroundColor: '#171B29', border: '1px solid #1E2538', borderRadius: '8px', color: '#fff' }}
            >
              <option value="">None (Pre-Consultation Deposit)</option>
              {labOrders.map((o) => (
                <option key={o._id} value={o._id}>{o.orderNumber} - {o.testType}</option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', color: '#94A3B8', marginBottom: '0.25rem' }}>DESCRIPTION *</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              style={{ width: '100%', padding: '0.6rem', backgroundColor: '#171B29', border: '1px solid #1E2538', borderRadius: '8px', color: '#fff' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', color: '#94A3B8', marginBottom: '0.25rem' }}>RATE (INR)</label>
              <input
                type="number"
                value={unitPrice}
                onChange={(e) => setUnitPrice(e.target.value)}
                style={{ width: '100%', padding: '0.6rem', backgroundColor: '#171B29', border: '1px solid #1E2538', borderRadius: '8px', color: '#fff' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', color: '#94A3B8', marginBottom: '0.25rem' }}>GST (%)</label>
              <input
                type="number"
                value={gstRate}
                onChange={(e) => setGstRate(e.target.value)}
                style={{ width: '100%', padding: '0.6rem', backgroundColor: '#171B29', border: '1px solid #1E2538', borderRadius: '8px', color: '#fff' }}
              />
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};
