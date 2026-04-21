import { useMemo, useState } from 'react';
import { useStore } from '../store/store.jsx';
import PageHeader from '../components/PageHeader.jsx';
import Icon from '../components/Icon.jsx';
import Modal from '../components/Modal.jsx';
import StatCard from '../components/StatCard.jsx';
import { dateShort } from '../lib/format.js';

const STATUS_PILL = {
  draft: 'pill-gray',
  submitted: 'pill-amber',
  approved: 'pill-green',
  changes_requested: 'pill-rose',
};
const STATUS_LABEL = {
  draft: 'Draft',
  submitted: 'Awaiting approval',
  approved: 'Approved',
  changes_requested: 'Changes requested',
};

export default function QuestionPapers() {
  const { data, session, addQuestionPaper, updateQuestionPaper, submitQuestionPaper, reviewQuestionPaper } = useStore();
  const [tab, setTab] = useState(session.role === 'teacher' ? 'mine' : 'queue');
  const [q, setQ] = useState('');
  const [grade, setGrade] = useState('all');
  const [subject, setSubject] = useState('all');
  const [status, setStatus] = useState('all');
  const [composeOpen, setComposeOpen] = useState(false);
  const [viewing, setViewing] = useState(null);

  const isTeacher = session.role === 'teacher';
  const isReviewer = ['principal', 'it'].includes(session.role);

  const allPapers = data.questionPapers;

  const scoped = useMemo(() => {
    if (tab === 'mine' && isTeacher) return allPapers.filter((p) => p.authorId === session.meta.teacherId);
    if (tab === 'queue') return allPapers.filter((p) => p.status === 'submitted');
    return allPapers;
  }, [tab, allPapers, isTeacher, session]);

  const filtered = useMemo(() => {
    const n = q.trim().toLowerCase();
    return scoped.filter((p) => {
      if (grade !== 'all' && p.grade !== grade) return false;
      if (subject !== 'all' && p.subject !== subject) return false;
      if (status !== 'all' && p.status !== status) return false;
      if (!n) return true;
      return p.title.toLowerCase().includes(n) || p.subject.toLowerCase().includes(n);
    });
  }, [scoped, q, grade, subject, status]);

  const allSubjects = useMemo(() => Array.from(new Set(allPapers.map((p) => p.subject))).sort(), [allPapers]);

  const counts = {
    draft: allPapers.filter((p) => p.status === 'draft').length,
    submitted: allPapers.filter((p) => p.status === 'submitted').length,
    approved: allPapers.filter((p) => p.status === 'approved').length,
    changes_requested: allPapers.filter((p) => p.status === 'changes_requested').length,
  };

  const tabs = [];
  if (isTeacher) tabs.push({ k: 'mine', label: 'My papers' });
  if (isReviewer) tabs.push({ k: 'queue', label: `Approval queue (${counts.submitted})` });
  tabs.push({ k: 'all', label: 'All' });

  const canCreate = isTeacher || isReviewer;

  return (
    <>
      <PageHeader
        title="Question Papers"
        subtitle="Draft exam papers, submit for approval, and track status"
        actions={canCreate && <button className="btn-primary" onClick={() => setComposeOpen(true)}><Icon name="plus" className="w-4 h-4" />New question paper</button>}
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        <StatCard label="Drafts" value={counts.draft} />
        <StatCard label="Awaiting approval" value={counts.submitted} tone={counts.submitted > 0 ? 'warn' : 'default'} />
        <StatCard label="Approved" value={counts.approved} tone="good" />
        <StatCard label="Changes requested" value={counts.changes_requested} tone={counts.changes_requested > 0 ? 'bad' : 'default'} />
      </div>

      <div className="flex gap-1 border-b border-ink-200 mb-4">
        {tabs.map((t) => (
          <button
            key={t.k}
            onClick={() => setTab(t.k)}
            className={`px-4 py-2 text-sm font-medium -mb-px border-b-2 ${tab === t.k ? 'border-brand-600 text-brand-700' : 'border-transparent text-ink-500 hover:text-ink-800'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="card p-4 mb-4 flex flex-wrap gap-3 items-end">
        <div className="flex-1 min-w-56">
          <label className="label">Search</label>
          <div className="relative">
            <Icon name="search" className="w-4 h-4 absolute left-3 top-2.5 text-ink-400" />
            <input className="input pl-9" placeholder="Title or subject" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        </div>
        <div>
          <label className="label">Grade</label>
          <select className="input" value={grade} onChange={(e) => setGrade(e.target.value)}>
            <option value="all">All</option>
            {data.grades.map((g) => <option key={g}>{g}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Subject</label>
          <select className="input" value={subject} onChange={(e) => setSubject(e.target.value)}>
            <option value="all">All</option>
            {allSubjects.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Status</label>
          <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="all">All</option>
            <option value="draft">Draft</option>
            <option value="submitted">Awaiting approval</option>
            <option value="approved">Approved</option>
            <option value="changes_requested">Changes requested</option>
          </select>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-ink-50">
              <tr>
                <th className="th">Paper</th>
                <th className="th">Author</th>
                <th className="th">Exam date</th>
                <th className="th">Duration</th>
                <th className="th">Marks</th>
                <th className="th">Status</th>
                <th className="th"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {filtered.map((p) => {
                const author = data.teachers.find((t) => t.id === p.authorId);
                return (
                  <tr key={p.id} className="row-hover">
                    <td className="td">
                      <div className="font-medium">{p.title}</div>
                      <div className="text-xs text-ink-500">{p.id} · Grade {p.grade} · {p.subject}</div>
                    </td>
                    <td className="td">{author?.name || 'Unknown'}</td>
                    <td className="td">{dateShort(p.examDate)}</td>
                    <td className="td">{p.duration} min</td>
                    <td className="td">{p.totalMarks}</td>
                    <td className="td"><span className={STATUS_PILL[p.status]}>{STATUS_LABEL[p.status]}</span></td>
                    <td className="td">
                      <button className="text-brand-700 hover:underline text-sm" onClick={() => setViewing(p)}>Open</button>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr><td className="td text-ink-500" colSpan={7}>No question papers match these filters.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {canCreate && (
        <ComposeQP
          open={composeOpen}
          onClose={() => setComposeOpen(false)}
          onSubmit={(payload) => {
            addQuestionPaper({ ...payload, authorId: session.meta.teacherId || data.teachers[0].id });
            setComposeOpen(false);
          }}
          data={data}
        />
      )}

      <PaperView
        paper={viewing}
        onClose={() => setViewing(null)}
        session={session}
        teachers={data.teachers}
        onSubmit={() => { submitQuestionPaper(viewing.id); setViewing(null); }}
        onApprove={(comments) => { reviewQuestionPaper(viewing.id, 'approve', comments, session.role === 'principal' ? 'PRIN' : 'IT'); setViewing(null); }}
        onReject={(comments) => { reviewQuestionPaper(viewing.id, 'reject', comments, session.role === 'principal' ? 'PRIN' : 'IT'); setViewing(null); }}
        onRevert={() => { updateQuestionPaper(viewing.id, { status: 'draft' }); setViewing(null); }}
      />
    </>
  );
}

function ComposeQP({ open, onClose, onSubmit, data }) {
  const [title, setTitle] = useState('');
  const [grade, setGrade] = useState('10');
  const [subject, setSubject] = useState('Mathematics');
  const [examDate, setExamDate] = useState(new Date(Date.now() + 21 * 86400000).toISOString().slice(0, 10));
  const [duration, setDuration] = useState(180);
  const [totalMarks, setTotalMarks] = useState(100);
  const [sections, setSections] = useState([
    { title: 'Section A · MCQ', questions: 10, marks: 20 },
    { title: 'Section B · Short answer', questions: 6, marks: 30 },
    { title: 'Section C · Long answer', questions: 5, marks: 50 },
  ]);

  const updateSec = (i, patch) => setSections((xs) => xs.map((s, j) => j === i ? { ...s, ...patch } : s));
  const addSec = () => setSections((xs) => [...xs, { title: `Section ${String.fromCharCode(65 + xs.length)}`, questions: 5, marks: 20 }]);
  const removeSec = (i) => setSections((xs) => xs.filter((_, j) => j !== i));

  const marksSum = sections.reduce((a, b) => a + Number(b.marks || 0), 0);

  const build = () => ({ title, grade, subject, examDate, duration: Number(duration), totalMarks: Number(totalMarks), sections });
  const reset = () => setTitle('');

  return (
    <Modal
      open={open} onClose={onClose} title="Compose question paper" width="max-w-2xl"
      footer={<>
        <button className="btn-secondary" onClick={onClose}>Cancel</button>
        <button className="btn-primary" disabled={!title} onClick={() => { onSubmit(build()); reset(); }}>Save as draft</button>
      </>}
    >
      <div className="space-y-3">
        <div>
          <label className="label">Title</label>
          <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Grade 10 Maths · Mid-term" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Grade</label>
            <select className="input" value={grade} onChange={(e) => setGrade(e.target.value)}>{data.grades.map((g) => <option key={g}>{g}</option>)}</select>
          </div>
          <div>
            <label className="label">Subject</label>
            <select className="input" value={subject} onChange={(e) => setSubject(e.target.value)}>
              {data.seniorSubjects.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="label">Exam date</label>
            <input className="input" type="date" value={examDate} onChange={(e) => setExamDate(e.target.value)} />
          </div>
          <div>
            <label className="label">Duration (min)</label>
            <input className="input" type="number" value={duration} onChange={(e) => setDuration(e.target.value)} />
          </div>
          <div>
            <label className="label">Total marks</label>
            <input className="input" type="number" value={totalMarks} onChange={(e) => setTotalMarks(e.target.value)} />
          </div>
        </div>
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="label mb-0">Sections</label>
            <div className="text-xs text-ink-500">Sum of marks: {marksSum} {marksSum !== Number(totalMarks) && <span className="text-rose-600">(≠ total {totalMarks})</span>}</div>
          </div>
          <div className="space-y-2">
            {sections.map((s, i) => (
              <div key={i} className="grid grid-cols-12 gap-2 items-center">
                <input className="input col-span-6" value={s.title} onChange={(e) => updateSec(i, { title: e.target.value })} />
                <input className="input col-span-2" type="number" value={s.questions} onChange={(e) => updateSec(i, { questions: Number(e.target.value) })} placeholder="Qs" />
                <input className="input col-span-3" type="number" value={s.marks} onChange={(e) => updateSec(i, { marks: Number(e.target.value) })} placeholder="Marks" />
                <button className="col-span-1 text-rose-600 hover:underline text-sm" type="button" onClick={() => removeSec(i)}>✕</button>
              </div>
            ))}
          </div>
          <button type="button" className="btn-ghost text-sm mt-2" onClick={addSec}>+ Add section</button>
        </div>
      </div>
    </Modal>
  );
}

function PaperView({ paper, onClose, session, teachers, onSubmit, onApprove, onReject, onRevert }) {
  const [comments, setComments] = useState('');
  if (!paper) return null;
  const author = teachers.find((t) => t.id === paper.authorId);
  const isAuthor = paper.authorId === session.meta?.teacherId;
  const isReviewer = ['principal', 'it'].includes(session.role);

  return (
    <Modal open={!!paper} onClose={onClose} title={paper.title} width="max-w-2xl" footer={
      <div className="flex gap-2 flex-wrap justify-end w-full">
        <button className="btn-secondary" onClick={onClose}>Close</button>
        {isAuthor && paper.status === 'draft' && <button className="btn-primary" onClick={onSubmit}>Submit for approval</button>}
        {isAuthor && paper.status === 'changes_requested' && <button className="btn-primary" onClick={onRevert}>Move back to draft</button>}
        {isReviewer && paper.status === 'submitted' && (
          <>
            <button className="btn-danger" disabled={!comments} onClick={() => onReject(comments)}>Request changes</button>
            <button className="btn-primary" onClick={() => onApprove(comments)}>Approve</button>
          </>
        )}
      </div>
    }>
      <div className="space-y-3 text-sm">
        <div className="flex flex-wrap gap-3 justify-between items-center">
          <div>
            <div className="text-xs text-ink-500">Author</div>
            <div>{author?.name || 'Unknown'}</div>
          </div>
          <div>
            <div className="text-xs text-ink-500">Created</div>
            <div>{dateShort(paper.createdOn)}</div>
          </div>
          <div>
            <div className="text-xs text-ink-500">Exam date</div>
            <div>{dateShort(paper.examDate)}</div>
          </div>
          <div>
            <div className="text-xs text-ink-500">Duration</div>
            <div>{paper.duration} min · {paper.totalMarks} marks</div>
          </div>
          <span className={STATUS_PILL[paper.status]}>{STATUS_LABEL[paper.status]}</span>
        </div>

        <div className="border-t border-ink-100 pt-3">
          <div className="text-xs font-semibold uppercase tracking-wide text-ink-500 mb-2">Paper structure</div>
          <table className="w-full text-sm">
            <thead className="bg-ink-50">
              <tr>
                <th className="th">Section</th>
                <th className="th">Questions</th>
                <th className="th">Marks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {paper.sections.map((s, i) => (
                <tr key={i}>
                  <td className="td">{s.title}</td>
                  <td className="td">{s.questions}</td>
                  <td className="td">{s.marks}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {paper.reviewedOn && (
          <div className="border-t border-ink-100 pt-3">
            <div className="text-xs font-semibold uppercase tracking-wide text-ink-500 mb-1">Review</div>
            <div className="text-xs text-ink-500">{dateShort(paper.reviewedOn)} · {paper.reviewerId}</div>
            {paper.reviewComments && <p className="mt-1 text-sm bg-ink-50 rounded-md p-3">{paper.reviewComments}</p>}
          </div>
        )}

        {isReviewer && paper.status === 'submitted' && (
          <div className="border-t border-ink-100 pt-3">
            <label className="label">Review comments {`(required for 'Request changes')`}</label>
            <textarea className="input min-h-20" value={comments} onChange={(e) => setComments(e.target.value)} placeholder="Give the author specific feedback" />
          </div>
        )}
      </div>
    </Modal>
  );
}
