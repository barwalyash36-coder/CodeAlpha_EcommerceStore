import './Loader.css';

export function Loader({ label = 'Loading studio data...', compact = false }) {
  return (
    <div className={`atelier-loader ${compact ? 'atelier-loader--compact' : ''}`} role="status">
      <span className="atelier-loader__spinner" aria-hidden="true" />
      <span className="micro-label">{label}</span>
    </div>
  );
}
