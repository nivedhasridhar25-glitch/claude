import { useMemo, useState } from 'react';
import { useStore } from '../store/store.jsx';
import PageHeader from '../components/PageHeader.jsx';
import StatCard from '../components/StatCard.jsx';
import Icon from '../components/Icon.jsx';
import Modal from '../components/Modal.jsx';
import { dateShort } from '../lib/format.js';

const STAGES = ['new', 'screening', 'interview', 'offered', 'enrolled', 'rejected'];
const STAGE_LABEL = { new: 'New', screening: 'Screening', interview: 'Interview', offered: 'Offer sent', enrolled: 'Enrolled', rejected: 'Rejected' };

export default function Admissions() {
  const { data, updateAdmission, addAdmission } = useStore();
  const [view, setView] = useState('board');
  const [stageFilter, setStageFilter] = useState('all');
  const [gradeFilter, setGradeFilter] = useState('all');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);

  const filtered = useMemo(() => {
    const n = q.trim().toLowerCase();
    return data.admissions.filter((a) => {
      if (stageFilter !== 'all' && a.status !== stageFilter) return false;
      if (gradeFilter !== 'all' && a.gradeApplied !== gradeFilter) return false;
      if (!n) return true;
      return a.applicantName.toLowerCase().includes(n) || a.parentName.toLowerCase().includes(n) || a.phone.includes(n) || a.id.toLowerCase().includes(n);
    });
  }, [data.admissions, stageFilter, gradeFilter, q]);

  const counts = STAGES.reduce((acc, s) => { acc[s] = data.admissions.filter((a) => a.status === s).length; return acc; }, {});

  return (
    <>
      <PageHeader
        title="Admissions"
        subtitle="Manage the applications pipeline for 2026-27 intake"
        actions={<button className="btn-primary" onClick={() => setOpen(true)}><Icon name="plus" className="w-4 h-4" />New application</button>}
      />
      <div className="grid grid-cols-2 md:grid-cols-6 gap-3 mb-5">
        {STAGES.map((s) => (
          <button
            key={s}
            onClick={() => setStageFilter(s === stageFilter ? 'all' : s)}
            className={`card p-3 text-left ${stageFilter === s ? 'ring-2 ring-brand-400' : ''}`}
          >
            <div className="text-[11px] uppercase tracking-wide text-ink-500">{STAGE_LABEL[s]}</div>
            <div className="mt-1 text-xl font-semibold">{counts[s]}</div>
          </button>
        ))}
      </div>

      <div className="card p-4 mb-3 flex flex-wrap gap-3 items-end">
        <div className="flex-1 min-w-60">
          <label className="label">Search</label>
          <div className="relative">
            <Icon name="search" className="w-4 h-4 absolute left-3 top-2.5 text-ink-400" />
            <input className="input pl-9" placeholder="Applicant, parent, phone" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        </div>
        <div>
          <label className="label">Grade</label>
          <select className="input" value={gradeFilter} onChange={(e) => setGradeFilter(e.target.value)}>
            <option value="all">All</option>
            {data.grades.map((g) => <option key={g}>{g}</option>)}
          </select>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setView('board')} className={`px-3 py-2 text-sm rounded-lg ${view === 'board' ? 'bg-brand-600 text-white' : 'bg-white ring-1 ring-ink-200'}`}>Kanban</button>
          <button onClick={() => setView('list')} className={`px-3 py-2 text-sm rounded-lg ${view === 'list' ? 'bg-brand-600 text-white' : 'bg-white ring-1 ring-ink-200'}`}>List</button>
        </div>
        {(stageFilter !== 'all' || gradeFilter !== 'all' || q) && (
          <button onClick={() => { setStageFilter('all'); setGradeFilter('all'); setQ(''); }} className="text-sm text-brand-700 hover:underline">Clear</button>
        )}
      </div>

      {view === 'board' ? (
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
          {STAGES.map((s) => (
            <div key={s} className="bg-ink-100/60 rounded-xl p-2">
              <div className="flex items-center justify-between px-2 py-1 text-xs font-semibold uppercase tracking-wide text-ink-600">
                <span>{STAGE_LABEL[s]}</span>
                <span className="text-ink-400">{counts[s]}</span>
              </div>
              <div className="space-y-2 mt-1">
                {filtered.filter((a) => a.status === s).slice(0, 8).map((a) => (
                  <div key={a.id} className="card p-3">
                    <div className="font-medium text-sm">{a.applicantName}</div>
                    <div className="text-xs text-ink-500">Grade {a.gradeApplied} · {dateShort(a.appliedOn)}</div>
                    <div className="text-xs text-ink-500 mt-1">{a.parentName} · {a.phone}</div>
                    {a.score != null && <div className="mt-1 text-xs">Score: <span className="font-medium">{a.score}/100</span></div>}
                    <StageActions adm={a} onChange={(next) => updateAdmission(a.id, { status: next })} />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead className="bg-ink-50">
              <tr>
                <th className="th">Applicant</th>
                <th className="th">Grade</th>
                <th className="th">Parent</th>
                <th className="th">Applied</th>
                <th className="th">Score</th>
                <th className="th">Stage</th>
                <th className="th"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {filtered.map((a) => (
                <tr key={a.id} className="row-hover">
                  <td className="td font-medium">{a.applicantName}</td>
                  <td className="td">Grade {a.gradeApplied}</td>
                  <td className="td"><div>{a.parentName}</div><div className="text-xs text-ink-500">{a.phone}</div></td>
                  <td className="td">{dateShort(a.appliedOn)}</td>
                  <td className="td">{a.score ?? '—'}</td>
                  <td className="td">
                    <span className={
                      a.status === 'enrolled' ? 'pill-green' :
                      a.status === 'rejected' ? 'pill-rose' :
                      a.status === 'offered' ? 'pill-amber' : 'pill-blue'
                    }>{STAGE_LABEL[a.status]}</span>
                  </td>
                  <td className="td">
                    <select
                      className="input py-1 text-xs"
                      value={a.status}
                      onChange={(e) => updateAdmission(a.id, { status: e.target.value })}
                    >
                      {STAGES.map((s) => <option key={s} value={s}>{STAGE_LABEL[s]}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <NewAppModal
        open={open}
        onClose={() => setOpen(false)}
        onSubmit={(p) => { addAdmission(p); setOpen(false); }}
        grades={data.grades}
      />
    </>
  );
}

function StageActions({ adm, onChange }) {
  const idx = STAGES.indexOf(adm.status);
  const canAdvance = idx >= 0 && idx < 4;
  return (
    <div className="mt-2 flex gap-1">
      {canAdvance && (
        <button className="btn-ghost text-[11px] px-2 py-1" onClick={() => onChange(STAGES[idx + 1])}>
          Advance →
        </button>
      )}
      {adm.status !== 'rejected' && adm.status !== 'enrolled' && (
        <button className="btn-ghost text-[11px] px-2 py-1 text-rose-600" onClick={() => onChange('rejected')}>
          Reject
        </button>
      )}
    </div>
  );
}

function NewAppModal({ open, onClose, onSubmit, grades }) {
  const [name, setName] = useState('');
  const [gradeApplied, setGradeApplied] = useState('1');
  const [parentName, setParentName] = useState('');
  const [phone, setPhone] = useState('');
  return (
    <Modal open={open} onClose={onClose} title="New admission application" footer={
      <>
        <button className="btn-secondary" onClick={onClose}>Cancel</button>
        <button className="btn-primary" disabled={!name || !parentName} onClick={() => onSubmit({ applicantName: name, gradeApplied, parentName, phone, notes: '' })}>Save</button>
      </>
    }>
      <div className="space-y-3">
        <div><label className="label">Applicant name</label><input className="input" value={name} onChange={(e) => setName(e.target.value)} /></div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className="label">Grade applied</label><select className="input" value={gradeApplied} onChange={(e) => setGradeApplied(e.target.value)}>{grades.map((g) => <option key={g}>{g}</option>)}</select></div>
          <div><label className="label">Phone</label><input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 9..." /></div>
        </div>
        <div><label className="label">Parent / Guardian</label><input className="input" value={parentName} onChange={(e) => setParentName(e.target.value)} /></div>
      </div>
    </Modal>
  );
}
