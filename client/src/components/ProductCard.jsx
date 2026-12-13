import { Link } from 'react-router-dom';
import { ArrowUpRight, Plus, Star, Check } from 'lucide-react';
import { useState } from 'react';
import { useCart } from '../hooks/useCart';
import './ProductCard.css';

export function ProductCard({ product, variant = 'editorial', indexLabel }) {
  const { addToCart } = useCart();
  const [justAdded, setJustAdded] = useState(false);

  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;
  const displayImage = product.image || product.images?.[0] || '/images/hero-campaign.jpg';

  const handleAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) return;
    addToCart(product, 1, { openDrawer: true });
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article className={`product-card product-card--${variant}`}>
      <Link to={`/products/${product._id}`} className="product-card__media">
        <img
          src={displayImage}
          alt={product.name}
          className="product-card__img product-card__img--primary"
          loading="lazy"
        />
        {product.hoverImage && (
          <img
            src={product.hoverImage}
            alt=""
            aria-hidden="true"
            className="product-card__img product-card__img--secondary"
            loading="lazy"
          />
        )}

        {/* Top Badges */}
        <div className="product-card__badges">
          {indexLabel && (
            <span className="product-card__index glass-dark font-mono">{indexLabel}</span>
          )}
          {isOutOfStock ? (
            <span className="status-pill status-pill--danger">Out of Stock</span>
          ) : isLowStock ? (
            <span className="status-pill status-pill--warning">Only {product.stock} left</span>
          ) : product.isFeatured ? (
            <span className="product-card__featured glass-panel micro-label">Featured</span>
          ) : null}
        </div>

        {/* Floating Glass Price Tag */}
        <span className="product-card__price-pill glass-panel font-mono tabular-nums">
          ${Number(product.price).toFixed(0)}
        </span>

        {/* Hover Quick-Action Glass Button */}
        <button
          type="button"
          className="product-card__quick-btn glass-dark"
          onClick={handleAdd}
          disabled={isOutOfStock}
          aria-label={isOutOfStock ? `${product.name} out of stock` : `Quick add ${product.name}`}
        >
          {justAdded ? <Check size={15} /> : <Plus size={15} />}
          <span>{isOutOfStock ? 'Sold Out' : justAdded ? 'Added' : 'Quick Add'}</span>
        </button>
      </Link>

      <div className="product-card__body">
        <div className="product-card__meta">
          <span className="micro-label product-card__cat">{product.category}</span>
          {typeof product.rating === 'number' ? (
            <span className="product-card__rating font-mono tabular-nums">
              <Star size={12} fill="currentColor" aria-hidden="true" />
              {product.rating.toFixed(1)}
              <span className="product-card__reviews">({product.reviewCount})</span>
            </span>
          ) : (
            <span className="product-card__reviews font-mono" style={{ fontSize: '0.72rem' }}>
              {product.sku}
            </span>
          )}
        </div>

        <h3 className="product-card__title">
          <Link to={`/products/${product._id}`}>
            <span>{product.name}</span>
            <ArrowUpRight size={16} className="product-card__arrow" aria-hidden="true" />
          </Link>
        </h3>

        {variant === 'spotlight' && product.tagline && (
          <p className="product-card__tagline">{product.tagline}</p>
        )}

        <div className="product-card__footer">
          <div className="product-card__stock-meta">
            <span className="font-mono tabular-nums product-card__price-inline">
              ${Number(product.price).toFixed(2)}
            </span>
            <span className="product-card__stock-label">
              {isOutOfStock ? 'Restocking soon' : `${product.stock} in stock`}
            </span>
          </div>

          <button
            type="button"
            className="btn btn-primary product-card__cta"
            onClick={handleAdd}
            disabled={isOutOfStock}
          >
            {isOutOfStock ? 'Unavailable' : justAdded ? 'In Bag' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </article>
  );
}
