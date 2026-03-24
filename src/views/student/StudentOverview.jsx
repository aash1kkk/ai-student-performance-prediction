import React from 'react';
import { useApp } from '../../context/AppContext.jsx';
import { AIEngine } from '../../lib/aiEngine.js';
import { SUBJECTS, subjectKey, SUBJECT_ICONS } from '../../lib/data.js';
import CanvasChart from '../../components/CanvasChart.jsx';
import { drawBar } from '../../lib/charts.js';

export default function StudentOverview({ student }) {
  const { systemConfig } = useApp();
  const preds  = AIEngine.predictAllSubjects(student, systemConfig);
  const alerts = AIEngine.generateAlerts(student, systemConfig);
  const risk   = AIEngine.classifyRisk(student, systemConfig);
  const riskClass = risk === 'At-Risk' ? 'badge-danger' : risk === 'Needs Attention' ? 'badge-warning' : 'badge-success';

  const avgPred = Math.round(Object.values(preds).reduce((a,b)=>a+b,0)/5);
  const gh = student.gradeHistory;
  const subs = ['Math','Phys','Chem','Eng','CS'];
  const prevAvg = subs.map(s => gh[s][gh[s].length-2]).reduce((a,b)=>a+b,0)/5;
  const trend   = student.avgGrade - prevAvg;
  const trendTxt = trend >= 0 ? `▲ +${trend.toFixed(1)}` : `▼ ${trend.toFixed(1)}`;
  const trendCls = trend >= 0 ? 'positive' : 'negative';

  const latestData = SUBJECTS.map(s => student.latestGrades[subjectKey(s)]);
  const predData   = SUBJECTS.map(s => preds[s]);
  const shortLabels = SUBJECTS.map(s => s.split(' ')[0]);

  return (
    <>
      {/* Alerts */}
      <div style={{display:'flex',flexDirection:'column',gap:'10px'}}>
        {alerts.map((a,i) => (
          <div key={i} className={`alert-card ${a.type}`}>
            <span className="alert-icon"/>
            <span>{a.msg}</span>
          </div>
        ))}
      </div>

      {/* KPIs */}
      <div className="kpi-grid">
        {[
          { icon:'📊', bg:'rgba(99,102,241,0.12)',  label:'Current Average',  val:student.avgGrade, delta:trendTxt, deltaCls:trendCls },
          { icon:'🎯', bg:'rgba(6,182,212,0.12)',   label:'AI Predicted Avg', val:avgPred, delta:avgPred >= student.avgGrade ? '▲ Improving':'▼ Attention needed', deltaCls:avgPred>=student.avgGrade?'positive':'negative' },
          { icon:'📅', bg:'rgba(16,185,129,0.12)',  label:'Attendance',       val:`${student.attendance}%`, delta:student.attendance>=75?'✓ Above minimum':'✗ Below 75% minimum', deltaCls:student.attendance>=75?'positive':'negative' },
          { icon:'📝', bg:'rgba(245,158,11,0.12)',  label:'Assignments',      val:`${student.assignmentScore}%`, delta:'Avg score', deltaCls:'' },
          { icon:'🏅', bg:'rgba(139,92,246,0.12)',  label:'Letter Grade',     val:AIEngine.letterGrade(student.avgGrade), delta:<span className={`badge ${riskClass}`}>{risk}</span>, deltaCls:'' },
          { icon:'🧠', bg:'rgba(239,68,68,0.12)',   label:'Year / Section',   val:`Y${student.year}`, delta:`Section ${student.section}`, deltaCls:'' },
        ].map((tile,i) => (
          <div key={i} className="kpi-tile">
            <div className="kpi-icon" style={{background:tile.bg,fontSize:'22px'}}>{tile.icon}</div>
            <div className="kpi-label">{tile.label}</div>
            <div className="kpi-value">{tile.val}</div>
            <div className={`kpi-delta ${tile.deltaCls}`}>{tile.delta}</div>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid-2">
        <div className="card">
          <div className="card-title">Current Grade by Subject</div>
          <div className="chart-container">
            <CanvasChart deps={[student.id]} drawFn={c => drawBar(c, shortLabels, [{data:latestData, color:'#6366f1'}])} />
          </div>
        </div>
        <div className="card">
          <div className="card-title">AI Predicted Score vs Current</div>
          <div className="chart-container">
            <CanvasChart deps={[student.id]} drawFn={c => drawBar(c, shortLabels, [
              {data:latestData, color:'#6366f1'},
              {data:predData,   color:'#06b6d4'},
            ])} />
          </div>
        </div>
      </div>

      {/* Subject progress breakdown */}
      <div className="card">
        <div className="card-title">Subject Performance Breakdown</div>
        <div style={{display:'flex',flexDirection:'column',gap:'14px'}}>
          {SUBJECTS.map(sub => {
            const key   = subjectKey(sub);
            const score = student.latestGrades[key];
            const pred  = preds[sub];
            const cls   = score >= 75 ? 'success' : score >= 55 ? 'warning' : 'danger';
            const pscore = pred>=75?'score-high':pred>=55?'score-mid':'score-low';
            return (
              <div key={sub}>
                <div className="progress-label-row">
                  <span className="progress-label">{SUBJECT_ICONS[sub]} {sub}</span>
                  <span style={{display:'flex',gap:'8px',alignItems:'center'}}>
                    <span className="progress-value">{score}/100</span>
                    <span className={`pred-score ${pscore}`}>Pred: {pred}</span>
                  </span>
                </div>
                <div className="progress-track">
                  <div className={`progress-fill ${cls}`} style={{width:`${score}%`}}/>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
