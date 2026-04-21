import { Link } from 'react-router-dom';
import { useStore } from '../store/store.jsx';
import PageHeader from '../components/PageHeader.jsx';
import StatCard from '../components/StatCard.jsx';
import { inr, dateShort, relativeDays } from '../lib/format.js';

export default function Dashboard() {
  const { session } = useStore();
  const role = session.role;
  const map = { it: ITDash, principal: PrincipalDash, teacher: TeacherDash, parent: ParentDash, student: StudentDash };
  const C = map[role];
  return <C />;
}

function ITDash() {
  const { data } = useStore();
  const userCount = data.teachers.length + data.students.length;
  const parents = data.students.length;
  return (
    <>
      <PageHeader title="IT Operations" subtitle="System-wide health and access management" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard label="Active users" value={userCount + parents} hint="Students + parents + teachers" />
        <StatCard label="Students enrolled" value={data.students.length} />
        <StatCard label="Faculty" value={data.teachers.length} />
        <StatCard label="Pending admissions" value={data.admissions.filter((a) => ['new', 'screening', 'interview'].includes(a.status)).length} />
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <div className="card p-5">
          <h3 className="font-semibold text-ink-900">Quick actions</h3>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Link to="/admin/users" className="btn-secondary">Manage users</Link>
            <Link to="/broadcasts" className="btn-secondary">Post broadcast</Link>
            <Link to="/students" className="btn-secondary">Student records</Link>
            <Link to="/fees" className="btn-secondary">Fee dashboard</Link>
          </div>
        </div>
        <div className="card p-5">
          <h3 className="font-semibold text-ink-900">System status</h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li className="flex justify-between"><span className="text-ink-600">Student information system</span><span className="pill-green">Operational</span></li>
            <li className="flex justify-between"><span className="text-ink-600">Payment gateway</span><span className="pill-green">Operational</span></li>
            <li className="flex justify-between"><span className="text-ink-600">SMS / Email broadcast</span><span className="pill-green">Operational</span></li>
            <li className="flex justify-between"><span className="text-ink-600">Last backup</span><span className="text-ink-800">Today · 02:00 AM</span></li>
          </ul>
        </div>
      </div>
    </>
  );
}

function PrincipalDash() {
  const { data } = useStore();
  const totalFees = data.feeCollections.reduce((a, b) => a + b.total, 0);
  const collected = data.feeCollections.reduce((a, b) => a + b.paid, 0);
  const pctCollected = Math.round((collected / totalFees) * 100);
  const overdue = data.feeCollections.filter((f) => f.status === 'overdue').length;
  const admAppliedMonth = data.admissions.length;
  const admEnrolled = data.admissions.filter((a) => a.status === 'enrolled').length;
  const avgAttendance = Math.round(data.students.reduce((a, b) => a + b.attendancePct, 0) / data.students.length);

  return (
    <>
      <PageHeader title="School overview" subtitle="Academic year 2025-26 · Term 1" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard label="Students" value={data.students.length} hint={`Avg attendance ${avgAttendance}%`} tone={avgAttendance >= 90 ? 'good' : 'warn'} />
        <StatCard label="Faculty" value={data.teachers.length} />
        <StatCard label="Fee collection" value={`${pctCollected}%`} hint={`${inr(collected)} of ${inr(totalFees)}`} tone={pctCollected >= 80 ? 'good' : 'warn'} />
        <StatCard label="Overdue invoices" value={overdue} tone={overdue > 0 ? 'bad' : 'good'} />
      </div>
      <div className="grid md:grid-cols-3 gap-4">
        <div className="card p-5 md:col-span-2">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-ink-900">Admissions pipeline</h3>
            <Link to="/admissions" className="text-sm text-brand-700 hover:underline">View all →</Link>
          </div>
          <div className="mt-4 grid grid-cols-6 gap-3">
            {['new', 'screening', 'interview', 'offered', 'enrolled', 'rejected'].map((s) => {
              const n = data.admissions.filter((a) => a.status === s).length;
              return (
                <div key={s} className="rounded-lg bg-ink-50 p-3">
                  <div className="text-[11px] uppercase tracking-wide text-ink-500">{s}</div>
                  <div className="text-xl font-semibold mt-1">{n}</div>
                </div>
              );
            })}
          </div>
          <div className="mt-3 text-xs text-ink-500">Applied this cycle: {admAppliedMonth} · Enrolled: {admEnrolled}</div>
        </div>
        <div className="card p-5">
          <h3 className="font-semibold text-ink-900">Recent broadcasts</h3>
          <ul className="mt-3 space-y-3">
            {data.broadcasts.slice(0, 4).map((b) => (
              <li key={b.id} className="text-sm">
                <div className="font-medium text-ink-800">{b.title}</div>
                <div className="text-xs text-ink-500">{dateShort(b.postedOn)} · {b.postedBy}</div>
              </li>
            ))}
          </ul>
          <Link to="/broadcasts" className="text-sm text-brand-700 hover:underline mt-3 inline-block">Go to broadcasts →</Link>
        </div>
      </div>
    </>
  );
}

