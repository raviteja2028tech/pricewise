import { Link } from 'react-router-dom';
import { Star, ExternalLink, BookmarkPlus, Bell, ShieldCheck } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import api from '../services/api';
import toast from 'react-hot-toast';
import { useState } from 'react';

const SOURCE_LABELS = {
  amazon: 'Amazon',
  flipkart: 'Flipkart',
  myntra: 'Myntra',
  ajio: 'AJIO',
  puma: 'Puma',
};

const BADGE_CONFIG = {
  best_overall: { label: '⭐ Best Overall', cls: 'badge-best-overall' },
  best_price: { label: '💰 Best Price', cls: 'badge-best-price' },
  highest_rated: { label: '🏅 Top Rated', cls: 'badge-highest-rated' },
  most_reviewed: { label: '💬 Most Reviewed', cls: 'badge-most-reviewed' },
  biggest_discount: { label: '🔥 Best Deal', cls: 'badge-biggest-discount' },
};

function Stars({ rating }) {
  const r = Math.round(rating * 2) / 2;
  return (
    <span className="flex items-center gap-0.5">
      {[1,2,3,4,5].map(i => (
        <Star key={i} size={12}
              className={i <= r ? 'star fill-current' : 'star-empty'}
              style={{ color: i <= r ? '#f59e0b' : 'var(--color-border)' }} />
      ))}
    </span>
  );
}

export default function ProductCard({ product, compact = false }) {
  const { isAuthenticated } = useAuthStore();
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) { toast.error('Please login to save products'); return; }
    setSaving(true);
    try {
      await api.post(`/user/save/${product._id}`);
      toast.success('Product saved!');
    } catch {
      toast.error('Failed to save');
    } finally { setSaving(false); }
  };

  const discount = product.bestDiscount || 0;
  const badges = product.badges || [];

  return (
    <Link to={`/product/${product.slug || product._id}`}
          className="card flex flex-col group relative overflow-hidden no-underline block">
      {/* Demo badge */}
      {product.isDemoData && (
        <div className="absolute top-2 left-2 z-10">
          <span className="badge badge-demo">
            <ShieldCheck size={10} /> Demo
          </span>
        </div>
      )}

      {/* Save button */}
      <button onClick={handleSave} disabled={saving}
              className="absolute top-2 right-2 z-10 p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
              style={{ background: 'rgba(0,0,0,0.5)' }}>
        <BookmarkPlus size={14} className="text-white" />
      </button>

      {/* Image */}
      <div className="relative overflow-hidden rounded-t-xl"
           style={{ background: 'var(--color-surface-2)', aspectRatio: '1' }}>
        {product.images?.[0] ? (
          <img src={product.images[0]} alt={product.title}
               className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
               loading="lazy"
               onError={(e) => {
                 e.target.onerror = null;
                 e.target.src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&h=500&fit=crop';
               }} />
        ) : (
          <div className="w-full h-full flex items-center justify-center"
               style={{ color: 'var(--color-muted)' }}>
            <ShoppingBag size={48} style={{ opacity: 0.3 }} />
          </div>
        )}
        {discount > 0 && (
          <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md text-xs font-bold"
               style={{ background: '#10b981', color: 'white' }}>
            -{discount}%
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-col gap-2 p-4 flex-1">
        {/* Badges */}
        {badges.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {badges.slice(0, 2).map(b => BADGE_CONFIG[b] && (
              <span key={b} className={`badge ${BADGE_CONFIG[b].cls}`}>{BADGE_CONFIG[b].label}</span>
            ))}
          </div>
        )}

        {/* Brand */}
        <span className="text-xs font-semibold uppercase tracking-wider"
              style={{ color: '#6366f1' }}>{product.brand}</span>

        {/* Title */}
        <h3 className="text-sm font-medium leading-snug line-clamp-2"
            style={{ color: 'var(--color-text)' }}>{product.title}</h3>

        {/* Rating */}
        {product.highestRating > 0 && (
          <div className="flex items-center gap-2">
            <Stars rating={product.highestRating} />
            <span className="text-xs" style={{ color: 'var(--color-muted)' }}>
              {product.highestRating.toFixed(1)}
              {product.totalReviews > 0 && ` (${product.totalReviews.toLocaleString()})`}
            </span>
          </div>
        )}

        {/* Price */}
        <div className="mt-auto flex items-baseline gap-2">
          <span className="price-tag">₹{product.bestPrice?.toLocaleString('en-IN')}</span>
          {product.bestMrp && product.bestMrp > product.bestPrice && (
            <span className="price-mrp">₹{product.bestMrp?.toLocaleString('en-IN')}</span>
          )}
        </div>

        {/* Source & stores */}
        <div className="flex items-center justify-between">
          <div className="flex gap-1 flex-wrap">
            {product.offers?.slice(0, 3).map(o => (
              <span key={o.source}
                    className={`text-xs px-1.5 py-0.5 rounded border store-badge-${o.source} source-${o.source}`}>
                {SOURCE_LABELS[o.source]}
              </span>
            ))}
            {(product.offers?.length || 0) > 3 && (
              <span className="text-xs px-1.5 py-0.5 rounded"
                    style={{ color: 'var(--color-muted)' }}>
                +{product.offers.length - 3}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
