import React, { useState, useEffect } from 'react';
import { FileText, Download, Sparkles, RefreshCw, TrendingUp } from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { Button } from '../../components/ui/Button';
import { reportService } from '../../services/reportService';
import './PatientTracker.scss';

export const PatientReportsPage = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const res = await reportService.getPatientReports();
      if (res.success) {
        setReports(res.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleDownload = async (id) => {
    try {
      const res = await reportService.getDownloadLink(id);
      if (res.success) {
        window.open(res.downloadUrl, '_blank');
      }
    } catch (err) {
      alert(err.message || 'Download failed');
    }
  };

  // Build historical biomarker trend points across reports
  const biomarkerKeys = new Set();
  const trendData = [...reports]
    .sort((a, b) => new Date(a.testDate) - new Date(b.testDate))
    .map((r) => {
      const point = { date: new Date(r.testDate).toLocaleDateString() };
      (r.results || []).forEach((resItem) => {
        const num = parseFloat(resItem.value);
        if (!Number.isNaN(num) && resItem.parameter) {
          point[resItem.parameter] = num;
          biomarkerKeys.add(resItem.parameter);
        }
      });
      return point;
    });
  const trackedKeys = Array.from(biomarkerKeys).slice(0, 4);
  const lineColors = ['#0F766E', '#2563EB', '#F59E0B', '#EF4444'];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: '1080px', margin: '0 auto' }}>
      {trackedKeys.length > 0 && (
        <div className="card">
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp size={18} color="#10B981" />
            <h4 style={{ margin: 0 }}>Historical Biomarker Trends</h4>
          </div>
          <div style={{ width: '100%', height: 240 }}>
            <ResponsiveContainer>
              <LineChart data={trendData} margin={{ top: 10, right: 16, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E2538" />
                <XAxis dataKey="date" stroke="#94A3B8" fontSize={11} />
                <YAxis stroke="#94A3B8" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#141826',
                    borderColor: '#232B3E',
                    borderRadius: '10px',
                    color: '#FFFFFF',
                  }}
                />
                <Legend />
                {trackedKeys.map((key, idx) => (
                  <Line
                    key={key}
                    type="monotone"
                    dataKey={key}
                    stroke={lineColors[idx % lineColors.length]}
                    strokeWidth={2}
                    dot={{ r: 4 }}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h4 style={{ margin: 0 }}>My Published Diagnostic Reports</h4>
            <p className="text-muted" style={{ fontSize: '0.8125rem' }}>
              Encrypted lab results with short-lived private access tokens
            </p>
          </div>
          <Button variant="outline" size="sm" icon={RefreshCw} onClick={fetchReports}>
            Refresh
          </Button>
        </div>

        {loading ? (
          <div className="text-center py-8 text-muted">Loading diagnostic reports...</div>
        ) : reports.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {reports.map((report) => (
              <div
                key={report._id}
                style={{
                  padding: '1.5rem',
                  border: '1px solid #1E2538',
                  borderRadius: '12px',
                  backgroundColor: '#171B29',
                }}
              >
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h4 style={{ margin: 0 }}>{report.title}</h4>
                    <span className="text-muted" style={{ fontSize: '0.75rem' }}>
                      Report #{report.reportNumber} • Test Date: {new Date(report.testDate).toLocaleDateString()}
                    </span>
                  </div>
                  <Button
                    variant="primary"
                    size="sm"
                    icon={Download}
                    onClick={() => handleDownload(report._id)}
                  >
                    Download PDF
                  </Button>
                </div>

                {report.aiSummary?.status === 'available' && report.aiSummary?.bullets?.length > 0 ? (
                  <div
                    style={{
                      backgroundColor: 'rgba(16, 185, 129, 0.08)',
                      border: '1px solid rgba(16, 185, 129, 0.25)',
                      borderRadius: '8px',
                      padding: '1rem',
                      marginTop: '0.75rem',
                    }}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <Sparkles size={16} color="#10B981" />
                      <strong style={{ fontSize: '0.8125rem', color: '#10B981' }}>
                        Verified Patient Summary:
                      </strong>
                    </div>
                    <ul style={{ listStyleType: 'disc', paddingLeft: '1.25rem', fontSize: '0.8125rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                      {report.aiSummary.bullets.map((b, i) => (
                        <li key={i}>{b}</li>
                      ))}
                    </ul>
                  </div>
                ) : report.aiSummary?.status === 'awaiting_signoff' ? (
                  <p className="text-muted" style={{ fontSize: '0.75rem', margin: '0.5rem 0 0' }}>
                    Plain-language summary is awaiting laboratory technician sign-off.
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-muted">
            No diagnostic reports found
          </div>
        )}
      </div>
    </div>
  );
};
