import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, ShoppingBag, Trash2, X } from 'lucide-react';
import { useCart } from '../hooks/useCart';
import { useAuth } from '../hooks/useAuth';
import { QuantityStepper } from './QuantityStepper';
import './CartDrawer.css';

export function CartDrawer() {
  const {
    items,
    itemCount,
    subtotal,
    warnings,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeFromCart,
  } = useCart();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isDrawerOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeDrawer();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isDrawerOpen, closeDrawer]);

  if (!isDrawerOpen) return null;

  const checkoutTarget = isAuthenticated ? '/checkout' : '/login?redirect=%2Fcheckout';

  return (
    <div className="drawer-backdrop" onClick={closeDrawer} role="presentation">
      <aside
        className="cart-drawer glass-panel"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Shopping Bag"
      >
        <div className="cart-drawer__header">
          <div>
            <span className="micro-label cart-drawer__eyebrow">Selection // {itemCount}</span>
            <h2 className="font-display cart-drawer__title">Your Bag</h2>
          </div>
          <button
            type="button"
            className="cart-drawer__close"
            onClick={closeDrawer}
            aria-label="Close shopping bag"
          >
            <X size={20} />
          </button>
        </div>

        {warnings.length > 0 && (
          <div
            style={{
              margin: '0.85rem 1.5rem 0',
              padding: '0.7rem 0.85rem',
              background: 'var(--status-warning-bg)',
              color: 'var(--status-warning)',
              border: '1px solid rgba(180, 83, 9, 0.25)',
              fontSize: '0.78rem',
              display: 'flex',
              gap: '0.5rem',
              alignItems: 'flex-start',
            }}
            role="alert"
          >
            <AlertTriangle size={15} style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>{warnings[0]}</span>
          </div>
        )}

        {items.length === 0 ? (
          <div className="cart-drawer__empty">
            <div className="cart-drawer__empty-icon">
              <ShoppingBag size={28} strokeWidth={1.5} />
            </div>
            <h3 className="font-display">Your bag is empty</h3>
            <p>Explore small-batch hardware, leather carry, and sculptural home objects.</p>
            <Link to="/products" className="btn btn-primary" onClick={closeDrawer}>
              Browse Catalog <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <>
            <ul className="cart-drawer__list">
              {items.map((item) => (
                <li key={item.productId} className="cart-drawer__item">
                  <Link
                    to={`/products/${item.productId}`}
                    className="cart-drawer__thumb"
                    onClick={closeDrawer}
                  >
                    <img src={item.image} alt={item.name} />
                  </Link>

                  <div className="cart-drawer__info">
                    <div className="cart-drawer__item-top">
                      <div>
                        <span className="micro-label cart-drawer__cat">{item.category}</span>
                        <Link
                          to={`/products/${item.productId}`}
                          className="cart-drawer__name"
                          onClick={closeDrawer}
                        >
                          {item.name}
                        </Link>
                        {item.available === false && (
                          <span className="status-pill status-pill--danger">Unavailable</span>
                        )}
                      </div>
                      <button
                        type="button"
                        className="cart-drawer__remove"
                        onClick={() => removeFromCart(item.productId)}
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>

                    <div className="cart-drawer__item-bottom">
                      <QuantityStepper
                        value={item.quantity}
                        max={Math.max(1, item.stock)}
                        disabled={item.available === false}
                        onChange={(qty) => updateQuantity(item.productId, qty)}
                        label={`Quantity for ${item.name}`}
                      />
                      <span className="cart-drawer__price font-mono tabular-nums">
                        ${(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="cart-drawer__footer">
              <div className="cart-drawer__summary-row">
                <span>Subtotal</span>
                <strong className="font-mono tabular-nums">${subtotal.toFixed(2)}</strong>
              </div>
              <div className="cart-drawer__summary-row cart-drawer__summary-meta">
                <span>Shipping (MVP)</span>
                <span>Complimentary · COD Ready</span>
              </div>

              <div className="cart-drawer__actions">
                <Link to="/cart" className="btn btn-outline" onClick={closeDrawer}>
                  View Full Bag
                </Link>
                <Link to={checkoutTarget} className="btn btn-accent" onClick={closeDrawer}>
                  {isAuthenticated ? 'Checkout' : 'Sign In & Checkout'} <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
