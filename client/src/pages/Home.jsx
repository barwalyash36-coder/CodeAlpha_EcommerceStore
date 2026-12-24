import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Award, RefreshCw, ShieldCheck, Truck } from 'lucide-react';
import { CATEGORIES, TRUST_PILLARS } from '../data/products';
import * as productService from '../services/productService';
import { ProductCard } from '../components/ProductCard';
import { Loader } from '../components/Loader';
import './Home.css';

const TRUST_ICONS = {
  award: Award,
  shield: ShieldCheck,
  refresh: RefreshCw,
  truck: Truck,
};

export function Home() {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [latestArrivals, setLatestArrivals] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryTick, setRetryTick] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadShowcase() {
      try {
        const [featRes, latestRes] = await Promise.all([
          productService.getProducts({ featured: 'true', limit: 4 }),
          productService.getProducts({ sort: 'newest', limit: 4 }),
        ]);
        if (!active) return;
        const latestList = latestRes.products || [];
        const featList =
          featRes.products && featRes.products.length > 0 ? featRes.products : latestList;
        setFeaturedProducts(featList);
        setLatestArrivals(latestList);
        setTotalCount(latestRes.pagination?.total ?? latestList.length);
        setError('');
      } catch (err) {
        if (active) {
          setError(err.userMessage || 'Unable to load catalog from server.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadShowcase();
    return () => {
      active = false;
    };
  }, [retryTick]);

  const handleRetry = () => {
    setLoading(true);
    setError('');
    setRetryTick((t) => t + 1);
  };

  const leadFeatured = featuredProducts[0];
  const secondaryFeatured = featuredProducts.slice(1, 4);

  return (
    <div className="home-page page-enter">
      {/* B. Asymmetric Editorial Hero */}
      <section className="hero-section container" aria-label="Editorial collection hero">
        <div className="hero-grid">
          <div className="hero-content">
            <div className="hero-meta-row">
              <span className="hero-issue-pill glass-panel micro-label">
                ISSUE 01 // AUTUMN STUDIO DROP
              </span>
              <span className="micro-label hero-coords">LIMITED BATCH · COD ENABLED</span>
            </div>

            <h1 className="font-display hero-title">
              OBJECTS
              <br />
              FOR CONSIDERED
              <br />
              <span className="hero-title-accent">LIVING.</span>
            </h1>

            <div className="hero-bottom-split">
              <div className="hero-index-rail font-mono">
                <span>01 / AUDIO</span>
                <span>02 / CARRY</span>
                <span>03 / LIGHT</span>
              </div>

              <div className="hero-copy-block">
                <p className="hero-copy">
                  An independent retail curation pairing brutalist restraint with tactile
                  materials—anodized aluminum, Tuscan leather, and carved Spanish alabaster.
                </p>

                <div className="hero-actions">
                  <Link to="/products" className="btn btn-primary">
                    Explore Catalog <ArrowRight size={16} />
                  </Link>
                  <a href="#featured" className="btn btn-outline">
                    View Featured
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-image-frame">
              <img
                src="/images/hero-campaign.jpg"
                alt="Curated studio still life of matte black headphones, cognac leather tote, and brass sculpture"
                className="hero-image"
              />

              {/* Floating Glass Editorial Info Panel */}
              <div className="hero-glass-card glass-panel">
                <div className="hero-glass-top">
                  <span className="micro-label">STUDIO SPOTLIGHT</span>
                  <span className="status-pill status-pill--success">In Stock</span>
                </div>
                <div className="hero-glass-main">
                  <div>
                    <strong className="font-display">
                      {leadFeatured ? leadFeatured.name : 'Curated Essentials'}
                    </strong>
                    <p>Direct studio pricing · Pay on delivery</p>
                  </div>
                  <Link
                    to={leadFeatured ? `/products/${leadFeatured._id}` : '/products'}
                    className="hero-glass-link"
                    aria-label="Inspect spotlight product"
                  >
                    <ArrowUpRight size={18} />
                  </Link>
                </div>
              </div>

              {/* Floating Dark Glass Tag */}
              <div className="hero-floating-tag glass-dark font-mono">
                <span>{String(totalCount || 0).padStart(2, '0')} PIECES</span>
                <span className="hero-tag-dot" aria-hidden="true" />
                <span>COD READY</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* C. Asymmetric Category Showcase */}
      <section className="section-block container" aria-labelledby="categories-heading">
        <div className="section-header">
          <div>
            <span className="micro-label section-eyebrow">01 // CURATED DEPARTMENTS</span>
            <h2 id="categories-heading" className="font-display section-title">
              Shop by Material &amp; Form
            </h2>
          </div>
          <Link to="/products" className="section-link font-mono">
            ALL DEPARTMENTS <ArrowUpRight size={15} />
          </Link>
        </div>

        <div className="category-mosaic">
          {CATEGORIES.map((category) => (
            <Link
              key={category.id}
              to={`/products?category=${encodeURIComponent(category.name)}`}
              className={`category-tile ${category.layoutClass}`}
            >
              <img
                src={category.image}
                alt={category.name}
                className="category-tile__img"
                loading="lazy"
              />
              <div className="category-tile__overlay glass-panel">
                <div className="category-tile__meta">
                  <span className="micro-label category-tile__idx">{category.index}</span>
                  <span className="micro-label category-tile__count">COLLECTION</span>
                </div>
                <div className="category-tile__bottom">
                  <div>
                    <h3 className="font-display category-tile__name">{category.name}</h3>
                    <p className="category-tile__sub">{category.subtitle}</p>
                  </div>
                  <span className="category-tile__arrow" aria-hidden="true">
                    <ArrowUpRight size={17} />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* D. Featured Products — Editorial Showcase */}
      <section id="featured" className="section-block container" aria-labelledby="featured-heading">
        <div className="section-header">
          <div>
            <span className="micro-label section-eyebrow">02 // EDITOR&apos;S SELECTION</span>
            <h2 id="featured-heading" className="font-display section-title">
              Featured Objects
            </h2>
          </div>
          <Link to="/products" className="section-link font-mono">
            VIEW FULL ARCHIVE <ArrowUpRight size={15} />
          </Link>
        </div>

        {loading ? (
          <Loader compact label="Loading featured collection..." />
        ) : error ? (
          <div className="catalog-empty">
            <h3 className="font-display">Unable to load studio objects</h3>
            <p>{error}</p>
            <button type="button" className="btn btn-primary" onClick={handleRetry}>
              Retry
            </button>
          </div>
        ) : featuredProducts.length === 0 ? (
          <div className="catalog-empty">
            <h3 className="font-display">No featured objects available yet</h3>
            <p>Add products in the Admin Studio to populate the storefront.</p>
          </div>
        ) : (
          <div className="featured-editorial">
            {leadFeatured && (
              <div className="featured-spotlight">
                <ProductCard
                  product={leadFeatured}
                  variant="spotlight"
                  indexLabel="SPOTLIGHT // 01"
                />
              </div>
            )}

            {secondaryFeatured.length > 0 && (
              <div className="featured-stagger">
                {secondaryFeatured.map((product, idx) => (
                  <div
                    key={product._id}
                    className={`featured-stagger__item featured-stagger__item--${idx + 1}`}
                  >
                    <ProductCard
                      product={product}
                      variant="editorial"
                      indexLabel={`ED // 0${idx + 2}`}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* E. Latest Arrivals — Distinct Brutalist Architectural Strip */}
      <section id="arrivals" className="arrivals-band" aria-labelledby="arrivals-heading">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="micro-label section-eyebrow">03 // RECENT STUDIO RELEASES</span>
              <h2 id="arrivals-heading" className="font-display section-title">
                Latest Arrivals
              </h2>
            </div>
            <Link to="/products?sort=newest" className="section-link font-mono">
              SORT BY NEWEST <ArrowUpRight size={15} />
            </Link>
          </div>

          {loading ? (
            <Loader compact label="Loading latest arrivals..." />
          ) : latestArrivals.length === 0 ? (
            <p style={{ color: 'var(--ink-secondary)' }}>No recent arrivals to display yet.</p>
          ) : (
            <div className="arrivals-rail">
              {latestArrivals.map((product, idx) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  variant="arrival"
                  indexLabel={`NEW // 0${idx + 1}`}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* F. Brand / Trust Section */}
      <section className="section-block container" aria-labelledby="trust-heading">
        <div className="section-header section-header--compact">
          <div>
            <span className="micro-label section-eyebrow">04 // STORE STANDARDS</span>
            <h2 id="trust-heading" className="font-display section-title">
              Built on Material Honesty
            </h2>
          </div>
        </div>

        <div className="trust-grid">
          {TRUST_PILLARS.map((pillar) => {
            const Icon = TRUST_ICONS[pillar.icon];
            return (
              <div key={pillar.index} className="trust-cell">
                <div className="trust-cell__top">
                  <span className="font-display trust-cell__num">{pillar.index}</span>
                  <span className="trust-cell__icon">
                    <Icon size={19} strokeWidth={1.75} aria-hidden="true" />
                  </span>
                </div>
                <h3 className="font-display trust-cell__title">{pillar.title}</h3>
                <p className="trust-cell__desc">{pillar.description}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
