import { useMemo, useState } from 'react';
import { useStore } from '../store/store.jsx';
import PageHeader from '../components/PageHeader.jsx';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const PERIOD_TIMES = [
  '08:00 - 08:45', '08:45 - 09:30', '09:45 - 10:30', '10:30 - 11:15',
  '12:00 - 12:45', '12:45 - 01:30', '01:30 - 02:15',
];

export default function Timetable() {
  const { data, session } = useStore();
  const keys = Object.keys(data.timetable);
  const initial = useMemo(() => {
    if (session.role === 'student') return `${session.meta.grade}-${session.meta.section}`;
    if (session.role === 'parent') {
      const c = data.students.find((s) => s.id === session.meta.childId);
      return `${c.grade}-${c.section}`;
    }
    if (session.role === 'teacher' && session.meta.classTeacherOf) return session.meta.classTeacherOf;
    return keys[0];
  }, [session, data, keys]);
  const [classKey, setClassKey] = useState(initial);
  const lockSelector = ['student', 'parent'].includes(session.role);
  const grid = data.timetable[classKey] || [];

  return (
    <>
      <PageHeader
        title="Timetable"
        subtitle={`Class ${classKey} · ${DAYS.length}-day week · 7 periods/day`}
        actions={!lockSelector && (
          <select className="input" value={classKey} onChange={(e) => setClassKey(e.target.value)}>
            {keys.map((k) => <option key={k} value={k}>Grade {k}</option>)}
          </select>
        )}
      />
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-ink-50">
              <tr>
                <th className="th">Period</th>
                {DAYS.map((d) => <th key={d} className="th">{d}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {Array.from({ length: 7 }).map((_, p) => {
                const isBreak = p === 3; // lunch after period 4? We'll show break before 5th
                return (
                  <tr key={p}>
                    <td className="td align-top w-36">
                      <div className="font-medium">Period {p + 1}</div>
                      <div className="text-xs text-ink-500">{PERIOD_TIMES[p]}</div>
                    </td>
                    {DAYS.map((d, di) => {
                      const cell = grid[di]?.[p];
                      if (!cell) return <td key={d} className="td text-ink-400">—</td>;
                      return (
                        <td key={d} className="td">
                          <div className="rounded-md bg-brand-50 ring-1 ring-brand-100 px-2.5 py-1.5">
                            <div className="font-medium text-brand-800">{cell.subject}</div>
                            <div className="text-[11px] text-ink-500">{cell.teacherName}</div>
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      <p className="text-xs text-ink-500 mt-3">Short break after period 2 (09:30 - 09:45). Lunch break after period 4 (11:15 - 12:00).</p>
    </>
  );
}
