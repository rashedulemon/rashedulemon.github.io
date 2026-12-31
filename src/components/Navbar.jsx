import { useEffect, useState, useRef, useCallback } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Home,
  User,
  Code,
  FileText,
  Activity,
  Mail,
  Layout,
  Menu,
  X,
} from "lucide-react";
import ThemeToggle from "./ThemeToggle";

/* Public navigation items (anchors on homepage, route links elsewhere) */
const NAV_ITEMS = [
  { id: "hero", label: "Home", icon: <Home className="w-4 h-4" />, anchor: "hero" },
  { id: "about", label: "About", icon: <User className="w-4 h-4" />, anchor: "about" },
  { id: "projects", label: "Projects", icon: <Code className="w-4 h-4" />, anchor: "projects" },
  { id: "resume", label: "Resume", icon: <FileText className="w-4 h-4" />, anchor: "resume" },
  { id: "labs", label: "Labs", icon: <Layout className="w-4 h-4" />, anchor: "labs" },
  { id: "activity", label: "Activity", icon: <Activity className="w-4 h-4" />, anchor: "activity" },
  { id: "contact", label: "Contact", icon: <Mail className="w-4 h-4" />, anchor: "contact" },
];

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState(location.pathname === "/" ? "hero" : null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const headerRef = useRef(null);

  const isHome = location.pathname === "/" || location.pathname === "";
  const isProject = location.pathname.startsWith("/project/");

  /* Track visible section on homepage for active indicator */
  useEffect(() => {
    if (!isHome) {
      setActiveSection(null);
      return;
    }

    const sections = NAV_ITEMS.map((i) => i.anchor);
    const observers = [];

    const observerCallback = (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveSection(entry.target.id);
        }
      });
    };

    const observerOptions = {
      root: null,
      threshold: 0.25,
      rootMargin: "-80px 0% -65% 0%", // account for sticky header
    };

    const observer = new IntersectionObserver(observerCallback, observerOptions);

    sections.forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        observer.observe(el);
        observers.push(el);
      }
    });

    return () => {
      observers.forEach((el) => observer.unobserve(el));
      observer.disconnect();
    };
  }, [isHome]);

  /* Close mobile menu on Escape / scroll lock */
  useEffect(() => {
    if (!isMenuOpen) return;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e) => {
      if (e.key === "Escape") setIsMenuOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMenuOpen]);

  const handleAnchorClick = useCallback(
    (e, anchorId) => {
      e.preventDefault();
      setIsMenuOpen(false);
      const el = document.getElementById(anchorId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    },
    []
  );

  const navLinkClass = (isActive) =>
    `relative px-3 py-2 rounded-lg text-sm font-mono font-medium transition-colors duration-200 ${
      isActive
        ? "bg-[var(--color-accent-soft)] text-[var(--color-accent-primary)] border border-[var(--color-accent-primary)]/30"
        : "text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-muted)]"
    }`;

  /* Render public sticky header (home / project detail) */
  if (!location.pathname.startsWith("/admin")) {
    return (
      <>
        {isHome || isProject ? (
          <header
            ref={headerRef}
            className="sticky top-0 z-40 border-b border-[var(--color-border)] bg-[var(--color-surface)]/95 backdrop-blur supports-[backdrop-filter]:bg-[var(--color-surface)]/80 transition-colors duration-200"
          >
            <div className="container mx-auto px-5 sm:px-6 lg:px-8">
              <div className="flex items-center justify-between h-16">
                {/* Brand / wordmark */}
                <Link
                  to="/"
                  onClick={(e) => {
                    if (location.pathname !== "/") {
                      e.preventDefault();
                      navigate("/");
                    }
                  }}
                  className="flex items-center gap-2"
                  aria-label="Rashedul Islam Emon — Portfolio home"
                >
                  <span className="font-display font-bold text-[var(--color-text-primary)] tracking-tight text-lg md:text-xl">
                    Rashedul Islam Emon
                  </span>
                </Link>

                {/* Desktop navigation */}
                <nav className="hidden md:flex items-center gap-6" aria-label="Main navigation">
                  {NAV_ITEMS.map((item) => {
                    const isActive =
                      isHome && activeSection === item.id;
                    return (
                      <Link
                        key={item.id}
                        to={`/#${item.anchor}`}
                        onClick={(e) => handleAnchorClick(e, item.anchor)}
                        className={navLinkClass(isActive)}
                        aria-current={isActive ? "page" : undefined}
                      >
                        {item.icon}
                        <span className="hidden md:inline">{item.label}</span>
                      </Link>
                    );
                  })}
                </nav>

                {/* Desktop actions: theme toggle */}
                <div className="hidden md:flex items-center gap-3">
                  <ThemeToggle />
                </div>
              </div>
            </div>

            {/* Mobile bar (always visible on narrow screens) */}
            <div className="md:hidden flex items-center justify-between h-14 border-t border-[var(--color-border)] bg-[var(--color-surface)]">
              <button
                onClick={() => setIsMenuOpen((prev) => !prev)}
                aria-expanded={isMenuOpen}
                aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
                className="p-2.5 rounded-lg text-[var(--color-text-primary)] hover:bg-[var(--color-surface-muted)] focus-visible:outline-[2px] focus-visible:outline-[var(--color-focus-ring)] transition-colors"
              >
                {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
              <ThemeToggle className="ml-auto p-2 rounded-lg" />
            </div>

            {/* Mobile menu panel */}
            {isMenuOpen && (
              <div className="md:hidden border-t border-[var(--color-border)] bg-[var(--color-surface)] max-h-[calc(100vh-14rem)] overflow-y-auto">
                <div className="p-4 space-y-3">
                  {NAV_ITEMS.map((item) => {
                    const isActive = activeSection === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={(e) => handleAnchorClick(e, item.anchor)}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left font-mono text-base transition-colors ${navLinkClass(
                          isActive
                        )}`}
                        aria-current={isActive ? "page" : undefined}
                      >
                        {item.icon}
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="border-t border-[var(--color-border)] p-4">
                  <ThemeToggle className="w-full justify-center" />
                </div>
              </div>
            )}
          </header>
        ) : null}
      </>
    );
  }

  /* Admin routes: render nothing here — AdminDashboard owns its header */
  return null;
}
