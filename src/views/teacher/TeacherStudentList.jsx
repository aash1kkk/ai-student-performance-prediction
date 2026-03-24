import React, { useState } from 'react';
import { useApp } from '../../context/AppContext.jsx';
import { AIEngine } from '../../lib/aiEngine.js';
import { SUBJECTS, subjectKey } from '../../lib/data.js';

export default function TeacherStudentList({ students }) {
  const { systemConfig } = useApp();
  const [search, setSearch] = useState('');
  const [riskFilter, setRiskFilter] = useState('');
  const [secFilter, setSecFilter] = useState('');

  const filtered = students.filter(s => {
    const risk = AIEngine.classifyRisk(s, systemConfig);
    const matchSearch = !search || s.name.toLowerCase().includes(search.toLowerCase()) || s.studentId.toLowerCase().includes(search.toLowerCase());
    const matchRisk   = !riskFilter || risk === riskFilter;
    const matchSec    = !secFilter  || s.section === secFilter;
    return matchSearch && matchRisk && matchSec;
  });

  return (
    <>
      <div className="section-header">
        <div>
          <div className="section-title">All Students</div>
          <div className="section-subtitle">{students.length} students enrolled</div>
        </div>
        <button className="btn btn-secondary btn-sm" onClick={() => window.print()}>
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
          Print
        </button>
      </div>

      <div className="filter-bar" style={{marginBottom:'16px'}}>
        <div className="search-input-wrap">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
          <input type="text" className="form-input search-input" placeholder="Search by name or ID…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="form-select" style={{width:'160px'}} value={riskFilter} onChange={e => setRiskFilter(e.target.value)}>
          <option value="">All Risk Levels</option>
          <option value="At-Risk">At-Risk</option>
          <option value="Needs Attention">Needs Attention</option>
          <option value="On-Track">On-Track</option>
        </select>
        <select className="form-select" style={{width:'120px'}} value={secFilter} onChange={e => setSecFilter(e.target.value)}>
          <option value="">All Sections</option>
          <option value="A">Section A</option>
          <option value="B">Section B</option>
          <option value="C">Section C</option>
        </select>
      </div>

      <div className="card" style={{padding:0}}>
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr>
              <th>ID</th><th>Name</th><th>Sec.</th><th>Avg Grade</th>
              <th>Attendance</th><th>Assign.</th><th>Pred. Grade</th><th>Risk Status</th>
            </tr></thead>
            <tbody>
              {filtered.map(s => {
                const risk = AIEngine.classifyRisk(s, systemConfig);
                const pred = Math.round(Object.values(AIEngine.predictAllSubjects(s, systemConfig)).reduce((a,b)=>a+b,0)/5);
                const riskClass = risk==='At-Risk'?'badge-danger':risk==='Needs Attention'?'badge-warning':'badge-success';
                const rowClass  = risk==='At-Risk'?'row-risk-high':risk==='Needs Attention'?'row-risk-medium':'row-risk-low';
                const attColor  = s.attendance>=75?'#10b981':s.attendance>=60?'#f59e0b':'#ef4444';
                return (
                  <tr key={s.id} className={rowClass}>
                    <td><span className="badge badge-info">{s.studentId}</span></td>
                    <td><strong>{s.name}</strong></td>
                    <td>{s.section}</td>
                    <td>{s.avgGrade}</td>
                    <td><span style={{color:attColor}}>{s.attendance}%</span></td>
                    <td>{s.assignmentScore}%</td>
                    <td><strong>{pred}</strong></td>
                    <td><span className={`badge ${riskClass}`}>{risk}</span></td>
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
