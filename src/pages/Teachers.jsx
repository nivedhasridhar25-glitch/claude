import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../store/store.jsx';
import PageHeader from '../components/PageHeader.jsx';
import Avatar from '../components/Avatar.jsx';
import Icon from '../components/Icon.jsx';

export default function Teachers() {
  const { data } = useStore();
  const [q, setQ] = useState('');
  const [subject, setSubject] = useState('all');
  const [homeroom, setHomeroom] = useState('all');

  const allSubjects = useMemo(() => {
    const s = new Set();
    data.teachers.forEach((t) => t.subjects.forEach((x) => s.add(x)));
    return Array.from(s).sort();
  }, [data.teachers]);

  const rows = useMemo(() => {
    const n = q.trim().toLowerCase();
    return data.teachers.filter((t) => {
      if (subject !== 'all' && !t.subjects.includes(subject)) return false;
      if (homeroom === 'yes' && !t.classTeacherOf) return false;
      if (homeroom === 'no' && t.classTeacherOf) return false;
      if (!n) return true;
      return t.name.toLowerCase().includes(n) || t.subjects.join(' ').toLowerCase().includes(n) || (t.classTeacherOf || '').toLowerCase().includes(n);
    });
  }, [q, subject, homeroom, data.teachers]);

  return (
    <>
      <PageHeader
        title="Faculty"
        subtitle={`${data.teachers.length} teachers on staff`}
        actions={<button className="btn-primary"><Icon name="plus" className="w-4 h-4" />Add teacher</button>}
      />
      <div className="card p-4 mb-4 flex flex-wrap gap-3 items-end">
        <div className="flex-1 min-w-60">
          <label className="label">Search</label>
          <div className="relative">
            <Icon name="search" className="w-4 h-4 absolute left-3 top-2.5 text-ink-400" />
            <input className="input pl-9" placeholder="Name, subject, homeroom" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        </div>
        <div>
          <label className="label">Subject</label>
          <select className="input min-w-40" value={subject} onChange={(e) => setSubject(e.target.value)}>
            <option value="all">All</option>
            {allSubjects.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Homeroom</label>
          <select className="input" value={homeroom} onChange={(e) => setHomeroom(e.target.value)}>
            <option value="all">All</option>
            <option value="yes">Class teachers only</option>
            <option value="no">Subject teachers only</option>
          </select>
        </div>
      </div>
      <div className="mb-2 text-sm text-ink-500">{rows.length} result(s)</div>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {rows.map((t) => (
          <Link to={`/teachers/${t.id}`} key={t.id} className="card p-4 hover:ring-brand-300 hover:ring-2 transition">
            <div className="flex items-center gap-3">
              <Avatar name={t.name} />
              <div className="min-w-0">
                <div className="font-medium text-ink-900 truncate">{t.name}</div>
                <div className="text-xs text-ink-500 truncate">{t.subjects.join(' · ')}</div>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
              <div>
                <div className="text-ink-500">Homeroom</div>
                <div className="font-medium">{t.classTeacherOf || '—'}</div>
              </div>
              <div>
                <div className="text-ink-500">Experience</div>
                <div className="font-medium">{t.experienceYrs} yrs</div>
              </div>
            </div>
          </Link>
        ))}
        {rows.length === 0 && <div className="card p-6 text-sm text-ink-500 md:col-span-2 lg:col-span-3">No teachers match the filters.</div>}
      </div>
    </>
  );
}
