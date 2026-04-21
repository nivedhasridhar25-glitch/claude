import { useMemo, useState } from 'react';
import { useStore } from '../store/store.jsx';
import PageHeader from '../components/PageHeader.jsx';
import Icon from '../components/Icon.jsx';
import Modal from '../components/Modal.jsx';
import { dateShort } from '../lib/format.js';

const TYPES = ['event', 'news', 'bulletin'];
const TYPE_PILL = { event: 'pill-blue', news: 'pill-green', bulletin: 'pill-amber' };

export default function Broadcasts() {
  const { data, session, addBroadcast, deleteBroadcast } = useStore();
  const [type, setType] = useState('all');
  const [q, setQ] = useState('');
  const [audience, setAudience] = useState('all');
  const [open, setOpen] = useState(false);

  const canPost = ['it', 'principal', 'teacher'].includes(session.role);

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    let xs = data.broadcasts.filter((b) => b.audience.includes(session.role) || ['it', 'principal'].includes(session.role));
    if (type !== 'all') xs = xs.filter((b) => b.type === type);
    if (audience !== 'all') xs = xs.filter((b) => b.audience.includes(audience));
    if (needle) xs = xs.filter((b) => b.title.toLowerCase().includes(needle) || b.body.toLowerCase().includes(needle));
    return [...xs].sort((a, b) => (b.pinned - a.pinned) || b.postedOn.localeCompare(a.postedOn));
  }, [data.broadcasts, session, type, q, audience]);

  return (
    <>
      <PageHeader
        title="Broadcasts"
        subtitle="Events · News · Bulletins — school-wide communications"
        actions={canPost && <button className="btn-primary" onClick={() => setOpen(true)}><Icon name="plus" className="w-4 h-4" />New broadcast</button>}
      />
      <div className="card p-4 mb-4 flex flex-wrap gap-3 items-end">
        <div className="flex-1 min-w-60">
          <label className="label">Search</label>
          <div className="relative">
            <Icon name="search" className="w-4 h-4 absolute left-3 top-2.5 text-ink-400" />
            <input className="input pl-9" placeholder="Title or content" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        </div>
        <div>
          <label className="label">Type</label>
          <select className="input" value={type} onChange={(e) => setType(e.target.value)}>
            <option value="all">All</option>
            {TYPES.map((t) => <option key={t} value={t}>{t[0].toUpperCase() + t.slice(1)}</option>)}
          </select>
        </div>
        {['it', 'principal'].includes(session.role) && (
          <div>
            <label className="label">Audience</label>
            <select className="input" value={audience} onChange={(e) => setAudience(e.target.value)}>
              <option value="all">All</option>
              <option value="parent">Parents</option>
              <option value="teacher">Teachers</option>
              <option value="student">Students</option>
            </select>
          </div>
        )}
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {list.map((b) => (
          <article key={b.id} className={`card p-5 ${b.pinned ? 'ring-2 ring-brand-300' : ''}`}>
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className={TYPE_PILL[b.type]}>{b.type}</span>
                {b.pinned && <span className="pill-gray"><Icon name="pin" className="w-3 h-3" /> Pinned</span>}
              </div>
              {(session.role === 'it' || session.role === 'principal') && (
                <button className="text-ink-400 hover:text-rose-600" onClick={() => deleteBroadcast(b.id)} title="Delete">
                  <Icon name="trash" className="w-4 h-4" />
                </button>
              )}
            </div>
            <h3 className="mt-2 font-semibold text-ink-900">{b.title}</h3>
            <p className="mt-1 text-sm text-ink-700 leading-relaxed">{b.body}</p>
            <div className="mt-3 text-xs text-ink-500 flex items-center justify-between">
              <span>{dateShort(b.postedOn)} · {b.postedBy}</span>
              <span>Audience: {b.audience.join(', ')}</span>
            </div>
          </article>
        ))}
        {list.length === 0 && <div className="card p-6 text-sm text-ink-500 md:col-span-2">No broadcasts yet.</div>}
      </div>

      {canPost && (
        <NewBroadcast
          open={open}
          onClose={() => setOpen(false)}
          onSubmit={(payload) => {
            addBroadcast({ ...payload, postedBy: session.name || 'Admin', pinned: false });
            setOpen(false);
          }}
        />
      )}
    </>
  );
}

function NewBroadcast({ open, onClose, onSubmit }) {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [type, setType] = useState('event');
  const [audience, setAudience] = useState(['parent', 'student', 'teacher']);

  const toggleAud = (a) => setAudience((prev) => prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]);

  return (
    <Modal
      open={open} onClose={onClose} title="Compose broadcast" width="max-w-xl"
      footer={<>
        <button className="btn-secondary" onClick={onClose}>Cancel</button>
        <button className="btn-primary" disabled={!title || !body} onClick={() => onSubmit({ title, body, type, audience })}>Publish</button>
      </>}
    >
      <div className="space-y-3">
        <div className="grid grid-cols-3 gap-2">
          {TYPES.map((t) => (
            <button key={t} type="button" onClick={() => setType(t)}
              className={`rounded-lg border px-3 py-2 text-sm ${type === t ? 'border-brand-500 ring-2 ring-brand-200 bg-brand-50' : 'border-ink-200'}`}>
              {t[0].toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
        <div><label className="label">Title</label><input className="input" value={title} onChange={(e) => setTitle(e.target.value)} /></div>
        <div><label className="label">Message</label><textarea className="input min-h-28" value={body} onChange={(e) => setBody(e.target.value)} /></div>
        <div>
          <label className="label">Audience</label>
          <div className="flex flex-wrap gap-2">
            {['parent', 'student', 'teacher'].map((a) => (
              <label key={a} className={`px-3 py-1.5 text-sm rounded-full cursor-pointer ${audience.includes(a) ? 'bg-brand-600 text-white' : 'bg-ink-100 text-ink-700'}`}>
                <input type="checkbox" className="hidden" checked={audience.includes(a)} onChange={() => toggleAud(a)} />
                {a[0].toUpperCase() + a.slice(1)}s
              </label>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  );
}
