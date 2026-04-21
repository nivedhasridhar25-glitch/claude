import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store/store.jsx';
import { ROLES } from '../lib/roles.js';

const ROLE_DEMOS = {
  it:        { userId: 'IT-ADMIN', hint: 'Full system access · user mgmt' },
  principal: { userId: 'PRIN-01',  hint: 'School-wide oversight' },
  teacher:   { userId: 'TCH-003',  hint: 'Ramesh Iyer · Class teacher 5-A' },
  parent:    { userId: 'PAR-0012', hint: 'Parent of Aarav R. · Grade 3-A' },
  student:   { userId: 'STU-0012', hint: 'Grade 3-A student' },
};

export default function Login() {
  const { login, data } = useStore();
  const [role, setRole] = useState('principal');
  const [userId, setUserId] = useState(ROLE_DEMOS.principal.userId);
  const navigate = useNavigate();

  const onSelectRole = (r) => {
    setRole(r);
    setUserId(ROLE_DEMOS[r].userId);
  };

  const submit = (e) => {
    e.preventDefault();
    login(role, userId);
    navigate('/');
  };

  return (
    <div className="min-h-full bg-gradient-to-br from-brand-900 via-brand-700 to-brand-500 flex items-center justify-center p-4">
      <div className="w-full max-w-5xl grid md:grid-cols-2 gap-0 card overflow-hidden">
        <div className="hidden md:flex flex-col justify-between p-8 bg-ink-900 text-ink-100">
          <div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-brand-500 flex items-center justify-center font-bold text-lg">T</div>
              <div>
                <div className="font-semibold">TPPS Connect</div>
                <div className="text-xs text-ink-400">Tharan Pillai Public School</div>
              </div>
            </div>
            <h2 className="mt-10 text-2xl font-semibold leading-tight">One platform for the whole school community.</h2>
            <p className="mt-3 text-sm text-ink-300 max-w-sm">
              Built for mid-sized schools — connecting the Principal's office, teachers, parents and students with the information each of them needs.
            </p>
            <ul className="mt-8 space-y-2 text-sm text-ink-200">
              <li>• Student profiles & report cards</li>
              <li>• Timetable, curriculum & worksheets</li>
              <li>• Admissions pipeline</li>
              <li>• Fee collection & reminders</li>
              <li>• School-wide broadcasts</li>
            </ul>
          </div>
          <div className="text-[11px] text-ink-500">
            {data.students.length} students · {data.teachers.length} faculty · 2025-26 academic year
          </div>
        </div>
        <form onSubmit={submit} className="p-8 bg-white">
          <h1 className="text-xl font-semibold text-ink-900">Sign in</h1>
          <p className="text-sm text-ink-500 mt-1">Choose your role to enter the demo portal.</p>

          <label className="label mt-6">Role</label>
          <div className="grid grid-cols-2 gap-2">
            {Object.entries(ROLES).map(([key, v]) => (
              <button
                key={key}
                type="button"
                onClick={() => onSelectRole(key)}
                className={`text-left rounded-lg border px-3 py-2 text-sm transition ${
                  role === key ? 'border-brand-500 ring-2 ring-brand-200 bg-brand-50' : 'border-ink-200 hover:border-ink-300'
                }`}
              >
                <div className={`inline-block w-2 h-2 rounded-full ${v.color} mr-2 align-middle`} />
                <span className="font-medium">{v.label}</span>
              </button>
            ))}
          </div>

          <label className="label mt-4">User ID</label>
          <input className="input" value={userId} onChange={(e) => setUserId(e.target.value)} />
          <p className="text-xs text-ink-500 mt-1">{ROLE_DEMOS[role].hint}</p>

          <label className="label mt-4">Password</label>
          <input className="input" type="password" defaultValue="demo" />

          <button type="submit" className="btn-primary w-full mt-6">Sign in</button>
          <p className="text-xs text-ink-400 mt-4 text-center">
            This is a demo. Any password works. Data is stored locally in your browser.
          </p>
        </form>
      </div>
    </div>
  );
}
