import { useStore } from '../store/store.jsx';
import StudentDetail from './StudentDetail.jsx';

export default function MyProfile() {
  const { data, session } = useStore();
  const student = data.students.find((s) => s.id === session.meta?.studentId) || data.students[0];
  return <StudentDetail studentId={student.id} embedded />;
}
