import React from 'react';
import { useApp } from '../../context/AppContext.jsx';
import { AIEngine } from '../../lib/aiEngine.js';
import { SUBJECTS, subjectKey, SUBJECT_ICONS } from '../../lib/data.js';
import CanvasChart from '../../components/CanvasChart.jsx';
import { drawBar, drawSparkline } from '../../lib/charts.js';

export default function StudentPredictions({ student }) {
  const { systemConfig } = useApp();
  const preds = AIEngine.predictAllSubjects(student, systemConfig);
  const shortLabels = SUBJECTS.map(s => s.split(' ')[0]);
  const curr  = SUBJECTS.map(s => student.latestGrades[subjectKey(s)]);
  const pred  = SUBJECTS.map(s => preds[s]);

  return (
    <>
      <div className="card" style={{marginBottom:'8px'}}>
        <div className="card-title">🤖 How AI Predicts Your Grades</div>
        <p style={{fontSize:'13.5px',color:'var(--text-secondary)',lineHeight:'1.7'}}>
          The EduAI prediction model uses a <strong>weighted regression formula</strong> combining:{' '}
          <strong>55%</strong> historical grade average · <strong>25%</strong> attendance rate · <strong>20%</strong> assignment performance · plus a <strong>trend factor</strong>.
        </p>
      </div>

      <div className="grid-2">
        {SUBJECTS.map(sub => {
          const key     = subjectKey(sub);
          const current = student.latestGrades[key];
          const p       = preds[sub];
          const diff    = p - current;
          const diffTxt = diff >= 0 ? `+${diff.toFixed(1)}` : diff.toFixed(1);
          const diffCls = diff >= 0 ? 'positive' : 'negative';
          const scoreClass = p >= 75 ? 'score-high' : p >= 55 ? 'score-mid' : 'score-low';
          const fillCls    = p >= 75 ? 'success' : p >= 55 ? 'warning' : 'danger';
          return (
            <div key={sub} className="card">
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:'16px'}}>
                <div>
                  <div style={{fontSize:'24px',marginBottom:'4px'}}>{SUBJECT_ICONS[sub]}</div>
                  <div className="card-title" style={{margin:0}}>{sub}</div>
                </div>
                <div className={`pred-score ${scoreClass}`} style={{fontSize:'24px',padding:'6px 14px'}}>{p}</div>
              </div>
              <div style={{display:'flex',flexDirection:'column',gap:'8px'}}>
                <div className="compare-row"><span className="compare-label">Current Score</span><span className="compare-value">{current}</span></div>
                <div className="compare-row"><span className="compare-label">AI Predicted</span><span className="compare-value">{p} <span className={`kpi-delta ${diffCls}`} style={{fontSize:'12px'}}>{diffTxt}</span></span></div>
                <div className="compare-row"><span className="compare-label">Grade</span><span className="compare-value">{AIEngine.letterGrade(p)}</span></div>
              </div>
              <div style={{marginTop:'12px'}}>
                <div className="progress-label-row" style={{marginBottom:'6px'}}><span className="progress-label">Predicted score</span></div>
                <div className="progress-track"><div className={`progress-fill ${fillCls}`} style={{width:`${p}%`}}/></div>
              </div>
              <div style={{marginTop:'14px'}}>
                <div style={{fontSize:'11px',color:'var(--text-muted)',marginBottom:'6px'}}>Grade Trend (last 5 exams)</div>
                <CanvasChart
                  deps={[student.id, sub]}
                  drawFn={c => drawSparkline(c, student.gradeHistory[key], '#6366f1')}
                  className="sparkline-canvas"
                  style={{width:'100%',height:'40px'}}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="card">
        <div className="card-title">Predicted Score Comparison (All Subjects)</div>
        <div className="chart-container">
          <CanvasChart deps={[student.id]} drawFn={c => drawBar(c, shortLabels, [
            {data:curr, color:'#6366f1'},
            {data:pred, color:'#06b6d4'},
          ])} />
        </div>
      </div>
    </>
  );
}
