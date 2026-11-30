import { Navigate, Route, Routes } from 'react-router-dom'
import LandingPage from './pages/LandingPage'
import AuthPage from './pages/AuthPage'
import AppLayout from './layouts/AppLayout'
import Dashboard from './pages/Dashboard'
import FeaturePages from './pages/FeaturePages'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<AuthPage mode="login" />} />
      <Route path="/signup" element={<AuthPage mode="signup" />} />
      <Route path="/forgot-password" element={<AuthPage mode="forgot" />} />

      <Route element={<AppLayout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/assistant" element={<FeaturePages.Assistant />} />
        <Route path="/summarizer" element={<FeaturePages.Summarizer />} />
        <Route path="/notes" element={<FeaturePages.Notes />} />
        <Route path="/quizzes" element={<FeaturePages.Quizzes />} />
        <Route path="/quiz-history" element={<FeaturePages.QuizHistory />} />
        <Route path="/planner" element={<FeaturePages.Planner />} />
        <Route path="/calendar" element={<FeaturePages.Calendar />} />
        <Route path="/assignments" element={<FeaturePages.Assignments />} />
        <Route path="/progress" element={<FeaturePages.Progress />} />
        <Route path="/career" element={<FeaturePages.Career />} />
        <Route path="/settings" element={<FeaturePages.Settings />} />
        <Route path="/admin" element={<FeaturePages.Admin />} />
      </Route>

      <Route path="/home" element={<Navigate to="/" replace />} />
      <Route path="*" element={<FeaturePages.NotFound />} />
    </Routes>
  )
}
