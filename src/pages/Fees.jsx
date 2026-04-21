import { useMemo, useState } from 'react';
import { useStore } from '../store/store.jsx';
import PageHeader from '../components/PageHeader.jsx';
import StatCard from '../components/StatCard.jsx';
import Icon from '../components/Icon.jsx';
import Modal from '../components/Modal.jsx';
import { dateShort, inr } from '../lib/format.js';

export default function Fees() {
  const { data, session, recordPayment, sendFeeReminders } = useStore();
  const isParent = session.role === 'parent';
  const isStaff = ['it', 'principal'].includes(session.role);

  const [filter, setFilter] = useState('all');
  const [grade, setGrade] = useState('all');
  const [q, setQ] = useState('');
  const [selected, setSelected] = useState(new Set());
  const [payOpen, setPayOpen] = useState(null);

  const invoices = useMemo(() => {
    let list = data.feeCollections;
    if (isParent) {
      list = list.filter((i) => i.studentId === session.meta.childId);
    }
    if (filter !== 'all') list = list.filter((i) => i.status === filter);
    if (grade !== 'all') list = list.filter((i) => i.grade === grade);
    const n = q.trim().toLowerCase();
    if (n) list = list.filter((i) => i.studentName.toLowerCase().includes(n) || i.id.toLowerCase().includes(n));
    return list;
  }, [data.feeCollections, isParent, session, filter, grade, q]);

  const total = invoices.reduce((a, b) => a + b.total, 0);
  const paid = invoices.reduce((a, b) => a + b.paid, 0);
  const balance = invoices.reduce((a, b) => a + b.balance, 0);
  const overdueList = invoices.filter((i) => i.status === 'overdue' || i.status === 'pending');

  const toggleAll = () => {
    if (selected.size === overdueList.length) setSelected(new Set());
    else setSelected(new Set(overdueList.map((i) => i.id)));
  };
  const toggleOne = (id) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id); else next.add(id);
    setSelected(next);
  };

  const sendReminders = () => {
    const ids = Array.from(selected);
    const list = ids.length ? ids : overdueList.map((i) => i.id);
    const count = sendFeeReminders(list);
    setSelected(new Set());
    alert(`Reminders sent to ${count} parent(s). An entry was also posted to Broadcasts.`);
  };

  return (
    <>
      <PageHeader
        title={isParent ? 'Fees & payments' : 'Fee management'}
        subtitle={isParent ? 'Pay online, download receipts' : 'Invoices · collections · reminders'}
        actions={isStaff && (
          <>
            <button className="btn-secondary" disabled={overdueList.length === 0} onClick={sendReminders}>
              Send reminders ({selected.size || overdueList.length})
            </button>
            <button className="btn-primary">Export statement</button>
          </>
        )}
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-5">
        <StatCard label={isParent ? 'Total fee' : 'Total invoiced'} value={inr(total)} />
        <StatCard label={isParent ? 'Paid' : 'Collected'} value={inr(paid)} tone="good" />
        <StatCard label={isParent ? 'Balance' : 'Outstanding'} value={inr(balance)} tone={balance > 0 ? 'warn' : 'good'} />
        {!isParent && <StatCard label="Overdue invoices" value={invoices.filter((i) => i.status === 'overdue').length} tone="bad" />}
        {isParent && <StatCard label="Status" value={balance === 0 ? 'Cleared' : 'Pending'} tone={balance === 0 ? 'good' : 'warn'} />}
      </div>

      {!isParent && (
        <div className="card p-4 mb-4 flex flex-wrap gap-3 items-end">
          <div className="flex-1 min-w-60">
            <label className="label">Search</label>
            <div className="relative">
              <Icon name="search" className="w-4 h-4 absolute left-3 top-2.5 text-ink-400" />
              <input className="input pl-9" placeholder="Student name or invoice ID" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
          </div>
          <div>
            <label className="label">Status</label>
            <select className="input" value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="all">All</option>
              <option value="paid">Paid</option>
              <option value="pending">Pending</option>
              <option value="overdue">Overdue</option>
            </select>
          </div>
          <div>
            <label className="label">Grade</label>
            <select className="input" value={grade} onChange={(e) => setGrade(e.target.value)}>
              <option value="all">All</option>
              {data.grades.map((g) => <option key={g}>{g}</option>)}
            </select>
          </div>
        </div>
      )}

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-ink-50">
              <tr>
                {!isParent && (
                  <th className="th w-10"><input type="checkbox" className="accent-brand-600" onChange={toggleAll} checked={overdueList.length > 0 && selected.size === overdueList.length} /></th>
                )}
                <th className="th">Invoice</th>
                <th className="th">Student</th>
                <th className="th">Grade</th>
                <th className="th">Total</th>
                <th className="th">Paid</th>
                <th className="th">Balance</th>
                <th className="th">Due</th>
                <th className="th">Status</th>
                <th className="th"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {invoices.map((inv) => (
                <tr key={inv.id} className="row-hover">
                  {!isParent && (
                    <td className="td">
                      {(inv.status === 'overdue' || inv.status === 'pending') && (
                        <input type="checkbox" className="accent-brand-600" checked={selected.has(inv.id)} onChange={() => toggleOne(inv.id)} />
                      )}
                    </td>
                  )}
                  <td className="td font-mono text-xs">{inv.id}</td>
                  <td className="td font-medium">{inv.studentName}</td>
                  <td className="td">{inv.grade}-{inv.section}</td>
                  <td className="td">{inr(inv.total)}</td>
                  <td className="td">{inr(inv.paid)}</td>
                  <td className="td font-medium">{inr(inv.balance)}</td>
                  <td className="td">{dateShort(inv.dueDate)}</td>
                  <td className="td">
                    <span className={inv.status === 'paid' ? 'pill-green' : inv.status === 'pending' ? 'pill-amber' : 'pill-rose'}>{inv.status}</span>
                  </td>
                  <td className="td">
                    {inv.balance > 0 ? (
                      <button className="text-brand-700 hover:underline text-sm" onClick={() => setPayOpen(inv)}>
                        {isParent ? 'Pay now' : 'Record payment'}
                      </button>
                    ) : (
                      <span className="text-emerald-700 text-sm">Cleared</span>
                    )}
                  </td>
                </tr>
              ))}
              {invoices.length === 0 && (
                <tr><td className="td text-ink-500" colSpan={isParent ? 9 : 10}>No invoices match the filters.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <PaymentModal
        invoice={payOpen}
        onClose={() => setPayOpen(null)}
        onPay={(amount) => { recordPayment(payOpen.id, amount); setPayOpen(null); }}
      />
    </>
  );
}

function PaymentModal({ invoice, onClose, onPay }) {
  const [amount, setAmount] = useState(0);
  if (!invoice) return null;
  return (
    <Modal open={!!invoice} onClose={onClose} title={`Record payment · ${invoice.id}`} footer={
      <>
        <button className="btn-secondary" onClick={onClose}>Cancel</button>
        <button className="btn-primary" disabled={amount <= 0 || amount > invoice.balance} onClick={() => onPay(Number(amount))}>
          Confirm {inr(amount || 0)}
        </button>
      </>
    }>
      <div className="space-y-3 text-sm">
        <div className="flex justify-between"><span className="text-ink-500">Student</span><span className="font-medium">{invoice.studentName}</span></div>
        <div className="flex justify-between"><span className="text-ink-500">Total fee</span><span>{inr(invoice.total)}</span></div>
        <div className="flex justify-between"><span className="text-ink-500">Already paid</span><span>{inr(invoice.paid)}</span></div>
        <div className="flex justify-between"><span className="text-ink-500">Balance due</span><span className="font-semibold">{inr(invoice.balance)}</span></div>
        <div>
          <label className="label mt-2">Amount to record (₹)</label>
          <input className="input" type="number" min={0} max={invoice.balance} value={amount} onChange={(e) => setAmount(e.target.value)} />
          <div className="flex gap-2 mt-2">
            <button type="button" className="btn-ghost text-xs" onClick={() => setAmount(invoice.balance)}>Full balance</button>
            <button type="button" className="btn-ghost text-xs" onClick={() => setAmount(Math.round(invoice.balance / 2))}>Half</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
