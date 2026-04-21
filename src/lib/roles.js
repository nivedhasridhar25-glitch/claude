export const ROLES = {
  it:         { label: 'IT Administrator', color: 'bg-ink-700' },
  principal:  { label: 'Principal',        color: 'bg-brand-700' },
  teacher:    { label: 'Teacher',          color: 'bg-emerald-700' },
  parent:     { label: 'Parent',           color: 'bg-amber-700' },
  student:    { label: 'Student',          color: 'bg-rose-700' },
};

export const NAV = [
  { to: '/',             label: 'Dashboard',     icon: 'home',  roles: ['it', 'principal', 'teacher', 'parent', 'student'] },
  { to: '/students',     label: 'Students',      icon: 'users', roles: ['it', 'principal', 'teacher'] },
  { to: '/my-child',     label: 'My Child',      icon: 'users', roles: ['parent'] },
  { to: '/me',           label: 'My Profile',    icon: 'users', roles: ['student'] },
  { to: '/teachers',     label: 'Faculty',       icon: 'briefcase', roles: ['it', 'principal'] },
  { to: '/worksheets',   label: 'Worksheets',    icon: 'file',  roles: ['it', 'principal', 'teacher', 'student', 'parent'] },
  { to: '/todos',        label: 'To-Do',         icon: 'check', roles: ['teacher', 'principal'] },
  { to: '/timetable',    label: 'Timetable',     icon: 'clock', roles: ['it', 'principal', 'teacher', 'parent', 'student'] },
  { to: '/curriculum',   label: 'Curriculum',    icon: 'book',  roles: ['it', 'principal', 'teacher', 'parent', 'student'] },
  { to: '/admissions',   label: 'Admissions',    icon: 'plus',  roles: ['it', 'principal'] },
  { to: '/fees',         label: 'Fees',          icon: 'rupee', roles: ['it', 'principal', 'parent'] },
  { to: '/broadcasts',   label: 'Broadcasts',    icon: 'megaphone', roles: ['it', 'principal', 'teacher', 'parent', 'student'] },
  { to: '/admin/users',  label: 'Users & Access',icon: 'shield', roles: ['it'] },
];

export function canAccess(path, role) {
  const item = NAV.find((n) => n.to === path);
  if (!item) return true;
  return item.roles.includes(role);
}
