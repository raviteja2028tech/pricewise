import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { SlidersHorizontal, X, ChevronDown, Search, AlertCircle } from 'lucide-react';
import api from '../services/api';
import ProductCard from '../components/ProductCard';
import { SkeletonGrid } from '../components/Skeleton';

const SORT_OPTIONS = [
  { value: 'best_match', label: 'Best Match' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Highest Rated' },
  { value: 'reviews', label: 'Most Reviewed' },
  { value: 'discount', label: 'Biggest Discount' },
];

const STORES = ['amazon', 'flipkart', 'myntra', 'ajio', 'puma'];
const STORE_LABELS = { amazon: 'Amazon', flipkart: 'Flipkart', myntra: 'Myntra', ajio: 'AJIO', puma: 'Puma' };

export default function SearchPage() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const q = params.get('q') || '';

  const [results, setResults] = useState([]);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [parsedQuery, setParsedQuery] = useState(null);
  const [showFilters, setShowFilters] = useState(false);

  // Filter state
  const [sort, setSort] = useState(params.get('sort') || 'best_match');
  const [minPrice, setMinPrice] = useState(params.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(params.get('maxPrice') || '');
  const [minRating, setMinRating] = useState(params.get('minRating') || '');
  const [store, setStore] = useState(params.get('store') || '');
  const [minDiscount, setMinDiscount] = useState(params.get('minDiscount') || '');

  const search = useCallback(async (p = 1) => {
    setLoading(true); setError(null);
    try {
      const queryParams = new URLSearchParams({ q, page: p, limit: 20, sort });
      if (minPrice) queryParams.set('minPrice', minPrice);
      if (maxPrice) queryParams.set('maxPrice', maxPrice);
      if (minRating) queryParams.set('minRating', minRating);
      if (store) queryParams.set('store', store);
      if (minDiscount) queryParams.set('minDiscount', minDiscount);

      const { data } = await api.get(`/search?${queryParams}`);
      setResults(data.results || []);
      setRelatedProducts(data.relatedProducts || []);
      setTotal(data.total || 0);
      setPages(data.pages || 1);
      setParsedQuery(data.parsedQuery);
      setPage(p);
    } catch (err) {
      setError(err.response?.data?.message || 'Search failed. Please try again.');
    } finally { setLoading(false); }
  }, [q, sort, minPrice, maxPrice, minRating, store, minDiscount]);

  useEffect(() => {
    document.title = `"${q}" — PriceWise Search`;
    search(1);
  }, [q, sort, minPrice, maxPrice, minRating, store, minDiscount]);

  const clearFilters = () => {
    setMinPrice(''); setMaxPrice(''); setMinRating(''); setStore(''); setMinDiscount('');
    setSort('best_match');
  };

  const hasFilters = minPrice || maxPrice || minRating || store || minDiscount;

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-xl font-bold" style={{ color: 'var(--color-text)' }}>
            <Search size={18} className="inline mr-2" style={{ color: '#6366f1' }} />
            {q ? `"${q}"` : 'All Products'}
          </h1>
          {!loading && (
            <p className="text-sm mt-1" style={{ color: 'var(--color-muted)' }}>
              {total.toLocaleString()} result{total !== 1 ? 's' : ''}
              {parsedQuery?.brand && ` · Brand: ${parsedQuery.brand}`}
              {parsedQuery?.category && ` · Category: ${parsedQuery.category}`}
              {parsedQuery?.maxPrice && ` · Under ₹${parsedQuery.maxPrice.toLocaleString('en-IN')}`}
            </p>
          )}
        </div>

        {/* Sort + filter toggles */}
        <div className="flex items-center gap-2">
          <button onClick={() => setShowFilters(!showFilters)}
                  className={`btn-secondary text-sm py-2 px-3 ${hasFilters ? 'border-indigo-500' : ''}`}
                  style={hasFilters ? { borderColor: '#6366f1', color: '#818cf8' } : {}}>
            <SlidersHorizontal size={15} /> Filters {hasFilters && '•'}
          </button>

          <select value={sort} onChange={e => setSort(e.target.value)}
                  className="text-sm px-3 py-2 rounded-lg outline-none"
                  style={{ background: 'var(--color-surface-2)', border: '1px solid var(--color-border)', color: 'var(--color-text)' }}>
            {SORT_OPTIONS.map(o => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Filters panel */}
      {showFilters && (
        <div className="card p-5 mb-6 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 animate-fade-in-up">
          <div>
            <label className="text-xs font-medium mb-1 block" style={{ color: 'var(--color-muted)' }}>Min Price (₹)</label>
            <input type="number" value={minPrice} onChange={e => setMinPrice(e.target.value)}
                   placeholder="0"
                   className="w-full px-3 py-2 rounded-lg text-sm outline-none"
                   style={{ background: 'var(--color-surface-2)', border: '1px solid var(--color-border)', color: 'var(--color-text)' }} />
          </div>
          <div>
            <label className="text-xs font-medium mb-1 block" style={{ color: 'var(--color-muted)' }}>Max Price (₹)</label>
            <input type="number" value={maxPrice} onChange={e => setMaxPrice(e.target.value)}
                   placeholder="Any"
                   className="w-full px-3 py-2 rounded-lg text-sm outline-none"
                   style={{ background: 'var(--color-surface-2)', border: '1px solid var(--color-border)', color: 'var(--color-text)' }} />
          </div>
          <div>
            <label className="text-xs font-medium mb-1 block" style={{ color: 'var(--color-muted)' }}>Min Rating</label>
            <select value={minRating} onChange={e => setMinRating(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg text-sm outline-none"
                    style={{ background: 'var(--color-surface-2)', border: '1px solid var(--color-border)', color: 'var(--color-text)' }}>
              <option value="">Any</option>
              {[3, 3.5, 4, 4.5].map(r => <option key={r} value={r}>{r}+ ⭐</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium mb-1 block" style={{ color: 'var(--color-muted)' }}>Store</label>
            <select value={store} onChange={e => setStore(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg text-sm outline-none"
                    style={{ background: 'var(--color-surface-2)', border: '1px solid var(--color-border)', color: 'var(--color-text)' }}>
              <option value="">All Stores</option>
              {STORES.map(s => <option key={s} value={s}>{STORE_LABELS[s]}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium mb-1 block" style={{ color: 'var(--color-muted)' }}>Min Discount</label>
            <select value={minDiscount} onChange={e => setMinDiscount(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg text-sm outline-none"
                    style={{ background: 'var(--color-surface-2)', border: '1px solid var(--color-border)', color: 'var(--color-text)' }}>
              <option value="">Any</option>
              {[10, 20, 30, 40, 50].map(d => <option key={d} value={d}>{d}%+ off</option>)}
            </select>
          </div>
          {hasFilters && (
            <div className="flex items-end">
              <button onClick={clearFilters} className="btn-secondary text-sm py-2 px-3 w-full">
                <X size={13} /> Clear
              </button>
            </div>
          )}
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="card p-4 mb-6 flex items-center gap-3"
             style={{ borderColor: 'rgba(239,68,68,0.3)', background: 'rgba(239,68,68,0.08)' }}>
          <AlertCircle size={18} style={{ color: '#ef4444' }} />
          <p className="text-sm" style={{ color: '#f87171' }}>{error}</p>
        </div>
      )}

      {/* Results */}
      {loading ? (
        <SkeletonGrid count={12} />
      ) : results.length === 0 ? (
        <div className="card p-10 text-center max-w-2xl mx-auto my-8">
          <div className="text-5xl mb-4">🔍</div>
          <h3 className="text-xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>
            No products match "{q}"
          </h3>
          <p className="text-sm mb-6 leading-relaxed" style={{ color: 'var(--color-muted)' }}>
            We couldn't find items in this category or price range in our sample catalog.
            Try adjusting your filters or browsing our available categories below.
          </p>

          <div className="flex flex-wrap justify-center gap-2 mb-6">
            {[
              { name: 'Shoes', query: 'shoes', emoji: '👟' },
              { name: 'Laptops', query: 'laptop', emoji: '💻' },
              { name: 'Phones', query: 'phone', emoji: '📱' },
              { name: 'Headphones', query: 'headphones', emoji: '🎧' },
            ].map(cat => (
              <button key={cat.name}
                      onClick={() => navigate(`/search?q=${encodeURIComponent(cat.query)}`)}
                      className="btn-secondary text-xs py-2 px-3">
                {cat.emoji} {cat.name}
              </button>
            ))}
          </div>

          <div className="flex justify-center gap-3">
            {hasFilters && (
              <button onClick={clearFilters} className="btn-secondary text-sm py-2 px-4">
                Clear Filters
              </button>
            )}
            <button onClick={() => navigate('/search?q=')} className="btn-primary text-sm py-2 px-4">
              Browse All Products
            </button>
          </div>

          <p className="text-xs mt-6 p-3 rounded-lg text-amber-400/90"
             style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)' }}>
            💡 <strong>Demo Catalog Note:</strong> Showing sample products. Live store PA-API connectors query live marketplaces automatically when credentials are added.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 animate-fade-in-up">
            {results.map(p => <ProductCard key={p._id} product={p} />)}
          </div>

          {/* Related Products Section */}
          {relatedProducts.length > 0 && (
            <div className="mt-12 pt-8" style={{ borderTop: '1px solid var(--color-border)' }}>
              <h2 className="text-lg font-bold mb-4" style={{ color: 'var(--color-text)' }}>
                Related Category Recommendations
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 opacity-90">
                {relatedProducts.map(p => <ProductCard key={p._id} product={p} />)}
              </div>
            </div>
          )}

          {/* Pagination */}
          {pages > 1 && (
            <div className="flex justify-center items-center gap-2 mt-8">
              <button disabled={page <= 1} onClick={() => search(page - 1)}
                      className="btn-secondary text-sm py-2 px-4 disabled:opacity-40">
                ← Prev
              </button>
              <span className="text-sm px-4" style={{ color: 'var(--color-muted)' }}>
                Page {page} of {pages}
              </span>
              <button disabled={page >= pages} onClick={() => search(page + 1)}
                      className="btn-secondary text-sm py-2 px-4 disabled:opacity-40">
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
