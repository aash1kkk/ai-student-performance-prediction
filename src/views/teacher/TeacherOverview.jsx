import React from 'react';
import { useApp } from '../../context/AppContext.jsx';
import { AIEngine } from '../../lib/aiEngine.js';
import { SUBJECTS, subjectKey } from '../../lib/data.js';
import CanvasChart from '../../components/CanvasChart.jsx';
import { drawBar, drawDoughnut } from '../../lib/charts.js';

export default function TeacherOverview({ students }) {
  const { systemConfig } = useApp();
  const analytics = AIEngine.getClassAnalytics(students, systemConfig);

  return (
    <>
      <div className="kpi-grid">
        {[
          { icon:'👥', bg:'rgba(99,102,241,0.12)', label:'Total Students',    val:analytics.total,             delta:'All sections',     cls:'positive' },
          { icon:'📊', bg:'rgba(16,185,129,0.12)', label:'Class Average',     val:analytics.avgGPA,            delta:AIEngine.letterGrade(analytics.avgGPA), cls:analytics.avgGPA>=65?'positive':'negative' },
          { icon:'📅', bg:'rgba(6,182,212,0.12)',  label:'Avg Attendance',    val:`${analytics.avgAttendance}%`,delta:analytics.avgAttendance>=75?'Above Min':'Below Min', cls:analytics.avgAttendance>=75?'positive':'negative' },
          { icon:'✅', bg:'rgba(16,185,129,0.12)', label:'Pass Rate',         val:`${analytics.passRate}%`,    delta:'≥45 marks',        cls:'positive' },
          { icon:'🚨', bg:'rgba(239,68,68,0.12)',  label:'At-Risk Students',  val:analytics.riskCounts['At-Risk'], delta:'Needs intervention', cls:'negative' },
          { icon:'⚠️', bg:'rgba(245,158,11,0.12)', label:'Needs Attention',   val:analytics.riskCounts['Needs Attention'], delta:'Monitor closely', cls:'' },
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
          <div className="card-title">Grade Distribution</div>
          <div className="chart-container">
            <CanvasChart deps={[students.length]} drawFn={c => drawBar(c, Object.keys(analytics.dist), [{data:Object.values(analytics.dist),color:'#6366f1'}])} />
          </div>
        </div>
        <div className="card">
          <div className="card-title">Risk Level Breakdown</div>
          <div style={{display:'flex',alignItems:'center',gap:'24px',padding:'12px 0'}}>
            <div style={{position:'relative'}}>
              <CanvasChart deps={[students.length]} drawFn={c => drawDoughnut(c,
                ['At-Risk','Needs Attention','On-Track'],
                [analytics.riskCounts['At-Risk'],analytics.riskCounts['Needs Attention'],analytics.riskCounts['On-Track']],
                {size:160,colors:['#ef4444','#f59e0b','#10b981']}
              )} />
              <div style={{position:'absolute',inset:0,display:'flex',alignItems:'center',justifyContent:'center',flexDirection:'column'}}>
                <span style={{fontWeight:800,fontSize:'20px'}}>{analytics.total}</span>
                <span style={{fontSize:'10px',color:'var(--text-muted)'}}>Total</span>
              </div>
            </div>
            <div style={{display:'flex',flexDirection:'column',gap:'12px',flex:1}}>
              {[
                {label:'At-Risk',val:analytics.riskCounts['At-Risk'],color:'#ef4444'},
                {label:'Needs Attention',val:analytics.riskCounts['Needs Attention'],color:'#f59e0b'},
                {label:'On-Track',val:analytics.riskCounts['On-Track'],color:'#10b981'},
              ].map(r => (
                <div key={r.label}>
                  <div className="progress-label-row">
                    <span className="progress-label" style={{color:r.color}}>● {r.label}</span>
                    <span className="progress-value">{r.val}</span>
                  </div>
                  <div className="progress-track" style={{height:'6px'}}>
                    <div className="progress-fill" style={{width:`${Math.round(r.val/analytics.total*100)}%`,background:r.color}}/>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-title">Subject-wise Class Average</div>
        <div className="chart-container">
          <CanvasChart deps={[students.length]} drawFn={c => drawBar(c,
            Object.keys(analytics.subjectAvgs).map(s=>s.split(' ')[0]),
            [{data:Object.values(analytics.subjectAvgs),color:'#06b6d4'}]
          )} />
        </div>
      </div>
    </>
  );
}
