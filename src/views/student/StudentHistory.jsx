import React from 'react';
import { AIEngine } from '../../lib/aiEngine.js';
import { SUBJECTS, subjectKey, SUBJECT_ICONS } from '../../lib/data.js';
import CanvasChart from '../../components/CanvasChart.jsx';
import { drawLine, drawSparkline, PALETTE } from '../../lib/charts.js';

const EXAM_LABELS = ['Exam 1','Exam 2','Exam 3','Exam 4','Exam 5'];
const colors = ['#6366f1','#8b5cf6','#06b6d4','#10b981','#f59e0b'];

export default function StudentHistory({ student }) {
  const gh = student.gradeHistory;
  const datasets = SUBJECTS.map((sub,i) => ({data: gh[subjectKey(sub)], color: colors[i]}));

  return (
    <>
      <div className="card">
        <div className="card-title">Grade Trend — All Subjects (5 Exams)</div>
        <div className="chart-container">
          <CanvasChart deps={[student.id]} drawFn={c => drawLine(c, ['E1','E2','E3','E4','E5'], datasets, {height:'280px'})} style={{height:'280px'}} />
        </div>
        <div className="chart-legend">
          {SUBJECTS.map((s,i) => (
            <div key={s} className="legend-item">
              <div className="legend-dot" style={{background:colors[i]}}/>
              {s}
            </div>
          ))}
        </div>
      </div>

      <div className="grid-2">
        {SUBJECTS.map((sub,si) => {
          const key   = subjectKey(sub);
          const data  = gh[key];
          const avg   = Math.round(data.reduce((a,b)=>a+b,0)/data.length);
          const best  = Math.max(...data);
          const worst = Math.min(...data);
          const trend = data[data.length-1] - data[0];
          return (
            <div key={sub} className="card">
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'14px'}}>
                <div className="card-title" style={{margin:0}}>{SUBJECT_ICONS[sub]} {sub}</div>
                <span className={`badge ${avg>=75?'badge-success':avg>=55?'badge-warning':'badge-danger'}`}>{AIEngine.letterGrade(avg)}</span>
              </div>
              <div style={{display:'flex',flexDirection:'column',gap:'8px',marginBottom:'14px'}}>
                <div className="compare-row"><span className="compare-label">Average</span><span className="compare-value">{avg}</span></div>
                <div className="compare-row"><span className="compare-label">Best Score</span><span className="compare-value" style={{color:'var(--accent2)'}}>{best}</span></div>
                <div className="compare-row"><span className="compare-label">Worst Score</span><span className="compare-value" style={{color:'var(--danger)'}}>{worst}</span></div>
                <div className="compare-row"><span className="compare-label">Overall Trend</span><span className={`compare-value${trend<0?' kpi-delta negative':''}`}>{trend>=0?`▲ +${trend}`:`▼ ${trend}`} pts</span></div>
              </div>
              <CanvasChart
                deps={[student.id, sub]}
                drawFn={c => drawSparkline(c, data, colors[si])}
                className="sparkline-canvas"
                style={{width:'100%',height:'50px'}}
              />
            </div>
          );
        })}
      </div>

      <div className="card">
        <div className="card-title">Detailed Score Table</div>
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr>
              <th>Subject</th>
              {EXAM_LABELS.map(e => <th key={e}>{e}</th>)}
              <th>Avg</th><th>Grade</th>
            </tr></thead>
            <tbody>
              {SUBJECTS.map(sub => {
                const key  = subjectKey(sub);
                const data = gh[key];
                const avg  = Math.round(data.reduce((a,b)=>a+b,0)/data.length);
                return (
                  <tr key={sub}>
                    <td><strong>{SUBJECT_ICONS[sub]} {sub}</strong></td>
                    {data.map((d,i) => <td key={i}>{d}</td>)}
                    <td><strong>{avg}</strong></td>
                    <td><span className={`badge ${avg>=75?'badge-success':avg>=55?'badge-warning':'badge-danger'}`}>{AIEngine.letterGrade(avg)}</span></td>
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
