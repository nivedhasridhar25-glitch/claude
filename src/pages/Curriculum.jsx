import { useMemo, useState } from 'react';
import { useStore } from '../store/store.jsx';
import PageHeader from '../components/PageHeader.jsx';

export default function Curriculum() {
  const { data, session } = useStore();
  const defaultGrade = useMemo(() => {
    if (session.role === 'student') return session.meta.grade;
    if (session.role === 'parent') return data.students.find((s) => s.id === session.meta.childId)?.grade || data.grades[4];
    if (session.role === 'teacher' && session.meta.classTeacherOf) return session.meta.classTeacherOf.split('-')[0];
    return data.grades[4];
  }, [session, data]);
  const [grade, setGrade] = useState(defaultGrade);
  const [q, setQ] = useState('');

  const curr = data.curriculum.find((c) => c.grade === grade);
  const n = q.trim().toLowerCase();
  const subjects = curr?.subjects.filter((s) => !n || s.name.toLowerCase().includes(n) || s.units.some((u) => u.title.toLowerCase().includes(n))) || [];

  return (
    <>
      <PageHeader
        title="Curriculum"
        subtitle={`Unit-wise syllabus & progress for Grade ${grade}`}
      />
      <div className="card p-4 mb-4 flex flex-wrap gap-3 items-end">
        <div className="flex-1 min-w-60">
          <label className="label">Search subject or unit</label>
          <input className="input" placeholder="e.g. Mathematics, Foundations" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div>
          <label className="label">Grade</label>
          <select className="input" value={grade} onChange={(e) => setGrade(e.target.value)}>
            {data.grades.map((g) => <option key={g}>{g}</option>)}
          </select>
        </div>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        {subjects.map((sub) => {
          const done = Math.round(sub.units.reduce((a, u) => a + u.progressPct, 0) / sub.units.length);
          return (
            <div key={sub.name} className="card p-5">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-ink-900">{sub.name}</h3>
                <span className="text-xs text-ink-500">{done}% complete</span>
              </div>
              <div className="mt-2 h-1.5 rounded-full bg-ink-100 overflow-hidden">
                <div className="h-full bg-brand-500" style={{ width: `${done}%` }} />
              </div>
              <ul className="mt-4 space-y-3">
                {sub.units.map((u, i) => (
                  <li key={i}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">{u.title}</span>
                      <span className="text-xs text-ink-500">{u.weeks} weeks · {u.progressPct}%</span>
                    </div>
                    <div className="mt-1 h-1 rounded-full bg-ink-100 overflow-hidden">
                      <div className={`h-full ${u.progressPct >= 80 ? 'bg-emerald-500' : u.progressPct >= 40 ? 'bg-amber-500' : 'bg-rose-400'}`} style={{ width: `${u.progressPct}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </>
  );
}
