import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { Search, ShoppingBag, User, LogOut, LayoutDashboard, Shield, Menu, X } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import toast from 'react-hot-toast';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuthStore();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) navigate(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out successfully');
    navigate('/');
  };

  return (
    <nav style={{ background: 'var(--color-surface)', borderBottom: '1px solid var(--color-border)' }}
         className="sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-4">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 flex-shrink-0">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center"
               style={{ background: 'linear-gradient(135deg, #6366f1, #4f46e5)' }}>
            <ShoppingBag size={18} className="text-white" />
          </div>
          <span className="font-bold text-lg" style={{ color: 'var(--color-text)' }}>
            Price<span style={{ color: '#6366f1' }}>Wise</span>
          </span>
        </Link>

        {/* Search bar */}
        <form onSubmit={handleSearch} className="flex-1 max-w-2xl hidden md:flex">
          <div className="relative w-full">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2"
                    style={{ color: 'var(--color-muted)' }} />
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search products, brands, categories..."
              className="w-full pl-9 pr-4 py-2.5 rounded-xl text-sm outline-none transition-all"
              style={{
                background: 'var(--color-surface-2)',
                border: '1px solid var(--color-border)',
                color: 'var(--color-text)',
              }}
              onFocus={e => e.target.style.borderColor = '#6366f1'}
              onBlur={e => e.target.style.borderColor = 'var(--color-border)'}
            />
          </div>
        </form>

        {/* Nav links */}
        <div className="hidden md:flex items-center gap-2 ml-auto">
          {isAuthenticated ? (
            <>
              <Link to="/dashboard" className="btn-secondary text-sm py-2 px-3">
                <LayoutDashboard size={15} /> Dashboard
              </Link>
              {user?.role === 'admin' && (
                <Link to="/admin" className="btn-secondary text-sm py-2 px-3">
                  <Shield size={15} /> Admin
                </Link>
              )}
              <button onClick={handleLogout} className="btn-secondary text-sm py-2 px-3">
                <LogOut size={15} /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-secondary text-sm py-2 px-3">
                <User size={15} /> Login
              </Link>
              <Link to="/register" className="btn-primary text-sm py-2 px-3">
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button className="md:hidden ml-auto btn-secondary p-2" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {/* Mobile search */}
      <div className="md:hidden px-4 pb-3">
        <form onSubmit={handleSearch} className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2"
                  style={{ color: 'var(--color-muted)' }} />
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search products..."
            className="w-full pl-9 pr-4 py-2.5 rounded-xl text-sm outline-none"
            style={{ background: 'var(--color-surface-2)', border: '1px solid var(--color-border)', color: 'var(--color-text)' }}
          />
        </form>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden px-4 pb-4 flex flex-col gap-2"
             style={{ borderTop: '1px solid var(--color-border)' }}>
          {isAuthenticated ? (
            <>
              <Link to="/dashboard" className="btn-secondary text-sm" onClick={() => setMenuOpen(false)}>Dashboard</Link>
              {user?.role === 'admin' && <Link to="/admin" className="btn-secondary text-sm" onClick={() => setMenuOpen(false)}>Admin</Link>}
              <button onClick={handleLogout} className="btn-secondary text-sm">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-secondary text-sm" onClick={() => setMenuOpen(false)}>Login</Link>
              <Link to="/register" className="btn-primary text-sm" onClick={() => setMenuOpen(false)}>Register</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
