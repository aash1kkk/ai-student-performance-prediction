import React from 'react';
import { useApp } from '../../context/AppContext.jsx';
import { AIEngine } from '../../lib/aiEngine.js';

export default function StudentRecommendations({ student }) {
  const { systemConfig } = useApp();
  const recs = AIEngine.generateRecommendations(student, systemConfig);
  return (
    <>
      <div className="card" style={{background:'linear-gradient(135deg,rgba(99,102,241,0.12),rgba(139,92,246,0.08))',borderColor:'rgba(99,102,241,0.25)'}}>
        <div style={{display:'flex',alignItems:'center',gap:'12px',marginBottom:'8px'}}>
          <div style={{fontSize:'28px'}}>🤖</div>
          <div>
            <div className="card-title" style={{margin:0}}>AI Study Recommendations</div>
            <div style={{fontSize:'13px',color:'var(--text-secondary)',marginTop:'3px'}}>Personalized plan generated based on your performance data and predicted outcomes.</div>
          </div>
        </div>
      </div>

      <div style={{display:'flex',flexDirection:'column',gap:'14px'}}>
        {recs.map((r,i) => {
          const badgeClass = r.level==='low'?'badge-danger':r.level==='mid'?'badge-warning':'badge-success';
          const badgeText  = r.level==='low'?'Priority':r.level==='mid'?'Improve':'Maintain';
          return (
            <div key={i} className="rec-card" style={{animation:`slide-up 0.${3+i}s ease both`}}>
              <div className="rec-icon">{r.icon}</div>
              <div className="rec-content">
                <div style={{display:'flex',alignItems:'center',gap:'8px',marginBottom:'4px'}}>
                  <div className="rec-title">{r.title}</div>
                  <span className={`badge ${badgeClass}`}>{badgeText}</span>
                </div>
                <div className="rec-desc">{r.desc}</div>
                {r.predictedScore !== undefined && (
                  <div style={{fontSize:'11px',color:'var(--text-muted)',marginTop:'6px'}}>
                    Predicted score: <strong style={{color:'var(--text-secondary)'}}>{r.predictedScore}</strong>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
