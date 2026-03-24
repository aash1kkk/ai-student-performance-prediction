const API_BASE = "http://localhost:8080";

export const APIBridge = {
  async fetchStudents() {
    try {
      const res = await fetch(`${API_BASE}/api/students`);
      return res.ok ? await res.json() : null;
    } catch { return null; }
  },

  async predictGrade(student) {
    try {
      const gh       = student.gradeHistory;
      const last2    = (key) => ({ prev: gh[key][gh[key].length-2], last: gh[key][gh[key].length-1] });
      const math     = last2("Math");
      const absences = Math.round((1 - student.attendance/100) * 30);
      const body = {
        student_id: student.studentId || student.id,
        g1: math.prev, g2: math.last,
        absences, studytime: 2, failures: 0,
        schoolsup: 0, medu: 3, fedu: 3,
        attendance: student.attendance
      };
      const res = await fetch(`${API_BASE}/api/predict/grade`, {
        method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(body)
      });
      const data = await res.json();
      return data.predicted_grade;
    } catch { return null; }
  },

  async predictRisk(student) {
    try {
      const gh = student.gradeHistory;
      const absences = Math.round((1 - student.attendance/100) * 30);
      const body = {
        student_id: student.studentId || student.id,
        g1: gh.Math[gh.Math.length-2], g2: gh.Math[gh.Math.length-1],
        absences, studytime:2, failures:0, schoolsup:0, medu:3, fedu:3,
        attendance: student.attendance
      };
      const res = await fetch(`${API_BASE}/api/predict/risk`, {
        method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(body)
      });
      return await res.json();
    } catch { return null; }
  },

  async fetchConfig() {
    try {
      const res = await fetch(`${API_BASE}/api/config`);
      return res.ok ? await res.json() : null;
    } catch { return null; }
  },

  async saveConfig(cfg) {
    try {
      const res = await fetch(`${API_BASE}/api/config`, {
        method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(cfg)
      });
      return res.ok;
    } catch { return false; }
  },

  async updateGrade(studentId, subject, examNumber, score) {
    try {
      const res = await fetch(`${API_BASE}/api/grades/update`, {
        method:"POST", headers:{"Content-Type":"application/json"},
        body: JSON.stringify({ student_id:studentId, subject, exam_number:examNumber, score })
      });
      return res.ok;
    } catch { return false; }
  },

  async updateAttendance(studentId, attendance) {
    try {
      const res = await fetch(`${API_BASE}/api/attendance/update`, {
        method:"POST", headers:{"Content-Type":"application/json"},
        body: JSON.stringify({ student_id:studentId, attendance })
      });
      return res.ok;
    } catch { return false; }
  },

  async login(username, password, role) {
    try {
      const res = await fetch(`${API_BASE}/api/auth/login`, {
        method:"POST", headers:{"Content-Type":"application/json"},
        body: JSON.stringify({ username, password, role })
      });
      return res.ok ? await res.json() : null;
    } catch { return null; }
  },

  async getFeatureImportance() {
    try {
      const res = await fetch(`${API_BASE}/api/predict/feature-importance`);
      return res.ok ? await res.json() : null;
    } catch { return null; }
  },

  async batchPredict() {
    try {
      const res = await fetch(`${API_BASE}/api/predict/batch`, { method:"POST" });
      return res.ok ? await res.json() : null;
    } catch { return null; }
  },

  async retrain() {
    try {
      const res = await fetch(`${API_BASE}/api/retrain`, { method:"POST" });
      return res.ok ? await res.json() : null;
    } catch { return null; }
  },

  async getAuditLog() {
    try {
      const res = await fetch(`${API_BASE}/api/audit`);
      return res.ok ? await res.json() : null;
    } catch { return null; }
  },

  async getClassAnalytics() {
    try {
      const res = await fetch(`${API_BASE}/api/analytics/class`);
      return res.ok ? await res.json() : null;
    } catch { return null; }
  },

  async getUsers() {
    try {
      const res = await fetch(`${API_BASE}/api/users`);
      return res.ok ? await res.json() : null;
    } catch { return null; }
  },

  async addUser(userData) {
    try {
      const res = await fetch(`${API_BASE}/api/users/add`, {
        method:"POST", headers:{"Content-Type":"application/json"},
        body: JSON.stringify(userData)
      });
      return res.ok ? await res.json() : null;
    } catch { return null; }
  },

  async deleteUser(userId) {
    try {
      const res = await fetch(`${API_BASE}/api/users/${userId}`, { method:"DELETE" });
      return res.ok;
    } catch { return false; }
  },
};
