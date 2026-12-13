const STATUS_TONE_MAP = {
  processing: 'warning',
  pending: 'warning',
  shipped: 'info',
  delivered: 'success',
  paid: 'success',
  cancelled: 'danger',
  failed: 'danger',
};

export function StatusBadge({ status }) {
  const normalized = String(status || '').toLowerCase();
  const tone = STATUS_TONE_MAP[normalized] || 'info';
  return <span className={`status-pill status-pill--${tone}`}>{status}</span>;
}
