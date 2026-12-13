import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, ShoppingBag, Trash2 } from 'lucide-react';
import { useCart } from '../hooks/useCart';
import { useAuth } from '../hooks/useAuth';
import { QuantityStepper } from '../components/QuantityStepper';
import { Loader } from '../components/Loader';
import './CartPage.css';

export function CartPage() {
  const {
    items,
    itemCount,
    subtotal,
    totalAmount,
    warnings,
    cartLoading,
    updateQuantity,
    removeFromCart,
    clearCart,
    reconcileCart,
  } = useCart();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    reconcileCart();
  }, [reconcileCart]);

  const checkoutTarget = isAuthenticated ? '/checkout' : '/login?redirect=%2Fcheckout';
  const hasBlockingItems = items.some((item) => item.available === false || item.exceedsStock);

  return (
    <div className="cart-page container page-enter">
      <header className="cart-page__header">
        <div>
          <span className="micro-label catalog-eyebrow">SELECTION // {itemCount} ITEMS</span>
          <h1 className="font-display catalog-title">Shopping Bag</h1>
        </div>
        {items.length > 0 && (
          <button type="button" className="btn btn-outline" onClick={clearCart}>
            Clear Bag
          </button>
        )}
      </header>

      {warnings.length > 0 && (
        <div
          style={{
            marginBottom: '1.5rem',
            padding: '0.9rem 1rem',
            background: 'var(--status-warning-bg)',
            color: 'var(--status-warning)',
            border: '1px solid rgba(180, 83, 9, 0.25)',
            display: 'flex',
            gap: '0.65rem',
            alignItems: 'flex-start',
            fontSize: '0.88rem',
          }}
          role="alert"
        >
          <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
          <div>
            <strong>Catalog updates detected:</strong>
            <ul style={{ margin: '0.35rem 0 0', paddingLeft: '1.1rem' }}>
              {warnings.map((msg) => (
                <li key={msg}>{msg}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {cartLoading && items.length === 0 ? (
        <Loader label="Syncing shopping bag..." />
      ) : items.length === 0 ? (
        <div className="cart-page__empty">
          <ShoppingBag size={36} strokeWidth={1.5} />
          <h2 className="font-display">Your shopping bag is currently empty</h2>
          <p>
            Browse curated audio hardware, full-grain leather carry, and architectural lighting.
          </p>
          <Link to="/products" className="btn btn-primary">
            Explore Catalog <ArrowRight size={16} />
          </Link>
        </div>
      ) : (
        <div className="cart-page__grid">
          <div className="cart-page__items">
            {items.map((item) => (
              <div key={item.productId} className="cart-row">
                <Link to={`/products/${item.productId}`} className="cart-row__media">
                  <img src={item.image} alt={item.name} />
                </Link>

                <div className="cart-row__details">
                  <span className="micro-label cart-row__cat">{item.category}</span>
                  <Link to={`/products/${item.productId}`} className="cart-row__title">
                    {item.name}
                  </Link>
                  <span className="font-mono cart-row__unit tabular-nums">
                    ${item.price.toFixed(2)} each ·{' '}
                    {item.available === false ? 'Unavailable' : `${item.stock} in stock`}
                  </span>
                </div>

                <div className="cart-row__controls">
                  <QuantityStepper
                    value={item.quantity}
                    max={Math.max(1, item.stock)}
                    disabled={item.available === false}
                    onChange={(qty) => updateQuantity(item.productId, qty)}
                    label={`Quantity for ${item.name}`}
                  />
                  <span className="font-mono tabular-nums cart-row__line-total">
                    ${(item.price * item.quantity).toFixed(2)}
                  </span>
                  <button
                    type="button"
                    className="cart-row__remove"
                    onClick={() => removeFromCart(item.productId)}
                    aria-label={`Remove ${item.name}`}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <aside className="cart-summary glass-panel">
            <span className="micro-label">SUMMARY // COD READY</span>
            <h2 className="font-display cart-summary__title">Order Summary</h2>

            <div className="cart-summary__rows">
              <div>
                <span>Subtotal ({itemCount} items)</span>
                <span className="font-mono tabular-nums">${subtotal.toFixed(2)}</span>
              </div>
              <div>
                <span>Shipping (MVP)</span>
                <span>Complimentary</span>
              </div>
              <div className="cart-summary__total">
                <strong>Total</strong>
                <strong className="font-mono tabular-nums">${totalAmount.toFixed(2)}</strong>
              </div>
            </div>

            {hasBlockingItems ? (
              <p className="portal-muted" role="alert">
                Remove unavailable items or adjust quantities within available stock to proceed.
              </p>
            ) : (
              <Link to={checkoutTarget} className="btn btn-accent cart-summary__cta">
                {isAuthenticated ? 'Proceed to Checkout' : 'Sign In to Checkout'}{' '}
                <ArrowRight size={16} />
              </Link>
            )}
            <Link to="/products" className="btn btn-outline cart-summary__cta">
              Continue Shopping
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
