import React from 'react';
import { useApp } from '../../context/AppContext.jsx';
import { AIEngine } from '../../lib/aiEngine.js';
import { SUBJECT_ICONS } from '../../lib/data.js';

export default function TeacherReports({ teacher, students }) {
  const { systemConfig } = useApp();
  const analytics = AIEngine.getClassAnalytics(students, systemConfig);
  const dateStr = new Date().toLocaleDateString('en-IN',{year:'numeric',month:'long',day:'numeric'});

  return (
    <>
      <div className="report-actions" style={{marginBottom:'20px'}}>
        <button className="btn btn-primary" onClick={() => window.print()}>
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
          Export as PDF
        </button>
        <button className="btn btn-secondary" onClick={() => alert('Email report feature — integrate with your email provider.')}>
          📧 Email Report
        </button>
      </div>

      <div className="card" style={{borderColor:'rgba(99,102,241,0.3)'}}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:'20px'}}>
          <div>
            <div className="card-title" style={{fontSize:'18px'}}>📄 Class Performance Report</div>
            <div style={{fontSize:'13px',color:'var(--text-secondary)'}}>Generated: {dateStr} · Instructor: {teacher.name}</div>
          </div>
          <div className="badge badge-primary">Report</div>
        </div>

        <div className="kpi-grid" style={{marginBottom:'20px'}}>
          {[
            {label:'Total Enrolled', val:analytics.total},
            {label:'Class GPA Avg',  val:analytics.avgGPA},
            {label:'Pass Rate',      val:`${analytics.passRate}%`},
            {label:'Avg Attendance', val:`${analytics.avgAttendance}%`},
          ].map(t => (
            <div key={t.label} className="kpi-tile">
              <div className="kpi-label">{t.label}</div>
              <div className="kpi-value">{t.val}</div>
            </div>
          ))}
        </div>

        <div className="card-title">Grade Distribution</div>
        <div className="table-wrap" style={{marginBottom:'20px'}}>
          <table className="data-table">
            <thead><tr><th>Grade Range</th><th>Count</th><th>Percentage</th></tr></thead>
            <tbody>
              {Object.entries(analytics.dist).map(([g,c]) => (
                <tr key={g}><td>{g}</td><td>{c}</td><td>{Math.round(c/analytics.total*100)}%</td></tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card-title">Subject-wise Class Averages</div>
        <div className="table-wrap" style={{marginBottom:'20px'}}>
          <table className="data-table">
            <thead><tr><th>Subject</th><th>Class Average</th><th>Grade</th><th>Status</th></tr></thead>
            <tbody>
              {Object.entries(analytics.subjectAvgs).map(([sub,avg]) => (
                <tr key={sub}>
                  <td>{SUBJECT_ICONS[sub]||''} {sub}</td>
                  <td>{avg}</td>
                  <td>{AIEngine.letterGrade(avg)}</td>
                  <td><span className={`badge ${avg>=75?'badge-success':avg>=55?'badge-warning':'badge-danger'}`}>{avg>=75?'Good':avg>=55?'Average':'Poor'}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card-title">At-Risk Summary</div>
        <div style={{display:'flex',flexDirection:'column',gap:'8px'}}>
          {students.filter(s => AIEngine.classifyRisk(s,systemConfig)!=='On-Track').map(s => {
            const risk = AIEngine.classifyRisk(s,systemConfig);
            return (
              <div key={s.id} className={`alert-card ${risk==='At-Risk'?'danger':'warning'}`}>
                <span className="alert-icon">{risk==='At-Risk'?'🔴':'🟡'}</span>
                <span><strong>{s.name}</strong> ({s.studentId}) — Avg: {s.avgGrade}, Attendance: {s.attendance}% — <em>{risk}</em></span>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
