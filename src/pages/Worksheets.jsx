import { useMemo, useState } from 'react';
import { useStore } from '../store/store.jsx';
import PageHeader from '../components/PageHeader.jsx';
import Icon from '../components/Icon.jsx';
import Modal from '../components/Modal.jsx';
import { dateShort, relativeDays } from '../lib/format.js';

export default function Worksheets() {
  const { data, session, addWorksheet } = useStore();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');

  const canCreate = ['teacher', 'principal', 'it'].includes(session.role);

  const rows = useMemo(() => {
    let list = data.worksheets;
    if (session.role === 'teacher') list = list.filter((w) => w.teacherId === session.meta.teacherId);
    if (session.role === 'student') list = list.filter((w) => w.assignedTo === `${session.meta.grade}-${session.meta.section}`);
    if (session.role === 'parent') {
      const child = data.students.find((s) => s.id === session.meta.childId);
      list = list.filter((w) => w.assignedTo === `${child.grade}-${child.section}`);
    }
    const n = q.trim().toLowerCase();
    if (n) list = list.filter((w) => w.title.toLowerCase().includes(n) || w.subject.toLowerCase().includes(n));
    return list;
  }, [data.worksheets, session, q]);

  return (
    <>
      <PageHeader
        title="Worksheets"
        subtitle={session.role === 'student' || session.role === 'parent' ? 'Homework and class resources' : 'Classroom worksheets assigned to students'}
        actions={canCreate && <button className="btn-primary" onClick={() => setOpen(true)}><Icon name="plus" className="w-4 h-4" />Assign worksheet</button>}
      />
      <div className="card p-4 mb-4">
        <div className="relative">
          <Icon name="search" className="w-4 h-4 absolute left-3 top-2.5 text-ink-400" />
          <input className="input pl-9 max-w-md" placeholder="Search title or subject" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>
      <div className="grid md:grid-cols-2 gap-3">
        {rows.map((w) => {
          const teacher = data.teachers.find((t) => t.id === w.teacherId);
          return (
            <div key={w.id} className="card p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-medium text-ink-900">{w.title}</div>
                  <div className="text-xs text-ink-500 mt-0.5">{w.subject} · {w.assignedTo} · by {teacher?.name}</div>
                </div>
                <span className="pill-blue">{w.attachments} files</span>
              </div>
              <div className="mt-3 flex items-center justify-between text-xs">
                <span className="text-ink-500">Due {dateShort(w.dueDate)}</span>
                <span className={`font-medium ${new Date(w.dueDate) < new Date() ? 'text-rose-600' : 'text-emerald-600'}`}>{relativeDays(w.dueDate)}</span>
              </div>
              <div className="mt-3 flex gap-2">
                <button className="btn-secondary text-xs"><Icon name="download" className="w-3.5 h-3.5" />Download</button>
                {session.role === 'student' && <button className="btn-primary text-xs">Submit</button>}
              </div>
            </div>
          );
        })}
        {rows.length === 0 && <div className="card p-6 text-sm text-ink-500 md:col-span-2">No worksheets match your filters.</div>}
      </div>

      {canCreate && (
        <NewWorksheet
          open={open}
          onClose={() => setOpen(false)}
          onSubmit={(payload) => { addWorksheet({ ...payload, teacherId: session.meta.teacherId || 'TCH-001', attachments: 1 }); setOpen(false); }}
          data={data}
        />
      )}
    </>
  );
}

function NewWorksheet({ open, onClose, onSubmit, data }) {
  const [title, setTitle] = useState('');
  const [grade, setGrade] = useState('5');
  const [section, setSection] = useState('A');
  const [subject, setSubject] = useState('Mathematics');
  const [dueDate, setDueDate] = useState(new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10));
  return (
    <Modal
      open={open} onClose={onClose} title="Assign worksheet"
      footer={<>
        <button className="btn-secondary" onClick={onClose}>Cancel</button>
        <button className="btn-primary" disabled={!title} onClick={() => onSubmit({ title, grade, subject, assignedTo: `${grade}-${section}`, dueDate })}>Publish</button>
      </>}
    >
      <div className="space-y-3">
        <div>
          <label className="label">Title</label>
          <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Algebra practice set 2" />
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="label">Grade</label>
            <select className="input" value={grade} onChange={(e) => setGrade(e.target.value)}>{data.grades.map((g) => <option key={g}>{g}</option>)}</select>
          </div>
          <div>
            <label className="label">Section</label>
            <select className="input" value={section} onChange={(e) => setSection(e.target.value)}>{data.sections.map((s) => <option key={s}>{s}</option>)}</select>
          </div>
          <div>
            <label className="label">Subject</label>
            <select className="input" value={subject} onChange={(e) => setSubject(e.target.value)}>
              {data.seniorSubjects.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
        </div>
        <div>
          <label className="label">Due date</label>
          <input className="input" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        </div>
      </div>
    </Modal>
  );
}
