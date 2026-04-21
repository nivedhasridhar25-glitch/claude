import { useParams, Link } from 'react-router-dom';
import { useState } from 'react';
import { useStore } from '../store/store.jsx';
import PageHeader from '../components/PageHeader.jsx';
import Avatar from '../components/Avatar.jsx';
import { dateShort, inr } from '../lib/format.js';

export default function StudentDetail({ studentId, embedded = false }) {
  const params = useParams();
  const id = studentId || params.id;
  const { data } = useStore();
  const s = data.students.find((x) => x.id === id);
  const [tab, setTab] = useState('overview');
  if (!s) return <p>Student not found.</p>;

  const report = data.reportCards.find((r) => r.studentId === s.id);
  const invoice = data.feeCollections.find((f) => f.studentId === s.id);
  const classKey = `${s.grade}-${s.section}`;
  const classTeacher = data.teachers.find((t) => t.classTeacherOf === classKey);

  const tabs = [
    { key: 'overview', label: 'Overview' },
    { key: 'report', label: 'Report Card' },
    { key: 'attendance', label: 'Attendance' },
    { key: 'fees', label: 'Fees' },
  ];

  return (
    <>
      {!embedded && <div className="mb-3 text-sm"><Link to="/students" className="text-brand-700 hover:underline">← Students</Link></div>}
      <PageHeader
        title={s.name}
        subtitle={`Grade ${s.grade}-${s.section} · Roll ${s.rollNo} · ${s.admissionNo}`}
        actions={embedded ? null : <><button className="btn-secondary">Print</button><button className="btn-primary">Edit</button></>}
      />

      <div className="card p-5 mb-5 flex items-center gap-4">
        <Avatar name={s.name} size="lg" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 flex-1">
          <Field label="Date of birth" value={dateShort(s.dob)} />
          <Field label="Gender" value={s.gender === 'M' ? 'Male' : 'Female'} />
          <Field label="Blood group" value={s.bloodGroup} />
          <Field label="Class teacher" value={classTeacher?.name || '—'} />
          <Field label="Parent" value={s.parentName} />
          <Field label="Phone" value={s.parentPhone} />
          <Field label="Email" value={s.parentEmail} />
          <Field label="Address" value={s.address} />
        </div>
      </div>

      <div className="flex gap-1 border-b border-ink-200 mb-5">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2 text-sm font-medium -mb-px border-b-2 ${tab === t.key ? 'border-brand-600 text-brand-700' : 'border-transparent text-ink-500 hover:text-ink-800'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="grid md:grid-cols-2 gap-4">
          <div className="card p-5">
            <h3 className="font-semibold text-ink-900">Academic snapshot</h3>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-ink-500">Attendance</dt><dd className="font-medium">{s.attendancePct}%</dd></div>
              <div className="flex justify-between"><dt className="text-ink-500">Term 1 average</dt><dd className="font-medium">{report ? `${report.avg}% · ${report.overallGrade}` : '—'}</dd></div>
              <div className="flex justify-between"><dt className="text-ink-500">Fee balance</dt><dd className="font-medium">{invoice ? (invoice.balance === 0 ? 'Cleared' : inr(invoice.balance)) : '—'}</dd></div>
            </dl>
          </div>
          <div className="card p-5">
            <h3 className="font-semibold text-ink-900">Class timetable</h3>
            <p className="text-sm text-ink-500">6-day week, 7 periods/day.</p>
            <Link to="/timetable" className="text-sm text-brand-700 hover:underline mt-2 inline-block">Open timetable →</Link>
          </div>
        </div>
      )}

      {tab === 'report' && <ReportCard report={report} student={s} />}

      {tab === 'attendance' && (
        <div className="card p-5">
          <h3 className="font-semibold text-ink-900">Attendance history</h3>
          <p className="text-sm text-ink-500 mt-1">Current term attendance: <span className="font-semibold">{s.attendancePct}%</span></p>
          <div className="mt-4 grid grid-cols-7 gap-1 max-w-xl">
            {Array.from({ length: 60 }).map((_, i) => {
              const present = ((i * 7 + s.id.charCodeAt(4)) % 10) > 0;
              return <div key={i} className={`aspect-square rounded ${present ? 'bg-emerald-400' : 'bg-rose-300'}`} title={present ? 'Present' : 'Absent'} />;
            })}
          </div>
          <div className="mt-3 flex gap-4 text-xs text-ink-500">
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-emerald-400" />Present</span>
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-rose-300" />Absent</span>
          </div>
        </div>
      )}

      {tab === 'fees' && invoice && (
        <div className="card p-5">
          <h3 className="font-semibold text-ink-900">Fee ledger</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-3 text-sm">
            <Field label="Invoice" value={invoice.id} />
            <Field label="Total" value={inr(invoice.total)} />
            <Field label="Paid" value={inr(invoice.paid)} />
            <Field label="Balance" value={inr(invoice.balance)} />
            <Field label="Due date" value={dateShort(invoice.dueDate)} />
            <Field label="Last payment" value={dateShort(invoice.lastPaymentOn)} />
            <Field label="Status" value={invoice.status} />
          </div>
        </div>
      )}
    </>
  );
}

function Field({ label, value }) {
  return (
    <div>
      <div className="text-[11px] uppercase tracking-wide text-ink-500">{label}</div>
      <div className="text-sm text-ink-800 mt-0.5">{value}</div>
    </div>
  );
}

function ReportCard({ report, student }) {
  if (!report) {
    return <div className="card p-5 text-sm text-ink-500">Report card not yet published for this term.</div>;
  }
  return (
    <div className="card p-0 overflow-hidden">
      <div className="bg-brand-700 text-white p-5 flex items-center justify-between">
        <div>
          <div className="text-xs uppercase tracking-wider text-brand-200">Tharan Pillai Public School</div>
          <div className="text-lg font-semibold">Progress Report · {report.term}</div>
        </div>
        <div className="text-right text-sm">
          <div>{student.name}</div>
          <div className="text-brand-200">Grade {student.grade}-{student.section} · Roll {student.rollNo}</div>
        </div>
      </div>
      <table className="w-full">
        <thead className="bg-ink-50">
          <tr>
            <th className="th">Subject</th>
            <th className="th">Unit Test</th>
            <th className="th">Mid Term</th>
            <th className="th">Final</th>
            <th className="th">Total</th>
            <th className="th">Grade</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-ink-100">
          {report.marks.map((m) => (
            <tr key={m.subject}>
              <td className="td font-medium">{m.subject}</td>
              <td className="td">{m.unitTest1}/20</td>
              <td className="td">{m.midTerm}/40</td>
              <td className="td">{m.finalExam}/100</td>
              <td className="td">{m.total}</td>
              <td className="td"><span className="pill-blue">{m.grade}</span></td>
            </tr>
          ))}
        </tbody>
        <tfoot className="bg-ink-50">
          <tr>
            <td className="td font-semibold">Overall</td>
            <td className="td" colSpan="2"></td>
            <td className="td"></td>
            <td className="td font-semibold">{report.avg}%</td>
            <td className="td"><span className="pill-green">{report.overallGrade}</span></td>
          </tr>
        </tfoot>
      </table>
      <div className="p-5 border-t border-ink-100 text-sm space-y-2">
        <div><span className="text-ink-500">Attendance: </span><span className="font-medium">{report.attendance}%</span></div>
        <div><span className="text-ink-500">Remarks: </span>{report.remarks}</div>
        <div className="text-xs text-ink-500 pt-2">Class teacher: {report.classTeacher}</div>
      </div>
    </div>
  );
}
