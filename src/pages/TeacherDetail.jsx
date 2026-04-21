import { Link, useParams } from 'react-router-dom';
import { useStore } from '../store/store.jsx';
import PageHeader from '../components/PageHeader.jsx';
import Avatar from '../components/Avatar.jsx';
import { dateShort } from '../lib/format.js';

export default function TeacherDetail() {
  const { id } = useParams();
  const { data } = useStore();
  const t = data.teachers.find((x) => x.id === id);
  if (!t) return <p>Teacher not found.</p>;
  const myTodos = data.todos.filter((x) => x.teacherId === t.id);
  const myWs = data.worksheets.filter((x) => x.teacherId === t.id);
  return (
    <>
      <div className="mb-3 text-sm"><Link to="/teachers" className="text-brand-700 hover:underline">← Faculty</Link></div>
      <PageHeader title={t.name} subtitle={t.subjects.join(' · ')} />
      <div className="card p-5 mb-5 flex items-center gap-4">
        <Avatar name={t.name} size="lg" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 flex-1 text-sm">
          <F label="Employee ID" v={t.id} />
          <F label="Qualification" v={t.qualification} />
          <F label="Experience" v={`${t.experienceYrs} years`} />
          <F label="Joined" v={dateShort(t.joinedOn)} />
          <F label="Email" v={t.email} />
          <F label="Phone" v={t.phone} />
          <F label="Homeroom" v={t.classTeacherOf || '—'} />
          <F label="Subjects" v={t.subjects.join(', ')} />
        </div>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <div className="card p-5">
          <h3 className="font-semibold text-ink-900">Worksheets ({myWs.length})</h3>
          <ul className="mt-3 divide-y divide-ink-100">
            {myWs.map((w) => (
              <li key={w.id} className="py-2 text-sm">
                <div className="font-medium text-ink-800">{w.title}</div>
                <div className="text-xs text-ink-500">{w.subject} · {w.assignedTo} · Due {dateShort(w.dueDate)}</div>
              </li>
            ))}
            {myWs.length === 0 && <li className="py-2 text-sm text-ink-500">No worksheets uploaded.</li>}
          </ul>
        </div>
        <div className="card p-5">
          <h3 className="font-semibold text-ink-900">To-dos ({myTodos.length})</h3>
          <ul className="mt-3 divide-y divide-ink-100">
            {myTodos.map((td) => (
              <li key={td.id} className="py-2 flex items-center justify-between text-sm">
                <div>
                  <div className="font-medium text-ink-800">{td.title}</div>
                  <div className="text-xs text-ink-500">Due {dateShort(td.due)}</div>
                </div>
                <span className={td.status === 'done' ? 'pill-green' : td.status === 'in_progress' ? 'pill-amber' : 'pill-gray'}>{td.status.replace('_', ' ')}</span>
              </li>
            ))}
            {myTodos.length === 0 && <li className="py-2 text-sm text-ink-500">No open items.</li>}
          </ul>
        </div>
      </div>
    </>
  );
}
function F({ label, v }) {
  return (
    <div>
      <div className="text-[11px] uppercase tracking-wide text-ink-500">{label}</div>
      <div className="text-ink-800 mt-0.5">{v}</div>
    </div>
  );
}
