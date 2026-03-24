import React from 'react';
import { useApp } from '../../context/AppContext.jsx';
import { AIEngine } from '../../lib/aiEngine.js';
import { SUBJECT_ICONS } from '../../lib/data.js';
import CanvasChart from '../../components/CanvasChart.jsx';
import { drawBar } from '../../lib/charts.js';

export default function TeacherAtRisk({ students }) {
  const { systemConfig } = useApp();
  const atRisk = [...students]
    .filter(s => AIEngine.classifyRisk(s, systemConfig) !== 'On-Track')
    .sort((a,b) => a.avgGrade - b.avgGrade);

  function sendIntervention(name) {
    alert(`📨 Intervention notification sent to ${name}.\n\nA counselling alert and study plan have been dispatched to the student and their parents/guardian.`);
  }

  return (
    <>
      <div className="section-header">
        <div>
          <div className="section-title">🚨 Students Requiring Intervention</div>
          <div className="section-subtitle">{atRisk.length} students identified by AI analysis</div>
        </div>
      </div>

      <div className="kpi-grid" style={{gridTemplateColumns:'repeat(3,1fr)'}}>
        {atRisk.slice(0,3).map(s => {
          const risk = AIEngine.classifyRisk(s, systemConfig);
          return (
            <div key={s.id} className="kpi-tile" style={{borderColor:risk==='At-Risk'?'rgba(239,68,68,0.3)':'rgba(245,158,11,0.3)'}}>
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                <div className="kpi-icon" style={{fontSize:'20px',background:risk==='At-Risk'?'var(--danger-light)':'var(--warning-light)'}}>⚠️</div>
                <span className={`badge ${risk==='At-Risk'?'badge-danger':'badge-warning'}`}>{risk}</span>
              </div>
              <div className="kpi-label" style={{marginTop:'8px'}}>{s.studentId}</div>
              <div className="kpi-value" style={{fontSize:'18px'}}>{s.name}</div>
              <div className="kpi-delta negative">Avg: {s.avgGrade} | Att: {s.attendance}%</div>
            </div>
          );
        })}
      </div>

      <div className="card" style={{padding:0}}>
        <div style={{padding:'20px 24px 0'}}><div className="card-title">At-Risk Students — Detailed Analysis</div></div>
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr>
              <th>Student</th><th>Risk Level</th><th>Avg Grade</th><th>Attendance</th>
              <th>Weakest Subject</th><th>AI Recommendation</th><th>Action</th>
            </tr></thead>
            <tbody>
              {atRisk.map(s => {
                const risk    = AIEngine.classifyRisk(s, systemConfig);
                const recs    = AIEngine.generateRecommendations(s, systemConfig);
                const weakest = recs[0];
                const riskCls = risk==='At-Risk'?'badge-danger':'badge-warning';
                const rowCls  = risk==='At-Risk'?'row-risk-high':'row-risk-medium';
                return (
                  <tr key={s.id} className={rowCls}>
                    <td>
                      <div style={{fontWeight:600}}>{s.name}</div>
                      <div style={{fontSize:'11px',color:'var(--text-muted)'}}>{s.studentId} · Section {s.section}</div>
                    </td>
                    <td><span className={`badge ${riskCls}`}>{risk}</span></td>
                    <td><span style={{color:s.avgGrade<50?'var(--danger)':s.avgGrade<65?'var(--warning)':'inherit'}}>{s.avgGrade}</span></td>
                    <td><span style={{color:s.attendance<75?'var(--danger)':s.attendance<85?'var(--warning)':'var(--accent2)'}}>{s.attendance}%</span></td>
                    <td>{weakest ? (SUBJECT_ICONS[weakest.subject]||'⚠️') + ' ' + weakest.subject : '—'}</td>
                    <td style={{maxWidth:'200px',fontSize:'12px',color:'var(--text-secondary)'}}>{weakest ? weakest.title : '—'}</td>
                    <td>
                      <button className="btn btn-secondary btn-sm" onClick={() => sendIntervention(s.name)}>
                        📨 Intervene
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <div className="card-title">Risk Level vs Grade Distribution</div>
        <div className="chart-container">
          <CanvasChart deps={[students.length]} drawFn={c => drawBar(c,
            atRisk.map(s => s.name.split(' ')[0]),
            [
              {data:atRisk.map(s=>s.avgGrade),   color:'#6366f1'},
              {data:atRisk.map(s=>s.attendance),  color:'#ef4444'},
            ]
          )} />
        </div>
      </div>
    </>
  );
}
