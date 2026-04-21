export const ROLES = {
  it:         { label: 'IT Administrator', color: 'bg-ink-700' },
  principal:  { label: 'Principal',        color: 'bg-brand-700' },
  teacher:    { label: 'Teacher',          color: 'bg-emerald-700' },
  parent:     { label: 'Parent',           color: 'bg-amber-700' },
  student:    { label: 'Student',          color: 'bg-rose-700' },
};

export const NAV = [
  { to: '/',                        label: 'Dashboard',  roles: ['it', 'principal', 'teacher', 'parent', 'student'] },
  { to: '/students',                label: 'Students',   roles: ['it', 'principal', 'teacher'] },
  { to: '/my-child',                label: 'My Child',   roles: ['parent'] },
  { to: '/me',                      label: 'My Profile', roles: ['student'] },
  { to: '/teachers',                label: 'Faculty',    roles: ['it', 'principal'] },
  { to: '/worksheets',              label: 'Worksheets', roles: ['it', 'principal', 'teacher', 'student', 'parent'] },
  { to: '/question-papers',         label: 'Question Papers', roles: ['it', 'principal', 'teacher'] },
  { to: '/todos',                   label: 'To-Do',      roles: ['teacher', 'principal'] },
  { to: '/timetable',               label: 'Timetable',  roles: ['it', 'principal', 'teacher', 'parent', 'student'] },
  { to: '/curriculum',              label: 'Curriculum', roles: ['it', 'principal', 'teacher', 'parent', 'student'] },
  { to: '/admissions',              label: 'Admissions', roles: ['it', 'principal'] },
  { to: '/fees',                    label: 'Fees',       roles: ['it', 'principal', 'parent'] },
  { to: '/broadcasts',              label: 'Broadcasts', roles: ['it', 'principal', 'teacher', 'parent', 'student'] },
  { to: '/admin/users',             label: 'Users',      roles: ['it'] },
];

export function canAccess(path, role) {
  const item = NAV.find((n) => n.to === path);
  if (!item) return true;
  return item.roles.includes(role);
}
