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
  const [subject, setSubject] = useState('all');
  const [grade, setGrade] = useState('all');
  const [status, setStatus] = useState('all');

  const canCreate = ['teacher', 'principal', 'it'].includes(session.role);

  const rows = useMemo(() => {
    let list = data.worksheets;
    if (session.role === 'teacher') list = list.filter((w) => w.teacherId === session.meta.teacherId);
    if (session.role === 'student') list = list.filter((w) => w.assignedTo === `${session.meta.grade}-${session.meta.section}`);
    if (session.role === 'parent') {
      const child = data.students.find((s) => s.id === session.meta.childId);
      list = list.filter((w) => w.assignedTo === `${child.grade}-${child.section}`);
    }
    if (subject !== 'all') list = list.filter((w) => w.subject === subject);
    if (grade !== 'all') list = list.filter((w) => w.grade === grade);
    if (status !== 'all') {
      const now = new Date();
      list = list.filter((w) => status === 'overdue' ? new Date(w.dueDate) < now : new Date(w.dueDate) >= now);
    }
    const n = q.trim().toLowerCase();
    if (n) list = list.filter((w) => w.title.toLowerCase().includes(n) || w.subject.toLowerCase().includes(n) || w.assignedTo.toLowerCase().includes(n));
    return list;
  }, [data.worksheets, data.students, session, q, subject, grade, status]);

  const allSubjects = useMemo(() => Array.from(new Set(data.worksheets.map((w) => w.subject))).sort(), [data.worksheets]);

  return (
    <>
      <PageHeader
        title="Worksheets"
        subtitle={session.role === 'student' || session.role === 'parent' ? 'Homework and class resources' : 'Classroom worksheets assigned to students'}
        actions={canCreate && <button className="btn-primary" onClick={() => setOpen(true)}><Icon name="plus" className="w-4 h-4" />Assign worksheet</button>}
      />
      <div className="card p-4 mb-4 flex flex-wrap gap-3 items-end">
        <div className="flex-1 min-w-56">
          <label className="label">Search</label>
          <div className="relative">
            <Icon name="search" className="w-4 h-4 absolute left-3 top-2.5 text-ink-400" />
            <input className="input pl-9" placeholder="Title, subject, class" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        </div>
        <div>
          <label className="label">Subject</label>
          <select className="input" value={subject} onChange={(e) => setSubject(e.target.value)}>
            <option value="all">All</option>
            {allSubjects.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Grade</label>
          <select className="input" value={grade} onChange={(e) => setGrade(e.target.value)}>
            <option value="all">All</option>
            {data.grades.map((g) => <option key={g}>{g}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Status</label>
          <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="all">All</option>
            <option value="open">Open</option>
            <option value="overdue">Overdue</option>
          </select>
        </div>
      </div>

      <div className="mb-2 text-sm text-ink-500">{rows.length} worksheet(s)</div>
      <div className="grid md:grid-cols-2 gap-3">
        {rows.map((w) => {
          const teacher = data.teachers.find((t) => t.id === w.teacherId);
          const files = Array.isArray(w.attachments) ? w.attachments : (typeof w.attachments === 'number' ? Array.from({ length: w.attachments }).map((_, i) => ({ name: `attachment-${i + 1}.pdf`, size: 120 * 1024 })) : []);
          const overdue = new Date(w.dueDate) < new Date();
          return (
            <div key={w.id} className="card p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-medium text-ink-900">{w.title}</div>
                  <div className="text-xs text-ink-500 mt-0.5">{w.subject} · Class {w.assignedTo} · by {teacher?.name || 'Teacher'}</div>
                </div>
                <span className="pill-blue whitespace-nowrap">{files.length} file{files.length !== 1 ? 's' : ''}</span>
              </div>
              {w.instructions && <p className="mt-2 text-sm text-ink-700">{w.instructions}</p>}
              {files.length > 0 && (
                <ul className="mt-3 space-y-1">
                  {files.slice(0, 3).map((f, i) => (
                    <li key={i} className="flex items-center justify-between text-xs bg-ink-50 rounded-md px-2.5 py-1.5">
                      <span className="truncate text-ink-700">📄 {f.name}</span>
                      <span className="text-ink-500 shrink-0 ml-2">{formatSize(f.size)}</span>
                    </li>
                  ))}
                  {files.length > 3 && <li className="text-xs text-ink-500 px-1">+ {files.length - 3} more</li>}
                </ul>
              )}
              <div className="mt-3 flex items-center justify-between text-xs">
                <span className="text-ink-500">Due {dateShort(w.dueDate)}</span>
                <span className={`font-medium ${overdue ? 'text-rose-600' : 'text-emerald-600'}`}>{relativeDays(w.dueDate)}</span>
              </div>
              <div className="mt-3 flex gap-2">
                <button className="btn-secondary text-xs"><Icon name="download" className="w-3.5 h-3.5" />Download all</button>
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
          onSubmit={(payload) => { addWorksheet({ ...payload, teacherId: session.meta.teacherId || 'TCH-001' }); setOpen(false); }}
          data={data}
        />
      )}
    </>
  );
}

function formatSize(bytes = 0) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function NewWorksheet({ open, onClose, onSubmit, data }) {
  const [title, setTitle] = useState('');
  const [grade, setGrade] = useState('5');
  const [section, setSection] = useState('A');
  const [subject, setSubject] = useState('Mathematics');
  const [dueDate, setDueDate] = useState(new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10));
  const [instructions, setInstructions] = useState('');
  const [files, setFiles] = useState([]);

  const onPick = (e) => {
    const picked = Array.from(e.target.files || []).map((f) => ({ name: f.name, size: f.size, type: f.type }));
    setFiles((prev) => [...prev, ...picked]);
    e.target.value = '';
  };
  const removeFile = (i) => setFiles((prev) => prev.filter((_, idx) => idx !== i));

  const reset = () => { setTitle(''); setInstructions(''); setFiles([]); };

  return (
    <Modal
      open={open} onClose={onClose} title="Assign worksheet" width="max-w-xl"
      footer={<>
        <button className="btn-secondary" onClick={onClose}>Cancel</button>
        <button
          className="btn-primary"
          disabled={!title}
          onClick={() => { onSubmit({ title, grade, subject, assignedTo: `${grade}-${section}`, dueDate, instructions, attachments: files }); reset(); }}
        >
          Publish
        </button>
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
        <div>
          <label className="label">Instructions (optional)</label>
          <textarea className="input min-h-20" value={instructions} onChange={(e) => setInstructions(e.target.value)} placeholder="Any special notes for students" />
        </div>
        <div>
          <label className="label">Attachments</label>
          <label className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-ink-200 px-4 py-6 cursor-pointer hover:bg-ink-50">
            <span className="text-sm text-ink-700">Click to upload or drag files here</span>
            <span className="text-xs text-ink-500 mt-1">PDF, images, Word — max 10 MB each</span>
            <input type="file" multiple className="hidden" onChange={onPick} />
          </label>
          {files.length > 0 && (
            <ul className="mt-2 space-y-1">
              {files.map((f, i) => (
                <li key={i} className="flex items-center justify-between text-xs bg-ink-50 rounded-md px-2.5 py-1.5">
                  <span className="truncate text-ink-700">📄 {f.name} · {formatSize(f.size)}</span>
                  <button type="button" onClick={() => removeFile(i)} className="text-rose-600 hover:underline">Remove</button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </Modal>
  );
}
