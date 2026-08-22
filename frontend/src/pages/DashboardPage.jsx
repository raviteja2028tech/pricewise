import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { BookmarkCheck, Bell, Clock, Trash2, Package, User, AlertCircle } from 'lucide-react';
import api from '../services/api';
import { useAuthStore } from '../store/authStore';
import toast from 'react-hot-toast';

export default function DashboardPage() {
  const { user, isAuthenticated } = useAuthStore();
  const navigate = useNavigate();
  const [tab, setTab] = useState('saved');
  const [saved, setSaved] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = 'Dashboard — PriceWise';
    if (!isAuthenticated) { navigate('/login'); return; }
    loadData();
  }, [isAuthenticated]);

  async function loadData() {
    setLoading(true);
    try {
      const [meRes, alertsRes, historyRes] = await Promise.all([
        api.get('/auth/me'),
        api.get('/alerts'),
        api.get('/user/search-history'),
      ]);
      setSaved(meRes.data.user?.savedProducts || []);
      setAlerts(alertsRes.data.alerts || []);
      setHistory(historyRes.data.history || []);
    } catch (err) {
      toast.error('Failed to load dashboard data');
    } finally { setLoading(false); }
  }

  async function handleUnsave(productId) {
    await api.delete(`/user/save/${productId}`);
    setSaved(s => s.filter(p => p._id !== productId));
    toast.success('Removed from saved');
  }

  async function handleDeleteAlert(alertId) {
    await api.delete(`/alerts/${alertId}`);
    setAlerts(a => a.filter(al => al._id !== alertId));
    toast.success('Alert deleted');
  }

  const TABS = [
    { id: 'saved', label: 'Saved Products', icon: <BookmarkCheck size={16} />, count: saved.length },
    { id: 'alerts', label: 'Price Alerts', icon: <Bell size={16} />, count: alerts.length },
    { id: 'history', label: 'Search History', icon: <Clock size={16} />, count: history.length },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="card p-6 mb-6 flex items-center gap-4">
        <div className="w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg"
             style={{ background: 'linear-gradient(135deg, #6366f1, #4f46e5)', color: 'white' }}>
          {user?.name?.[0]?.toUpperCase()}
        </div>
        <div>
          <h1 className="text-xl font-bold">{user?.name}</h1>
          <p className="text-sm" style={{ color: 'var(--color-muted)' }}>{user?.email}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 rounded-xl mb-6"
           style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm flex-1 justify-center transition-all"
                  style={{
                    background: tab === t.id ? '#6366f1' : 'transparent',
                    color: tab === t.id ? 'white' : 'var(--color-muted)',
                    fontWeight: tab === t.id ? 600 : 400,
                  }}>
            {t.icon} {t.label}
            {t.count > 0 && (
              <span className="text-xs px-1.5 py-0.5 rounded-full"
                    style={{ background: tab === t.id ? 'rgba(255,255,255,0.2)' : 'rgba(99,102,241,0.2)', color: tab === t.id ? 'white' : '#818cf8' }}>
                {t.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-12" style={{ color: 'var(--color-muted)' }}>Loading...</div>
      ) : (
        <>
          {/* Saved Products */}
          {tab === 'saved' && (
            saved.length === 0 ? (
              <div className="text-center py-16">
                <Package size={40} className="mx-auto mb-3" style={{ color: 'var(--color-border)' }} />
                <p style={{ color: 'var(--color-muted)' }}>No saved products yet</p>
                <Link to="/" className="btn-primary mt-4 inline-flex">Start Shopping</Link>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {saved.map(p => (
                  <div key={p._id} className="card p-4 flex gap-4">
                    <img src={p.images?.[0]} alt={p.title}
                         className="w-16 h-16 rounded-lg object-cover flex-shrink-0"
                         style={{ background: 'var(--color-surface-2)' }} />
                    <div className="flex-1 min-w-0">
                      <Link to={`/product/${p.slug || p._id}`}
                            className="text-sm font-medium line-clamp-2 hover:text-indigo-400 transition-colors"
                            style={{ color: 'var(--color-text)' }}>
                        {p.title}
                      </Link>
                      <p className="font-bold mt-1" style={{ color: '#10b981' }}>
                        ₹{p.bestPrice?.toLocaleString('en-IN')}
                      </p>
                    </div>
                    <button onClick={() => handleUnsave(p._id)} className="text-xs p-1.5 rounded-lg self-start"
                            style={{ color: '#ef4444', background: 'rgba(239,68,68,0.1)' }}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )
          )}

          {/* Price Alerts */}
          {tab === 'alerts' && (
            alerts.length === 0 ? (
              <div className="text-center py-16">
                <Bell size={40} className="mx-auto mb-3" style={{ color: 'var(--color-border)' }} />
                <p style={{ color: 'var(--color-muted)' }}>No price alerts set</p>
                <p className="text-sm mt-1" style={{ color: 'var(--color-muted)' }}>
                  Open a product and click "Track Price"
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {alerts.map(alert => (
                  <div key={alert._id} className="card p-4 flex items-center gap-4">
                    <img src={alert.product?.images?.[0]} alt={alert.product?.title}
                         className="w-12 h-12 rounded-lg object-cover flex-shrink-0"
                         style={{ background: 'var(--color-surface-2)' }} />
                    <div className="flex-1 min-w-0">
                      <Link to={`/product/${alert.product?.slug || alert.product?._id}`}
                            className="text-sm font-medium line-clamp-1 hover:text-indigo-400"
                            style={{ color: 'var(--color-text)' }}>
                        {alert.product?.title}
                      </Link>
                      <div className="flex items-center gap-4 mt-1">
                        <span className="text-xs" style={{ color: 'var(--color-muted)' }}>
                          Current: <strong style={{ color: 'var(--color-text)' }}>₹{alert.currentPrice?.toLocaleString('en-IN')}</strong>
                        </span>
                        <span className="text-xs" style={{ color: 'var(--color-muted)' }}>
                          Target: <strong style={{ color: '#10b981' }}>₹{alert.targetPrice?.toLocaleString('en-IN')}</strong>
                        </span>
                        <span className={`badge ${alert.isActive ? 'badge-best-price' : 'badge-demo'}`}>
                          {alert.isActive ? 'Active' : 'Paused'}
                        </span>
                      </div>
                    </div>
                    <button onClick={() => handleDeleteAlert(alert._id)} className="p-1.5 rounded-lg"
                            style={{ color: '#ef4444', background: 'rgba(239,68,68,0.1)' }}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )
          )}

          {/* Search History */}
          {tab === 'history' && (
            history.length === 0 ? (
              <div className="text-center py-16">
                <Clock size={40} className="mx-auto mb-3" style={{ color: 'var(--color-border)' }} />
                <p style={{ color: 'var(--color-muted)' }}>No search history yet</p>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {history.map(h => (
                  <Link key={h._id} to={`/search?q=${encodeURIComponent(h.query)}`}
                        className="card p-3 flex items-center justify-between hover:border-indigo-500/40 transition-all">
                    <div className="flex items-center gap-3">
                      <Clock size={14} style={{ color: 'var(--color-muted)' }} />
                      <span className="text-sm" style={{ color: 'var(--color-text)' }}>{h.query}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      {h.resultCount > 0 && (
                        <span className="text-xs" style={{ color: 'var(--color-muted)' }}>
                          {h.resultCount} results
                        </span>
                      )}
                      <span className="text-xs" style={{ color: 'var(--color-muted)' }}>
                        {new Date(h.createdAt).toLocaleDateString('en-IN')}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )
          )}
        </>
      )}
    </div>
  );
}