function TeacherDash() {
  const { data, session } = useStore();
  const teacher = data.teachers.find((t) => t.id === session.meta?.teacherId) || data.teachers[0];
  const myTodos = data.todos.filter((t) => t.teacherId === teacher.id);
  const myWorksheets = data.worksheets.filter((w) => w.teacherId === teacher.id);
  const classKey = teacher.classTeacherOf;
  const myClass = classKey ? data.students.filter((s) => `${s.grade}-${s.section}` === classKey) : [];
  const today = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][(new Date().getDay() + 6) % 7];
  const todayIdx = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(today);

  const todayPeriods = [];
  Object.entries(data.timetable).forEach(([key, grid]) => {
    if (todayIdx < 0) return;
    (grid[todayIdx] || []).forEach((p, idx) => {
      if (p.teacherId === teacher.id) todayPeriods.push({ class: key, period: idx + 1, ...p });
    });
  });

  return (
    <>
      <PageHeader title={`Good day, ${teacher.name.split(' ').slice(-2).join(' ')}`} subtitle={`${teacher.subjects.join(' · ')}${classKey ? ` · Class Teacher ${classKey}` : ''}`} />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard label="Today's periods" value={todayPeriods.length} hint={today} />
        <StatCard label="Open to-dos" value={myTodos.filter((t) => t.status !== 'done').length} tone="warn" />
        <StatCard label="Worksheets assigned" value={myWorksheets.length} />
        <StatCard label="Class strength" value={myClass.length || '—'} hint={classKey || 'No homeroom'} />
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-ink-900">Today's schedule</h3>
            <Link to="/timetable" className="text-sm text-brand-700 hover:underline">Full timetable →</Link>
          </div>
          {todayPeriods.length === 0 ? (
            <p className="text-sm text-ink-500 mt-3">No periods scheduled for {today}.</p>
          ) : (
            <ul className="mt-3 divide-y divide-ink-100">
              {todayPeriods.map((p, i) => (
                <li key={i} className="py-2 flex items-center justify-between text-sm">
                  <div>
                    <div className="font-medium text-ink-800">Period {p.period} · {p.subject}</div>
                    <div className="text-xs text-ink-500">Class {p.class}</div>
                  </div>
                  <span className="pill-blue">{p.class}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-ink-900">Action items</h3>
            <Link to="/todos" className="text-sm text-brand-700 hover:underline">Manage →</Link>
          </div>
          <ul className="mt-3 divide-y divide-ink-100">
            {myTodos.slice(0, 5).map((t) => (
              <li key={t.id} className="py-2 flex items-center justify-between text-sm">
                <div>
                  <div className="font-medium text-ink-800">{t.title}</div>
                  <div className="text-xs text-ink-500">Due {relativeDays(t.due)}</div>
                </div>
                <span className={t.status === 'done' ? 'pill-green' : t.status === 'in_progress' ? 'pill-amber' : 'pill-gray'}>{t.status.replace('_', ' ')}</span>
              </li>
            ))}
            {myTodos.length === 0 && <li className="py-3 text-sm text-ink-500">All caught up.</li>}
          </ul>
        </div>
      </div>
    </>
  );
}

function ParentDash() {
  const { data, session } = useStore();
  const child = data.students.find((s) => s.id === session.meta?.childId) || data.students[0];
  const invoice = data.feeCollections.find((f) => f.studentId === child.id);
  const report = data.reportCards.find((r) => r.studentId === child.id);

  return (
    <>
      <PageHeader title={`Welcome, ${session.name.split(' ').slice(-2).join(' ')}`} subtitle={`Parent of ${child.name} · Grade ${child.grade}-${child.section}`} />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard label="Attendance" value={`${child.attendancePct}%`} tone={child.attendancePct >= 90 ? 'good' : 'warn'} />
        <StatCard label="Term 1 average" value={report ? `${report.avg}%` : '—'} hint={report ? `Grade ${report.overallGrade}` : ''} />
        <StatCard label="Fee balance" value={invoice ? (invoice.balance === 0 ? 'Cleared' : `₹${invoice.balance.toLocaleString('en-IN')}`) : '—'} tone={invoice?.balance === 0 ? 'good' : 'warn'} />
        <StatCard label="Roll no." value={child.rollNo} />
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <div className="card p-5">
          <h3 className="font-semibold text-ink-900">Latest from school</h3>
          <ul className="mt-3 space-y-3">
            {data.broadcasts.slice(0, 4).map((b) => (
              <li key={b.id} className="text-sm">
                <div className="flex items-center gap-2">
                  <span className={
                    b.type === 'event' ? 'pill-blue' : b.type === 'news' ? 'pill-green' : 'pill-amber'
                  }>{b.type}</span>
                  <div className="font-medium text-ink-800">{b.title}</div>
                </div>
                <div className="text-xs text-ink-500 mt-0.5">{dateShort(b.postedOn)} · {b.postedBy}</div>
              </li>
            ))}
          </ul>
          <Link to="/broadcasts" className="text-sm text-brand-700 hover:underline mt-3 inline-block">All updates →</Link>
        </div>
        <div className="card p-5">
          <h3 className="font-semibold text-ink-900">Quick links</h3>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Link to="/my-child" className="btn-secondary">Child profile</Link>
            <Link to="/timetable" className="btn-secondary">Timetable</Link>
            <Link to="/fees" className="btn-secondary">Fees & payments</Link>
            <Link to="/worksheets" className="btn-secondary">Homework</Link>
          </div>
        </div>
      </div>
    </>
  );
}

function StudentDash() {
  const { data, session } = useStore();
  const student = data.students.find((s) => s.id === session.meta?.studentId) || data.students[0];
  const classKey = `${student.grade}-${student.section}`;
  const today = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][(new Date().getDay() + 6) % 7];
  const todayIdx = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(today);
  const todayGrid = todayIdx >= 0 ? data.timetable[classKey]?.[todayIdx] || [] : [];
  const myWorksheets = data.worksheets.filter((w) => w.assignedTo === classKey);
  const report = data.reportCards.find((r) => r.studentId === student.id);

  return (
    <>
      <PageHeader title={`Hi, ${student.name.split(' ')[0]}`} subtitle={`Grade ${student.grade}-${student.section} · Roll ${student.rollNo}`} />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard label="Attendance" value={`${student.attendancePct}%`} tone={student.attendancePct >= 90 ? 'good' : 'warn'} />
        <StatCard label="Term 1 average" value={report ? `${report.avg}%` : '—'} hint={report ? `Grade ${report.overallGrade}` : ''} />
        <StatCard label="Periods today" value={todayGrid.length} hint={today} />
        <StatCard label="Pending worksheets" value={myWorksheets.length} />
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <div className="card p-5">
          <h3 className="font-semibold text-ink-900">Today ({today})</h3>
          {todayGrid.length === 0 ? (
            <p className="text-sm text-ink-500 mt-2">Holiday / No classes.</p>
          ) : (
            <ul className="mt-3 divide-y divide-ink-100">
              {todayGrid.map((p, i) => (
                <li key={i} className="py-2 flex items-center justify-between text-sm">
                  <div>
                    <div className="font-medium text-ink-800">Period {i + 1} · {p.subject}</div>
                    <div className="text-xs text-ink-500">{p.teacherName}</div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="card p-5">
          <h3 className="font-semibold text-ink-900">Worksheets & homework</h3>
          <ul className="mt-3 divide-y divide-ink-100">
            {myWorksheets.map((w) => (
              <li key={w.id} className="py-2 text-sm">
                <div className="font-medium text-ink-800">{w.title}</div>
                <div className="text-xs text-ink-500">Due {dateShort(w.dueDate)} · {w.attachments} file(s)</div>
              </li>
            ))}
            {myWorksheets.length === 0 && <li className="py-3 text-sm text-ink-500">No open worksheets.</li>}
          </ul>
        </div>
      </div>
    </>
  );
}
