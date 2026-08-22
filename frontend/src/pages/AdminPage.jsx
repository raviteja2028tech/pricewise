import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Package, Bell, Search, Activity, TrendingUp, Shield } from 'lucide-react';
import api from '../services/api';
import { useAuthStore } from '../store/authStore';

export default function AdminPage() {
  const { user, isAuthenticated } = useAuthStore();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = 'Admin Dashboard — PriceWise';
    if (!isAuthenticated) { navigate('/login'); return; }
    if (user && user.role !== 'admin') { navigate('/dashboard'); return; }
    loadDashboard();
  }, [isAuthenticated, user]);

  async function loadDashboard() {
    try {
      const { data } = await api.get('/admin/dashboard');
      setStats(data);
    } catch { navigate('/dashboard'); }
    finally { setLoading(false); }
  }

  if (loading) return <div className="text-center py-20" style={{ color: 'var(--color-muted)' }}>Loading admin dashboard...</div>;

  const STAT_CARDS = [
    { label: 'Total Users', value: stats?.stats?.totalUsers, icon: <Users size={20} />, color: '#6366f1' },
    { label: 'Products', value: stats?.stats?.totalProducts, icon: <Package size={20} />, color: '#10b981' },
    { label: 'Active Alerts', value: stats?.stats?.totalAlerts, icon: <Bell size={20} />, color: '#f59e0b' },
    { label: 'Total Searches', value: stats?.stats?.totalSearches, icon: <Search size={20} />, color: '#0ea5e9' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-8">
        <Shield size={24} style={{ color: '#6366f1' }} />
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>
      </div>

      {/* System health */}
      <div className="card p-4 mb-6 flex items-center gap-3"
           style={{ borderColor: 'rgba(16,185,129,0.3)', background: 'rgba(16,185,129,0.06)' }}>
        <Activity size={16} style={{ color: '#10b981' }} />
        <span className="text-sm" style={{ color: '#10b981' }}>
          System OK · Uptime: {Math.round((stats?.systemHealth?.uptime || 0) / 60)} min
        </span>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {STAT_CARDS.map(s => (
          <div key={s.label} className="card p-5">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center mb-3"
                 style={{ background: `${s.color}20`, color: s.color }}>
              {s.icon}
            </div>
            <p className="text-2xl font-bold">{(s.value || 0).toLocaleString()}</p>
            <p className="text-xs mt-1" style={{ color: 'var(--color-muted)' }}>{s.label}</p>
          </div>
        ))}
      </div>

      {/* Source Connectors Health Status */}
      <div className="card p-5 mb-8">
        <h2 className="font-semibold mb-4 flex items-center gap-2">
          <Activity size={16} style={{ color: '#6366f1' }} /> Source Connector Health Status
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
          {[
            { name: 'DummyJSON', status: 'DEMO', detail: 'Test data fallback' },
            { name: 'Flipkart', status: 'NOT CONFIGURED', detail: 'Awaits Affiliate Token' },
            { name: 'Amazon', status: 'NOT CONFIGURED', detail: 'Awaits PA-API Keys' },
            { name: 'Myntra', status: 'NOT CONFIGURED', detail: 'Affiliate Feed Pending' },
            { name: 'AJIO', status: 'NOT CONFIGURED', detail: 'Affiliate Feed Pending' },
            { name: 'Puma', status: 'NOT CONFIGURED', detail: 'Direct Feed Pending' },
          ].map(s => (
            <div key={s.name} className="p-3 rounded-lg border" style={{ background: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-semibold">{s.name}</span>
                <span className={`badge text-[10px] py-0 px-1.5 ${s.status === 'LIVE' ? 'badge-best-price' : s.status === 'DEMO' ? 'badge-demo' : 'badge-most-reviewed'}`}>
                  {s.status}
                </span>
              </div>
              <p className="text-[11px]" style={{ color: 'var(--color-muted)' }}>{s.detail}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Recent Searches */}
        <div className="card p-5">
          <h2 className="font-semibold mb-4 flex items-center gap-2">
            <TrendingUp size={16} style={{ color: '#6366f1' }} /> Recent Searches
          </h2>
          <div className="flex flex-col gap-2">
            {(stats?.recentSearches || []).map(s => (
              <div key={s._id} className="flex justify-between items-center py-2"
                   style={{ borderBottom: '1px solid var(--color-border)' }}>
                <span className="text-sm truncate max-w-xs" style={{ color: 'var(--color-text)' }}>{s.query}</span>
                <span className="text-xs" style={{ color: 'var(--color-muted)' }}>{s.resultCount} results</span>
              </div>
            ))}
            {(!stats?.recentSearches?.length) && (
              <p className="text-sm" style={{ color: 'var(--color-muted)' }}>No searches yet</p>
            )}
          </div>
        </div>

        {/* Recent Users */}
        <div className="card p-5">
          <h2 className="font-semibold mb-4 flex items-center gap-2">
            <Users size={16} style={{ color: '#6366f1' }} /> Recent Users
          </h2>
          <div className="flex flex-col gap-2">
            {(stats?.recentUsers || []).map(u => (
              <div key={u._id} className="flex justify-between items-center py-2"
                   style={{ borderBottom: '1px solid var(--color-border)' }}>
                <div>
                  <p className="text-sm font-medium">{u.name}</p>
                  <p className="text-xs" style={{ color: 'var(--color-muted)' }}>{u.email}</p>
                </div>
                <span className={`badge ${u.role === 'admin' ? 'badge-best-overall' : 'badge-demo'}`}>
                  {u.role}
                </span>
              </div>
            ))}
            {(!stats?.recentUsers?.length) && (
              <p className="text-sm" style={{ color: 'var(--color-muted)' }}>No users yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
