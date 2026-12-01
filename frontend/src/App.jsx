import React from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { SettingsProvider } from './context/SettingsContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import ToastContainer from './components/ToastContainer';
import { LoadingSpinner } from './components/LoadingSpinner';
import Login from './pages/Login';

import Dashboard from './pages/Dashboard';
import RegisterStudent from './pages/RegisterStudent';
import ManageStudents from './pages/ManageStudents';
import StudentDetails from './pages/StudentDetails';
import EditStudent from './pages/EditStudent';
import Analytics from './pages/Analytics';
import Settings from './pages/Settings';
import PortfoliosDirectory from './pages/PortfoliosDirectory';
import StudentPortfolio from './pages/StudentPortfolio';
import PlacementTracker from './pages/PlacementTracker';
import DocumentVerification from './pages/DocumentVerification';
import SmartReminders from './pages/SmartReminders';
import ResumeBuilder from './pages/ResumeBuilder';
import SkillAssessments from './pages/SkillAssessments';
import CourseRecommendations from './pages/CourseRecommendations';
import AlumniNetwork from './pages/AlumniNetwork';
import EventCertificates from './pages/EventCertificates';

const PAGE_META = [
  {
    match: /^\/$/,
    title: 'Dashboard',
    subtitle: 'Real-time student enrollment overview and activity metrics',
  },
  {
    match: /^\/register$/,
    title: 'Register New Student',
    subtitle: 'Enroll a student with automatic ID generation and validation',
  },
  {
    match: /^\/students$/,
    title: 'Manage Students',
    subtitle: 'Search, filter, sort, export, and manage all student records',
  },
  {
    match: /^\/students\/[^/]+\/edit$/,
    title: 'Edit Student Profile',
    subtitle: 'Update academic, personal, or guardian information',
  },
  {
    match: /^\/students\/[^/]+$/,
    title: 'Student Profile',
    subtitle: 'Detailed student record, guardian details, and PDF export',
  },
  {
    match: /^\/portfolios$/,
    title: 'Student Digital Portfolios',
    subtitle: 'Explore projects, technical skills, certificates, and shareable portfolios',
  },
  {
    match: /^\/portfolio\/[^/]+$/,
    title: 'Digital Portfolio Manager',
    subtitle: 'Manage projects, technical skills, certificates, achievements, and public link',
  },
  {
    match: /^\/placements$/,
    title: 'Placement Tracking System',
    subtitle: 'Company drives, student eligibility checks, interviews, and job offers',
  },
  {
    match: /^\/verification$/,
    title: 'Smart Document Verification',
    subtitle: 'Upload certificates & ID proofs with admin approval and tracking',
  },
  {
    match: /^\/reminders$/,
    title: 'Smart Reminder System',
    subtitle: 'Exam alerts, fee payment deadlines, assignments, and attendance warnings',
  },
  {
    match: /^\/resume-builder$/,
    title: 'Resume Builder',
    subtitle: 'Generate ATS-ready PDF resumes from student academics, skills, projects, and achievements',
  },
  {
    match: /^\/assessments$/,
    title: 'Skill Assessments',
    subtitle: 'Conduct timed technical programming tests and track proficiency ratings',
  },
  {
    match: /^\/recommendations$/,
    title: 'Course Recommendations',
    subtitle: 'Personalized course pathways matched to student skills, interests, and career goals',
  },
  {
    match: /^\/alumni$/,
    title: 'Alumni Network',
    subtitle: 'Connect current students with alumni mentors for career guidance and mock interviews',
  },
  {
    match: /^\/events$/,
    title: 'Event Certificates',
    subtitle: 'Create college events and automatically issue downloadable PDF participation certificates',
  },
  {
    match: /^\/analytics$/,
    title: 'Registration Analytics',
    subtitle: 'Department distributions, cohort insights, and enrollment trends',
  },
  {
    match: /^\/settings$/,
    title: 'System Settings',
    subtitle: 'Theme customization, institutional defaults, and API diagnostics',
  },
];

function AppShell() {
  const { pathname } = useLocation();
  const { isAuthenticated, checkingAuth } = useAuth();

  if (pathname.startsWith('/share/portfolio/')) {
    return (
      <Routes>
        <Route path="/share/portfolio/:id" element={<StudentPortfolio isPublicView />} />
      </Routes>
    );
  }

  if (checkingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fcf7f8] dark:bg-obsidian-950">
        <LoadingSpinner label="Verifying CAMPUSFLOW session..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<Login />} />
      </Routes>
    );
  }

  const meta = PAGE_META.find((item) => item.match.test(pathname)) || {
    title: 'CAMPUSFLOW',
    subtitle: 'Student Registration & Management System',
  };

  return (
    <Layout pageTitle={meta.title} pageSubtitle={meta.subtitle}>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/register" element={<RegisterStudent />} />
        <Route path="/students" element={<ManageStudents />} />
        <Route path="/students/:id" element={<StudentDetails />} />
        <Route path="/students/:id/edit" element={<EditStudent />} />
        <Route path="/portfolios" element={<PortfoliosDirectory />} />
        <Route path="/portfolio/:id" element={<StudentPortfolio />} />
        <Route path="/placements" element={<PlacementTracker />} />
        <Route path="/verification" element={<DocumentVerification />} />
        <Route path="/reminders" element={<SmartReminders />} />
        <Route path="/resume-builder" element={<ResumeBuilder />} />
        <Route path="/assessments" element={<SkillAssessments />} />
        <Route path="/recommendations" element={<CourseRecommendations />} />
        <Route path="/alumni" element={<AlumniNetwork />} />
        <Route path="/events" element={<EventCertificates />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <SettingsProvider>
        <ToastProvider>
          <AuthProvider>
            <BrowserRouter>
              <AppShell />
              <ToastContainer />
            </BrowserRouter>
          </AuthProvider>
        </ToastProvider>
      </SettingsProvider>
    </ThemeProvider>
  );
}
