export default function Modal({ open, onClose, title, children, footer, width = 'max-w-lg' }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-ink-900/50 p-4" onClick={onClose}>
      <div className={`w-full ${width} card p-0 overflow-hidden`} onClick={(e) => e.stopPropagation()}>
        <div className="px-5 py-3 border-b border-ink-100 flex items-center justify-between">
          <h3 className="font-semibold text-ink-900">{title}</h3>
          <button onClick={onClose} className="text-ink-400 hover:text-ink-700 text-xl leading-none">×</button>
        </div>
        <div className="px-5 py-4">{children}</div>
        {footer && <div className="px-5 py-3 bg-ink-50 border-t border-ink-100 flex justify-end gap-2">{footer}</div>}
      </div>
    </div>
  );
}
