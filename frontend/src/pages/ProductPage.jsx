import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Star, ExternalLink, Bell, BookmarkPlus, ChevronLeft, CheckCircle,
  XCircle, ShieldCheck, TrendingDown, Award, Zap
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine
} from 'recharts';
import api from '../services/api';
import { useAuthStore } from '../store/authStore';
import toast from 'react-hot-toast';
import { SkeletonText } from '../components/Skeleton';

const SOURCE_LABELS = { amazon: 'Amazon', flipkart: 'Flipkart', myntra: 'Myntra', ajio: 'AJIO', puma: 'Puma' };

const BADGE_CONFIG = {
  best_price: { label: '💰 Best Price', cls: 'badge-best-price' },
  highest_rated: { label: '🏅 Top Rated', cls: 'badge-highest-rated' },
  most_reviewed: { label: '💬 Most Reviewed', cls: 'badge-most-reviewed' },
  biggest_discount: { label: '🔥 Best Deal', cls: 'badge-biggest-discount' },
};

function Stars({ rating }) {
  return (
    <span className="flex items-center gap-0.5">
      {[1,2,3,4,5].map(i => (
        <Star key={i} size={14}
              className={i <= Math.round(rating) ? 'fill-current' : ''}
              style={{ color: i <= Math.round(rating) ? '#f59e0b' : 'var(--color-border)' }} />
      ))}
    </span>
  );
}

function CustomTooltip({ active, payload, label }) {
  if (active && payload?.length) {
    return (
      <div className="card p-3 text-sm">
        <p style={{ color: 'var(--color-muted)' }}>{label}</p>
        <p className="font-bold" style={{ color: '#10b981' }}>₹{payload[0].value?.toLocaleString('en-IN')}</p>
      </div>
    );
  }
  return null;
}

