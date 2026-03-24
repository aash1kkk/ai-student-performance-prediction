import React, { useState } from 'react';
import { useApp } from '../../context/AppContext.jsx';
import Modal from '../../components/Modal.jsx';

export default function AdminUsers() {
  const { users, setUsers, addAuditEntry } = useApp();
  const [roleFilter, setRoleFilter] = useState('all');
  const [showModal,  setShowModal]  = useState(false);
  const [form, setForm] = useState({name:'',username:'',password:'',role:'student'});

  const filtered = roleFilter === 'all' ? users : users.filter(u => u.role === roleFilter);

  function saveNewUser() {
    if (!form.name || !form.username || !form.password) { alert('Please fill all fields.'); return; }
    const newId = form.role[0] + Date.now();
    const newUser = { id:newId, ...form, department:'General' };
    setUsers(prev => [...prev, newUser]);
    addAuditEntry({ time: new Date().toLocaleString('sv').slice(0,16), user:'admin', action:`New ${form.role} account created: ${form.username}` });
    setShowModal(false);
    setForm({name:'',username:'',password:'',role:'student'});
  }

  function deleteUser(id, name) {
    if (confirm(`Delete user "${name}"? This action cannot be undone.`)) {
      setUsers(prev => prev.filter(u => u.id !== id));
      addAuditEntry({ time: new Date().toLocaleString('sv').slice(0,16), user:'admin', action:`User account deleted: ${name}` });
    }
  }

  const counts = { all:users.length, student:users.filter(u=>u.role==='student').length, teacher:users.filter(u=>u.role==='teacher').length, admin:users.filter(u=>u.role==='admin').length };

  return (
    <>
      <div className="section-header">
        <div>
          <div className="section-title">User Management</div>
          <div className="section-subtitle">{users.length} total accounts</div>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => setShowModal(true)}>
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><path d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/></svg>
          Add User
        </button>
      </div>

      <div className="tab-bar">
        {['all','student','teacher','admin'].map(r => (
          <button key={r} className={`tab-btn${roleFilter===r?' active':''}`} onClick={() => setRoleFilter(r)}>
            {r.charAt(0).toUpperCase()+r.slice(1)} ({counts[r]})
          </button>
        ))}
      </div>

      <div className="card" style={{padding:0}}>
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr>
              <th>User ID</th><th>Name</th><th>Username</th><th>Role</th><th>Department</th><th>Status</th><th>Actions</th>
            </tr></thead>
            <tbody>
              {filtered.map(u => (
                <tr key={u.id} data-role={u.role}>
                  <td><code style={{fontSize:'11px',color:'var(--text-muted)'}}>{u.id}</code></td>
                  <td><strong>{u.name}</strong></td>
                  <td>{u.username}</td>
                  <td><span className={`badge ${u.role==='admin'?'badge-primary':u.role==='teacher'?'badge-info':'badge-success'}`}>{u.role}</span></td>
                  <td>{u.department||u.subject||(u.year?`Year ${u.year} · Sec ${u.section}`:'—')}</td>
                  <td><span className="badge badge-success" style={{gap:'6px'}}><span className="pulse-dot" style={{width:'6px',height:'6px'}}/>Active</span></td>
                  <td style={{display:'flex',gap:'6px'}}>
                    <button className="btn btn-secondary btn-sm" onClick={() => alert(`Edit user ${u.id}. In a full app, this opens an edit form modal.`)}>✏️ Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => deleteUser(u.id, u.name)}>🗑</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <Modal
          title="Add New User"
          onClose={() => setShowModal(false)}
          footer={<>
            <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={saveNewUser}>Create User</button>
          </>}
        >
          {[
            {label:'Full Name',label2:'name',type:'text',placeholder:'Full name'},
            {label:'Username', label2:'username',type:'text',placeholder:'username'},
            {label:'Password', label2:'password',type:'password',placeholder:'Password'},
          ].map(f => (
            <div key={f.label2} className="form-group">
              <label>{f.label}</label>
              <input type={f.type} className="form-input" placeholder={f.placeholder}
                value={form[f.label2]} onChange={e => setForm(prev => ({...prev,[f.label2]:e.target.value}))} />
            </div>
          ))}
          <div className="form-group">
            <label>Role</label>
            <select className="form-select" value={form.role} onChange={e => setForm(prev => ({...prev,role:e.target.value}))}>
              <option value="student">Student</option>
              <option value="teacher">Teacher</option>
              <option value="admin">Admin</option>
            </select>
          </div>
        </Modal>
      )}
    </>
  );
}
