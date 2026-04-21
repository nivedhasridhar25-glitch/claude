import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { buildSeed } from '../data/seed.js';

const StoreCtx = createContext(null);

const STORAGE_KEY = 'tpps.store.v2';
const SESSION_KEY = 'tpps.session.v1';

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.questionPapers) return parsed;
    }
    localStorage.removeItem('tpps.store.v1');
  } catch {}
  return buildSeed();
}
function save(data) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch {}
}

export function StoreProvider({ children }) {
  const [data, setData] = useState(() => load());
  const [session, setSession] = useState(() => {
    try { return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); } catch { return null; }
  });

  useEffect(() => { save(data); }, [data]);
  useEffect(() => {
    if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    else localStorage.removeItem(SESSION_KEY);
  }, [session]);

  const api = useMemo(() => ({
    data,
    session,
    login: (role, userId) => {
      const profile = resolveProfile(data, role, userId);
      setSession({ role, userId, name: profile.name, meta: profile.meta });
    },
    logout: () => setSession(null),
    resetDemo: () => { setData(buildSeed()); },
    updateTodo: (id, patch) => setData((d) => ({ ...d, todos: d.todos.map((t) => t.id === id ? { ...t, ...patch } : t) })),
    addTodo: (todo) => setData((d) => ({ ...d, todos: [{ ...todo, id: `T-${Date.now()}` }, ...d.todos] })),
    addWorksheet: (ws) => setData((d) => ({ ...d, worksheets: [{ ...ws, id: `WS-${Date.now()}` }, ...d.worksheets] })),
    addQuestionPaper: (qp) => setData((d) => ({ ...d, questionPapers: [{ ...qp, id: `QP-${Date.now()}`, createdOn: new Date().toISOString().slice(0, 10), status: 'draft', reviewerId: null, reviewedOn: null, reviewComments: '' }, ...d.questionPapers] })),
    updateQuestionPaper: (id, patch) => setData((d) => ({ ...d, questionPapers: d.questionPapers.map((q) => q.id === id ? { ...q, ...patch } : q) })),
    submitQuestionPaper: (id) => setData((d) => ({ ...d, questionPapers: d.questionPapers.map((q) => q.id === id ? { ...q, status: 'submitted', reviewComments: '' } : q) })),
    reviewQuestionPaper: (id, decision, comments, reviewerId) => setData((d) => ({
      ...d,
      questionPapers: d.questionPapers.map((q) => q.id === id ? {
        ...q,
        status: decision === 'approve' ? 'approved' : 'changes_requested',
        reviewComments: comments || '',
        reviewerId,
        reviewedOn: new Date().toISOString().slice(0, 10),
      } : q),
    })),
    addBroadcast: (b) => setData((d) => ({ ...d, broadcasts: [{ ...b, id: `B-${Date.now()}`, postedOn: new Date().toISOString().slice(0, 10) }, ...d.broadcasts] })),
    deleteBroadcast: (id) => setData((d) => ({ ...d, broadcasts: d.broadcasts.filter((b) => b.id !== id) })),
    recordPayment: (invoiceId, amount) => setData((d) => ({
      ...d,
      feeCollections: d.feeCollections.map((f) => {
        if (f.id !== invoiceId) return f;
        const paid = Math.min(f.total, f.paid + amount);
        const balance = f.total - paid;
        return {
          ...f, paid, balance,
          status: balance === 0 ? 'paid' : 'pending',
          lastPaymentOn: new Date().toISOString().slice(0, 10),
        };
      }),
    })),
    sendFeeReminders: (invoiceIds) => {
      const count = invoiceIds.length;
      setData((d) => ({
        ...d,
        broadcasts: [{
          id: `B-${Date.now()}`,
          type: 'bulletin',
          title: `Fee Reminder sent to ${count} parents`,
          body: `An automated payment reminder was sent for ${count} pending invoice(s).`,
          audience: ['parent'],
          postedOn: new Date().toISOString().slice(0, 10),
          postedBy: 'Accounts Office',
          pinned: false,
        }, ...d.broadcasts],
      }));
      return count;
    },
    updateAdmission: (id, patch) => setData((d) => ({ ...d, admissions: d.admissions.map((a) => a.id === id ? { ...a, ...patch } : a) })),
    addAdmission: (a) => setData((d) => ({ ...d, admissions: [{ ...a, id: `ADM-${Date.now()}`, appliedOn: new Date().toISOString().slice(0, 10), status: 'new', score: null }, ...d.admissions] })),
  }), [data, session]);

  return <StoreCtx.Provider value={api}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreCtx);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}

function resolveProfile(data, role, userId) {
  if (role === 'teacher') {
    const t = data.teachers.find((x) => x.id === userId) || data.teachers[0];
    return { name: t.name, meta: { teacherId: t.id, classTeacherOf: t.classTeacherOf } };
  }
  if (role === 'student') {
    const s = data.students.find((x) => x.id === userId) || data.students[0];
    return { name: s.name, meta: { studentId: s.id, grade: s.grade, section: s.section } };
  }
  if (role === 'parent') {
    const s = data.students.find((x) => x.parentId === userId) || data.students[0];
    return { name: s.parentName, meta: { parentId: s.parentId, childId: s.id, childName: s.name } };
  }
  if (role === 'principal') return { name: 'Dr. Arul Selvan', meta: {} };
  if (role === 'it') return { name: 'IT Administrator', meta: {} };
  return { name: 'User', meta: {} };
}
