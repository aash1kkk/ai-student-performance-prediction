import React from 'react';
import { useApp } from '../../context/AppContext.jsx';
import { AIEngine } from '../../lib/aiEngine.js';
import { SUBJECTS, subjectKey } from '../../lib/data.js';
import CanvasChart from '../../components/CanvasChart.jsx';
import { drawAttendanceRing, drawLine } from '../../lib/charts.js';

export default function StudentAttendance({ student }) {
  const { systemConfig } = useApp();
  const flags    = student.behaviorFlags;
  const att      = student.attendance;
  const attColor = att >= 75 ? '#10b981' : att >= 60 ? '#f59e0b' : '#ef4444';
  const minAtt   = systemConfig.attendanceMinimum;

  const attLevels    = [50,60,70,80,90,100];
  const impactScores = attLevels.map(a => {
    const fake = {...student, attendance:a};
    return Math.round(Object.values(AIEngine.predictAllSubjects(fake, systemConfig)).reduce((x,y)=>x+y,0)/5);
  });

  return (
    <>
      <div className="grid-2">
        <div className="card">
          <div className="card-title">Attendance Overview</div>
          <div className="ring-wrap" style={{justifyContent:'center',padding:'20px 0'}}>
            <div className="ring-svg-wrap">
              <CanvasChart
                deps={[att]}
                drawFn={c => drawAttendanceRing(c, att, {size:160})}
                style={{width:'160px',height:'160px'}}
              />
              <div className="ring-center-text">
                <span className="ring-percent" style={{color:attColor}}>{att}%</span>
                <span className="ring-sub">Present</span>
              </div>
            </div>
            <div className="ring-stats">
              <div><div className="ring-stat-label">Status</div><div className="ring-stat-value" style={{color:attColor,fontSize:'16px'}}>{att>=75?'✓ Good':att>=60?'⚠ Warning':'✗ Critical'}</div></div>
              <div><div className="ring-stat-label">Required Min</div><div className="ring-stat-value" style={{fontSize:'18px'}}>{minAtt}%</div></div>
              <div><div className="ring-stat-label">Gap</div><div className="ring-stat-value" style={{fontSize:'16px',color:att>=minAtt?'#10b981':'#ef4444'}}>{att>=minAtt?`+${att-minAtt}% above`:`${minAtt-att}% below required`}</div></div>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="card-title">Assignment Performance</div>
          <div style={{display:'flex',flexDirection:'column',gap:'12px',paddingTop:'10px'}}>
            <div className="compare-row"><span className="compare-label">Avg Assignment Score</span><span className="compare-value">{student.assignmentScore}%</span></div>
            <div className="compare-row"><span className="compare-label">Submitted on Time</span><span className="compare-value">{Math.max(50,student.assignmentScore-5)}%</span></div>
            <div className="compare-row"><span className="compare-label">Participation Score</span><span className="compare-value">{Math.min(100,student.assignmentScore+5)}%</span></div>
            <div style={{marginTop:'8px'}}>
              <div className="progress-label-row"><span className="progress-label">Assignment Score</span></div>
              <div className="progress-track" style={{height:'12px'}}>
                <div className={`progress-fill ${student.assignmentScore>=75?'success':student.assignmentScore>=55?'warning':'danger'}`} style={{width:`${student.assignmentScore}%`}}/>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-title">⚡ Instructor Notes</div>
        {flags.length > 0 ? (
          <div style={{display:'flex',flexDirection:'column',gap:'8px'}}>
            {flags.map((f,i) => (
              <div key={i} className="alert-card warning">
                <span className="alert-icon">⚠️</span><span>{f}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="alert-card success">
            <span className="alert-icon">✅</span><span>No behavioral flags. Keep up the excellent conduct!</span>
          </div>
        )}
      </div>

      <div className="card">
        <div className="card-title">Attendance Impact on Predicted Grades</div>
        <p style={{fontSize:'13px',color:'var(--text-secondary)',marginBottom:'16px'}}>
          Attendance contributes <strong>25%</strong> to the AI grade prediction. Below is how your attendance level affects your predicted score across subjects.
        </p>
        <div className="chart-container">
          <CanvasChart deps={[att]} drawFn={c => drawLine(c, attLevels.map(a=>a+'%'), [{data:impactScores,color:'#06b6d4'}], {height:'200px'})} />
        </div>
      </div>
    </>
  );
}
