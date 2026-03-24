import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { DEFAULT_CONFIG, AUDIT_LOG, USERS, getStudents } from '../lib/data.js';
import { APIBridge } from '../lib/apiBridge.js';

const AppContext = createContext(null);

const API_BASE = 'http://localhost:8080';

export function AppProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = sessionStorage.getItem('eduai_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [systemConfig, setSystemConfig] = useState({ ...DEFAULT_CONFIG });
  const [backendOnline, setBackendOnline] = useState(false);
  const [auditLog, setAuditLog] = useState(AUDIT_LOG);
  const [users, setUsers] = useState(USERS);
  const [backendStudents, setBackendStudents] = useState([]);
  
  const fetchedRef = useRef(false);

  useEffect(() => {
    if (currentUser) {
      sessionStorage.setItem('eduai_user', JSON.stringify(currentUser));
    } else {
      sessionStorage.removeItem('eduai_user');
    }
  }, [currentUser]);

  useEffect(() => {
    checkBackendStatus();
    const interval = setInterval(checkBackendStatus, 10000);
    return () => clearInterval(interval);
  }, []);

  async function checkBackendStatus() {
    try {
      const res = await fetch(`${API_BASE}/api/health`, { signal: AbortSignal.timeout(2000) });
      if (res.ok) {
        setBackendOnline(true);
        if (!fetchedRef.current) {
          fetchedRef.current = true;
          loadBackendData();
        }
      } else {
        setBackendOnline(false);
      }
    } catch {
      setBackendOnline(false);
    }
  }

  async function loadBackendData() {
    const liveUsers = await APIBridge.getUsers();
    if (liveUsers) setUsers(liveUsers);
    
    const liveConfig = await APIBridge.fetchConfig();
    if (liveConfig) setSystemConfig(liveConfig);
    
    const liveAudit = await APIBridge.getAuditLog();
    if (liveAudit) setAuditLog(liveAudit);
    
    const liveStudents = await APIBridge.fetchStudents();
    if (liveStudents) {
      setBackendStudents(liveStudents.map(s => ({
        ...s,
        studentId: s.id,
        behaviorFlags: s.behaviorFlags || []
      })));
    }
  }

  function logout() {
    setCurrentUser(null);
    sessionStorage.removeItem('eduai_user');
  }

  function addAuditEntry(entry) {
    setAuditLog(prev => [entry, ...prev]);
  }

  const activeStudents = backendOnline && backendStudents.length > 0 ? backendStudents : getStudents();

  return (
    <AppContext.Provider value={{
      currentUser, setCurrentUser,
      systemConfig, setSystemConfig,
      backendOnline,
      auditLog, addAuditEntry,
      users, setUsers,
      students: activeStudents,
      logout,
      API_BASE,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() { return useContext(AppContext); }
