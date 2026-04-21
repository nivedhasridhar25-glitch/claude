import { useState } from 'react';
import { useStore } from '../store/store.jsx';
import PageHeader from '../components/PageHeader.jsx';
import StatCard from '../components/StatCard.jsx';
import Avatar from '../components/Avatar.jsx';
import { ROLES } from '../lib/roles.js';

export default function AdminUsers() {
  const { data } = useStore();
  const [tab, setTab] = useState('teachers');

  return (
    <>
      <PageHeader title="Users & Access" subtitle="Manage accounts, reset passwords, review access logs" />
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-5">
        <StatCard label="Total students" value={data.students.length} />
        <StatCard label="Total faculty" value={data.teachers.length} />
        <StatCard label="Parent accounts" value={data.students.length} />
        <StatCard label="Admin accounts" value={3} />
        <StatCard label="Failed logins (7d)" value={7} tone="warn" />
      </div>

      <div className="flex gap-2 mb-4">
        {['teachers', 'students', 'roles'].map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-3 py-1.5 text-sm rounded-full ${tab === t ? 'bg-brand-600 text-white' : 'bg-white ring-1 ring-ink-200 text-ink-700'}`}>
            {t[0].toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {tab === 'teachers' && (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead className="bg-ink-50"><tr><th className="th">User</th><th className="th">Email</th><th className="th">Role</th><th className="th">Last login</th><th className="th"></th></tr></thead>
            <tbody className="divide-y divide-ink-100">
              {data.teachers.slice(0, 15).map((t) => (
                <tr key={t.id}>
                  <td className="td"><div className="flex items-center gap-3"><Avatar name={t.name} size="sm" /><div><div className="font-medium">{t.name}</div><div className="text-xs text-ink-500">{t.id}</div></div></div></td>
                  <td className="td">{t.email}</td>
                  <td className="td"><span className="pill-green">Teacher</span></td>
                  <td className="td text-xs text-ink-500">Today · 08:14 AM</td>
                  <td className="td"><button className="text-brand-700 text-sm hover:underline">Reset password</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'students' && (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead className="bg-ink-50"><tr><th className="th">Student</th><th className="th">Class</th><th className="th">Parent email</th><th className="th">Status</th><th className="th"></th></tr></thead>
            <tbody className="divide-y divide-ink-100">
              {data.students.slice(0, 15).map((s) => (
                <tr key={s.id}>
                  <td className="td"><div className="flex items-center gap-3"><Avatar name={s.name} size="sm" /><div><div className="font-medium">{s.name}</div><div className="text-xs text-ink-500">{s.id}</div></div></div></td>
                  <td className="td">{s.grade}-{s.section}</td>
                  <td className="td">{s.parentEmail}</td>
                  <td className="td"><span className="pill-green">Active</span></td>
                  <td className="td"><button className="text-brand-700 text-sm hover:underline">Reset access</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'roles' && (
        <div className="grid md:grid-cols-2 gap-3">
          {Object.entries(ROLES).map(([k, v]) => (
            <div key={k} className="card p-4">
              <div className="flex items-center gap-3">
                <span className={`w-2.5 h-2.5 rounded-full ${v.color}`} />
                <div className="font-semibold">{v.label}</div>
              </div>
              <ul className="mt-2 text-xs text-ink-500 space-y-1">
                {k === 'it' && <><li>Full access to all modules</li><li>User provisioning, password resets</li><li>System settings and audit logs</li></>}
                {k === 'principal' && <><li>Read-only to all academic + finance data</li><li>Approve admissions, post broadcasts</li></>}
                {k === 'teacher' && <><li>Own class roster, attendance, worksheets</li><li>Post broadcasts to their classes</li></>}
                {k === 'parent' && <><li>View own child's records</li><li>Pay fees online</li><li>Receive school broadcasts</li></>}
                {k === 'student' && <><li>View own timetable, report card, homework</li></>}
              </ul>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
