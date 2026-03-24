import React from 'react';
import { useApp } from '../../context/AppContext.jsx';

export default function AdminAudit() {
  const { auditLog, backendOnline } = useApp();

  return (
    <>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'14px'}}>
        <div className="section-title">📋 System Audit Log</div>
        <div style={{display:'flex',gap:'8px',alignItems:'center'}}>
          <span className={`badge ${backendOnline?'badge-success':'badge-warning'}`} style={{fontSize:'11px'}}>
            {backendOnline ? '🟢 Live from DB' : '🟡 Local mock data'}
          </span>
        </div>
      </div>

      <div className="card" style={{padding:0}}>
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr>
              <th>Timestamp</th><th>User</th><th>Action</th><th>Status</th>
            </tr></thead>
            <tbody>
              {auditLog.map((log,i) => (
                <tr key={i}>
                  <td style={{fontSize:'12px',color:'var(--text-muted)',whiteSpace:'nowrap'}}>{log.time}</td>
                  <td><span className={`badge ${log.user==='admin'?'badge-primary':log.user.includes('smith')||log.user.includes('jones')?'badge-info':'badge-success'}`}>{log.user}</span></td>
                  <td>{log.action}</td>
                  <td><span className="badge badge-success">✓ Success</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-title">System Health</div>
          <div style={{display:'flex',flexDirection:'column',gap:'12px'}}>
            {[
              {label:'AI Engine',       value:'Operational',        color:'#10b981'},
              {label:'Database',        value:backendOnline?'Online':'Offline', color:backendOnline?'#10b981':'#f59e0b'},
              {label:'Authentication',  value:'Secure',             color:'#10b981'},
              {label:'Last Backup',     value:'2026-03-11 03:00',   color:'#94a3b8'},
              {label:'Server Uptime',   value:'99.8%',              color:'#6366f1'},
            ].map(item => (
              <div key={item.label} className="compare-row">
                <span className="compare-label">{item.label}</span>
                <span className="compare-value" style={{color:item.color}}>{item.value}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="card">
          <div className="card-title">Quick Stats (Today)</div>
          <div style={{display:'flex',flexDirection:'column',gap:'12px'}}>
            {[
              {label:'Logins Today',               value:'37'},
              {label:'Reports Generated',          value:'5'},
              {label:'Grades Updated',             value:'120'},
              {label:'Alerts Triggered',           value:'8'},
              {label:'Recommendations Served',     value:'20'},
            ].map(item => (
              <div key={item.label} className="compare-row">
                <span className="compare-label">{item.label}</span>
                <span className="compare-value">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
