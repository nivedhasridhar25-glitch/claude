import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../store/store.jsx';
import PageHeader from '../components/PageHeader.jsx';
import Avatar from '../components/Avatar.jsx';
import Icon from '../components/Icon.jsx';

export default function Teachers() {
  const { data } = useStore();
  const [q, setQ] = useState('');
  const rows = useMemo(() => {
    const n = q.trim().toLowerCase();
    if (!n) return data.teachers;
    return data.teachers.filter((t) =>
      t.name.toLowerCase().includes(n) || t.subjects.join(' ').toLowerCase().includes(n)
    );
  }, [q, data.teachers]);
  return (
    <>
      <PageHeader
        title="Faculty"
        subtitle={`${data.teachers.length} teachers on staff`}
        actions={<button className="btn-primary"><Icon name="plus" className="w-4 h-4" />Add teacher</button>}
      />
      <div className="card p-4 mb-4">
        <div className="relative">
          <Icon name="search" className="w-4 h-4 absolute left-3 top-2.5 text-ink-400" />
          <input className="input pl-9 max-w-md" placeholder="Search by name or subject" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>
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
      </div>
    </>
  );
}
