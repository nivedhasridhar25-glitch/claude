import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../store/store.jsx';
import PageHeader from '../components/PageHeader.jsx';
import Avatar from '../components/Avatar.jsx';
import Icon from '../components/Icon.jsx';

export default function Students() {
  const { data } = useStore();
  const [q, setQ] = useState('');
  const [grade, setGrade] = useState('all');
  const [section, setSection] = useState('all');

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return data.students.filter((s) => {
      if (grade !== 'all' && s.grade !== grade) return false;
      if (section !== 'all' && s.section !== section) return false;
      if (!needle) return true;
      return (
        s.name.toLowerCase().includes(needle) ||
        s.rollNo.toLowerCase().includes(needle) ||
        s.admissionNo.toLowerCase().includes(needle)
      );
    });
  }, [data.students, q, grade, section]);

  return (
    <>
      <PageHeader
        title="Students"
        subtitle={`${data.students.length} students across grades LKG - 12`}
        actions={
          <>
            <button className="btn-secondary">Export CSV</button>
            <button className="btn-primary"><Icon name="plus" className="w-4 h-4" />Add student</button>
          </>
        }
      />
      <div className="card p-4 mb-4 flex flex-wrap gap-3 items-end">
        <div className="flex-1 min-w-60">
          <label className="label">Search</label>
          <div className="relative">
            <Icon name="search" className="w-4 h-4 absolute left-3 top-2.5 text-ink-400" />
            <input className="input pl-9" placeholder="Name, roll number, admission no." value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        </div>
        <div>
          <label className="label">Grade</label>
          <select className="input min-w-28" value={grade} onChange={(e) => setGrade(e.target.value)}>
            <option value="all">All</option>
            {data.grades.map((g) => <option key={g}>{g}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Section</label>
          <select className="input min-w-20" value={section} onChange={(e) => setSection(e.target.value)}>
            <option value="all">All</option>
            {data.sections.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="px-4 py-2.5 flex items-center justify-between border-b border-ink-100">
          <span className="text-sm text-ink-600">{rows.length} result(s)</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-ink-50">
              <tr>
                <th className="th">Student</th>
                <th className="th">Class</th>
                <th className="th">Roll No.</th>
                <th className="th">Parent</th>
                <th className="th">Attendance</th>
                <th className="th">Fees</th>
                <th className="th"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {rows.slice(0, 100).map((s) => (
                <tr key={s.id} className="row-hover">
                  <td className="td">
                    <div className="flex items-center gap-3">
                      <Avatar name={s.name} size="sm" />
                      <div>
                        <div className="font-medium text-ink-900">{s.name}</div>
                        <div className="text-xs text-ink-500">{s.admissionNo}</div>
                      </div>
                    </div>
                  </td>
                  <td className="td">Grade {s.grade}-{s.section}</td>
                  <td className="td font-mono text-xs">{s.rollNo}</td>
                  <td className="td">
                    <div className="text-ink-800">{s.parentName}</div>
                    <div className="text-xs text-ink-500">{s.parentPhone}</div>
                  </td>
                  <td className="td">
                    <span className={s.attendancePct >= 90 ? 'pill-green' : s.attendancePct >= 75 ? 'pill-amber' : 'pill-rose'}>{s.attendancePct}%</span>
                  </td>
                  <td className="td">
                    <span className={s.feeStatus === 'paid' ? 'pill-green' : s.feeStatus === 'pending' ? 'pill-amber' : 'pill-rose'}>{s.feeStatus}</span>
                  </td>
                  <td className="td">
                    <Link to={`/students/${s.id}`} className="text-brand-700 hover:underline text-sm">View</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {rows.length > 100 && <div className="px-4 py-3 text-xs text-ink-500 border-t border-ink-100">Showing first 100 of {rows.length}. Use filters to narrow down.</div>}
      </div>
    </>
  );
}
