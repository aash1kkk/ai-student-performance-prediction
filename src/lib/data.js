/* EduAI — Mock Database (ES Module) */

export const SUBJECTS = ['Mathematics', 'Physics', 'Chemistry', 'English', 'Computer Science'];
export const SUBJECT_ICONS = { 'Mathematics': '📐', 'Physics': '⚛️', 'Chemistry': '🧪', 'English': '📖', 'Computer Science': '💻' };

export const USERS = [
  { id: 's1',  username: 'alice',    password: 'student123', role: 'student', name: 'Alice Johnson',   studentId: 'S001', year: 3, section: 'A' },
  { id: 's2',  username: 'bob',      password: 'student123', role: 'student', name: 'Bob Williams',    studentId: 'S002', year: 3, section: 'A' },
  { id: 's3',  username: 'carol',    password: 'student123', role: 'student', name: 'Carol Martinez',  studentId: 'S003', year: 2, section: 'B' },
  { id: 's4',  username: 'david',    password: 'student123', role: 'student', name: 'David Lee',       studentId: 'S004', year: 2, section: 'B' },
  { id: 's5',  username: 'emma',     password: 'student123', role: 'student', name: 'Emma Brown',      studentId: 'S005', year: 3, section: 'A' },
  { id: 's6',  username: 'frank',    password: 'student123', role: 'student', name: 'Frank Davis',     studentId: 'S006', year: 1, section: 'C' },
  { id: 's7',  username: 'grace',    password: 'student123', role: 'student', name: 'Grace Wilson',    studentId: 'S007', year: 1, section: 'C' },
  { id: 's8',  username: 'henry',    password: 'student123', role: 'student', name: 'Henry Anderson',  studentId: 'S008', year: 2, section: 'B' },
  { id: 's9',  username: 'irene',    password: 'student123', role: 'student', name: 'Irene Thomas',    studentId: 'S009', year: 3, section: 'A' },
  { id: 's10', username: 'jack',     password: 'student123', role: 'student', name: 'Jack Garcia',     studentId: 'S010', year: 1, section: 'C' },
  { id: 's11', username: 'kate',     password: 'student123', role: 'student', name: 'Kate Robinson',   studentId: 'S011', year: 2, section: 'B' },
  { id: 's12', username: 'liam',     password: 'student123', role: 'student', name: 'Liam Walker',     studentId: 'S012', year: 3, section: 'A' },
  { id: 's13', username: 'mia',      password: 'student123', role: 'student', name: 'Mia Hall',        studentId: 'S013', year: 1, section: 'C' },
  { id: 's14', username: 'noah',     password: 'student123', role: 'student', name: 'Noah Allen',      studentId: 'S014', year: 2, section: 'B' },
  { id: 's15', username: 'olivia',   password: 'student123', role: 'student', name: 'Olivia Young',    studentId: 'S015', year: 3, section: 'A' },
  { id: 's16', username: 'peter',    password: 'student123', role: 'student', name: 'Peter King',      studentId: 'S016', year: 1, section: 'C' },
  { id: 's17', username: 'quinn',    password: 'student123', role: 'student', name: 'Quinn Scott',     studentId: 'S017', year: 2, section: 'B' },
  { id: 's18', username: 'ryan',     password: 'student123', role: 'student', name: 'Ryan Green',      studentId: 'S018', year: 3, section: 'A' },
  { id: 's19', username: 'sara',     password: 'student123', role: 'student', name: 'Sara Adams',      studentId: 'S019', year: 1, section: 'C' },
  { id: 's20', username: 'tom',      password: 'student123', role: 'student', name: 'Tom Baker',       studentId: 'S020', year: 2, section: 'B' },
  { id: 't1',  username: 'mr.smith', password: 'teacher123', role: 'teacher', name: 'Mr. John Smith',  department: 'Science', subject: 'Physics' },
  { id: 't2',  username: 'ms.jones', password: 'teacher123', role: 'teacher', name: 'Ms. Emily Jones', department: 'Math',    subject: 'Mathematics' },
  { id: 'a1',  username: 'admin',    password: 'admin123',   role: 'admin',   name: 'Dr. Admin Kumar', department: 'Administration' },
];

