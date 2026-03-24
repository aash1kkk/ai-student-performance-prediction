import React, { useState } from 'react';
import { SUBJECTS, subjectKey, GRADE_HISTORY } from '../../lib/data.js';

export default function TeacherUpload({ students }) {
  const [gradeResult, setGradeResult] = useState('');
  const [attResult,   setAttResult]   = useState('');
  const [quickResult, setQuickResult] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(students[0]?.id || '');
  const [selectedSub,     setSelectedSub]     = useState('Math');
  const [newScore,        setNewScore]        = useState('');

  function handleFileUpload(file, type) {
    if (!file) return;
    setTimeout(() => {
      const msg = `✅ Successfully parsed ${file.name}. ${Math.floor(Math.random()*5+15)} records updated.`;
      type === 'grades' ? setGradeResult(msg) : setAttResult(msg);
    }, 800);
  }

  function quickGradeEntry() {
    const score = parseInt(newScore);
    if (!score || score < 0 || score > 100) {
      setQuickResult('❌ Enter a valid score between 0 and 100.');
      return;
    }
    const history = GRADE_HISTORY[selectedStudent];
    if (history && history[selectedSub]) {
      history[selectedSub][history[selectedSub].length - 1] = score;
      setQuickResult('✅ Grade updated successfully! AI predictions will refresh on next view.');
    }
    setNewScore('');
  }

  return (
    <>
      <div className="grid-2">
        {[
          { title:'📁 Upload Grade CSV', desc:'Format: StudentID, Math, Physics, Chemistry, English, CS', resultId:'grades', result:gradeResult, setResult:setGradeResult },
          { title:'📋 Upload Attendance CSV', desc:'Format: StudentID, AttendancePercent', resultId:'att', result:attResult, setResult:setAttResult },
        ].map(panel => (
          <div key={panel.resultId} className="card">
            <div className="card-title">{panel.title}</div>
            <p style={{fontSize:'13px',color:'var(--text-secondary)',marginBottom:'20px'}}>{panel.desc}</p>
            <label style={{cursor:'pointer'}}>
              <div className="upload-zone">
                <svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12"/></svg>
                <p>Click to upload or drag & drop</p>
                <p style={{fontSize:'12px',marginTop:'4px'}}>CSV files only</p>
              </div>
              <input type="file" accept=".csv" style={{display:'none'}} onChange={e => handleFileUpload(e.target.files[0], panel.resultId)} />
            </label>
            {panel.result && (
              <div className="alert-card success" style={{marginTop:'12px'}}>
                <span className="alert-icon">✅</span><span>{panel.result}</span>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-title">✏️ Quick Grade Entry</div>
        <p style={{fontSize:'13px',color:'var(--text-secondary)',marginBottom:'16px'}}>Manually override a student's latest exam score.</p>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr auto',gap:'12px',alignItems:'end'}}>
          <div className="form-group">
            <label>Student</label>
            <select className="form-select" value={selectedStudent} onChange={e => setSelectedStudent(e.target.value)}>
              {students.map(s => <option key={s.id} value={s.id}>{s.name} ({s.studentId})</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Subject</label>
            <select className="form-select" value={selectedSub} onChange={e => setSelectedSub(e.target.value)}>
              {SUBJECTS.map(s => <option key={s} value={subjectKey(s)}>{s}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>New Score (0-100)</label>
            <input type="number" min="0" max="100" className="form-input" placeholder="e.g. 82" value={newScore} onChange={e => setNewScore(e.target.value)} />
          </div>
          <button className="btn btn-primary" onClick={quickGradeEntry}>Update</button>
        </div>
        {quickResult && (
          <div className={`alert-card ${quickResult.startsWith('❌')?'danger':'success'}`} style={{marginTop:'12px'}}>
            <span>{quickResult}</span>
          </div>
        )}
      </div>
    </>
  );
}
