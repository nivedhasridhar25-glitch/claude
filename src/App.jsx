import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { StoreProvider, useStore } from './store/store.jsx';
import Layout from './components/Layout.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Students from './pages/Students.jsx';
import StudentDetail from './pages/StudentDetail.jsx';
import MyChild from './pages/MyChild.jsx';
import MyProfile from './pages/MyProfile.jsx';
import Teachers from './pages/Teachers.jsx';
import TeacherDetail from './pages/TeacherDetail.jsx';
import Worksheets from './pages/Worksheets.jsx';
import QuestionPapers from './pages/QuestionPapers.jsx';
import Todos from './pages/Todos.jsx';
import Timetable from './pages/Timetable.jsx';
import Curriculum from './pages/Curriculum.jsx';
import Admissions from './pages/Admissions.jsx';
import Fees from './pages/Fees.jsx';
import Broadcasts from './pages/Broadcasts.jsx';
import AdminUsers from './pages/AdminUsers.jsx';
import { canAccess } from './lib/roles.js';

function Protected({ children }) {
  const { session } = useStore();
  const loc = useLocation();
  if (!session) return <Navigate to="/login" state={{ from: loc }} replace />;
  if (!canAccess(loc.pathname, session.role)) return <Navigate to="/" replace />;
  return <Layout>{children}</Layout>;
}

export default function App() {
  return (
    <StoreProvider>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<Protected><Dashboard /></Protected>} />
        <Route path="/students" element={<Protected><Students /></Protected>} />
        <Route path="/students/:id" element={<Protected><StudentDetail /></Protected>} />
        <Route path="/my-child" element={<Protected><MyChild /></Protected>} />
        <Route path="/me" element={<Protected><MyProfile /></Protected>} />
        <Route path="/teachers" element={<Protected><Teachers /></Protected>} />
        <Route path="/teachers/:id" element={<Protected><TeacherDetail /></Protected>} />
        <Route path="/worksheets" element={<Protected><Worksheets /></Protected>} />
        <Route path="/question-papers" element={<Protected><QuestionPapers /></Protected>} />
        <Route path="/todos" element={<Protected><Todos /></Protected>} />
        <Route path="/timetable" element={<Protected><Timetable /></Protected>} />
        <Route path="/curriculum" element={<Protected><Curriculum /></Protected>} />
        <Route path="/admissions" element={<Protected><Admissions /></Protected>} />
        <Route path="/fees" element={<Protected><Fees /></Protected>} />
        <Route path="/broadcasts" element={<Protected><Broadcasts /></Protected>} />
        <Route path="/admin/users" element={<Protected><AdminUsers /></Protected>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </StoreProvider>
  );
}
