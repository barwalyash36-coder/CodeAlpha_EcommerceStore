import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import './Footer.css';

export function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand-col">
            <span className="micro-label footer-eyebrow">CODEALPHA // FLAGSHIP STORE</span>
            <h2 className="font-display footer-wordmark">ATELIER</h2>
            <p className="footer-desc">
              Independent digital retail curated around tactile technology, vegetable-tanned carry,
              and architectural home objects.
            </p>
          </div>

          <div className="footer-newsletter">
            <span className="micro-label footer-eyebrow">DISPATCH // EDITION UPDATES</span>
            <p className="footer-news-copy">
              Receive notes on small-batch restocks and studio releases.
            </p>
            <form className="footer-news-form" onSubmit={handleSubscribe}>
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setSubscribed(false);
                }}
                placeholder="you@domain.com"
                aria-label="Email address for newsletter"
                required
              />
              <button type="submit" className="btn btn-accent">
                {subscribed ? (
                  <>
                    Subscribed <Check size={15} />
                  </>
                ) : (
                  <>
                    Join <ArrowRight size={15} />
                  </>
                )}
              </button>
            </form>
            {subscribed && (
              <p className="footer-news-note" role="status">
                Thank you. You are subscribed to studio release notes.
              </p>
            )}
          </div>
        </div>

        <div className="footer-grid">
          <div>
            <span className="micro-label footer-col-title">Navigation</span>
            <ul className="footer-list">
              <li>
                <Link to="/">Home</Link>
              </li>
              <li>
                <Link to="/products">All Products</Link>
              </li>
              <li>
                <Link to="/products?category=Audio%20%26%20Tech">Audio &amp; Tech</Link>
              </li>
              <li>
                <Link to="/products?category=Carry%20%26%20Leather">Carry &amp; Leather</Link>
              </li>
            </ul>
          </div>

          <div>
            <span className="micro-label footer-col-title">Customer Support</span>
            <ul className="footer-list">
              <li>
                <Link to="/cart">Shopping Bag</Link>
              </li>
              <li>
                <Link to="/orders">Track Orders</Link>
              </li>
              <li>
                <Link to="/login">Customer Sign In</Link>
              </li>
              <li>
                <Link to="/register">Create Account</Link>
              </li>
            </ul>
          </div>

          <div>
            <span className="micro-label footer-col-title">Store Policies</span>
            <ul className="footer-list">
              <li>
                <span>Cash on Delivery (COD)</span>
              </li>
              <li>
                <span>14-Day Studio Returns</span>
              </li>
              <li>
                <span>Complimentary MVP Shipping</span>
              </li>
              <li>
                <Link to="/admin">Admin Studio</Link>
              </li>
            </ul>
          </div>

          <div>
            <span className="micro-label footer-col-title">Social &amp; Studio</span>
            <ul className="footer-list">
              <li>
                <a href="#top" aria-label="Instagram placeholder">
                  Instagram — @atelier.ca
                </a>
              </li>
              <li>
                <a href="#top" aria-label="Behance placeholder">
                  Behance — Studio Archive
                </a>
              </li>
              <li>
                <a href="#top" aria-label="LinkedIn placeholder">
                  LinkedIn — CodeAlpha Project
                </a>
              </li>
              <li>
                <span>support@codealpha-atelier.dev</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span className="font-mono">© 2026 ATELIER // CODEALPHA E-COMMERCE STORE</span>
          <span className="micro-label">EDITORIAL COMMERCE · MERN STACK MVP</span>
        </div>
      </div>
    </footer>
  );
}
