import { useMemo, useState } from 'react';
import { useStore } from '../store/store.jsx';
import PageHeader from '../components/PageHeader.jsx';
import Icon from '../components/Icon.jsx';
import Modal from '../components/Modal.jsx';
import { dateShort, relativeDays } from '../lib/format.js';

export default function Todos() {
  const { data, session, addTodo, updateTodo } = useStore();
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState('open');
  const [priority, setPriority] = useState('all');
  const [q, setQ] = useState('');

  const scoped = useMemo(() => {
    if (session.role === 'teacher') return data.todos.filter((t) => t.teacherId === session.meta.teacherId);
    return data.todos;
  }, [data.todos, session]);

  const rows = scoped.filter((t) => {
    if (filter === 'open' && t.status === 'done') return false;
    if (filter === 'done' && t.status !== 'done') return false;
    if (priority !== 'all' && t.priority !== priority) return false;
    if (q && !t.title.toLowerCase().includes(q.trim().toLowerCase())) return false;
    return true;
  });

  return (
    <>
      <PageHeader
        title="To-Do"
        subtitle={session.role === 'teacher' ? 'Your action items · due soon first' : 'Action items across faculty'}
        actions={<button className="btn-primary" onClick={() => setOpen(true)}><Icon name="plus" className="w-4 h-4" />New item</button>}
      />
      <div className="card p-4 mb-4 flex flex-wrap gap-3 items-end">
        <div className="flex-1 min-w-60">
          <label className="label">Search</label>
          <div className="relative">
            <Icon name="search" className="w-4 h-4 absolute left-3 top-2.5 text-ink-400" />
            <input className="input pl-9" placeholder="Search tasks" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        </div>
        <div>
          <label className="label">Status</label>
          <select className="input" value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="open">Open</option>
            <option value="done">Completed</option>
            <option value="all">All</option>
          </select>
        </div>
        <div>
          <label className="label">Priority</label>
          <select className="input" value={priority} onChange={(e) => setPriority(e.target.value)}>
            <option value="all">All</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>
      </div>
      <div className="card divide-y divide-ink-100">
        {rows.map((t) => {
          const teacher = data.teachers.find((x) => x.id === t.teacherId);
          return (
            <div key={t.id} className="flex items-center gap-3 p-4">
              <input
                type="checkbox"
                checked={t.status === 'done'}
                onChange={() => updateTodo(t.id, { status: t.status === 'done' ? 'pending' : 'done' })}
                className="w-4 h-4 accent-brand-600"
              />
              <div className="flex-1">
                <div className={`font-medium ${t.status === 'done' ? 'text-ink-400 line-through' : 'text-ink-900'}`}>{t.title}</div>
                <div className="text-xs text-ink-500">Due {dateShort(t.due)} · {relativeDays(t.due)} {session.role !== 'teacher' && teacher ? `· ${teacher.name}` : ''}</div>
              </div>
              <span className={
                t.priority === 'high' ? 'pill-rose' : t.priority === 'medium' ? 'pill-amber' : 'pill-gray'
              }>{t.priority}</span>
              {t.status !== 'done' && (
                <button
                  className="btn-ghost text-xs"
                  onClick={() => updateTodo(t.id, { status: t.status === 'in_progress' ? 'pending' : 'in_progress' })}
                >
                  {t.status === 'in_progress' ? '↩ Pause' : 'Start'}
                </button>
              )}
            </div>
          );
        })}
        {rows.length === 0 && <div className="p-6 text-sm text-ink-500">All clear.</div>}
      </div>

      <NewTodo open={open} onClose={() => setOpen(false)} onSubmit={(p) => {
        addTodo({ ...p, teacherId: session.meta.teacherId || data.teachers[0].id, status: 'pending' });
        setOpen(false);
      }} />
    </>
  );
}

function NewTodo({ open, onClose, onSubmit }) {
  const [title, setTitle] = useState('');
  const [due, setDue] = useState(new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10));
  const [priority, setPriority] = useState('medium');
  return (
    <Modal open={open} onClose={onClose} title="New to-do" footer={
      <>
        <button className="btn-secondary" onClick={onClose}>Cancel</button>
        <button className="btn-primary" disabled={!title} onClick={() => onSubmit({ title, due, priority })}>Add</button>
      </>
    }>
      <div className="space-y-3">
        <div><label className="label">Title</label><input className="input" value={title} onChange={(e) => setTitle(e.target.value)} /></div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className="label">Due</label><input className="input" type="date" value={due} onChange={(e) => setDue(e.target.value)} /></div>
          <div><label className="label">Priority</label><select className="input" value={priority} onChange={(e) => setPriority(e.target.value)}><option>low</option><option>medium</option><option>high</option></select></div>
        </div>
      </div>
    </Modal>
  );
}
