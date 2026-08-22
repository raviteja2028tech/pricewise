import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, TrendingUp, Zap, ShieldCheck, ChevronRight, Star } from 'lucide-react';
import api from '../services/api';
import ProductCard from '../components/ProductCard';
import { SkeletonGrid } from '../components/Skeleton';

const POPULAR_SEARCHES = [
  'Puma shoes under ₹5000',
  'Gaming laptop under ₹80000',
  'Wireless headphones under ₹5000',
  'Samsung 5G phone',
  'Nike running shoes',
  'Budget laptop for coding',
];

const CATEGORIES = [
  { name: 'Shoes', emoji: '👟', query: 'shoes', color: '#6366f1' },
  { name: 'Laptops', emoji: '💻', query: 'laptop', color: '#0ea5e9' },
  { name: 'Phones', emoji: '📱', query: 'phone', color: '#10b981' },
  { name: 'Headphones', emoji: '🎧', query: 'headphones', color: '#f59e0b' },
  { name: 'Running', emoji: '🏃', query: 'running shoes', color: '#ef4444' },
  { name: 'Gaming', emoji: '🎮', query: 'gaming laptop', color: '#8b5cf6' },
];

const FEATURES = [
  { icon: <Zap size={20} />, title: 'Real-Time Comparison', desc: 'Compare prices across Amazon, Flipkart, Myntra, AJIO & Puma instantly.' },
  { icon: <TrendingUp size={20} />, title: 'Price History', desc: 'Track 90-day price trends to know if you\'re getting a genuine deal.' },
  { icon: <ShieldCheck size={20} />, title: 'AI Recommendations', desc: 'Our scoring engine ranks products by price, rating, reviews and availability.' },
];

