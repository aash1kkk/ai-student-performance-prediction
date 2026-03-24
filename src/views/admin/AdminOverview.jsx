import React from 'react';
import { useApp } from '../../context/AppContext.jsx';
import { AIEngine } from '../../lib/aiEngine.js';
import CanvasChart from '../../components/CanvasChart.jsx';
import { drawBar, drawDoughnut } from '../../lib/charts.js';

export default function AdminOverview() {
  const { systemConfig, students, users } = useApp();
  const teachers  = users.filter(u => u.role === 'teacher');
  const analytics = AIEngine.getClassAnalytics(students, systemConfig);
  const atRisk    = students.filter(s => AIEngine.classifyRisk(s, systemConfig) === 'At-Risk').length;
  const sorted    = [...students].sort((a,b) => b.avgGrade - a.avgGrade);
  const topBottom = [...sorted.slice(0,5), ...sorted.slice(-3)];

  return (
    <>
      <div className="kpi-grid">
        {[
          { icon:'🏫', bg:'rgba(99,102,241,0.12)', label:'Total Students',   val:students.length, delta:'3 sections', cls:'positive' },
          { icon:'👨‍🏫', bg:'rgba(6,182,212,0.12)',  label:'Teaching Staff',   val:teachers.length, delta:'Active',     cls:'positive' },
          { icon:'📊', bg:'rgba(16,185,129,0.12)',  label:'Institution GPA',  val:analytics.avgGPA, delta:`${AIEngine.letterGrade(analytics.avgGPA)} Average`, cls:'positive' },
          { icon:'✅', bg:'rgba(16,185,129,0.12)',  label:'Pass Rate',        val:`${analytics.passRate}%`, delta:'Overall', cls:'positive' },
          { icon:'🚨', bg:'rgba(239,68,68,0.12)',   label:'At-Risk Students', val:atRisk, delta:'Need intervention', cls:'negative' },
          { icon:'📅', bg:'rgba(245,158,11,0.12)',  label:'Avg Attendance',   val:`${analytics.avgAttendance}%`, delta:analytics.avgAttendance>=75?'Above min':'Below min', cls:analytics.avgAttendance>=75?'positive':'negative' },
        ].map((t,i) => (
          <div key={i} className="kpi-tile">
            <div className="kpi-icon" style={{fontSize:'22px',background:t.bg}}>{t.icon}</div>
            <div className="kpi-label">{t.label}</div>
            <div className="kpi-value">{t.val}</div>
            <div className={`kpi-delta ${t.cls}`}>{t.delta}</div>
          </div>
        ))}
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-title">Overall Grade Distribution</div>
          <div className="chart-container">
            <CanvasChart deps={[]} drawFn={c => drawBar(c, Object.keys(analytics.dist), [{data:Object.values(analytics.dist),color:'#6366f1'}])} />
          </div>
        </div>
        <div className="card">
          <div className="card-title">Risk Distribution</div>
          <div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:'24px',padding:'12px 0'}}>
            <div style={{position:'relative'}}>
              <CanvasChart deps={[]} drawFn={c => drawDoughnut(c,
                ['At-Risk','Needs Attention','On-Track'],
                [analytics.riskCounts['At-Risk'],analytics.riskCounts['Needs Attention'],analytics.riskCounts['On-Track']],
                {size:160,colors:['#ef4444','#f59e0b','#10b981']}
              )} />
              <div style={{position:'absolute',inset:0,display:'flex',alignItems:'center',justifyContent:'center',flexDirection:'column'}}>
                <span style={{fontWeight:800,fontSize:'18px'}}>{students.length}</span>
                <span style={{fontSize:'10px',color:'var(--text-muted)'}}>Total</span>
              </div>
            </div>
            <div style={{display:'flex',flexDirection:'column',gap:'14px'}}>
              {Object.entries(analytics.riskCounts).map(([k,v]) => {
                const c = k==='At-Risk'?'#ef4444':k==='Needs Attention'?'#f59e0b':'#10b981';
                return (
                  <div key={k} className="legend-item">
                    <div className="legend-dot" style={{background:c}}/>
                    {k}: <strong>{v}</strong>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-title">Top & Bottom Performers</div>
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>Rank</th><th>Student</th><th>Section</th><th>Avg Grade</th><th>Attendance</th><th>Status</th></tr></thead>
            <tbody>
              {topBottom.map((s,i) => {
                const isTop = i < 5;
                const rank  = isTop ? `🥇 #${i+1}` : '⬇ Bottom';
                const risk  = AIEngine.classifyRisk(s, systemConfig);
                return (
                  <tr key={`${s.id}-${i}`}>
                    <td>{rank}</td>
                    <td><strong>{s.name}</strong></td>
                    <td>{s.section}</td>
                    <td><strong style={{color:isTop?'var(--accent2)':'var(--danger)'}}>{s.avgGrade}</strong></td>
                    <td>{s.attendance}%</td>
                    <td><span className={`badge ${risk==='At-Risk'?'badge-danger':risk==='Needs Attention'?'badge-warning':'badge-success'}`}>{risk}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
