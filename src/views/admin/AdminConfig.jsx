import React, { useState } from 'react';
import { useApp } from '../../context/AppContext.jsx';
import { DEFAULT_CONFIG } from '../../lib/data.js';

export default function AdminConfig() {
  const { systemConfig, setSystemConfig, addAuditEntry } = useApp();
  const [cfg, setCfg] = useState({ ...systemConfig });
  const [result, setResult] = useState('');

  function saveConfig() {
    setSystemConfig({ ...cfg });
    addAuditEntry({ time: new Date().toLocaleString('sv').slice(0,16), user:'admin', action:'System configuration updated' });
    setResult('✅ Configuration saved locally. Predictions updated.');
    setTimeout(() => setResult(''), 4000);
  }

  function resetConfig() {
    const def = { ...DEFAULT_CONFIG };
    setCfg(def);
    setSystemConfig(def);
  }

  function field(label, key, step, min, max) {
    return (
      <div key={key} className="form-group">
        <label>{label}</label>
        <input type="number" step={step} min={min} max={max} className="form-input"
          value={cfg[key]}
          onChange={e => setCfg(prev => ({...prev, [key]: parseFloat(e.target.value)||0}))}
        />
      </div>
    );
  }

  return (
    <>
      <div className="card" style={{marginBottom:'8px',borderColor:'rgba(245,158,11,0.3)',background:'rgba(245,158,11,0.04)'}}>
        <div className="alert-card warning" style={{border:'none',background:'none',padding:0}}>
          <span className="alert-icon">⚠️</span>
          <span>Changing these thresholds will affect AI risk classification and grade predictions for all students in real-time.</span>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-title">⚙️ Risk Classification Thresholds</div>
          <div style={{display:'flex',flexDirection:'column',gap:'20px',marginTop:'8px'}}>
            {field('At-Risk Threshold (grade below this = At-Risk)',          'riskThresholdHigh',    1, 0, 100)}
            {field('Needs Attention Threshold (grade below this = Attention)', 'riskThresholdMedium',   1, 0, 100)}
            {field('Minimum Attendance Required (%)',                          'attendanceMinimum',     1, 0, 100)}
          </div>
        </div>
        <div className="card">
          <div className="card-title">🤖 AI Prediction Weights</div>
          <p style={{fontSize:'12.5px',color:'var(--text-muted)',marginBottom:'16px'}}>Weights must sum to 1.00. Grades → Attendance → Assignments.</p>
          <div style={{display:'flex',flexDirection:'column',gap:'16px'}}>
            {field('Grade History Weight (default: 0.55)',  'predictionWeight_grades',      0.05, 0, 1)}
            {field('Attendance Weight (default: 0.25)',     'predictionWeight_attendance',  0.05, 0, 1)}
            {field('Assignment Weight (default: 0.20)',     'predictionWeight_assignments', 0.05, 0, 1)}
          </div>
        </div>
      </div>

      <div style={{display:'flex',justifyContent:'flex-end',gap:'12px'}}>
        <button className="btn btn-secondary" onClick={resetConfig}>Reset to Defaults</button>
        <button className="btn btn-primary" onClick={saveConfig}>
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z"/><polyline points="17,21 17,13 7,13 7,21"/><polyline points="7,3 7,8 15,8"/></svg>
          Save Configuration
        </button>
      </div>
      {result && (
        <div className="alert-card success" style={{marginTop:'12px'}}>
          <span className="alert-icon">✅</span><span>{result}</span>
        </div>
      )}
    </>
  );
}
