import { useStore } from '../store/store.jsx';
import StudentDetail from './StudentDetail.jsx';

export default function MyChild() {
  const { data, session } = useStore();
  const child = data.students.find((s) => s.id === session.meta?.childId) || data.students[0];
  return <StudentDetail studentId={child.id} embedded />;
}
