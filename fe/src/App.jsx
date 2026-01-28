import { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Login from './components/Login.jsx';
import ForgotPassword from './components/ForgotPassword.jsx';
import ResetPassword from './components/ResetPassword.jsx';
import ChangePassword from './components/ChangePassword.jsx';
import Header from './components/Header.jsx';
import Sidebar from './components/Sidebar.jsx';
import ClassList from './components/ClassList.jsx';
import StudentsInClass from './components/StudentsInClass.jsx';
import GradeManagement from './components/GradeManagement.jsx';
import StudentLayout from './components/student/StudentLayout.jsx';
import StudentDashboard from './components/student/StudentDashboard.jsx';
import StudentClassDetail from './components/student/StudentClassDetail.jsx';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* Student routes */}
        <Route path="/student/*" element={
          <ProtectedRoute>
            <StudentLayout>
              <Routes>
                <Route path="/" element={<StudentDashboard />} />
                <Route path="/class/:id" element={<StudentClassDetail />} />
              </Routes>
            </StudentLayout>
          </ProtectedRoute>
        } />

        {/* Teacher routes */}
        <Route path="/*" element={
          <ProtectedRoute>
            <div>
              <Header />
              <Sidebar />
              <Routes>
                <Route path="/" element={<ClassList />} />
                <Route path="/class/:id/students" element={<StudentsInClass />} />
                <Route path="/class/:id/grades" element={<GradeManagement />} />
                <Route path="/change-password" element={<ChangePassword />} />
              </Routes>
            </div>
          </ProtectedRoute>
        } />
      </Routes>
    </AuthProvider>
  );
}

export default App;
