import React, { useEffect, useState } from 'react';
import './Dashboard.css';

interface Stats {
  total: number;
  pending: number;
  viewed: number;
  messages: number;
  accepted: number;
}

interface Application {
  id: string;
  job: {
    title: string;
    company_name: string;
    location: string;
  };
  status: string;
  applied_at: string;
  ai_score: number;
}

export const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<Stats | null>(null);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5 * 60 * 1000); // Refresh every 5 min
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      const accessToken = localStorage.getItem('accessToken');

      // Fetch stats
      const statsRes = await fetch('/api/apply/stats', {
        headers: { 'Authorization': `Bearer ${accessToken}` },
      });
      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData.data);
      }

      // Fetch applications
      const appsRes = await fetch('/api/apply/applications', {
        headers: { 'Authorization': `Bearer ${accessToken}` },
      });
      if (appsRes.ok) {
        const appsData = await appsRes.json();
        setApplications(appsData.data);
      }
    } catch (err) {
      setError('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'accepted': return '#10b981';
      case 'message': return '#3b82f6';
      case 'viewed': return '#f59e0b';
      case 'rejected': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getStatusLabel = (status: string) => {
    const labels: { [key: string]: string } = {
      pending: 'Awaiting Review',
      viewed: 'Profile Viewed',
      message: '💬 Message',
      accepted: '✓ Accepted',
      rejected: '✕ Rejected',
    };
    return labels[status] || status;
  };

  if (loading) {
    return <div className="dashboard"><p>Loading...</p></div>;
  }

  const conversionRate = stats && stats.total > 0 ? Math.round((stats.viewed / stats.total) * 100) : 0;
  const responseRate = stats && stats.total > 0 ? Math.round(((stats.messages + stats.accepted) / stats.total) * 100) : 0;

  return (
    <div className="dashboard">
      <h1>Your Dashboard</h1>

      {error && <div className="error-message">{error}</div>}

      {/* Stats Cards */}
      {stats && (
        <div className="stats-grid">
          <div className="stat-card total">
            <div className="stat-value">{stats.total}</div>
            <div className="stat-label">Applications</div>
          </div>

          <div className="stat-card pending">
            <div className="stat-value">{stats.pending}</div>
            <div className="stat-label">Pending</div>
          </div>

          <div className="stat-card viewed">
            <div className="stat-value">{stats.viewed}</div>
            <div className="stat-label">Profile Views</div>
          </div>

          <div className="stat-card messages">
            <div className="stat-value">{stats.messages}</div>
            <div className="stat-label">Messages</div>
          </div>

          <div className="stat-card accepted">
            <div className="stat-value">{stats.accepted}</div>
            <div className="stat-label">Accepted</div>
          </div>

          <div className="stat-card conversion">
            <div className="stat-value">{conversionRate}%</div>
            <div className="stat-label">View Rate</div>
          </div>
        </div>
      )}

      {/* Applications Table */}
      <div className="applications-section">
        <h2>Recent Applications</h2>

        {applications.length === 0 ? (
          <p className="empty-state">No applications yet. Start applying to jobs!</p>
        ) : (
          <div className="applications-table">
            <div className="table-header">
              <div className="col-job">Job</div>
              <div className="col-company">Company</div>
              <div className="col-status">Status</div>
              <div className="col-date">Applied</div>
            </div>

            {applications.map((app) => (
              <div key={app.id} className="table-row">
                <div className="col-job">
                  <strong>{app.job.title}</strong>
                  {app.ai_score && (
                    <div className="ai-score">Score: {Math.round(app.ai_score)}/100</div>
                  )}
                </div>
                <div className="col-company">{app.job.company_name}</div>
                <div className="col-status">
                  <span
                    className="status-badge"
                    style={{ backgroundColor: getStatusColor(app.status) }}
                  >
                    {getStatusLabel(app.status)}
                  </span>
                </div>
                <div className="col-date">
                  {new Date(app.applied_at).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