export const GRADE_HISTORY = {
  's1':  { Math:[78,82,85,88,90], Phys:[70,74,79,76,82], Chem:[88,85,90,92,94], Eng:[80,83,86,89,91], CS:[92,94,96,97,98] },
  's2':  { Math:[52,55,48,50,58], Phys:[45,48,44,52,55], Chem:[60,58,55,62,65], Eng:[70,72,68,75,78], CS:[55,58,52,60,63] },
  's3':  { Math:[90,92,88,95,97], Phys:[85,88,90,92,94], Chem:[82,85,88,90,92], Eng:[91,93,95,96,98], CS:[88,90,92,94,96] },
  's4':  { Math:[40,38,42,35,45], Phys:[38,35,40,32,42], Chem:[50,48,52,45,55], Eng:[55,58,52,60,62], CS:[42,40,45,38,48] },
  's5':  { Math:[72,75,78,80,82], Phys:[68,70,73,75,78], Chem:[75,78,80,82,85], Eng:[85,87,88,90,92], CS:[80,82,85,86,88] },
  's6':  { Math:[58,60,62,65,68], Phys:[52,55,58,60,63], Chem:[65,67,70,72,75], Eng:[72,74,76,78,80], CS:[68,70,73,75,78] },
  's7':  { Math:[85,87,89,91,93], Phys:[80,82,84,86,88], Chem:[78,80,83,85,87], Eng:[90,92,94,95,97], CS:[87,89,91,93,95] },
  's8':  { Math:[35,38,33,40,42], Phys:[30,33,28,35,38], Chem:[42,40,44,38,46], Eng:[48,50,46,53,55], CS:[38,36,41,35,43] },
  's9':  { Math:[80,83,85,87,89], Phys:[78,80,82,84,86], Chem:[82,84,86,88,90], Eng:[88,90,92,94,96], CS:[90,92,94,95,97] },
  's10': { Math:[55,52,58,50,60], Phys:[48,50,46,54,57], Chem:[62,60,65,58,68], Eng:[65,68,62,70,72], CS:[58,55,62,53,65] },
  's11': { Math:[76,79,82,84,86], Phys:[72,75,78,80,83], Chem:[80,82,84,86,88], Eng:[86,88,90,91,93], CS:[82,84,86,88,90] },
  's12': { Math:[43,40,46,38,48], Phys:[40,38,43,35,45], Chem:[52,49,55,47,57], Eng:[58,61,55,64,67], CS:[46,44,49,42,52] },
  's13': { Math:[88,90,92,94,96], Phys:[86,88,90,92,94], Chem:[90,92,94,95,97], Eng:[92,94,96,97,99], CS:[94,96,97,98,99] },
  's14': { Math:[62,65,68,70,73], Phys:[58,61,64,66,70], Chem:[68,71,74,76,79], Eng:[75,77,80,82,84], CS:[72,75,78,80,83] },
  's15': { Math:[95,96,97,98,99], Phys:[92,94,95,96,97], Chem:[93,95,96,97,98], Eng:[96,97,98,99,99], CS:[97,98,99,99,100] },
  's16': { Math:[48,45,50,43,53], Phys:[44,42,47,40,50], Chem:[56,53,59,51,62], Eng:[62,65,59,68,71], CS:[52,50,55,48,58] },
  's17': { Math:[70,73,76,78,80], Phys:[66,69,72,74,77], Chem:[74,77,80,82,85], Eng:[80,82,84,86,88], CS:[78,80,82,84,86] },
  's18': { Math:[60,58,63,55,65], Phys:[55,52,57,50,60], Chem:[65,62,68,60,70], Eng:[70,73,67,76,79], CS:[62,60,65,58,68] },
  's19': { Math:[82,84,86,88,90], Phys:[80,82,84,86,88], Chem:[84,86,88,90,92], Eng:[88,90,92,94,96], CS:[86,88,90,92,94] },
  's20': { Math:[54,56,52,60,63], Phys:[50,52,48,56,59], Chem:[62,64,60,68,71], Eng:[68,70,66,74,77], CS:[58,60,56,64,67] },
};

