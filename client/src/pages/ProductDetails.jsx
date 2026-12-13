import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, ShieldCheck, Star, Truck } from 'lucide-react';
import * as productService from '../services/productService';
import { useCart } from '../hooks/useCart';
import { QuantityStepper } from '../components/QuantityStepper';
import { ProductCard } from '../components/ProductCard';
import { Loader } from '../components/Loader';
import './ProductDetails.css';

export function ProductDetails() {
  const { id } = useParams();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(null);
  const [prevId, setPrevId] = useState(id);

  if (prevId !== id) {
    setPrevId(id);
    setQuantity(1);
    setSelectedImage(null);
  }

  useEffect(() => {
    let active = true;

    async function loadProduct() {
      setLoading(true);
      setError('');
      try {
        const res = await productService.getProductById(id);
        if (!active) return;
        const loaded = res.product;
        setProduct(loaded);

        const relRes = await productService.getProducts({
          category: loaded.category,
          limit: 4,
        });
        if (!active) return;
        setRelated((relRes.products || []).filter((p) => p._id !== loaded._id).slice(0, 3));
      } catch (err) {
        if (active) {
          setProduct(null);
          setError(err.userMessage || 'Product not found.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProduct();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="detail-page container">
        <Loader label="Loading object specifications..." />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="detail-not-found container page-enter">
        <span className="micro-label">404 // OBJECT NOT FOUND</span>
        <h1 className="font-display">This object is no longer in the studio archive.</h1>
        {error && <p className="portal-muted">{error}</p>}
        <Link to="/products" className="btn btn-primary">
          <ArrowLeft size={16} /> Return to Catalog
        </Link>
      </div>
    );
  }

  const gallery =
    Array.isArray(product.images) && product.images.length > 0
      ? product.images
      : [product.image, product.hoverImage].filter(Boolean);
  const activeImg = selectedImage && gallery.includes(selectedImage) ? selectedImage : gallery[0];
  const isOutOfStock = product.stock <= 0;

  return (
    <div className="detail-page container page-enter">
      <nav className="detail-breadcrumb font-mono" aria-label="Breadcrumb">
        <Link to="/">HOME</Link>
        <span>/</span>
        <Link to="/products">CATALOG</Link>
        <span>/</span>
        <Link to={`/products?category=${encodeURIComponent(product.category)}`}>
          {product.category.toUpperCase()}
        </Link>
        <span>/</span>
        <span className="detail-breadcrumb__current">{product.sku}</span>
      </nav>

      <div className="detail-grid">
        {/* Left Gallery */}
        <div className="detail-gallery">
          <div className="detail-main-frame">
            <img src={activeImg} alt={product.name} className="detail-main-img" />
            <span className="detail-sku-tag glass-dark font-mono">{product.sku}</span>
          </div>

          {gallery.length > 1 && (
            <div className="detail-thumbs">
              {gallery.map((imgUrl, idx) => (
                <button
                  key={imgUrl}
                  type="button"
                  className={`detail-thumb ${activeImg === imgUrl ? 'detail-thumb--active' : ''}`}
                  onClick={() => setSelectedImage(imgUrl)}
                  aria-label={`View angle ${idx + 1} of ${product.name}`}
                >
                  <img src={imgUrl} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Editorial Spec Column */}
        <div className="detail-info">
          <div className="detail-top-tags">
            <span className="micro-label detail-cat-pill">{product.category}</span>
            {isOutOfStock ? (
              <span className="status-pill status-pill--danger">Out of Stock</span>
            ) : product.stock <= 5 ? (
              <span className="status-pill status-pill--warning">
                Low Stock · {product.stock} left
              </span>
            ) : (
              <span className="status-pill status-pill--success">
                In Stock · {product.stock} ready
              </span>
            )}
          </div>

          <h1 className="font-display detail-title">{product.name}</h1>

          <div className="detail-price-row">
            <span className="font-mono tabular-nums detail-price">
              ${Number(product.price).toFixed(2)}
            </span>
            {typeof product.rating === 'number' && (
              <span className="detail-rating font-mono">
                <Star size={14} fill="currentColor" aria-hidden="true" />
                {product.rating.toFixed(1)} · {product.reviewCount} reviews
              </span>
            )}
          </div>

          <p className="detail-desc">{product.description}</p>

          {Array.isArray(product.specs) && product.specs.length > 0 && (
            <ul className="detail-specs">
              {product.specs.map((spec) => (
                <li key={spec}>
                  <Check size={14} aria-hidden="true" />
                  <span>{spec}</span>
                </li>
              ))}
            </ul>
          )}

          <div className="detail-purchase-box glass-panel">
            <div className="detail-qty-row">
              <span className="micro-label">Select Quantity</span>
              <QuantityStepper
                value={isOutOfStock ? 0 : quantity}
                max={Math.max(1, product.stock)}
                onChange={setQuantity}
                disabled={isOutOfStock}
              />
            </div>

            <button
              type="button"
              className="btn btn-accent detail-add-btn"
              onClick={() => addToCart(product, quantity, { openDrawer: true })}
              disabled={isOutOfStock}
            >
              {isOutOfStock
                ? 'Currently Out of Stock'
                : `Add to Bag — $${(product.price * quantity).toFixed(2)}`}
            </button>
          </div>

          <div className="detail-assurances">
            <div>
              <Truck size={16} aria-hidden="true" />
              <span>Cash on Delivery (COD) supported · Complimentary MVP shipping</span>
            </div>
            <div>
              <ShieldCheck size={16} aria-hidden="true" />
              <span>Stock quantity validated in real time during checkout</span>
            </div>
          </div>
        </div>
      </div>

      {/* Related Objects */}
      {related.length > 0 && (
        <section className="detail-related" aria-labelledby="related-heading">
          <div className="section-header">
            <div>
              <span className="micro-label section-eyebrow">CURATED PAIRINGS</span>
              <h2 id="related-heading" className="font-display section-title">
                Companion Objects
              </h2>
            </div>
            <Link to="/products" className="section-link font-mono">
              BACK TO CATALOG
            </Link>
          </div>

          <div className="catalog-grid">
            {related.map((item, idx) => (
              <ProductCard
                key={item._id}
                product={item}
                variant="editorial"
                indexLabel={`0${idx + 1}`}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