export default function ProductPage() {
  const { id } = useParams();
  const { isAuthenticated } = useAuthStore();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [offers, setOffers] = useState([]);
  const [history, setHistory] = useState([]);
  const [historyStats, setHistoryStats] = useState(null);
  const [historyDays, setHistoryDays] = useState(30);
  const [activeImage, setActiveImage] = useState(0);
  const [alertPrice, setAlertPrice] = useState('');
  const [showAlertForm, setShowAlertForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [aiSummary, setAiSummary] = useState(null);

  useEffect(() => {
    loadProduct();
  }, [id]);

  useEffect(() => {
    if (product) loadHistory(historyDays);
  }, [product, historyDays]);

  async function loadProduct() {
    setLoading(true);
    try {
      const [productRes, compareRes, aiRes] = await Promise.all([
        api.get(`/products/${id}`),
        api.get(`/products/${id}/compare`),
        api.get(`/products/${id}/ai-summary`).catch(() => ({ data: { aiSummary: null } })),
      ]);
      setProduct(productRes.data.product);
      setOffers(compareRes.data.offers || []);
      setAiSummary(aiRes.data?.aiSummary || null);
      setAlertPrice(productRes.data.product.bestPrice ? String(Math.round(productRes.data.product.bestPrice * 0.9)) : '');
      document.title = `${productRes.data.product.title} — PriceWise`;
    } catch (err) {
      setError(err.response?.data?.message || 'Product not found');
    } finally { setLoading(false); }
  }

  async function loadHistory(days) {
    try {
      const { data } = await api.get(`/products/${id}/history?days=${days}`);
      setHistory(data.history || []);
      setHistoryStats(data.stats);
    } catch { setHistory([]); }
  }

  async function handleSave() {
    if (!isAuthenticated) { toast.error('Please login to save products'); return; }
    try {
      await api.post(`/user/save/${product._id}`);
      toast.success('Product saved to dashboard!');
    } catch { toast.error('Failed to save'); }
  }

  async function handleSetAlert() {
    if (!isAuthenticated) { toast.error('Please login to set price alerts'); return; }
    if (!alertPrice || isNaN(alertPrice)) { toast.error('Enter a valid target price'); return; }
    try {
      await api.post('/alerts', { productId: product._id, targetPrice: Number(alertPrice) });
      toast.success(`Price alert set for ₹${Number(alertPrice).toLocaleString('en-IN')}!`);
      setShowAlertForm(false);
    } catch { toast.error('Failed to set alert'); }
  }

  const chartData = history.reduce((acc, h) => {
    const date = new Date(h.recordedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
    const existing = acc.find(d => d.date === date);
    if (existing) {
      if (h.price < existing.price) existing.price = h.price;
    } else {
      acc.push({ date, price: h.price });
    }
    return acc;
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid md:grid-cols-2 gap-8">
          <div className="skeleton rounded-2xl" style={{ aspectRatio: '1' }} />
          <div className="flex flex-col gap-4">
            {[...Array(6)].map((_, i) => <SkeletonText key={i} width={i % 2 === 0 ? 'full' : '3/4'} height={i === 0 ? 8 : 4} />)}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="text-5xl mb-4">😕</div>
        <h2 className="text-xl font-bold mb-2">Product Not Found</h2>
        <p className="text-sm mb-6" style={{ color: 'var(--color-muted)' }}>{error}</p>
        <button onClick={() => navigate(-1)} className="btn-primary">← Go Back</button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <button onClick={() => navigate(-1)} className="btn-secondary text-sm mb-6">
        <ChevronLeft size={15} /> Back
      </button>

      {/* Demo warning */}
      {product?.isDemoData && (
        <div className="card p-3 mb-6 flex items-center gap-2"
             style={{ borderColor: 'rgba(245,158,11,0.3)', background: 'rgba(245,158,11,0.06)' }}>
          <ShieldCheck size={15} style={{ color: '#f59e0b' }} />
          <p className="text-xs" style={{ color: '#fbbf24' }}>
            Demo data — prices shown are representative and not live market data.
          </p>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-8 mb-10">
        {/* Images */}
        <div>
          <div className="rounded-2xl overflow-hidden mb-3"
               style={{ background: 'var(--color-surface-2)', aspectRatio: '1' }}>
            {product?.images?.[activeImage] ? (
              <img src={product.images[activeImage]} alt={product.title}
                   className="w-full h-full object-cover"
                   onError={(e) => {
                     e.target.onerror = null;
                     e.target.src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&h=500&fit=crop';
                   }} />
            ) : (
              <div className="w-full h-full flex items-center justify-center"
                   style={{ color: 'var(--color-muted)' }}>No Image</div>
            )}
          </div>
          {product?.images?.length > 1 && (
            <div className="flex gap-2">
              {product.images.map((img, i) => (
                <button key={i} onClick={() => setActiveImage(i)}
                        className="w-16 h-16 rounded-lg overflow-hidden"
                        style={{ border: `2px solid ${i === activeImage ? '#6366f1' : 'var(--color-border)'}` }}>
                  <img src={img} alt="" className="w-full h-full object-cover"
                       onError={(e) => {
                         e.target.onerror = null;
                         e.target.src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&h=500&fit=crop';
                       }} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product info */}
        <div className="flex flex-col gap-4">
          <span className="text-sm font-semibold" style={{ color: '#6366f1' }}>{product?.brand}</span>
          <h1 className="text-2xl font-bold leading-tight" style={{ color: 'var(--color-text)' }}>
            {product?.title}
          </h1>

          {/* Rating */}
          {product?.highestRating > 0 && (
            <div className="flex items-center gap-2">
              <Stars rating={product.highestRating} />
              <span className="text-sm font-medium">{product.highestRating.toFixed(1)}</span>
              {product.totalReviews > 0 && (
                <span className="text-sm" style={{ color: 'var(--color-muted)' }}>
                  ({product.totalReviews.toLocaleString()} reviews)
                </span>
              )}
            </div>
          )}

          {/* Price */}
          <div className="card p-4">
            <p className="text-xs mb-1" style={{ color: 'var(--color-muted)' }}>Best price across all stores</p>
            <div className="flex items-baseline gap-3">
              <span style={{ fontSize: '2rem', fontWeight: 700, color: '#10b981' }}>
                ₹{product?.bestPrice?.toLocaleString('en-IN')}
              </span>
              {product?.bestMrp > product?.bestPrice && (
                <>
                  <span className="price-mrp text-base">₹{product?.bestMrp?.toLocaleString('en-IN')}</span>
                  <span className="discount-tag">{product?.bestDiscount}% off</span>
                </>
              )}
            </div>
            <p className="text-xs mt-1" style={{ color: 'var(--color-muted)' }}>
              on {SOURCE_LABELS[product?.bestSource]}
            </p>
          </div>

          {/* Action buttons */}
          <div className="flex gap-2 flex-wrap">
            <button onClick={handleSave} className="btn-secondary flex-1">
              <BookmarkPlus size={16} /> Save
            </button>
            <button onClick={() => setShowAlertForm(!showAlertForm)} className="btn-secondary flex-1">
              <Bell size={16} /> Track Price
            </button>
          </div>

          {/* Alert form */}
          {showAlertForm && (
            <div className="card p-4 animate-fade-in-up">
              <p className="text-sm font-medium mb-2">Set price alert</p>
              <div className="flex gap-2">
                <input
                  type="number"
                  value={alertPrice}
                  onChange={e => setAlertPrice(e.target.value)}
                  placeholder="Target price (₹)"
                  className="flex-1 px-3 py-2 rounded-lg text-sm outline-none"
                  style={{ background: 'var(--color-surface-2)', border: '1px solid var(--color-border)', color: 'var(--color-text)' }}
                />
                <button onClick={handleSetAlert} className="btn-primary text-sm">Set Alert</button>
              </div>
              <p className="text-xs mt-2" style={{ color: 'var(--color-muted)' }}>
                You'll be notified when price drops below ₹{Number(alertPrice).toLocaleString('en-IN') || '—'}
              </p>
            </div>
          )}

          {/* AI Deal Intelligence */}
          {aiSummary && (
            <div className="card p-4 rounded-xl border"
                 style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.06), rgba(168,85,247,0.06))', borderColor: 'rgba(99,102,241,0.2)' }}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Zap size={16} className="text-indigo-400" />
                  <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">AI Deal Verdict</span>
                </div>
                <span className="badge badge-best-overall text-xs px-2 py-0.5">
                  {aiSummary.buyRecommendation}
                </span>
              </div>
              <p className="text-sm font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
                {aiSummary.verdict}
              </p>
              <p className="text-xs leading-relaxed mb-3" style={{ color: 'var(--color-muted)' }}>
                {aiSummary.summary}
              </p>
              <div className="space-y-1">
                {aiSummary.pros?.map((pro, i) => (
                  <div key={i} className="text-xs flex items-center gap-1.5" style={{ color: '#10b981' }}>
                    <span>✓</span> {pro}
                  </div>
                ))}
                {aiSummary.cons?.map((con, i) => (
                  <div key={i} className="text-xs flex items-center gap-1.5" style={{ color: '#f59e0b' }}>
                    <span>•</span> {con}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Description */}
          {product?.description && (
            <p className="text-sm leading-relaxed" style={{ color: 'var(--color-muted)' }}>
              {product.description}
            </p>
          )}

          {/* Specifications */}
          {product?.specifications && Object.keys(Object.fromEntries(product.specifications)).length > 0 && (
            <div className="card p-4">
              <h3 className="text-sm font-semibold mb-3">Specifications</h3>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(Object.fromEntries(product.specifications)).map(([k, v]) => (
                  <div key={k} className="text-xs">
                    <span style={{ color: 'var(--color-muted)' }}>{k}:</span>{' '}
                    <span style={{ color: 'var(--color-text)' }}>{String(v)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ===== PRICE COMPARISON TABLE ===== */}
      <section className="mb-10">
        <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
          <Award size={18} style={{ color: '#6366f1' }} /> Price Comparison
        </h2>
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ background: 'var(--color-surface-2)', borderBottom: '1px solid var(--color-border)' }}>
                  <th className="text-left px-4 py-3 font-medium" style={{ color: 'var(--color-muted)' }}>Store</th>
                  <th className="text-right px-4 py-3 font-medium" style={{ color: 'var(--color-muted)' }}>Price</th>
                  <th className="text-right px-4 py-3 font-medium" style={{ color: 'var(--color-muted)' }}>MRP</th>
                  <th className="text-right px-4 py-3 font-medium" style={{ color: 'var(--color-muted)' }}>Discount</th>
                  <th className="text-right px-4 py-3 font-medium" style={{ color: 'var(--color-muted)' }}>Rating</th>
                  <th className="text-right px-4 py-3 font-medium" style={{ color: 'var(--color-muted)' }}>Reviews</th>
                  <th className="text-center px-4 py-3 font-medium" style={{ color: 'var(--color-muted)' }}>Stock</th>
                  <th className="px-4 py-3 font-medium" style={{ color: 'var(--color-muted)' }}>Badges</th>
                  <th className="px-4 py-3 font-medium" style={{ color: 'var(--color-muted)' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {offers.map((offer, i) => (
                  <tr key={offer.source}
                      style={{ borderBottom: '1px solid var(--color-border)', background: i === 0 ? 'rgba(99,102,241,0.04)' : 'transparent' }}>
                    <td className="px-4 py-3">
                      <span className={`font-semibold source-${offer.source}`}>
                        {SOURCE_LABELS[offer.source]}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-bold" style={{ color: '#10b981' }}>
                      ₹{offer.price?.toLocaleString('en-IN')}
                    </td>
                    <td className="px-4 py-3 text-right price-mrp">
                      {offer.mrp ? `₹${offer.mrp.toLocaleString('en-IN')}` : '—'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {offer.discount > 0 ? (
                        <span className="discount-tag">{offer.discount}%</span>
                      ) : '—'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {offer.rating ? (
                        <span className="flex items-center justify-end gap-1">
                          <Star size={12} style={{ color: '#f59e0b' }} />
                          {offer.rating.toFixed(1)}
                        </span>
                      ) : '—'}
                    </td>
                    <td className="px-4 py-3 text-right" style={{ color: 'var(--color-muted)' }}>
                      {offer.reviewCount > 0 ? offer.reviewCount.toLocaleString() : '—'}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {offer.availability === 'in_stock' ? (
                        <CheckCircle size={16} style={{ color: '#10b981', margin: 'auto' }} />
                      ) : offer.availability === 'out_of_stock' ? (
                        <XCircle size={16} style={{ color: '#ef4444', margin: 'auto' }} />
                      ) : (
                        <span className="text-xs" style={{ color: 'var(--color-muted)' }}>Limited</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1 flex-wrap">
                        {(offer.badges || []).map(b => BADGE_CONFIG[b] && (
                          <span key={b} className={`badge ${BADGE_CONFIG[b].cls}`}>{BADGE_CONFIG[b].label}</span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <a href={offer.url} target="_blank" rel="noopener noreferrer"
                         className="btn-secondary text-xs py-1.5 px-3">
                        View <ExternalLink size={11} />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ===== PRICE HISTORY ===== */}
      <section className="mb-10">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <TrendingDown size={18} style={{ color: '#6366f1' }} /> Price History
          </h2>
          <div className="flex gap-2">
            {[7, 30, 90].map(d => (
              <button key={d} onClick={() => setHistoryDays(d)}
                      className={`text-xs px-3 py-1.5 rounded-lg transition-all`}
                      style={{
                        background: historyDays === d ? '#6366f1' : 'var(--color-surface-2)',
                        color: historyDays === d ? 'white' : 'var(--color-muted)',
                        border: `1px solid ${historyDays === d ? '#6366f1' : 'var(--color-border)'}`,
                      }}>
                {d}d
              </button>
            ))}
          </div>
        </div>

        {/* Stats */}
        {historyStats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
            {[
              { label: 'Current', value: historyStats.current, color: '#10b981' },
              { label: `${historyDays}d Low`, value: historyStats.lowest, color: '#6366f1' },
              { label: `${historyDays}d High`, value: historyStats.highest, color: '#f59e0b' },
              { label: 'Average', value: historyStats.average, color: 'var(--color-text)' },
            ].map(s => (
              <div key={s.label} className="card p-3 text-center">
                <p className="text-xs mb-1" style={{ color: 'var(--color-muted)' }}>{s.label}</p>
                <p className="font-bold" style={{ color: s.color, fontSize: '1.1rem' }}>
                  ₹{s.value?.toLocaleString('en-IN')}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Chart */}
        <div className="card p-4">
          {chartData.length > 1 ? (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="date" tick={{ fill: 'var(--color-muted)', fontSize: 11 }}
                       tickLine={false} axisLine={false} />
                <YAxis tick={{ fill: 'var(--color-muted)', fontSize: 11 }}
                       tickFormatter={v => `₹${(v/1000).toFixed(0)}k`}
                       tickLine={false} axisLine={false} />
                <Tooltip content={<CustomTooltip />} />
                {historyStats?.lowest && (
                  <ReferenceLine y={historyStats.lowest} stroke="#10b981"
                                 strokeDasharray="4 4" label={{ value: 'Lowest', fill: '#10b981', fontSize: 10 }} />
                )}
                <Line type="monotone" dataKey="price" stroke="#6366f1" strokeWidth={2}
                      dot={false} activeDot={{ r: 4, fill: '#6366f1' }} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-center py-8 text-sm" style={{ color: 'var(--color-muted)' }}>
              Insufficient history data for this period
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