export const ATTENDANCE = {
  's1':94,'s2':62,'s3':97,'s4':55,'s5':88,
  's6':82,'s7':91,'s8':48,'s9':93,'s10':70,
  's11':85,'s12':58,'s13':96,'s14':78,'s15':99,
  's16':60,'s17':83,'s18':72,'s19':90,'s20':65,
};

export const ASSIGNMENT_SCORES = {
  's1':88,'s2':60,'s3':95,'s4':42,'s5':82,
  's6':75,'s7':90,'s8':35,'s9':87,'s10':65,
  's11':84,'s12':48,'s13':93,'s14':76,'s15':98,
  's16':55,'s17':80,'s18':68,'s19':88,'s20':62,
};

export const BEHAVIOR_FLAGS = {
  's2':['Late submissions frequently','Poor participation'],
  's4':['Missed 3 major tests','Disruptive behavior reported'],
  's8':['Critical attendance issue','Academic probation risk'],
  's12':['Declining trend over 2 months'],
  's16':['Low engagement in labs'],
};

export let AUDIT_LOG = [
  { time:'2026-03-11 19:02', user:'mr.smith', action:'Uploaded grades for Section A' },
  { time:'2026-03-11 18:45', user:'ms.jones', action:'Generated class report — Math Section B' },
  { time:'2026-03-11 17:30', user:'admin',    action:'Updated risk threshold to 60%' },
  { time:'2026-03-11 16:00', user:'mr.smith', action:'Added attendance records — March Week 1' },
  { time:'2026-03-10 14:22', user:'ms.jones', action:'Flagged student s8 for counselling' },
  { time:'2026-03-10 11:10', user:'admin',    action:'New user account created: sara (s19)' },
  { time:'2026-03-09 09:45', user:'admin',    action:'System backup completed' },
];

export const DEFAULT_CONFIG = {
  riskThresholdHigh: 50,
  riskThresholdMedium: 65,
  attendanceMinimum: 75,
  predictionWeight_grades: 0.55,
  predictionWeight_attendance: 0.25,
  predictionWeight_assignments: 0.20,
};

export function getStudents() {
  return USERS.filter(u => u.role === 'student').map(u => {
    const gh = GRADE_HISTORY[u.id];
    const latestGrades = {
      Math: gh.Math[gh.Math.length - 1],
      Phys: gh.Phys[gh.Phys.length - 1],
      Chem: gh.Chem[gh.Chem.length - 1],
      Eng:  gh.Eng[gh.Eng.length - 1],
      CS:   gh.CS[gh.CS.length - 1],
    };
    const avgGrade = Object.values(latestGrades).reduce((a,b) => a+b, 0) / 5;
    return {
      ...u,
      gradeHistory: gh,
      latestGrades,
      avgGrade: Math.round(avgGrade * 10) / 10,
      attendance: ATTENDANCE[u.id],
      assignmentScore: ASSIGNMENT_SCORES[u.id],
      behaviorFlags: BEHAVIOR_FLAGS[u.id] || [],
    };
  });
}

export function getStudentById(id) { return getStudents().find(s => s.id === id); }
export function getTeachers() { return USERS.filter(u => u.role === 'teacher'); }
export function getAdmins()   { return USERS.filter(u => u.role === 'admin'); }
export function getAllUsers()  { return USERS; }

export function subjectKey(subject) {
  const map = { 'Mathematics':'Math','Physics':'Phys','Chemistry':'Chem','English':'Eng','Computer Science':'CS' };
  return map[subject] || subject;
}

export function subjectFromKey(key) {
  const map = { Math:'Mathematics', Phys:'Physics', Chem:'Chemistry', Eng:'English', CS:'Computer Science' };
  return map[key] || key;
}
