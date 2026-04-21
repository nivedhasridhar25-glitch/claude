import { initials } from '../lib/format.js';

const palette = ['bg-brand-600', 'bg-emerald-600', 'bg-amber-600', 'bg-rose-600', 'bg-violet-600', 'bg-cyan-600', 'bg-teal-600', 'bg-fuchsia-600'];

export default function Avatar({ name = '', size = 'md' }) {
  const seed = name.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  const color = palette[seed % palette.length];
  const dim = size === 'sm' ? 'w-8 h-8 text-xs' : size === 'lg' ? 'w-16 h-16 text-lg' : 'w-10 h-10 text-sm';
  return (
    <span className={`inline-flex items-center justify-center rounded-full text-white font-semibold ${color} ${dim}`}>
      {initials(name)}
    </span>
  );
}
