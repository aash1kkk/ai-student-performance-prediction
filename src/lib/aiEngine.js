/* EduAI — AI Engine (ES Module) */
import { SUBJECTS, subjectKey, DEFAULT_CONFIG } from './data.js';

export const AIEngine = (() => {

  function predictSubjectScore(gradeHistory, attendance, assignmentScore, config) {
    const cfg = config || DEFAULT_CONFIG;
    const last3    = gradeHistory.slice(-3);
    const avgLast3 = last3.reduce((a,b) => a+b, 0) / last3.length;
    const trend    = (last3[2] - last3[0]) / 2;
    const w  = cfg.predictionWeight_grades;
    const wa = cfg.predictionWeight_attendance;
    const wj = cfg.predictionWeight_assignments;
    const raw = (avgLast3 * w) + (attendance * wa) + (assignmentScore * wj) + (trend * 0.5);
    return Math.min(100, Math.max(0, Math.round(raw * 10) / 10));
  }

  function predictAllSubjects(student, config) {
    const gh = student.gradeHistory;
    return {
      Mathematics:        predictSubjectScore(gh.Math, student.attendance, student.assignmentScore, config),
      Physics:            predictSubjectScore(gh.Phys, student.attendance, student.assignmentScore, config),
      Chemistry:          predictSubjectScore(gh.Chem, student.attendance, student.assignmentScore, config),
      English:            predictSubjectScore(gh.Eng,  student.attendance, student.assignmentScore, config),
      'Computer Science': predictSubjectScore(gh.CS,   student.attendance, student.assignmentScore, config),
    };
  }

  function classifyRisk(student, config) {
    const cfg = config || DEFAULT_CONFIG;
    const { riskThresholdHigh: H, riskThresholdMedium: M, attendanceMinimum: A } = cfg;
    if (student.avgGrade < H || student.attendance < A) return 'At-Risk';
    if (student.avgGrade < M) return 'Needs Attention';
    return 'On-Track';
  }

  function generateRecommendations(student, config) {
    const predictions = predictAllSubjects(student, config);
    const cfg = config || DEFAULT_CONFIG;
    const recs = [];
    const tips = {
      Mathematics: {
        high: { icon:'📐', title:'Advance to Calculus Sprint', desc:'You\'re excelling! Take on integration challenges and practice competitive math problems daily.' },
        mid:  { icon:'📐', title:'Strengthen Core Algebra', desc:'Practice 10 mixed algebra problems daily. Focus on functions, graphs, and equation solving.' },
        low:  { icon:'📐', title:'Math Fundamentals Workshop', desc:'Start with arithmetic foundations, work through Khan Academy Algebra I, and schedule weekly tutoring sessions.' },
      },
      Physics: {
        high: { icon:'⚛️', title:'Explore Advanced Mechanics', desc:'Attempt Olympiad-level kinematics and rotational dynamics problems to push your physics edge.' },
        mid:  { icon:'⚛️', title:'Master Newton\'s Laws', desc:'Revisit force diagrams and solve 5 numerical problems daily. Use PhET simulations for visual understanding.' },
        low:  { icon:'⚛️', title:'Physics Concept Building', desc:'Start with basic motion concepts. Watch 3B1B or Veritasium videos daily and join peer study groups.' },
      },
      Chemistry: {
        high: { icon:'🧪', title:'Tackle Organic Chemistry', desc:'Explore reaction mechanisms, stereochemistry, and work on IChO practice problems.' },
        mid:  { icon:'🧪', title:'Practice Balancing Equations', desc:'Dedicate 20 min/day to balancing complex equations and understanding mole concept deeply.' },
        low:  { icon:'🧪', title:'Chemistry Basics Review', desc:'Review periodic table trends, bonding basics, and use flashcards for element properties.' },
      },
      English: {
        high: { icon:'📖', title:'Academic Writing Excellence', desc:'Practice essay structuring for competitive exams. Read and analyze research papers regularly.' },
        mid:  { icon:'📖', title:'Improve Comprehension Skills', desc:'Read one article daily and summarize in 5 sentences. Practice grammar exercises for 15 min/day.' },
        low:  { icon:'📖', title:'English Foundational Program', desc:'Focus on vocabulary building with 10 new words/day. Practice basic grammar and use Grammarly for writing feedback.' },
      },
      'Computer Science': {
        high: { icon:'💻', title:'DSA & System Design Mastery', desc:'Practice LeetCode Medium/Hard problems and explore system design principles for software engineering.' },
        mid:  { icon:'💻', title:'Algorithm Practice', desc:'Solve 3 coding problems daily on HackerRank. Focus on sorting, searching, and basic data structures.' },
        low:  { icon:'💻', title:'CS Fundamentals Bootcamp', desc:'Start with Python basics, complete CS50, and practice logic building through simple automation scripts.' },
      },
    };
    for (const subject of SUBJECTS) {
      const score = predictions[subject];
      const level = score < cfg.riskThresholdHigh ? 'low' : score < cfg.riskThresholdMedium ? 'mid' : 'high';
      recs.push({ subject, predictedScore: score, level, ...tips[subject][level] });
    }
    recs.sort((a,b) => a.predictedScore - b.predictedScore);
    if (student.attendance < cfg.attendanceMinimum) {
      recs.unshift({ subject:'Attendance', predictedScore: student.attendance, level:'low',
        icon:'📅', title:'Critical: Improve Attendance',
        desc:`Your attendance is ${student.attendance}% — below the required ${cfg.attendanceMinimum}%. Attend all remaining classes; absences will impact your grade eligibility.`,
      });
    }
    return recs;
  }

  function generateAlerts(student, config) {
    const cfg = config || DEFAULT_CONFIG;
    const alerts = [];
    const predictions = predictAllSubjects(student, config);
    if (student.attendance < cfg.attendanceMinimum)
      alerts.push({ type:'danger', msg:`⚠️ Attendance at ${student.attendance}% — below the ${cfg.attendanceMinimum}% minimum. Risk of grade deduction.` });
    const weak = SUBJECTS.filter(s => predictions[s] < cfg.riskThresholdMedium);
    if (weak.length >= 3)
      alerts.push({ type:'danger', msg:`🔴 Predicted low scores in ${weak.length} subjects. Immediate academic intervention recommended.` });
    else if (weak.length > 0)
      alerts.push({ type:'warning', msg:`🟡 Performance declining in: ${weak.join(', ')}. Focus on recommended study plans.` });
    const gh = student.gradeHistory;
    const subs = ['Math','Phys','Chem','Eng','CS'];
    const avgTrend = subs.map(s => gh[s][gh[s].length-1] - gh[s][gh[s].length-3]).reduce((a,b)=>a+b,0)/5;
    if (avgTrend > 2)
      alerts.push({ type:'success', msg:`📈 Great progress! Your scores improved by avg ${avgTrend.toFixed(1)} pts over last 3 assessments.` });
    else if (avgTrend < -3)
      alerts.push({ type:'danger', msg:`📉 Score trend is declining (avg ${Math.abs(avgTrend).toFixed(1)} pts drop). Review your study schedule urgently.` });
    if (student.behaviorFlags.length > 0)
      alerts.push({ type:'warning', msg:`⚡ Instructor notes: ${student.behaviorFlags.join('; ')}.` });
    if (!alerts.length)
      alerts.push({ type:'success', msg:`✅ Excellent standing! Keep up your current study pace and performance.` });
    return alerts;
  }

  function getClassAnalytics(students, config) {
    const cfg = config || DEFAULT_CONFIG;
    const total = students.length;
    const dist = {'A (90-100)':0,'B (75-89)':0,'C (60-74)':0,'D (45-59)':0,'F (<45)':0};
    students.forEach(s => {
      if (s.avgGrade>=90) dist['A (90-100)']++;
      else if (s.avgGrade>=75) dist['B (75-89)']++;
      else if (s.avgGrade>=60) dist['C (60-74)']++;
      else if (s.avgGrade>=45) dist['D (45-59)']++;
      else dist['F (<45)']++;
    });
    const subjectAvgs = {};
    SUBJECTS.forEach(sub => {
      const key = subjectKey(sub);
      const scores = students.map(s => s.latestGrades[key] || 0);
      subjectAvgs[sub] = Math.round(scores.reduce((a,b)=>a+b,0)/scores.length*10)/10;
    });
    const riskCounts = {'At-Risk':0,'Needs Attention':0,'On-Track':0};
    students.forEach(s => { riskCounts[classifyRisk(s, cfg)]++; });
    const avgGPA        = Math.round(students.reduce((a,s)=>a+s.avgGrade,0)/total*10)/10;
    const avgAttendance = Math.round(students.reduce((a,s)=>a+s.attendance,0)/total);
    const passRate      = Math.round(students.filter(s=>s.avgGrade>=45).length/total*100);
    return { dist, subjectAvgs, riskCounts, avgGPA, avgAttendance, passRate, total };
  }

  function letterGrade(score) {
    if (score>=90) return 'A+';
    if (score>=85) return 'A';
    if (score>=80) return 'A-';
    if (score>=75) return 'B+';
    if (score>=70) return 'B';
    if (score>=65) return 'B-';
    if (score>=60) return 'C+';
    if (score>=55) return 'C';
    if (score>=50) return 'C-';
    if (score>=45) return 'D';
    return 'F';
  }

  return { predictAllSubjects, classifyRisk, generateRecommendations, generateAlerts, getClassAnalytics, letterGrade };
})();
