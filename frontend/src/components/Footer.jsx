import { Link } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';

export default function Footer() {
  return (
    <footer style={{ background: 'var(--color-surface)', borderTop: '1px solid var(--color-border)' }}
            className="mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 rounded-lg flex items-center justify-center"
                   style={{ background: 'linear-gradient(135deg, #6366f1, #4f46e5)' }}>
                <ShoppingBag size={14} className="text-white" />
              </div>
              <span className="font-bold" style={{ color: 'var(--color-text)' }}>
                Price<span style={{ color: '#6366f1' }}>Wise</span>
              </span>
            </Link>
            <p className="text-sm" style={{ color: 'var(--color-muted)' }}>
              Find the best prices across Amazon, Flipkart, Myntra, AJIO & Puma.
            </p>
            <p className="text-xs mt-2" style={{ color: 'var(--color-muted)' }}>
              ⚠️ Demo data shown. Prices may not reflect live market prices.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-sm mb-3">Explore</h4>
            <div className="flex flex-col gap-2">
              {['Shoes', 'Laptops', 'Phones', 'Headphones'].map(c => (
                <Link key={c} to={`/search?q=${c}`}
                      className="text-sm transition-colors hover:text-indigo-400"
                      style={{ color: 'var(--color-muted)' }}>{c}</Link>
              ))}
            </div>
          </div>
          <div>
            <h4 className="font-semibold text-sm mb-3">Account</h4>
            <div className="flex flex-col gap-2">
              {[['Login', '/login'], ['Register', '/register'], ['Dashboard', '/dashboard']].map(([name, path]) => (
                <Link key={name} to={path}
                      className="text-sm transition-colors hover:text-indigo-400"
                      style={{ color: 'var(--color-muted)' }}>{name}</Link>
              ))}
            </div>
          </div>
          <div>
            <h4 className="font-semibold text-sm mb-3">Sources</h4>
            <div className="flex flex-col gap-2 text-sm" style={{ color: 'var(--color-muted)' }}>
              {['Amazon India', 'Flipkart', 'Myntra', 'AJIO', 'Puma'].map(s => (
                <span key={s}>{s}</span>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-8 pt-6 flex flex-col md:flex-row items-center justify-between gap-4"
             style={{ borderTop: '1px solid var(--color-border)' }}>
          <p className="text-xs" style={{ color: 'var(--color-muted)' }}>
            © 2026 PriceWise. All prices are approximate. Always verify on the retailer's website.
          </p>
          <div className="flex items-center gap-3">
            <a href="#" className="text-xs" style={{ color: 'var(--color-muted)' }}>Privacy</a>
            <a href="#" className="text-xs" style={{ color: 'var(--color-muted)' }}>Terms</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
