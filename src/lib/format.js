export const inr = (n) => '₹' + (n || 0).toLocaleString('en-IN');

export const initials = (name = '') =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((s) => s[0]).join('').toUpperCase();

export const dateShort = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

export const relativeDays = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  const diff = Math.round((d - new Date()) / 86400000);
  if (diff === 0) return 'today';
  if (diff === 1) return 'tomorrow';
  if (diff === -1) return 'yesterday';
  if (diff > 0) return `in ${diff}d`;
  return `${Math.abs(diff)}d ago`;
};
