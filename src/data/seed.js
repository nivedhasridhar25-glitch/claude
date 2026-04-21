const grades = ['LKG', 'UKG', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'];
const sections = ['A', 'B', 'C'];

const firstNames = ['Aarav', 'Vivaan', 'Aditya', 'Arjun', 'Ishaan', 'Rohan', 'Kabir', 'Reyansh', 'Karthik', 'Siddharth',
  'Ananya', 'Diya', 'Saanvi', 'Aadhya', 'Kavya', 'Meera', 'Nitya', 'Priya', 'Riya', 'Tara',
  'Harini', 'Dhanush', 'Pranav', 'Tharun', 'Lakshmi', 'Keerthi', 'Bhavana', 'Nivetha', 'Swathi', 'Abinaya'];
const lastNames = ['Raj', 'Kumar', 'Iyer', 'Pillai', 'Subramaniam', 'Nair', 'Menon', 'Krishnan', 'Balan', 'Natarajan',
  'Chandran', 'Rajan', 'Murugan', 'Saravanan', 'Ganesan', 'Venkatesh'];

const subjects = ['English', 'Tamil', 'Mathematics', 'Science', 'Social Studies', 'Computer Science', 'Physical Education', 'Moral Science'];
const seniorSubjects = ['English', 'Tamil', 'Mathematics', 'Physics', 'Chemistry', 'Biology', 'Computer Science', 'Physical Education'];

function pick(arr, i) { return arr[i % arr.length]; }
function rand(seed) { let x = Math.sin(seed) * 10000; return x - Math.floor(x); }

export function buildSeed() {
  const students = [];
  let id = 1;
  grades.forEach((g, gi) => {
    const secCount = g === 'LKG' || g === 'UKG' ? 2 : (['11','12'].includes(g) ? 2 : 3);
    for (let s = 0; s < secCount; s++) {
      const sec = sections[s];
      const size = 12 + Math.floor(rand(gi * 7 + s) * 6);
      for (let i = 0; i < size; i++) {
        const first = pick(firstNames, id * 3 + i);
        const last = pick(lastNames, id + i);
        const roll = `${g}${sec}-${String(i + 1).padStart(2, '0')}`;
        students.push({
          id: `STU-${String(id).padStart(4, '0')}`,
          rollNo: roll,
          name: `${first} ${last}`,
          grade: g,
          section: sec,
          gender: i % 2 === 0 ? 'M' : 'F',
          dob: `20${18 - gi}-${String((i % 12) + 1).padStart(2, '0')}-${String((i * 3 % 27) + 1).padStart(2, '0')}`,
          admissionNo: `TPPS/${2024 - gi}/${String(id).padStart(4, '0')}`,
          bloodGroup: ['A+', 'B+', 'O+', 'AB+', 'O-'][i % 5],
          address: `${10 + i} ${pick(['Anna Nagar','Perumbakkam','Velachery','T. Nagar','Mylapore'], i)}, Chennai`,
          parentId: `PAR-${String(id).padStart(4, '0')}`,
          parentName: `Mr. ${pick(lastNames, id)} ${last}`,
          parentPhone: `+91 9${String(800000000 + id * 137).slice(-9)}`,
          parentEmail: `parent.${first.toLowerCase()}@example.com`,
          photo: null,
          attendancePct: 82 + Math.floor(rand(id) * 17),
          feeStatus: id % 7 === 0 ? 'overdue' : id % 4 === 0 ? 'pending' : 'paid',
        });
        id++;
      }
    }
  });

  const teacherNames = [
    ['Sr. Prema', 'Mary'], ['Mrs. Lakshmi', 'Narayanan'], ['Mr. Ramesh', 'Iyer'],
    ['Mrs. Kavitha', 'Subramaniam'], ['Mr. Anand', 'Krishnan'], ['Mrs. Deepa', 'Menon'],
    ['Mr. Suresh', 'Pillai'], ['Mrs. Radha', 'Chandran'], ['Mr. Vijay', 'Rajan'],
    ['Mrs. Geetha', 'Nair'], ['Mr. Prakash', 'Balan'], ['Mrs. Shanthi', 'Murugan'],
    ['Mr. Karthik', 'Ganesan'], ['Mrs. Uma', 'Saravanan'], ['Mr. Mohan', 'Venkatesh'],
    ['Mrs. Priya', 'Natarajan'], ['Mr. Arun', 'Kumar'], ['Mrs. Vidya', 'Raj'],
  ];
  const teachers = teacherNames.map((n, i) => ({
    id: `TCH-${String(i + 1).padStart(3, '0')}`,
    name: `${n[0]} ${n[1]}`,
    email: `${n[0].split(' ')[1].toLowerCase()}@tpps.edu.in`,
    phone: `+91 9${String(700000000 + i * 91317).slice(-9)}`,
    subjects: [pick(seniorSubjects, i), pick(subjects, i + 3)],
    classTeacherOf: i < 12 ? `${grades[i + 2]}-${sections[i % 2]}` : null,
    joinedOn: `20${15 + (i % 8)}-0${(i % 9) + 1}-15`,
    qualification: pick(['M.Sc., B.Ed.', 'M.A., B.Ed.', 'M.Com., B.Ed.', 'M.Sc. (CS)', 'M.A. (English)'], i),
    experienceYrs: 3 + (i * 2) % 18,
  }));

  const periodsPerDay = 7;
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const timetable = {};
  grades.forEach((g, gi) => {
    sections.forEach((sec) => {
      const key = `${g}-${sec}`;
      const isSenior = ['9', '10', '11', '12'].includes(g);
      const subs = isSenior ? seniorSubjects : subjects;
      const grid = days.map((d, di) =>
        Array.from({ length: periodsPerDay }, (_, p) => {
          const sub = subs[(di * 2 + p + gi) % subs.length];
          const t = teachers[(di + p + gi) % teachers.length];
          return { subject: sub, teacherId: t.id, teacherName: t.name };
        })
      );
      timetable[key] = grid;
    });
  });

  const curriculum = grades.map((g, gi) => {
    const isSenior = ['9', '10', '11', '12'].includes(g);
    const subs = isSenior ? seniorSubjects : subjects;
    return {
      grade: g,
      subjects: subs.map((s) => ({
        name: s,
        units: [
          { title: `Unit 1: Foundations of ${s}`, progressPct: 100, weeks: 4 },
          { title: `Unit 2: Core concepts of ${s}`, progressPct: 85, weeks: 5 },
          { title: `Unit 3: Applied ${s}`, progressPct: 40, weeks: 4 },
          { title: `Unit 4: Assessment & Projects`, progressPct: 10, weeks: 3 },
        ],
      })),
    };
  });

  const admissions = Array.from({ length: 24 }, (_, i) => ({
    id: `ADM-${String(i + 1).padStart(3, '0')}`,
    applicantName: `${pick(firstNames, i * 2)} ${pick(lastNames, i * 3)}`,
    gradeApplied: pick(grades, i),
    parentName: `Mr. ${pick(lastNames, i + 5)}`,
    phone: `+91 9${String(870000000 + i * 4817).slice(-9)}`,
    appliedOn: `2026-0${(i % 4) + 1}-${String((i * 2 % 27) + 1).padStart(2, '0')}`,
    status: pick(['new', 'screening', 'interview', 'offered', 'enrolled', 'rejected'], i),
    score: i % 6 === 5 ? null : 40 + (i * 7) % 55,
    notes: '',
  }));

  const feeStructure = grades.map((g, gi) => ({
    grade: g,
    tuition: 18000 + gi * 2500,
    transport: 6000,
    books: 2500 + gi * 200,
    total: 18000 + gi * 2500 + 6000 + 2500 + gi * 200,
  }));

  const feeCollections = students.slice(0, 120).map((s, i) => {
    const fee = feeStructure.find((f) => f.grade === s.grade);
    const paid = s.feeStatus === 'paid' ? fee.total :
                 s.feeStatus === 'pending' ? Math.floor(fee.total * 0.5) :
                 Math.floor(fee.total * 0.2);
    return {
      id: `INV-2026-${String(i + 1).padStart(4, '0')}`,
      studentId: s.id,
      studentName: s.name,
      grade: s.grade,
      section: s.section,
      total: fee.total,
      paid,
      balance: fee.total - paid,
      dueDate: '2026-05-15',
      status: s.feeStatus,
      lastPaymentOn: s.feeStatus === 'paid' ? '2026-04-02' : (s.feeStatus === 'pending' ? '2026-03-11' : '2026-01-20'),
    };
  });

  const wsFile = (n, kb) => ({ name: n, size: kb * 1024, type: n.endsWith('.pdf') ? 'application/pdf' : 'image/png' });
  const worksheets = [
    { id: 'WS-001', title: 'Grade 5 Math · Fractions Practice', grade: '5', subject: 'Mathematics', teacherId: 'TCH-003', dueDate: '2026-04-26', assignedTo: '5-A', instructions: 'Complete all exercises. Show your working for each problem.', attachments: [wsFile('fractions-practice.pdf', 420), wsFile('worked-examples.pdf', 210)] },
    { id: 'WS-002', title: 'Grade 8 Science · Chemical Reactions', grade: '8', subject: 'Science', teacherId: 'TCH-005', dueDate: '2026-04-28', assignedTo: '8-B', instructions: 'Balance the equations and identify the reaction type.', attachments: [wsFile('chem-reactions.pdf', 540)] },
    { id: 'WS-003', title: 'Grade 10 English · Comprehension Set 3', grade: '10', subject: 'English', teacherId: 'TCH-002', dueDate: '2026-04-25', assignedTo: '10-A', instructions: 'Read the passages and answer the questions in complete sentences.', attachments: [wsFile('comprehension-set-3.pdf', 310), wsFile('answer-sheet.pdf', 80), wsFile('reference.png', 150)] },
    { id: 'WS-004', title: 'Grade 3 Tamil · Letter Formation', grade: '3', subject: 'Tamil', teacherId: 'TCH-007', dueDate: '2026-04-24', assignedTo: '3-A', instructions: 'Practice the given letters. Return signed by parent.', attachments: [wsFile('tamil-letters.pdf', 620)] },
    { id: 'WS-005', title: 'Grade 12 Physics · Electromagnetic Induction', grade: '12', subject: 'Physics', teacherId: 'TCH-011', dueDate: '2026-04-30', assignedTo: '12-A', instructions: 'Solve all numerical problems. Include circuit diagrams where required.', attachments: [wsFile('emi-problems.pdf', 480), wsFile('formula-sheet.pdf', 110), wsFile('diagram-1.png', 220), wsFile('diagram-2.png', 190)] },
  ];

  const questionPapers = [
    { id: 'QP-001', title: 'Grade 10 Mathematics · Mid-term', grade: '10', subject: 'Mathematics', authorId: 'TCH-003', createdOn: '2026-04-10', examDate: '2026-05-12', duration: 180, totalMarks: 100,
      status: 'approved', reviewerId: 'PRIN', reviewedOn: '2026-04-14', reviewComments: 'Good balance of difficulty. Approved.',
      sections: [
        { title: 'Section A · MCQ (20 marks)', questions: 10, marks: 20 },
        { title: 'Section B · Short answer (30 marks)', questions: 6, marks: 30 },
        { title: 'Section C · Long answer (50 marks)', questions: 5, marks: 50 },
      ] },
    { id: 'QP-002', title: 'Grade 12 Physics · Unit Test 2', grade: '12', subject: 'Physics', authorId: 'TCH-011', createdOn: '2026-04-16', examDate: '2026-04-30', duration: 90, totalMarks: 50,
      status: 'submitted', reviewerId: null, reviewedOn: null, reviewComments: '',
      sections: [
        { title: 'Section A · MCQ (10 marks)', questions: 10, marks: 10 },
        { title: 'Section B · Numericals (40 marks)', questions: 5, marks: 40 },
      ] },
    { id: 'QP-003', title: 'Grade 8 Science · Chapter 5', grade: '8', subject: 'Science', authorId: 'TCH-005', createdOn: '2026-04-18', examDate: '2026-05-05', duration: 60, totalMarks: 40,
      status: 'changes_requested', reviewerId: 'PRIN', reviewedOn: '2026-04-19', reviewComments: 'Section B has two questions overlapping in scope. Revise Q3 and Q5.',
      sections: [
        { title: 'Section A · Definitions (15 marks)', questions: 5, marks: 15 },
        { title: 'Section B · Descriptive (25 marks)', questions: 5, marks: 25 },
      ] },
    { id: 'QP-004', title: 'Grade 5 English · Term Test', grade: '5', subject: 'English', authorId: 'TCH-002', createdOn: '2026-04-19', examDate: '2026-05-08', duration: 90, totalMarks: 60,
      status: 'draft', reviewerId: null, reviewedOn: null, reviewComments: '',
      sections: [
        { title: 'Section A · Grammar (20 marks)', questions: 10, marks: 20 },
        { title: 'Section B · Composition (40 marks)', questions: 2, marks: 40 },
      ] },
  ];

  const todos = [
    { id: 'T-001', teacherId: 'TCH-003', title: 'Grade unit test 2 papers · Grade 5', due: '2026-04-23', status: 'pending', priority: 'high' },
    { id: 'T-002', teacherId: 'TCH-003', title: 'Submit syllabus coverage report', due: '2026-04-26', status: 'pending', priority: 'medium' },
    { id: 'T-003', teacherId: 'TCH-005', title: 'Prepare PTA meeting slides', due: '2026-04-24', status: 'in_progress', priority: 'high' },
    { id: 'T-004', teacherId: 'TCH-002', title: 'Upload Q4 attendance', due: '2026-04-22', status: 'done', priority: 'low' },
    { id: 'T-005', teacherId: 'TCH-011', title: 'Review lab safety checklist', due: '2026-04-25', status: 'pending', priority: 'medium' },
  ];

  const broadcasts = [
    { id: 'B-001', type: 'event', title: 'Annual Sports Day 2026', body: 'The Annual Sports Day will be held on 3 May 2026 at the school ground. Parents are cordially invited. Reporting time 7:30 AM.', audience: ['parent', 'student', 'teacher'], postedOn: '2026-04-18', postedBy: 'Principal', pinned: true },
    { id: 'B-002', type: 'news', title: 'Inter-School Debate Champions', body: 'Congratulations to Grade 11-A for winning the Chennai Inter-School Debate Championship. A proud moment for TPPS!', audience: ['parent', 'student', 'teacher'], postedOn: '2026-04-17', postedBy: 'Principal', pinned: false },
    { id: 'B-003', type: 'bulletin', title: 'Summer Term Fee Reminder', body: 'Kindly settle pending Term-1 fees before 30 April 2026 to avoid late charges. Online payment available in the Parent portal.', audience: ['parent'], postedOn: '2026-04-15', postedBy: 'Accounts Office', pinned: true },
    { id: 'B-004', type: 'event', title: 'PTA Meeting · Grades 6-10', body: 'Parent Teacher Association meeting scheduled for Saturday 27 April, 10 AM at the Auditorium. Individual teacher slots can be booked from the Parent portal.', audience: ['parent', 'teacher'], postedOn: '2026-04-14', postedBy: 'Vice Principal', pinned: false },
    { id: 'B-005', type: 'news', title: 'New Robotics Lab Inaugurated', body: 'The new Robotics & AI Lab was inaugurated on 10 April by our Correspondent. The lab will serve students of grades 6-12.', audience: ['parent', 'student', 'teacher'], postedOn: '2026-04-11', postedBy: 'IT Department', pinned: false },
    { id: 'B-006', type: 'bulletin', title: 'Mid-Term Exam Schedule Uploaded', body: 'The mid-term examination schedule for all classes is now available in the Timetable section. Students should prepare accordingly.', audience: ['student', 'parent', 'teacher'], postedOn: '2026-04-09', postedBy: 'Academic Office', pinned: false },
  ];

  const reportCards = students.slice(0, 60).map((s, i) => {
    const isSenior = ['9', '10', '11', '12'].includes(s.grade);
    const subs = isSenior ? seniorSubjects.slice(0, 6) : subjects.slice(0, 6);
    const marks = subs.map((sub, j) => {
      const score = 55 + ((i * 13 + j * 7) % 42);
      return {
        subject: sub,
        unitTest1: Math.min(20, Math.floor(score / 5)),
        midTerm: Math.min(40, Math.floor(score * 0.4)),
        finalExam: score,
        total: score,
        grade: score >= 90 ? 'A+' : score >= 80 ? 'A' : score >= 70 ? 'B+' : score >= 60 ? 'B' : score >= 50 ? 'C' : 'D',
      };
    });
    const avg = Math.floor(marks.reduce((a, b) => a + b.total, 0) / marks.length);
    return {
      studentId: s.id,
      term: 'Term 1 · 2025-26',
      marks,
      avg,
      overallGrade: avg >= 90 ? 'A+' : avg >= 80 ? 'A' : avg >= 70 ? 'B+' : avg >= 60 ? 'B' : 'C',
      attendance: s.attendancePct,
      remarks: avg >= 80 ? 'Excellent performance. Keep it up!' : avg >= 65 ? 'Good effort. Continue focused study.' : 'Needs improvement. Extra attention recommended.',
      classTeacher: teachers[i % teachers.length].name,
    };
  });

  return {
    students,
    teachers,
    timetable,
    curriculum,
    admissions,
    feeStructure,
    feeCollections,
    worksheets,
    questionPapers,
    todos,
    broadcasts,
    reportCards,
    grades,
    sections,
    subjects,
    seniorSubjects,
  };
}
