import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, Menu, Search, ShoppingBag, User, X, ShieldCheck } from 'lucide-react';
import { useCart } from '../hooks/useCart';
import { useAuth } from '../hooks/useAuth';
import CartlyLogo from './CartlyLogo';
import './Navbar.css';

export function Navbar() {
  const { itemCount, openDrawer, showToast } = useCart();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const location = useLocation();
  const urlQuery = new URLSearchParams(location.search).get('search') || '';
  const [searchTerm, setSearchTerm] = useState(urlQuery);
  const [prevUrlQuery, setPrevUrlQuery] = useState(urlQuery);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();

  if (prevUrlQuery !== urlQuery) {
    setPrevUrlQuery(urlQuery);
    setSearchTerm(urlQuery);
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const query = searchTerm.trim();
    setMobileOpen(false);
    navigate(query ? `/products?search=${encodeURIComponent(query)}` : '/products');
  };

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    showToast('Signed out cleanly.', 'info');
    navigate('/');
  };

  const firstName = user?.name ? user.name.split(' ')[0] : 'Account';

  return (
    <header className={`nav-wrapper ${scrolled ? 'nav-wrapper--scrolled' : ''}`}>
      <div className="nav-shell glass-panel">
        {/* Brand Emblem */}
        <Link to="/" className="nav-brand" onClick={() => setMobileOpen(false)}>
          <CartlyLogo variant="light" size={36} />
          <span className="nav-brand-text">
            <span className="font-display nav-wordmark">CARTLY</span>
            <span className="micro-label nav-submark">EVERYTHING YOU LOVE, ONE CART</span>
          </span>
        </Link>

        {/* Desktop Links */}
        <nav className="nav-links" aria-label="Primary navigation">
          <NavLink
            to="/products"
            className={({ isActive }) => `nav-link ${isActive ? 'nav-link--active' : ''}`}
          >
            Catalog
          </NavLink>
          <Link to="/#featured" className="nav-link">
            Featured
          </Link>
          <Link to="/#arrivals" className="nav-link">
            Arrivals
          </Link>
          {isAuthenticated && (
            <NavLink
              to="/orders"
              className={({ isActive }) => `nav-link ${isActive ? 'nav-link--active' : ''}`}
            >
              Orders
            </NavLink>
          )}
          {isAdmin && (
            <NavLink
              to="/admin"
              className={({ isActive }) => `nav-link nav-link--admin ${isActive ? 'nav-link--active' : ''}`}
            >
              <ShieldCheck size={14} aria-hidden="true" />
              Admin
            </NavLink>
          )}
        </nav>

        {/* Search + Actions */}
        <div className="nav-actions">
          <form className="nav-search" onSubmit={handleSearch} role="search">
            <Search size={15} className="nav-search-icon" aria-hidden="true" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search objects..."
              aria-label="Search products"
              className="nav-search-input"
            />
          </form>

          {isAuthenticated ? (
            <div className="nav-auth-group">
              <Link
                to={isAdmin ? '/admin' : '/orders'}
                className="nav-icon-btn"
                aria-label={`Signed in as ${user?.name || 'customer'}`}
              >
                <User size={17} aria-hidden="true" />
                <span className="nav-account-label">{firstName}</span>
              </Link>
              <button
                type="button"
                className="nav-logout-btn"
                onClick={handleLogout}
                aria-label="Sign out"
                title="Sign out"
              >
                <LogOut size={16} aria-hidden="true" />
              </button>
            </div>
          ) : (
            <Link to="/login" className="nav-icon-btn" aria-label="Account and sign in">
              <User size={18} aria-hidden="true" />
              <span className="nav-account-label">Sign In</span>
            </Link>
          )}

          <button
            type="button"
            className="nav-cart-btn"
            onClick={openDrawer}
            aria-label={`Open shopping bag with ${itemCount} items`}
          >
            <ShoppingBag size={18} aria-hidden="true" />
            <span className="nav-cart-text">Bag</span>
            <span className="nav-cart-count tabular-nums">{itemCount}</span>
          </button>

          <button
            type="button"
            className="nav-menu-toggle"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="nav-mobile-panel glass-panel" role="dialog" aria-label="Mobile navigation">
          <form className="nav-mobile-search" onSubmit={handleSearch} role="search">
            <Search size={16} className="nav-search-icon" aria-hidden="true" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search catalog..."
              aria-label="Search products on mobile"
              className="nav-search-input"
            />
            <button type="submit" className="btn btn-primary nav-mobile-search-btn">
              Go
            </button>
          </form>

          <div className="nav-mobile-links">
            <Link to="/" onClick={() => setMobileOpen(false)}>
              <span>01 // Home</span>
            </Link>
            <Link to="/products" onClick={() => setMobileOpen(false)}>
              <span>02 // Full Catalog</span>
            </Link>
            <Link to="/cart" onClick={() => setMobileOpen(false)}>
              <span>03 // Shopping Bag ({itemCount})</span>
            </Link>
            {isAuthenticated ? (
              <>
                <Link to="/orders" onClick={() => setMobileOpen(false)}>
                  <span>04 // Order History ({firstName})</span>
                </Link>
                {isAdmin && (
                  <Link to="/admin" onClick={() => setMobileOpen(false)}>
                    <span>05 // Admin Studio</span>
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  style={{
                    textAlign: 'left',
                    padding: '0.75rem 0.6rem',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.82rem',
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--status-danger)',
                    cursor: 'pointer',
                  }}
                >
                  Sign Out ({firstName})
                </button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMobileOpen(false)}>
                  <span>04 // Sign In</span>
                </Link>
                <Link to="/register" onClick={() => setMobileOpen(false)}>
                  <span>05 // Create Account</span>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
