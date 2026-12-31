import { HashRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import ProjectDetail from "./pages/ProjectDetail";
import AdminDashboard from "./pages/AdminDashboard";
import "./App.css";

export default function App() {
  return (
    <Router>
      <div className="bg-[var(--color-bg)] text-[var(--color-text-primary)] min-h-screen transition-colors duration-200 selection:bg-[var(--color-accent-primary)]/20 selection:text-[var(--color-text-inverse)]">
        {/* Sticky top navigation shell */}
        <Navbar />

        {/* Route views */}
        <main className="relative z-10">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/project/:id" element={<ProjectDetail />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="*" element={<Home />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}