export default function HomePage() {
  const [query, setQuery] = useState('');
  const [trending, setTrending] = useState([]);
  const [loadingTrending, setLoadingTrending] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    document.title = 'PriceWise — Find the Best Price in India';
    loadTrending();
  }, []);

  async function loadTrending() {
    try {
      const { data } = await api.get('/products?limit=8&sort=reviews');
      setTrending(data.results || []);
    } catch { setTrending([]); } finally { setLoadingTrending(false); }
  }

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) navigate(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <div>
      {/* ===== HERO ===== */}
      <section className="relative overflow-hidden py-20 px-4"
               style={{ background: 'radial-gradient(ellipse at 60% 0%, rgba(99,102,241,0.15) 0%, transparent 70%)' }}>
        <div className="max-w-4xl mx-auto text-center">
          {/* Eyebrow */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-6 text-sm font-medium"
               style={{ background: 'rgba(99,102,241,0.12)', border: '1px solid rgba(99,102,241,0.3)', color: '#818cf8' }}>
            <Zap size={14} />
            AI-Powered Price Intelligence for India
          </div>

          <h1 className="text-4xl md:text-6xl font-bold leading-tight mb-4"
              style={{ color: 'var(--color-text)' }}>
            Find the Best Price{' '}
            <span style={{
              background: 'linear-gradient(135deg, #6366f1, #a78bfa, #f59e0b)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}>
              Guaranteed
            </span>
          </h1>

          <p className="text-lg mb-8 max-w-2xl mx-auto" style={{ color: 'var(--color-muted)' }}>
            Search across Amazon, Flipkart, Myntra, AJIO & Puma.
            Compare prices, track deals, and get AI recommendations.
          </p>

          {/* Search bar */}
          <form onSubmit={handleSearch}
                className="flex gap-2 max-w-2xl mx-auto p-2 rounded-2xl"
                style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
            <Search size={20} className="ml-2 self-center flex-shrink-0"
                    style={{ color: 'var(--color-muted)' }} />
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder='Try "Best Puma shoes under ₹5,000"'
              className="flex-1 bg-transparent text-sm outline-none"
              style={{ color: 'var(--color-text)' }}
              autoFocus
            />
            <button type="submit" className="btn-primary px-6 py-2.5 text-sm">
              Search
            </button>
          </form>

          {/* Popular searches */}
          <div className="flex flex-wrap justify-center gap-2 mt-5">
            {POPULAR_SEARCHES.map(s => (
              <button key={s}
                      onClick={() => navigate(`/search?q=${encodeURIComponent(s)}`)}
                      className="text-xs px-3 py-1.5 rounded-full transition-all"
                      style={{
                        background: 'var(--color-surface-2)',
                        border: '1px solid var(--color-border)',
                        color: 'var(--color-muted)',
                      }}
                      onMouseEnter={e => { e.target.style.borderColor = '#6366f1'; e.target.style.color = '#818cf8'; }}
                      onMouseLeave={e => { e.target.style.borderColor = 'var(--color-border)'; e.target.style.color = 'var(--color-muted)'; }}>
                {s}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ===== CATEGORIES ===== */}
      <section className="py-12 px-4 max-w-7xl mx-auto">
        <h2 className="text-xl font-bold mb-6" style={{ color: 'var(--color-text)' }}>Browse Categories</h2>
        <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
          {CATEGORIES.map(cat => (
            <button key={cat.name}
                    onClick={() => navigate(`/search?q=${encodeURIComponent(cat.query)}`)}
                    className="card flex flex-col items-center gap-2 py-5 px-2 cursor-pointer"
                    style={{ border: '1px solid var(--color-border)' }}>
              <span className="text-3xl">{cat.emoji}</span>
              <span className="text-xs font-medium" style={{ color: 'var(--color-text)' }}>{cat.name}</span>
            </button>
          ))}
        </div>
      </section>

      {/* ===== FEATURES ===== */}
      <section className="py-12 px-4 max-w-7xl mx-auto">
        <div className="grid md:grid-cols-3 gap-4">
          {FEATURES.map(f => (
            <div key={f.title} className="card p-6">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-4"
                   style={{ background: 'rgba(99,102,241,0.15)', color: '#818cf8' }}>
                {f.icon}
              </div>
              <h3 className="font-semibold mb-2" style={{ color: 'var(--color-text)' }}>{f.title}</h3>
              <p className="text-sm" style={{ color: 'var(--color-muted)' }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ===== TRENDING ===== */}
      <section className="py-12 px-4 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold flex items-center gap-2" style={{ color: 'var(--color-text)' }}>
            <TrendingUp size={20} style={{ color: '#6366f1' }} />
            Trending Products
          </h2>
          <button onClick={() => navigate('/search?q=trending')}
                  className="btn-secondary text-sm py-2 px-3">
            View All <ChevronRight size={15} />
          </button>
        </div>
        {loadingTrending ? (
          <SkeletonGrid count={8} />
        ) : trending.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 animate-fade-in-up">
            {trending.map(p => <ProductCard key={p._id} product={p} />)}
          </div>
        ) : (
          <div className="text-center py-16" style={{ color: 'var(--color-muted)' }}>
            <p>No products yet. Run the seed script to populate demo data.</p>
            <code className="text-xs mt-2 block">cd backend && npm run seed</code>
          </div>
        )}
      </section>

      {/* ===== SOURCES ===== */}
      <section className="py-12 px-4 max-w-7xl mx-auto">
        <p className="text-center text-sm mb-6" style={{ color: 'var(--color-muted)' }}>
          Price data sourced from
        </p>
        <div className="flex flex-wrap justify-center items-center gap-6">
          {[
            { name: 'Amazon', cls: 'source-amazon' },
            { name: 'Flipkart', cls: 'source-flipkart' },
            { name: 'Myntra', cls: 'source-myntra' },
            { name: 'AJIO', cls: 'source-ajio' },
            { name: 'Puma', cls: 'source-puma' },
          ].map(s => (
            <span key={s.name}
                  className={`text-lg font-bold opacity-60 hover:opacity-100 transition-opacity ${s.cls}`}>
              {s.name}
            </span>
          ))}
        </div>
        <p className="text-center text-xs mt-4" style={{ color: 'var(--color-muted)', opacity: 0.6 }}>
          ⚠️ Currently showing demo data. Real API integration requires credentials.
        </p>
      </section>
    </div>
  );
}
