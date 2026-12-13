import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { CATEGORIES } from '../data/products';
import * as productService from '../services/productService';
import { ProductCard } from '../components/ProductCard';
import { Loader } from '../components/Loader';
import './Products.css';

export function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeSearch = searchParams.get('search') || '';
  const activeCategory = searchParams.get('category') || 'All';
  const activeSort = searchParams.get('sort') || 'newest';
  const activePage = Math.max(1, parseInt(searchParams.get('page'), 10) || 1);

  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 9, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryToken, setRetryToken] = useState(0);

  const updateFilters = ({ nextSearch, nextCategory, nextSort, nextPage }) => {
    const params = new URLSearchParams();
    const s = nextSearch !== undefined ? nextSearch : activeSearch;
    const c = nextCategory !== undefined ? nextCategory : activeCategory;
    const o = nextSort !== undefined ? nextSort : activeSort;
    const p = nextPage !== undefined ? nextPage : 1;
    if (s.trim()) params.set('search', s.trim());
    if (c && c !== 'All') params.set('category', c);
    if (o && o !== 'newest') params.set('sort', o);
    if (p > 1) params.set('page', String(p));
    setLoading(true);
    setError('');
    setSearchParams(params);
  };

  useEffect(() => {
    let active = true;
    const query = {
      sort: activeSort,
      page: activePage,
      limit: 9,
    };
    if (activeSearch.trim()) query.search = activeSearch.trim();
    if (activeCategory && activeCategory !== 'All') query.category = activeCategory;

    productService
      .getProducts(query)
      .then((res) => {
        if (!active) return;
        setProducts(res.products || []);
        setPagination(res.pagination || { total: 0, page: 1, limit: 9, pages: 1 });
        setError('');
      })
      .catch((err) => {
        if (active) {
          setError(err.userMessage || 'Unable to fetch products from server.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [activeSearch, activeCategory, activeSort, activePage, retryToken]);

  const handleRetry = () => {
    setLoading(true);
    setError('');
    setRetryToken((t) => t + 1);
  };

  const clearAll = () => {
    setLoading(true);
    setError('');
    setSearchParams({});
  };

  const hasFilters = Boolean(
    activeSearch || activeCategory !== 'All' || activeSort !== 'newest' || activePage > 1
  );

  return (
    <div className="catalog-page container page-enter">
      <header className="catalog-header">
        <div>
          <span className="micro-label catalog-eyebrow">ARCHIVE // FULL COLLECTION</span>
          <h1 className="font-display catalog-title">All Studio Objects</h1>
        </div>
        <p className="font-mono catalog-count tabular-nums">
          SHOWING {products.length} OF {pagination.total} OBJECTS
        </p>
      </header>

      {/* Glass Filter Toolbar */}
      <section className="catalog-toolbar glass-panel" aria-label="Catalog filters">
        <div className="catalog-search-box">
          <Search size={16} aria-hidden="true" />
          <input
            type="search"
            value={activeSearch}
            onChange={(e) => {
              updateFilters({ nextSearch: e.target.value, nextPage: 1 });
            }}
            placeholder="Filter by object name, material, or category..."
            aria-label="Filter products by keyword"
          />
        </div>

        <div className="catalog-pills" role="group" aria-label="Category filters">
          {['All', ...CATEGORIES.map((c) => c.name)].map((cat) => (
            <button
              key={cat}
              type="button"
              className={`catalog-pill ${activeCategory === cat ? 'catalog-pill--active' : ''}`}
              onClick={() => {
                updateFilters({ nextCategory: cat, nextPage: 1 });
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="catalog-sort">
          <SlidersHorizontal size={15} aria-hidden="true" />
          <select
            value={activeSort}
            onChange={(e) => {
              updateFilters({ nextSort: e.target.value, nextPage: 1 });
            }}
            aria-label="Sort products"
          >
            <option value="newest">Latest Arrivals</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>

          {hasFilters && (
            <button type="button" className="catalog-reset" onClick={clearAll}>
              <X size={14} /> Reset
            </button>
          )}
        </div>
      </section>

      {loading ? (
        <Loader label="Loading catalog..." />
      ) : error ? (
        <div className="catalog-empty">
          <h2 className="font-display">Could not load catalog</h2>
          <p>{error}</p>
          <button type="button" className="btn btn-primary" onClick={handleRetry}>
            Retry
          </button>
        </div>
      ) : products.length === 0 ? (
        <div className="catalog-empty">
          <h2 className="font-display">No objects match those criteria</h2>
          <p>Try clearing your search keyword or switching departments.</p>
          {hasFilters && (
            <button type="button" className="btn btn-primary" onClick={clearAll}>
              Reset All Filters
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="catalog-grid">
            {products.map((product, index) => (
              <ProductCard
                key={product._id}
                product={product}
                variant="editorial"
                indexLabel={String((activePage - 1) * pagination.limit + index + 1).padStart(
                  2,
                  '0'
                )}
              />
            ))}
          </div>

          {pagination.pages > 1 && (
            <nav
              style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                gap: '0.75rem',
                marginTop: '2.5rem',
              }}
              aria-label="Catalog pagination"
            >
              <button
                type="button"
                className="btn btn-outline"
                disabled={activePage <= 1}
                onClick={() => updateFilters({ nextPage: activePage - 1 })}
              >
                Previous
              </button>
              <span className="font-mono" style={{ fontSize: '0.82rem' }}>
                Page {pagination.page} of {pagination.pages}
              </span>
              <button
                type="button"
                className="btn btn-outline"
                disabled={activePage >= pagination.pages}
                onClick={() => updateFilters({ nextPage: activePage + 1 })}
              >
                Next
              </button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
