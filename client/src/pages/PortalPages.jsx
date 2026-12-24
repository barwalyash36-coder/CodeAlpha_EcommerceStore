import { useEffect, useRef, useState } from 'react';
import {
  Link,
  NavLink,
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Package,
  Plus,
  ShieldCheck,
  Truck,
  Users,
} from 'lucide-react';
import { useCart } from '../hooks/useCart';
import { useAuth } from '../hooks/useAuth';
import * as orderService from '../services/orderService';
import * as productService from '../services/productService';
import * as userService from '../services/userService';
import { StatusBadge } from '../components/StatusBadge';
import { Loader } from '../components/Loader';
import './PortalPages.css';

function makeIdempotencyKey() {
  if (typeof window !== 'undefined' && window.crypto?.randomUUID) {
    return window.crypto.randomUUID();
  }
  return `ca-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function getSafeRedirect(rawRedirect, fallback = '/') {
  if (!rawRedirect || typeof rawRedirect !== 'string') return fallback;
  if (rawRedirect.startsWith('/') && !rawRedirect.startsWith('//')) {
    return rawRedirect;
  }
  return fallback;
}

const VALID_ADMIN_NEXT_STATUSES = {
  processing: ['shipped', 'cancelled'],
  shipped: ['delivered', 'cancelled'],
  delivered: [],
  cancelled: [],
};

/* 1. Checkout Page (COD Checkout wired to POST /api/orders) */
export function CheckoutPage() {
  const { items, subtotal, totalAmount, warnings, reconcileCart, resetCartAfterOrder, showToast } =
    useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(user?.name || '');
  const [phone, setPhone] = useState('');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [country, setCountry] = useState('India');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const idempotencyKeyRef = useRef(makeIdempotencyKey());

  useEffect(() => {
    reconcileCart();
  }, [reconcileCart]);

  const hasUnavailable = items.some((item) => item.available === false || item.exceedsStock);

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError('');

    if (items.length === 0) {
      setError('Your bag is empty. Add products before placing an order.');
      return;
    }

    if (hasUnavailable) {
      setError('Please remove unavailable items or adjust quantities in your bag first.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await orderService.createOrder(
        {
          shippingAddress: {
            fullName: fullName.trim(),
            phone: phone.trim(),
            street: street.trim(),
            city: city.trim(),
            state: stateName.trim(),
            postalCode: postalCode.trim(),
            country: country.trim() || 'India',
          },
          paymentMethod: 'COD',
        },
        idempotencyKeyRef.current
      );

      resetCartAfterOrder();
      idempotencyKeyRef.current = makeIdempotencyKey();
      showToast(`Order ${res.order.orderNumber} placed successfully.`, 'success');
      navigate(`/orders/${res.order._id}`, {
        replace: true,
        state: { justPlaced: true },
      });
    } catch (err) {
      setError(err.userMessage || 'Unable to place order. Please verify your details.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="portal-page container page-enter">
      <header className="portal-header">
        <div>
          <span className="micro-label catalog-eyebrow">STEP 02 // CASH ON DELIVERY</span>
          <h1 className="font-display catalog-title">Checkout</h1>
        </div>
        <Link to="/cart" className="btn btn-outline">
          <ArrowLeft size={16} /> Back to Bag
        </Link>
      </header>

      <div className="portal-split">
        <form className="portal-card" onSubmit={handlePlaceOrder}>
          <span className="micro-label">DELIVERY DETAILS</span>
          <h2 className="font-display portal-card__title">Recipient &amp; Address</h2>

          {error && (
            <div className="portal-alert portal-alert--danger" role="alert">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          {warnings.length > 0 && (
            <div className="portal-alert portal-alert--warning" role="alert">
              <AlertCircle size={16} />
              <span>{warnings[0]}</span>
            </div>
          )}

          <div className="admin-form-grid">
            <div className="field-group">
              <label htmlFor="checkout-name">Customer / Recipient Name</label>
              <input
                id="checkout-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Full recipient name"
                required
              />
            </div>

            <div className="field-group">
              <label htmlFor="checkout-phone">Contact Number</label>
              <input
                id="checkout-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                required
              />
            </div>
          </div>

          <div className="field-group">
            <label htmlFor="checkout-street">Street Address</label>
            <input
              id="checkout-street"
              type="text"
              value={street}
              onChange={(e) => setStreet(e.target.value)}
              placeholder="House/Flat No., Building, Street"
              required
            />
          </div>

          <div className="admin-form-grid">
            <div className="field-group">
              <label htmlFor="checkout-city">City</label>
              <input
                id="checkout-city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Mumbai"
                required
              />
            </div>

            <div className="field-group">
              <label htmlFor="checkout-state">State</label>
              <input
                id="checkout-state"
                type="text"
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                placeholder="Maharashtra"
                required
              />
            </div>

            <div className="field-group">
              <label htmlFor="checkout-postal">Postal Code</label>
              <input
                id="checkout-postal"
                type="text"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                placeholder="400001"
                required
              />
            </div>

            <div className="field-group">
              <label htmlFor="checkout-country">Country</label>
              <input
                id="checkout-country"
                type="text"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="India"
                required
              />
            </div>
          </div>

          <div className="cod-box glass-panel">
            <Truck size={18} />
            <div>
              <strong>Payment Method: Cash on Delivery (COD)</strong>
              <p>Final totals and available stock are verified atomically on the server.</p>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-accent"
            disabled={submitting || items.length === 0 || hasUnavailable}
          >
            {submitting ? 'Placing Order...' : 'Place Order (COD)'}
          </button>
        </form>

        <aside className="cart-summary glass-panel">
          <span className="micro-label">ORDER PREVIEW</span>
          <h2 className="font-display cart-summary__title">Items ({items.length})</h2>
          {items.length === 0 ? (
            <p className="portal-muted">Your bag is empty. Add products before checking out.</p>
          ) : (
            <ul className="checkout-items">
              {items.map((item) => (
                <li key={item.productId}>
                  <span>
                    {item.name} × {item.quantity}
                  </span>
                  <span className="font-mono tabular-nums">
                    ${(item.price * item.quantity).toFixed(2)}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <div className="cart-summary__rows">
            <div>
              <span>Subtotal</span>
              <span className="font-mono tabular-nums">${subtotal.toFixed(2)}</span>
            </div>
            <div>
              <span>Shipping</span>
              <span>Complimentary</span>
            </div>
            <div className="cart-summary__total">
              <strong>Total</strong>
              <strong className="font-mono tabular-nums">${totalAmount.toFixed(2)}</strong>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

/* 2. Shared Login & Registration Glass Panels */
export function AuthPage({ mode = 'login' }) {
  const isRegister = mode === 'register';
  const { login, register, isAuthenticated, isAdmin } = useAuth();
  const { showToast } = useCart();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [prevMode, setPrevMode] = useState(mode);

  if (prevMode !== mode) {
    setPrevMode(mode);
    setError('');
  }

  const redirectTarget = getSafeRedirect(searchParams.get('redirect'), '');

  useEffect(() => {
    if (isAuthenticated) {
      navigate(redirectTarget || (isAdmin ? '/admin' : '/'), { replace: true });
    }
  }, [isAuthenticated, isAdmin, redirectTarget, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (isRegister && name.trim().length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }

    if (isRegister && password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      let data;
      if (isRegister) {
        data = await register({
          name: name.trim(),
          email: email.trim(),
          password,
          confirmPassword,
        });
        showToast('Account created. Welcome to CARTLY.', 'success');
      } else {
        data = await login({ email: email.trim(), password });
        showToast(`Signed in as ${data.user.name}.`, 'success');
      }

      const defaultDest = data.user.role === 'admin' ? '/admin' : '/';
      navigate(redirectTarget || defaultDest, { replace: true });
    } catch (err) {
      setError(err.userMessage || 'Authentication failed. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-shell container page-enter">
      <div className="auth-split">
        <div className="auth-visual">
          <img
            src="/images/hero-campaign.jpg"
            alt="CARTLY flagship collection backdrop"
            className="auth-visual__img"
          />
          <div className="auth-visual__caption glass-dark">
            <span className="micro-label">CARTLY // ACCOUNT</span>
            <h2 className="font-display">
              {isRegister ? 'Create Your CARTLY Account' : 'Welcome Back to CARTLY'}
            </h2>
            <p>Track COD orders, manage deliveries, and access saved studio preferences.</p>
          </div>
        </div>

        <form className="auth-card glass-panel" onSubmit={handleSubmit}>
          <span className="micro-label auth-eyebrow">
            {isRegister ? 'NEW ACCOUNT // CUSTOMER' : 'AUTHENTICATION // CUSTOMER & ADMIN'}
          </span>
          <h1 className="font-display auth-title">{isRegister ? 'Create Account' : 'Sign In'}</h1>

          {error && (
            <div className="portal-alert portal-alert--danger" role="alert">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          {isRegister && (
            <div className="field-group">
              <label htmlFor="auth-name">Full Name</label>
              <input
                id="auth-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alex Rivera"
                minLength={2}
                required
              />
            </div>
          )}

          <div className="field-group">
            <label htmlFor="auth-email">Email Address</label>
            <input
              id="auth-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>

          <div className="field-group">
            <label htmlFor="auth-password">Password</label>
            <div className="password-wrap">
              <input
                id="auth-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                minLength={6}
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {isRegister && (
            <div className="field-group">
              <label htmlFor="auth-confirm">Confirm Password</label>
              <input
                id="auth-confirm"
                type={showPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat password"
                minLength={6}
                required
              />
            </div>
          )}

          <div className="auth-note">
            <Lock size={14} aria-hidden="true" />
            <span>Protected by JWT &amp; bcrypt password hashing.</span>
          </div>

          <button type="submit" className="btn btn-primary auth-submit" disabled={submitting}>
            {submitting
              ? isRegister
                ? 'Creating Account...'
                : 'Signing In...'
              : isRegister
                ? 'Create Account'
                : 'Sign In'}
          </button>

          <p className="auth-switch">
            {isRegister ? 'Already registered?' : 'New to CARTLY?'}{' '}
            <Link
              to={
                isRegister
                  ? `/login${redirectTarget ? `?redirect=${encodeURIComponent(redirectTarget)}` : ''}`
                  : `/register${redirectTarget ? `?redirect=${encodeURIComponent(redirectTarget)}` : ''}`
              }
            >
              {isRegister ? 'Sign in here' : 'Create an account'} <ArrowRight size={14} />
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}

/* 3. Customer Orders & Order Details */
export function MyOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    orderService
      .getMyOrders({ limit: 25 })
      .then((res) => {
        if (active) setOrders(res.orders || []);
      })
      .catch((err) => {
        if (active) setError(err.userMessage || 'Unable to load order history.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="portal-page container page-enter">
      <header className="portal-header">
        <div>
          <span className="micro-label catalog-eyebrow">ACCOUNT // ORDER HISTORY</span>
          <h1 className="font-display catalog-title">My Orders</h1>
        </div>
        <Link to="/products" className="btn btn-primary">
          Browse Catalog <ArrowRight size={16} />
        </Link>
      </header>

      {loading ? (
        <Loader label="Loading your orders..." />
      ) : error ? (
        <div className="portal-card">
          <div className="portal-alert portal-alert--danger" role="alert">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        </div>
      ) : orders.length === 0 ? (
        <div className="portal-card">
          <div className="portal-empty-banner">
            <Package size={24} />
            <div>
              <h2 className="font-display">You haven&apos;t placed any orders yet</h2>
              <p>Explore the catalog and place a Cash on Delivery order when ready.</p>
            </div>
            <Link to="/products" className="btn btn-outline">
              Explore Products
            </Link>
          </div>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <article key={order._id} className="portal-card order-summary-card">
              <div className="order-summary-card__top">
                <div>
                  <span className="micro-label">{order.orderNumber}</span>
                  <h2 className="font-display" style={{ margin: '0.2rem 0 0', fontSize: '1.15rem' }}>
                    {order.orderItems.length} item{order.orderItems.length === 1 ? '' : 's'} ·{' '}
                    <span className="font-mono tabular-nums">${order.totalPrice.toFixed(2)}</span>
                  </h2>
                </div>
                <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                  <StatusBadge status={order.orderStatus} />
                  <StatusBadge status={order.paymentStatus} />
                </div>
              </div>

              <div className="order-summary-card__meta">
                <span className="font-mono">
                  Placed {new Date(order.createdAt).toLocaleDateString()}
                </span>
                <Link to={`/orders/${order._id}`} className="btn btn-outline">
                  View Details <ArrowRight size={15} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export function OrderDetailsPage() {
  const { id } = useParams();
  const location = useLocation();
  const { user } = useAuth();
  const { showToast } = useCart();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState('');
  const [prevId, setPrevId] = useState(id);

  if (prevId !== id) {
    setPrevId(id);
    setLoading(true);
    setError('');
  }

  useEffect(() => {
    let active = true;
    orderService
      .getOrderById(id)
      .then((res) => {
        if (active) {
          setOrder(res.order);
          setError('');
        }
      })
      .catch((err) => {
        if (active) setError(err.userMessage || 'Unable to load order.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const handleCancelOrder = async () => {
    if (!order) return;
    setCancelling(true);
    setError('');
    try {
      const res = await orderService.cancelOrder(order._id);
      setOrder((prev) => ({ ...prev, ...res.order }));
      showToast('Order cancelled and stock restored.', 'info');
    } catch (err) {
      setError(err.userMessage || 'Could not cancel order.');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="portal-page container">
        <Loader label="Loading order details..." />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="portal-page container page-enter">
        <header className="portal-header">
          <div>
            <span className="micro-label catalog-eyebrow">ORDER ARCHIVE</span>
            <h1 className="font-display catalog-title">Order Unavailable</h1>
          </div>
          <Link to="/orders" className="btn btn-outline">
            <ArrowLeft size={16} /> Back to Orders
          </Link>
        </header>
        <div className="portal-card">
          <div className="portal-alert portal-alert--danger" role="alert">
            <AlertCircle size={16} />
            <span>{error || 'Order not found.'}</span>
          </div>
        </div>
      </div>
    );
  }

  const orderOwnerId = typeof order.user === 'object' ? order.user?._id : order.user;
  const canOwnerCancel =
    order.orderStatus === 'processing' && user?._id && orderOwnerId === user._id;

  return (
    <div className="portal-page container page-enter">
      <header className="portal-header">
        <div>
          <span className="micro-label catalog-eyebrow">ORDER // {order.orderNumber}</span>
          <h1 className="font-display catalog-title">Order Details</h1>
        </div>
        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          {canOwnerCancel && (
            <button
              type="button"
              className="btn btn-outline"
              style={{ borderColor: 'var(--status-danger)', color: 'var(--status-danger)' }}
              onClick={handleCancelOrder}
              disabled={cancelling}
            >
              {cancelling ? 'Cancelling...' : 'Cancel Order'}
            </button>
          )}
          <Link to="/orders" className="btn btn-outline">
            <ArrowLeft size={16} /> Back to Orders
          </Link>
        </div>
      </header>

      {location.state?.justPlaced && (
        <div className="portal-alert portal-alert--success" style={{ marginBottom: '1.5rem' }}>
          <CheckCircle2 size={18} />
          <span>
            Thank you! Your Cash on Delivery order <strong>{order.orderNumber}</strong> has been
            confirmed.
          </span>
        </div>
      )}

      {error && (
        <div
          className="portal-alert portal-alert--danger"
          style={{ marginBottom: '1.5rem' }}
          role="alert"
        >
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      <div className="portal-split">
        <div className="portal-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
            <span className="micro-label">ITEMS SNAPSHOT</span>
            <div style={{ display: 'flex', gap: '0.45rem' }}>
              <StatusBadge status={order.orderStatus} />
              <StatusBadge status={order.paymentStatus} />
            </div>
          </div>

          <div className="status-stepper">
            {order.orderStatus === 'cancelled' ? (
              <StatusBadge status="cancelled" />
            ) : (
              ['processing', 'shipped', 'delivered'].map((step) => (
                <span
                  key={step}
                  className={`status-pill ${
                    order.orderStatus === step ? 'status-pill--info' : ''
                  }`}
                  style={
                    order.orderStatus === step
                      ? undefined
                      : { borderColor: 'var(--border-hairline)', color: 'var(--ink-muted)' }
                  }
                >
                  {step}
                </span>
              ))
            )}
          </div>

          <ul className="order-items-list">
            {order.orderItems.map((item, idx) => (
              <li key={`${item.product}-${idx}`} className="order-item-row">
                <img
                  src={item.image || '/images/hero-campaign.jpg'}
                  alt={item.name}
                  className="order-item-row__img"
                />
                <div style={{ flex: 1 }}>
                  <strong style={{ display: 'block' }}>{item.name}</strong>
                  <span className="font-mono portal-muted">
                    ${item.price.toFixed(2)} × {item.quantity}
                  </span>
                </div>
                <strong className="font-mono tabular-nums">
                  ${(item.price * item.quantity).toFixed(2)}
                </strong>
              </li>
            ))}
          </ul>
        </div>

        <aside className="cart-summary glass-panel">
          <span className="micro-label">DELIVERY &amp; TOTAL</span>
          <h2 className="font-display cart-summary__title">Shipping Info</h2>
          <div style={{ fontSize: '0.9rem', color: 'var(--ink-secondary)', display: 'grid', gap: '0.3rem' }}>
            <strong style={{ color: 'var(--ink-primary)' }}>{order.shippingAddress.fullName}</strong>
            <span>{order.shippingAddress.phone}</span>
            <span>{order.shippingAddress.street}</span>
            <span>
              {order.shippingAddress.city}, {order.shippingAddress.state}{' '}
              {order.shippingAddress.postalCode}
            </span>
            <span>{order.shippingAddress.country}</span>
          </div>

          <div className="cart-summary__rows">
            <div>
              <span>Payment Method</span>
              <span className="font-mono">{order.paymentMethod}</span>
            </div>
            <div>
              <span>Items Subtotal</span>
              <span className="font-mono tabular-nums">${order.itemsPrice.toFixed(2)}</span>
            </div>
            <div>
              <span>Shipping</span>
              <span className="font-mono tabular-nums">${order.shippingPrice.toFixed(2)}</span>
            </div>
            <div className="cart-summary__total">
              <strong>Total</strong>
              <strong className="font-mono tabular-nums">${order.totalPrice.toFixed(2)}</strong>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

/* 4. Admin Workspace */
export function AdminPage({ section = 'dashboard' }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useCart();

  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Product Add/Edit Form State
  const [formState, setFormState] = useState({
    name: '',
    category: 'Audio & Tech',
    price: '',
    stock: '0',
    description: '',
    imagesText: '/images/prod-headphones.jpg',
    isFeatured: false,
    isActive: true,
  });
  const [savingProduct, setSavingProduct] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      productService.getAdminProducts({ limit: 50 }),
      orderService.getAllOrders({
        limit: 50,
        ...(statusFilter ? { status: statusFilter } : {}),
      }),
      userService.getAllUsers(),
    ])
      .then(([prodRes, orderRes, userRes]) => {
        if (!active) return;
        const prodList = prodRes.products || [];
        setProducts(prodList);
        setOrders(orderRes.orders || []);
        setCustomers(userRes.users || []);
        setError('');

        if (section === 'edit-product' && id) {
          const target = prodList.find((p) => p._id === id);
          if (target) {
            setFormState({
              name: target.name,
              category: target.category,
              price: String(target.price),
              stock: String(target.stock),
              description: target.description,
              imagesText: (target.images || []).join('\n'),
              isFeatured: Boolean(target.isFeatured),
              isActive: Boolean(target.isActive),
            });
          } else {
            setError('Product not found for editing.');
          }
        } else if (section === 'add-product') {
          setFormState({
            name: '',
            category: 'Audio & Tech',
            price: '',
            stock: '10',
            description: '',
            imagesText: '/images/prod-headphones.jpg',
            isFeatured: false,
            isActive: true,
          });
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.userMessage || 'Unable to load admin workspace data.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [section, id, statusFilter]);

  const handleOrderStatusChange = async (orderId, nextStatus) => {
    if (!nextStatus) return;
    try {
      const res = await orderService.updateOrderStatus(orderId, { orderStatus: nextStatus });
      setOrders((prev) =>
        prev.map((o) => (o._id === orderId ? { ...o, ...res.order } : o))
      );
      showToast(
        nextStatus === 'cancelled'
          ? 'Order cancelled and item stock restored.'
          : `Order status updated to ${nextStatus}.`,
        'success'
      );
      // Reload products if cancelled so restored stock counts refresh
      if (nextStatus === 'cancelled') {
        const prodRes = await productService.getAdminProducts({ limit: 50 });
        setProducts(prodRes.products || []);
      }
    } catch (err) {
      showToast(err.userMessage || 'Failed to update order status.', 'danger');
    }
  };

  const handleSoftDeleteToggle = async (product) => {
    try {
      if (product.isActive) {
        const res = await productService.deleteProduct(product._id);
        setProducts((prev) => prev.map((p) => (p._id === product._id ? res.product : p)));
        showToast(`${product.name} deactivated.`, 'info');
      } else {
        const res = await productService.updateProduct(product._id, { isActive: true });
        setProducts((prev) => prev.map((p) => (p._id === product._id ? res.product : p)));
        showToast(`${product.name} reactivated.`, 'success');
      }
    } catch (err) {
      showToast(err.userMessage || 'Unable to update product status.', 'danger');
    }
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setError('');

    const images = formState.imagesText
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    if (images.length === 0) {
      setError('Provide at least one valid image URL or /images/ path.');
      return;
    }

    const payload = {
      name: formState.name.trim(),
      category: formState.category.trim(),
      price: Number(formState.price),
      stock: Number(formState.stock),
      description: formState.description.trim(),
      images,
      isFeatured: formState.isFeatured,
      isActive: formState.isActive,
    };

    setSavingProduct(true);
    try {
      if (section === 'edit-product' && id) {
        await productService.updateProduct(id, payload);
        showToast('Product updated.', 'success');
      } else {
        await productService.createProduct(payload);
        showToast('Product created.', 'success');
      }
      navigate('/admin/products');
    } catch (err) {
      setError(err.userMessage || 'Unable to save product.');
    } finally {
      setSavingProduct(false);
    }
  };

  const previewUrl = formState.imagesText
    .split(/[\n,]+/)
    .map((s) => s.trim())
    .find(Boolean);

  return (
    <div className="admin-shell container page-enter">
      <aside className="admin-sidebar">
        <span className="micro-label admin-sidebar__label">ADMIN STUDIO</span>
        <nav className="admin-nav" aria-label="Admin navigation">
          <NavLink to="/admin" end className={({ isActive }) => (isActive ? 'active' : '')}>
            <ShieldCheck size={16} /> Dashboard &amp; Orders
          </NavLink>
          <NavLink to="/admin/products" end className={({ isActive }) => (isActive ? 'active' : '')}>
            <Package size={16} /> Products ({products.length})
          </NavLink>
          <NavLink to="/admin/products/new" className={({ isActive }) => (isActive ? 'active' : '')}>
            <Plus size={16} /> Add Product
          </NavLink>
          <NavLink to="/admin/customers" className={({ isActive }) => (isActive ? 'active' : '')}>
            <Users size={16} /> Customers ({customers.length})
          </NavLink>
        </nav>
      </aside>

      <div className="admin-main">
        <header className="portal-header">
          <div>
            <span className="micro-label catalog-eyebrow">ROLE PROTECTED // ADMIN</span>
            <h1 className="font-display catalog-title">
              {section === 'products'
                ? 'Manage Products'
                : section === 'add-product'
                  ? 'Add New Product'
                  : section === 'edit-product'
                    ? 'Edit Product'
                    : section === 'customers'
                      ? 'Registered Customers'
                      : 'Admin Dashboard'}
            </h1>
          </div>
          {section === 'products' && (
            <Link to="/admin/products/new" className="btn btn-primary">
              <Plus size={16} /> Add Product
            </Link>
          )}
        </header>

        <div className="admin-kpis">
          <div className="portal-card">
            <span className="micro-label">ACTIVE OBJECTS</span>
            <strong className="font-display admin-kpi-val tabular-nums">
              {products.filter((p) => p.isActive).length}
            </strong>
          </div>
          <div className="portal-card">
            <span className="micro-label">TOTAL ORDERS</span>
            <strong className="font-display admin-kpi-val tabular-nums">{orders.length}</strong>
          </div>
          <div className="portal-card">
            <span className="micro-label">REGISTERED USERS</span>
            <strong className="font-display admin-kpi-val tabular-nums">{customers.length}</strong>
          </div>
        </div>

        {error && (
          <div className="portal-alert portal-alert--danger" role="alert">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <Loader compact label="Loading admin studio..." />
        ) : section === 'add-product' || section === 'edit-product' ? (
          <form className="portal-card" onSubmit={handleSaveProduct}>
            <h2 className="font-display portal-card__title">
              {section === 'edit-product' ? 'Update Studio Object' : 'Create Studio Object'}
            </h2>
            <div className="admin-form-grid">
              <div className="field-group">
                <label htmlFor="prod-name">Product Name</label>
                <input
                  id="prod-name"
                  type="text"
                  value={formState.name}
                  onChange={(e) => setFormState((s) => ({ ...s, name: e.target.value }))}
                  placeholder="e.g. Monolith Desk Tray"
                  required
                />
              </div>
              <div className="field-group">
                <label htmlFor="prod-cat">Category</label>
                <input
                  id="prod-cat"
                  type="text"
                  value={formState.category}
                  onChange={(e) => setFormState((s) => ({ ...s, category: e.target.value }))}
                  placeholder="Home Objects"
                  required
                />
              </div>
              <div className="field-group">
                <label htmlFor="prod-price">Price ($)</label>
                <input
                  id="prod-price"
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={formState.price}
                  onChange={(e) => setFormState((s) => ({ ...s, price: e.target.value }))}
                  placeholder="140"
                  required
                />
              </div>
              <div className="field-group">
                <label htmlFor="prod-stock">Stock</label>
                <input
                  id="prod-stock"
                  type="number"
                  min="0"
                  step="1"
                  value={formState.stock}
                  onChange={(e) => setFormState((s) => ({ ...s, stock: e.target.value }))}
                  placeholder="12"
                  required
                />
              </div>
            </div>

            <div className="field-group">
              <label htmlFor="prod-desc">Description</label>
              <textarea
                id="prod-desc"
                rows={3}
                value={formState.description}
                onChange={(e) => setFormState((s) => ({ ...s, description: e.target.value }))}
                placeholder="Material craftsmanship and technical details..."
                required
              />
            </div>

            <div className="admin-form-grid">
              <div className="field-group">
                <label htmlFor="prod-images">Image URL(s) (one per line or comma-separated)</label>
                <textarea
                  id="prod-images"
                  rows={3}
                  value={formState.imagesText}
                  onChange={(e) => setFormState((s) => ({ ...s, imagesText: e.target.value }))}
                  placeholder="/images/prod-lamp.jpg"
                  required
                />
              </div>
              <div className="field-group">
                <span className="micro-label" style={{ color: 'var(--ink-secondary)' }}>
                  IMAGE PREVIEW
                </span>
                <div
                  style={{
                    height: '92px',
                    width: '120px',
                    border: '1px solid var(--border-hairline)',
                    background: 'var(--bg-subtle)',
                    overflow: 'hidden',
                  }}
                >
                  {previewUrl && (
                    <img
                      src={previewUrl}
                      alt="Product preview"
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  )}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                <input
                  type="checkbox"
                  checked={formState.isFeatured}
                  onChange={(e) => setFormState((s) => ({ ...s, isFeatured: e.target.checked }))}
                />
                <span>Featured on Homepage</span>
              </label>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                <input
                  type="checkbox"
                  checked={formState.isActive}
                  onChange={(e) => setFormState((s) => ({ ...s, isActive: e.target.checked }))}
                />
                <span>Active in Storefront</span>
              </label>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button type="submit" className="btn btn-accent" disabled={savingProduct}>
                {savingProduct
                  ? 'Saving...'
                  : section === 'edit-product'
                    ? 'Save Changes'
                    : 'Create Product'}
              </button>
              <Link to="/admin/products" className="btn btn-outline">
                Cancel
              </Link>
            </div>
          </form>
        ) : section === 'products' ? (
          <div className="portal-card">
            <h2 className="font-display portal-card__title">Catalog Inventory</h2>
            {products.length === 0 ? (
              <p className="portal-muted">No products in MongoDB yet.</p>
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>SKU</th>
                      <th>Object</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Stock</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((p) => (
                      <tr key={p._id}>
                        <td className="font-mono">{p.sku}</td>
                        <td>{p.name}</td>
                        <td>{p.category}</td>
                        <td className="font-mono tabular-nums">${Number(p.price).toFixed(2)}</td>
                        <td className="font-mono tabular-nums">{p.stock}</td>
                        <td>
                          <StatusBadge status={p.isActive ? 'delivered' : 'cancelled'} />
                        </td>
                        <td style={{ display: 'flex', gap: '0.45rem' }}>
                          <Link
                            to={`/admin/products/${p._id}/edit`}
                            className="btn btn-outline"
                            style={{ minHeight: '32px', padding: '0.25rem 0.65rem', fontSize: '0.78rem' }}
                          >
                            Edit
                          </Link>
                          <button
                            type="button"
                            className="btn btn-outline"
                            style={{ minHeight: '32px', padding: '0.25rem 0.65rem', fontSize: '0.78rem' }}
                            onClick={() => handleSoftDeleteToggle(p)}
                          >
                            {p.isActive ? 'Deactivate' : 'Activate'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : section === 'customers' ? (
          <div className="portal-card">
            <h2 className="font-display portal-card__title">Registered Users</h2>
            {customers.length === 0 ? (
              <p className="portal-muted">No registered users found.</p>
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Joined</th>
                    </tr>
                  </thead>
                  <tbody>
                    {customers.map((u) => (
                      <tr key={u._id}>
                        <td>{u.name}</td>
                        <td className="font-mono">{u.email}</td>
                        <td>
                          <span className="status-pill status-pill--info">{u.role}</span>
                        </td>
                        <td className="font-mono">
                          {new Date(u.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : (
          <div className="portal-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
              <h2 className="font-display portal-card__title">Order Management</h2>
              <select
                value={statusFilter}
                onChange={(e) => {
                  setLoading(true);
                  setStatusFilter(e.target.value);
                }}
                aria-label="Filter orders by status"
                style={{
                  minHeight: '38px',
                  padding: '0.35rem 0.75rem',
                  border: '1px solid var(--border-hairline)',
                  borderRadius: 'var(--radius-control)',
                  background: 'var(--bg-canvas)',
                }}
              >
                <option value="">All Statuses</option>
                <option value="processing">Processing</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            {orders.length === 0 ? (
              <p className="portal-muted">No orders match the current filter.</p>
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Order #</th>
                      <th>Customer</th>
                      <th>Total</th>
                      <th>Status</th>
                      <th>Update Status</th>
                      <th>View</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order) => {
                      const nextOptions = VALID_ADMIN_NEXT_STATUSES[order.orderStatus] || [];
                      return (
                        <tr key={order._id}>
                          <td className="font-mono">{order.orderNumber}</td>
                          <td>{order.user?.name || order.shippingAddress?.fullName}</td>
                          <td className="font-mono tabular-nums">${order.totalPrice.toFixed(2)}</td>
                          <td>
                            <StatusBadge status={order.orderStatus} />
                          </td>
                          <td>
                            {nextOptions.length === 0 ? (
                              <span className="font-mono portal-muted">Terminal</span>
                            ) : (
                              <select
                                defaultValue=""
                                onChange={(e) => handleOrderStatusChange(order._id, e.target.value)}
                                aria-label={`Update status for ${order.orderNumber}`}
                                style={{
                                  minHeight: '34px',
                                  padding: '0.25rem 0.5rem',
                                  border: '1px solid var(--border-hairline)',
                                  borderRadius: 'var(--radius-control)',
                                  background: 'var(--bg-surface)',
                                }}
                              >
                                <option value="" disabled>
                                  Move to...
                                </option>
                                {nextOptions.map((opt) => (
                                  <option key={opt} value={opt}>
                                    {opt}
                                  </option>
                                ))}
                              </select>
                            )}
                          </td>
                          <td>
                            <Link
                              to={`/orders/${order._id}`}
                              className="btn btn-outline"
                              style={{ minHeight: '32px', padding: '0.25rem 0.65rem', fontSize: '0.78rem' }}
                            >
                              Details
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/* 5. 404 Not Found Page */
export function NotFoundPage() {
  return (
    <div className="detail-not-found container page-enter">
      <span className="micro-label">404 // ROUTE NOT FOUND</span>
      <h1 className="font-display">Page Outside the Archive</h1>
      <p className="portal-muted">The requested route does not exist.</p>
      <Link to="/" className="btn btn-primary">
        <ArrowLeft size={16} /> Return Home
      </Link>
    </div>
  );
}
