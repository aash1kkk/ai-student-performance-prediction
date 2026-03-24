import React, { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import Sidebar from './Sidebar.jsx';
import TopBar from './TopBar.jsx';

// Student views
import StudentOverview      from '../views/student/StudentOverview.jsx';
import StudentPredictions   from '../views/student/StudentPredictions.jsx';
import StudentAttendance    from '../views/student/StudentAttendance.jsx';
import StudentRecommendations from '../views/student/StudentRecommendations.jsx';
import StudentHistory       from '../views/student/StudentHistory.jsx';

// Teacher views
import TeacherOverview    from '../views/teacher/TeacherOverview.jsx';
import TeacherStudentList from '../views/teacher/TeacherStudentList.jsx';
import TeacherAtRisk      from '../views/teacher/TeacherAtRisk.jsx';
import TeacherReports     from '../views/teacher/TeacherReports.jsx';
import TeacherUpload      from '../views/teacher/TeacherUpload.jsx';

// Admin views
import AdminOverview from '../views/admin/AdminOverview.jsx';
import AdminUsers    from '../views/admin/AdminUsers.jsx';
import AdminConfig   from '../views/admin/AdminConfig.jsx';
import AdminAudit    from '../views/admin/AdminAudit.jsx';

const PAGE_TITLES = {
  'student-overview':'My Dashboard','student-predictions':'AI Grade Predictions',
  'student-attendance':'Attendance & Behavior','student-recommendations':'Study Recommendations',
  'student-history':'Grade History',
  'teacher-overview':'Class Dashboard','teacher-students':'Student List',
  'teacher-atrisk':'At-Risk Students','teacher-reports':'Reports','teacher-upload':'Upload Data',
  'admin-overview':'Institution Dashboard','admin-users':'User Management',
  'admin-config':'System Configuration','admin-audit':'Audit Log',
};

function getDefaultPage(role) {
  return { student:'student-overview', teacher:'teacher-overview', admin:'admin-overview' }[role];
}

export default function AppShell() {
  const { currentUser, students } = useApp();
  const [currentPage, setCurrentPage] = useState(getDefaultPage(currentUser.role));
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  function renderPage() {
    if (currentUser.role === 'student') {
      const student = students.find(s => s.id === currentUser.id) || students[0];
      const pages = {
        'student-overview':       <StudentOverview student={student} />,
        'student-predictions':    <StudentPredictions student={student} />,
        'student-attendance':     <StudentAttendance student={student} />,
        'student-recommendations':<StudentRecommendations student={student} />,
        'student-history':        <StudentHistory student={student} />,
      };
      return pages[currentPage] || <StudentOverview student={student} />;
    }
    if (currentUser.role === 'teacher') {
      const pages = {
        'teacher-overview': <TeacherOverview students={students} />,
        'teacher-students': <TeacherStudentList students={students} />,
        'teacher-atrisk':   <TeacherAtRisk students={students} />,
        'teacher-reports':  <TeacherReports teacher={currentUser} students={students} />,
        'teacher-upload':   <TeacherUpload students={students} />,
      };
      return pages[currentPage] || <TeacherOverview students={students} />;
    }
    // admin
    const pages = {
      'admin-overview': <AdminOverview />,
      'admin-users':    <AdminUsers />,
      'admin-config':   <AdminConfig />,
      'admin-audit':    <AdminAudit />,
    };
    return pages[currentPage] || <AdminOverview />;
  }

  return (
    <div className="app-shell">
      <Sidebar
        currentPage={currentPage}
        onNavigate={setCurrentPage}
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(c => !c)}
      />
      <main className="main-content">
        <TopBar
          title={PAGE_TITLES[currentPage] || 'Dashboard'}
          currentUser={currentUser}
        />
        <div className="content-area">
          {renderPage()}
        </div>
      </main>
    </div>
  );
}
