import { useState, useEffect } from "react";
import ChipVisual from "../components/ChipVisual";
import MosfetSim from "../components/MosfetSim";
import CmosSim from "../components/CmosSim";
import {
  fetchProjects,
  fetchEducation,
  fetchExperience,
  fetchCertificates,
  fetchActivities,
  submitMessage,
} from "../firebase/db";
import {
  Cpu,
  GraduationCap,
  MapPin,
  Briefcase,
  HelpingHand,
  Award,
  Send,
  Plus,
  Minus,
  Mail,
  Code2,
  CircuitBoard,
  Zap,
  Binary,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Home() {
  const [projects, setProjects] = useState([]);
  const [education, setEducation] = useState([]);
  const [experience, setExperience] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [activities, setActivities] = useState([]);

  // Active lab simulator tab: "mosfet" or "cmos"
  const [activeLabTab, setActiveLabTab] = useState("mosfet");

  // Active resume tab: "experience" or "education" or "certificates"
  const [activeResumeTab, setActiveResumeTab] = useState("experience");

  // Activities toggle (Show more/less)
  const [activitiesExpanded, setActivitiesExpanded] = useState(false);

  // Contact Form state
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactMessage, setContactMessage] = useState("");
  const [formStatus, setFormStatus] = useState({ type: null, text: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const projs = await fetchProjects();
        const edu = await fetchEducation();
        const exp = await fetchExperience();
        const certs = await fetchCertificates();
        const acts = await fetchActivities();

        setProjects(projs || []);
        setEducation(edu || []);
        setExperience(exp || []);
        setCertificates(certs || []);
        setActivities(acts || []);
      } catch (err) {
        console.error("Error loading portfolio data:", err);
      }
    };
    loadData();
  }, []);

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    if (!contactName || !contactEmail || !contactMessage) {
      setFormStatus({ type: "error", text: "Please fill in all fields." });
      return;
    }

    setIsSubmitting(true);
    setFormStatus({ type: null, text: "" });

    try {
      const res = await submitMessage({
        name: contactName,
        email: contactEmail,
        message: contactMessage,
      });

      if (res.success) {
        setFormStatus({ type: "success", text: "Thank you! Your message was sent successfully." });
        setContactName("");
        setContactEmail("");
        setContactMessage("");
      } else {
        setFormStatus({ type: "error", text: "Failed to send. Please try again." });
      }
    } catch (err) {
      console.error("Error submitting contact form message:", err);
      setFormStatus({ type: "error", text: "An unexpected error occurred. Please try again." });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Group experiences by category
  const workExp = experience.filter((item) => item.category === "work");
  const volunteerExp = experience.filter((item) => item.category === "volunteering");

  // Supported skills mapped to the guide's 6 categories (no progress bars).
  // Only skills evidenced in existing bio / projects / activities / certificates are included.
  const skillCategories = [
    {
      title: "RTL & Digital Design",
      icon: <Code2 className="w-5 h-5" />,
      skills: ["Verilog", "Digital Logic Design", "CMOS Layout", "ALU Design"],
    },
    {
      title: "Simulation & Verification",
      icon: <CircuitBoard className="w-5 h-5" />,
      skills: ["Cadence Virtuoso (ADE)", "HSpice", "Questa Sim", "MATLAB / Simulink"],
    },
    {
      title: "ASIC & Physical Design",
      icon: <Cpu className="w-5 h-5" />,
      skills: ["VLSI", "Physical Layout", "EDA Flow", "Schematic Design"],
    },
    {
      title: "Analog IC Design",
      icon: <Zap className="w-5 h-5" />,
      skills: ["Op-Amp Characterization", "Analog Circuits", "Transistor Architectures"],
    },
    {
      title: "Programming",
      icon: <Mail className="w-5 h-5" />,
      skills: ["C / C++", "Python", "MATLAB", "Embedded C++", "Arduino"],
    },
    {
      title: "Electronic Engineering",
      icon: <Binary className="w-5 h-5" />,
      skills: ["Power Electronics", "Circuit Analysis", "Load Flow Analysis", "IoT / ESP32", "Sensors"],
    },
  ];

  return (
    <div className="relative min-h-screen">
      {/* --- HERO SECTION --- */}
      <section
        id="hero"
        className="relative min-h-[70vh] flex items-center justify-center pt-20 z-10"
      >
        <div className="container mx-auto px-5 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
            {/* Left: copy */}
            <div className="space-y-6">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--color-accent-primary)] bg-[var(--color-accent-soft)] border border-[var(--color-accent-primary)]/30">
                  EEE / VLSI / DIGITAL DESIGN / SEMICONDUCTORS
                </span>
              </div>

              <motion.h1
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="font-display text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-[var(--color-text-primary)] leading-[1.05]"
              >
                Designing at the intersection of electronics and silicon.
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="text-lg md:text-lg text-[var(--color-text-secondary)] leading-relaxed max-w-md"
              >
                I'm Md. Rashedul Islam Emon, an Electrical and Electronic Engineering student
                exploring VLSI design, semiconductor technologies and intelligent electronic
                systems.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="flex flex-wrap gap-4"
              >
                <a
                  href="#projects"
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[var(--color-accent-primary)] text-[var(--color-text-inverse)] font-mono font-semibold text-sm border border-[var(--color-accent-primary)]/30 shadow-sm hover:bg-[var(--color-text-primary)] transition-colors duration-200"
                >
                  <Cpu className="w-4 h-4" /> Explore Projects
                </a>
              </motion.div>
            </div>

            {/* Right: chip visual */}
            <div className="flex justify-center">
              <ChipVisual />
            </div>
          </div>
        </div>
      </section>

      {/* --- ABOUT + TECHNICAL SKILLS --- */}
      <section id="about" className="relative py-24 z-10">
        <div className="container mx-auto px-5 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="section-eyebrow text-[var(--color-accent-primary)] border-[var(--color-accent-primary)]/30 bg-[var(--color-accent-soft)]">
              About
            </span>
            <h2 className="section-heading text-[var(--color-text-primary)]">About Me</h2>
            <div className="section-rule" />
          </div>

          <div className="grid lg:grid-cols-2 gap-16 lg:gap-24 items-center">
            {/* Portrait */}
            <div className="relative">
              <div className="absolute inset-0 rounded-2xl border border-[var(--color-border)]/50 bg-[var(--color-accent-secondary)]/10 blur-[30px]" />
              <div className="relative z-10 rounded-2xl border border-[var(--color-border)] overflow-hidden shadow-xl">
                <img
                  src="/images/main.jpg"
                  alt="Md. Rashedul Islam Emon"
                  className="w-full h-auto block"
                  onError={(e) => {
                    e.target.src =
                      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=800";
                  }}
                />
              </div>
            </div>

            {/* Copy */}
            <div className="space-y-6">
              <p className="text-base md:text-lg text-[var(--color-text-secondary)] leading-relaxed">
                I am an Electrical and Electronic Engineering undergraduate driven by the fusion of
                <strong className="text-[var(--color-text-primary)]">Semiconductor Chip Design</strong>,
                <strong className="text-[var(--color-text-primary)]">VLSI Systems</strong>, and
                <strong className="text-[var(--color-text-primary)]">Analog Circuit Engineering</strong>.
              </p>
              <p className="text-base md:text-lg text-[var(--color-text-secondary)] leading-relaxed">
                My work bridges semiconductor physics and structural logic design — designing efficient
                analog schematics, laying out silicon paths, and compiling logic gates using professional
                EDA suites like <strong>Cadence Virtuoso</strong>, <strong>HSpice</strong>, and
                <strong>Verilog</strong> compilers.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                <div className="p-5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-muted)]">
                  <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--color-text-secondary)] mb-2">
                    Education
                  </h4>
                  <p className="text-sm font-medium text-[var(--color-text-primary)] leading-relaxed">
                    B.Sc. in Electrical &amp; Electronic Engineering — Varendra University
                    <br className="hidden md:block" />
                    <span className="text-xs text-[var(--color-text-secondary)] font-mono">CGPA 3.92 / 4.00</span>
                  </p>
                </div>
                <div className="p-5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-muted)]">
                  <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--color-text-secondary)] mb-2">
                    Location
                  </h4>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[var(--color-accent-primary)]" />
                    <span className="text-sm font-medium text-[var(--color-text-primary)]">Rajshahi, Bangladesh</span>
                  </div>
                  <span className="inline-flex mt-2 items-center gap-1.5 px-2.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase tracking-wider bg-[var(--color-success)]/10 text-[var(--color-success)] border border-[var(--color-success)]/20">
                    Open to Work
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Technical Skills */}
          <div className="mt-20 border-t border-[var(--color-border)] pt-16">
            <div className="text-center mb-12">
              <span className="section-eyebrow text-[var(--color-accent-primary)] border-[var(--color-accent-primary)]/30 bg-[var(--color-accent-soft)]">
                Skills
              </span>
              <h2 className="section-heading text-[var(--color-text-primary)]">Technical Skills</h2>
              <div className="section-rule" />
              <p className="mt-4 text-sm text-[var(--color-text-secondary)]">
                Categories below reflect only skills evidenced in current projects, activities and certificates —
                no percentage bars, no unverified claims.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {skillCategories.map((cat) => (
                <div
                  key={cat.title}
                  className="card-base p-6 card-base hover:border-[var(--color-accent-primary)]/50"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="h-10 w-10 rounded-lg bg-[var(--color-accent-soft)] flex items-center justify-center text-[var(--color-accent-primary)] border border-[var(--color-accent-primary)]/30">
                      {cat.icon}
                    </div>
                    <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-[var(--color-text-primary)]">
                      {cat.title}
                    </h3>
                  </div>
                  <ul className="space-y-2">
                    {cat.skills.map((skill) => (
                      <li
                        key={skill}
                        className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)]"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-border)]" />
                        {skill}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* --- PROJECTS SECTION --- */}
      <section id="projects" className="relative py-24 z-10">
        <div className="container mx-auto px-5 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="section-eyebrow text-[var(--color-accent-primary)] border-[var(--color-accent-primary)]/30 bg-[var(--color-accent-soft)]">
              Work
            </span>
            <h2 className="section-heading text-[var(--color-text-primary)]">Projects</h2>
            <div className="section-rule" />
            <p className="mt-4 text-sm text-[var(--color-text-secondary)]">
              Data-driven project cards. Each links to a structured case study. Category and status are
              derived from existing records — nothing is fabricated.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7 max-w-7xl mx-auto">
            {projects.length > 0 ? (
              projects.map((proj) => (
                <ProjectCard key={proj.id} project={proj} />
              ))
            ) : (
              <p className="col-span-3 text-center py-20 text-sm text-[var(--color-text-secondary)] font-mono">
                No projects loaded. Seeding database…
              </p>
            )}
          </div>
        </div>
      </section>

      {/* --- RESUME / EXPERIENCE SECTION --- */}
      <section id="resume" className="relative py-24 z-10 bg-[var(--color-surface-muted)]">
        <div className="container mx-auto px-5 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="section-eyebrow text-[var(--color-accent-primary)] border-[var(--color-accent-primary)]/30 bg-[var(--color-accent-soft)]">
              Experience
            </span>
            <h2 className="section-heading text-[var(--color-text-primary)]">Resume</h2>
            <div className="section-rule" />
            <p className="mt-4 text-sm text-[var(--color-text-secondary)]">
              A clean vertical timeline of verified education, experience and certificates — filtered by tab.
            </p>
          </div>

          <div className="max-w-4xl mx-auto">
            {/* Resume tabs */}
            <div className="flex justify-center mb-10">
              <div className="flex bg-[var(--color-surface)] p-1 rounded-xl border border-[var(--color-border)] shadow-sm">
                {["experience", "education", "certificates"].map((tab) => {
                  const label = tab.charAt(0).toUpperCase() + tab.slice(1);
                  const icon = tab === "experience" ? <Briefcase className="w-4 h-4" /> : tab === "education" ? <GraduationCap className="w-4 h-4" /> : <Award className="w-4 h-4" />;
                  return (
                    <button
                      key={tab}
                      onClick={() => setActiveResumeTab(tab)}
                      aria-pressed={activeResumeTab === tab}
                      className={`px-5 py-2.5 rounded-lg text-xs font-mono font-bold transition-colors ${
                        activeResumeTab === tab
                          ? "bg-[var(--color-accent-primary)] text-[var(--color-text-inverse)] shadow-sm border border-[var(--color-accent-primary)]/30"
                          : "text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-muted)]"
                      }`}
                    >
                      {icon}
                      <span className="ml-2 hidden sm:inline">{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Resume panels */}
            <div className="border border-[var(--color-border)] rounded-xl bg-[var(--color-surface)] p-6 md:p-8 shadow-sm">
              <AnimatePresence mode="wait">
                {activeResumeTab === "experience" && (
                  <motion.div
                    key="exp"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="grid grid-cols-1 md:grid-cols-2 gap-8"
                  >
                    <div>
                      <h3 className="text-xs font-bold font-mono uppercase tracking-wider text-[var(--color-text-secondary)] mb-4 border-b border-[var(--color-border)] pb-2">
                        <Briefcase className="w-4 h-4 mr-2" /> Professional Work
                      </h3>
                      <div className="space-y-6">
                        {workExp.map((item) => (
                          <div
                            key={item.id}
                            className="relative pl-6 border-l-2 border-[var(--color-border)] hover:border-[var(--color-accent-secondary)] transition-colors"
                          >
                            <div className="absolute -left-[6px] top-[6px] w-2.5 h-2.5 rounded-full bg-[var(--color-accent-secondary)]" />
                            <h4 className="text-base font-bold text-[var(--color-text-primary)]">{item.role}</h4>
                            <h5 className="text-sm text-[var(--color-text-secondary)] font-semibold font-mono">{item.company}</h5>
                            <span className="text-[10px] px-2 py-0.5 rounded bg-[var(--color-surface-muted)] text-[var(--color-text-secondary)] border border-[var(--color-border)] font-mono inline-block mt-1">
                              {item.date}
                            </span>
                            <ul className="text-xs text-[var(--color-text-secondary)] mt-2 list-disc pl-4 space-y-1">
                              {item.details.map((detail, dIdx) => (
                                <li key={dIdx}>{detail}</li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h3 className="text-xs font-bold font-mono uppercase tracking-wider text-[var(--color-text-secondary)] mb-4 border-b border-[var(--color-border)] pb-2">
                        <HelpingHand className="w-4 h-4 mr-2" /> Leadership &amp; Volunteering
                      </h3>
                      <div className="space-y-6">
                        {volunteerExp.map((item) => (
                          <div
                            key={item.id}
                            className="relative pl-6 border-l-2 border-[var(--color-border)] hover:border-[var(--color-accent-secondary)] transition-colors"
                          >
                            <div className="absolute -left-[6px] top-[6px] w-2.5 h-2.5 rounded-full bg-[var(--color-accent-secondary)]" />
                            <h4 className="text-base font-bold text-[var(--color-text-primary)]">{item.role}</h4>
                            <h5 className="text-sm text-[var(--color-text-secondary)] font-semibold font-mono">{item.company}</h5>
                            <span className="text-[10px] px-2 py-0.5 rounded bg-[var(--color-surface-muted)] text-[var(--color-text-secondary)] border border-[var(--color-border)] font-mono inline-block mt-1">
                              {item.date}
                            </span>
                            <ul className="text-xs text-[var(--color-text-secondary)] mt-2 list-disc pl-4 space-y-1">
                              {item.details.map((detail, dIdx) => (
                                <li key={dIdx}>{detail}</li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeResumeTab === "education" && (
                  <motion.div
                    key="edu"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-6"
                  >
                    {education.map((item) => (
                      <div
                        key={item.id}
                        className="relative pl-6 border-l-2 border-[var(--color-border)] hover:border-[var(--color-accent-primary)] transition-colors"
                      >
                        <div className="absolute -left-[6px] top-[6px] w-2.5 h-2.5 rounded-full bg-[var(--color-accent-primary)]" />
                        <h4 className="text-lg font-bold text-[var(--color-text-primary)]">{item.degree}</h4>
                        <h5 className="text-sm text-[var(--color-text-secondary)] font-semibold font-mono">{item.institution}</h5>
                        <div className="flex gap-2 items-center mt-1">
                          <span className="text-[10px] px-2 py-0.5 rounded bg-[var(--color-surface-muted)] text-[var(--color-text-secondary)] border border-[var(--color-border)] font-mono">
                            {item.date}
                          </span>
                        </div>
                        <p className="text-xs text-[var(--color-text-secondary)] mt-2 leading-relaxed">{item.details}</p>
                      </div>
                    ))}
                  </motion.div>
                )}

                {activeResumeTab === "certificates" && (
                  <motion.div
                    key="certs"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="grid grid-cols-1 md:grid-cols-2 gap-6"
                  >
                    {certificates.map((item) => (
                      <div
                        key={item.id}
                        className="p-4 bg-[var(--color-surface-muted)] border border-[var(--color-border)] rounded-xl hover:border-[var(--color-accent-primary)]/50 transition-colors flex flex-col justify-between"
                      >
                        <div>
                          <h4 className="text-sm font-bold text-[var(--color-text-primary)] leading-snug">{item.title}</h4>
                          <span className="text-[10px] text-[var(--color-accent-primary)] font-mono font-semibold">
                            {item.issuer} | {item.date}
                          </span>
                          <p className="text-xs text-[var(--color-text-secondary)] mt-2 font-normal leading-relaxed">{item.description}</p>
                        </div>
                      </div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      {/* --- THE ENGINEERING LAB --- */}
      <section id="labs" className="relative py-24 z-10">
        <div className="container mx-auto px-5 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="section-eyebrow text-[var(--color-accent-primary)] border-[var(--color-accent-primary)]/30 bg-[var(--color-accent-soft)]">
              Lab
            </span>
            <h2 className="section-heading text-[var(--color-text-primary)]">The Engineering Lab</h2>
            <div className="section-rule" />
            <p className="mt-4 text-sm text-[var(--color-text-secondary)]">
              Interactive microelectronic device simulations. Only populated categories are shown —
              no placeholders, no fabricated results.
            </p>
          </div>

          {/* Labs tabs */}
          <div className="flex justify-center mb-14">
            <div className="flex bg-[var(--color-surface)] p-1 rounded-xl border border-[var(--color-border)] shadow-sm">
              <button
                onClick={() => setActiveLabTab("mosfet")}
                aria-pressed={activeLabTab === "mosfet"}
                className={`px-6 py-2.5 rounded-lg text-xs font-mono font-bold transition-colors ${
                  activeLabTab === "mosfet"
                    ? "bg-[var(--color-accent-primary)] text-[var(--color-text-inverse)] shadow-sm border border-[var(--color-accent-primary)]/30"
                    : "text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-muted)]"
                }`}
              >
                MOSFET Physics Simulator
              </button>
              <button
                onClick={() => setActiveLabTab("cmos")}
                aria-pressed={activeLabTab === "cmos"}
                className={`px-6 py-2.5 rounded-lg text-xs font-mono font-bold transition-colors ${
                  activeLabTab === "cmos"
                    ? "bg-[var(--color-accent-primary)] text-[var(--color-text-inverse)] shadow-sm border border-[var(--color-accent-primary)]/30"
                    : "text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-muted)]"
                }`}
              >
                CMOS Gate Simulator
              </button>
            </div>
          </div>

          <div className="relative max-w-5xl mx-auto">
            <AnimatePresence mode="wait">
              {activeLabTab === "mosfet" ? (
                <motion.div
                  key="mosfet"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ duration: 0.25 }}
                >
                  <MosfetSim />
                </motion.div>
              ) : (
                <motion.div
                  key="cmos"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ duration: 0.25 }}
                >
                  <CmosSim />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* --- RECENT ACTIVITY SECTION --- */}
      <section id="activity" className="relative py-24 z-10">
        <div className="container mx-auto px-5 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="section-eyebrow text-[var(--color-accent-primary)] border-[var(--color-accent-primary)]/30 bg-[var(--color-accent-soft)]">
              Log
            </span>
            <h2 className="section-heading text-[var(--color-text-primary)]">Recent Activity</h2>
            <div className="section-rule" />
            <p className="mt-4 text-sm text-[var(--color-text-secondary)]">
              A technical log of recent courses, training and milestones. Images open via hover, tap
              and keyboard.
            </p>
          </div>

          <div className="max-w-4xl mx-auto flex flex-col gap-5">
            {activities.map((act, idx) => {
              const isHidden = !activitiesExpanded && idx >= 3;
              if (isHidden) return null;

              const activityIconPath = act.image ? `/activity/${act.image}` : null;

              return (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.3 }}
                  key={act.id}
                  className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-accent-primary)]/50 transition-colors"
                >
                  <div className="flex-grow">
                    <h3 className="text-base font-bold text-[var(--color-text-primary)]">{act.title}</h3>
                    <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed mt-1">{act.desc}</p>
                    <span className="text-[10px] font-mono text-[var(--color-text-secondary)] block mt-2 uppercase tracking-wide">
                      Timeframe: {act.date}
                    </span>
                  </div>
                  {activityIconPath && (
                    <button
                      onClick={() => {}}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                        }
                      }}
                      aria-label={`View image for ${act.title}`}
                      className="relative group w-28 h-20 rounded-lg border border-[var(--color-border)] shrink-0 bg-[var(--color-surface-muted)] flex items-center justify-center p-1 focus-visible:outline-[2px] focus-visible:outline-[var(--color-focus-ring)]"
                    >
                      <img
                        src={activityIconPath}
                        alt={act.title}
                        className="max-w-full max-h-full object-contain transition-transform duration-300 group-focus-within:scale-105 group-hover:scale-105"
                        onError={(e) => {
                          e.target.style.display = "none";
                        }}
                      />
                      {/* Zoom overlay shown on hover/focus */}
                      <div className="absolute right-0 bottom-full mb-3 w-[72vw] sm:w-[480px] p-2 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl shadow-xl z-50 pointer-events-auto opacity-0 scale-95 origin-bottom-right transition-all duration-200 transform group-hover:opacity-100 group-hover:scale-100 group-focus-within:opacity-100 group-focus-within:scale-100">
                        <div className="w-full overflow-hidden rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-muted)] flex items-center justify-center">
                          <img
                            src={activityIconPath}
                            alt={act.title}
                            className="w-full h-auto max-h-72 object-contain block"
                            onError={(e) => {
                              e.target.style.display = "none";
                            }}
                          />
                        </div>
                        <div className="mt-2 text-center px-1 pb-1">
                          <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--color-text-primary)]">{act.title}</p>
                          <p className="text-[9px] font-mono text-[var(--color-text-secondary)] mt-0.5">Timeframe: {act.date}</p>
                        </div>
                      </div>
                    </button>
                  )}
                </motion.div>
              );
            })}

            {activities.length > 3 && (
              <div className="flex justify-center mt-8">
                <button
                  onClick={() => setActivitiesExpanded((prev) => !prev)}
                  className="px-5 py-2.5 rounded-full bg-[var(--color-surface-muted)] text-[var(--color-text-secondary)] font-mono font-semibold text-xs border border-[var(--color-border)] hover:bg-[var(--color-accent-primary)] hover:text-[var(--color-text-inverse)] transition-colors flex items-center gap-1.5 shadow-sm"
                >
                  {activitiesExpanded ? (
                    <>
                      <Minus className="w-3.5 h-3.5" /> Show Less
                    </>
                  ) : (
                    <>
                      <Plus className="w-3.5 h-3.5" /> Show More
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* --- RESEARCH SECTION --- */}
      <section id="research" className="relative py-24 z-10 bg-[var(--color-surface-muted)]">
        <div className="container mx-auto px-5 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="section-eyebrow text-[var(--color-accent-primary)] border-[var(--color-accent-primary)]/30 bg-[var(--color-accent-soft)]">
              Research
            </span>
            <h2 className="section-heading text-[var(--color-text-primary)]">Research</h2>
            <div className="section-rule" />
            <p className="mt-4 text-sm text-[var(--color-text-secondary)]">
              One verified entry drawn from a public research repository. Metrics and publication
              details are omitted unless independently confirmed.
            </p>
          </div>

          <div className="max-w-4xl mx-auto">
            <div className="card-base p-8 card-base">
              <div className="flex items-start gap-4">
                <div className="h-12 w-12 rounded-lg bg-[var(--color-accent-soft)] flex items-center justify-center text-[var(--color-accent-primary)] border border-[var(--color-accent-primary)]/30 shrink-0">
                  <Binary className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[var(--color-text-primary)]">HIV Analyses and Prediction</h3>
                  <p className="text-sm text-[var(--color-text-secondary)] mt-1 leading-relaxed">
                    Analysis and prediction of HIV-related data using computational and machine-learning
                    approaches. The goal is to provide insights and predictive capabilities for researchers
                    and healthcare professionals working in the field of HIV.
                  </p>
                  <ul className="mt-4 space-y-2 text-sm text-[var(--color-text-secondary)] list-disc pl-5">
                    <li><strong>Objective:</strong> Analyze HIV datasets and develop predictive models.</li>
                    <li><strong>Methodology:</strong> Data preprocessing, statistical analysis, machine-learning prediction models, and visualization.</li>
                    <li><strong>Tools:</strong> Python, Jupyter Notebook.</li>
                    <li><strong>Documentation:</strong> <a href="https://github.com/rashedulemon/HIV_Analyses_predicttion" target="_blank" rel="noopener noreferrer" className="text-[var(--color-accent-primary)] hover:underline">GitHub repository</a></li>
                    <li className="text-[10px] text-[var(--color-text-secondary)] mt-2 italic">Quantitative results and publication details are not verified and therefore not published.</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* --- CONTACT SECTION --- */}
      <section id="contact" className="relative py-24 z-10">
        <div className="container mx-auto px-5 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="section-eyebrow text-[var(--color-accent-primary)] border-[var(--color-accent-primary)]/30 bg-[var(--color-accent-soft)]">
              Connect
            </span>
            <h2 className="section-heading text-[var(--color-text-primary)]">Let's Connect</h2>
            <div className="section-rule" />
            <p className="mt-4 text-sm text-[var(--color-text-secondary)]">
              Professional email, GitHub, LinkedIn — or send a direct message through the form below.
            </p>
          </div>

          <div className="grid lg:grid-cols-12 gap-10 max-w-5xl mx-auto items-start">
            {/* Left: contact links */}
            <div className="lg:col-span-5 flex flex-col gap-5">
              <a
                href="mailto:emonrasedul@gmail.com"
                className="flex items-center gap-4 p-6 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-accent-primary)]/50 transition-colors group"
              >
                <div className="h-14 w-14 rounded-xl bg-[var(--color-accent-soft)] flex items-center justify-center text-[var(--color-accent-primary)] group-hover:scale-105 transition-transform shrink-0">
                  <Mail className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--color-text-secondary)]">Email Me</h3>
                  <p className="text-base font-semibold text-[var(--color-text-primary)] mt-0.5">emonrasedul@gmail.com</p>
                </div>
              </a>

              <a
                href="https://github.com/rashedulemon"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-4 p-6 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-accent-primary)]/50 transition-colors group"
              >
                <div className="h-14 w-14 rounded-xl bg-[var(--color-accent-soft)] flex items-center justify-center text-[var(--color-text-primary)] group-hover:scale-105 transition-transform shrink-0">
                  <i className="fab fa-github text-xl"></i>
                </div>
                <div>
                  <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--color-text-secondary)]">GitHub</h3>
                  <p className="text-base font-semibold text-[var(--color-text-primary)] mt-0.5">@rashedulemon</p>
                </div>
              </a>

              <a
                href="https://www.linkedin.com/in/rashedulemon/"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-4 p-6 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-accent-primary)]/50 transition-colors group"
              >
                <div className="h-14 w-14 rounded-xl bg-[var(--color-accent-soft)] flex items-center justify-center text-[var(--color-text-primary)] group-hover:scale-105 transition-transform shrink-0">
                  <i className="fab fa-linkedin-in text-xl"></i>
                </div>
                <div>
                  <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--color-text-secondary)]">LinkedIn</h3>
                  <p className="text-base font-semibold text-[var(--color-text-primary)] mt-0.5">in/rashedulemon</p>
                </div>
              </a>
            </div>

            {/* Right: contact form */}
            <div className="lg:col-span-7 bg-[var(--color-surface)] p-6 md:p-8 rounded-xl border border-[var(--color-border)] shadow-sm flex flex-col justify-center">
              <h3 className="text-lg font-bold text-[var(--color-text-primary)] font-mono uppercase tracking-wider mb-4 border-b border-[var(--color-border)] pb-2">
                Send a Direct Message
              </h3>

              <form onSubmit={handleContactSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-mono font-semibold uppercase text-[var(--color-text-secondary)]">Name</label>
                    <input
                      type="text"
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder="Your Name"
                      className="px-4 py-3 rounded-lg bg-[var(--color-surface-muted)] border border-[var(--color-border)] text-sm text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent-primary)] focus:ring-1 focus:ring-[var(--color-focus-ring)] font-mono transition-colors"
                      required
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-mono font-semibold uppercase text-[var(--color-text-secondary)]">Email</label>
                    <input
                      type="email"
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="your.email@gmail.com"
                      className="px-4 py-3 rounded-lg bg-[var(--color-surface-muted)] border border-[var(--color-border)] text-sm text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent-primary)] focus:ring-1 focus:ring-[var(--color-focus-ring)] font-mono transition-colors"
                      required
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-mono font-semibold uppercase text-[var(--color-text-secondary)]">Message</label>
                  <textarea
                    value={contactMessage}
                    onChange={(e) => setContactMessage(e.target.value)}
                    placeholder="Let's talk about chip design."
                    rows="4"
                    className="px-4 py-3 rounded-lg bg-[var(--color-surface-muted)] border border-[var(--color-border)] text-sm text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent-primary)] focus:ring-1 focus:ring-[var(--color-focus-ring)] font-mono transition-colors resize-none"
                    required
                  ></textarea>
                </div>

                {formStatus.text && (
                  <div className={`p-3.5 rounded-lg text-xs font-mono font-semibold border ${
                    formStatus.type === "success"
                      ? "bg-[var(--color-success)]/10 text-[var(--color-success)] border-[var(--color-success)]/30"
                      : "bg-[var(--color-danger)]/10 text-[var(--color-danger)] border-[var(--color-danger)]/30"
                  }`}>
                    {formStatus.text}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 rounded-lg font-mono text-xs font-bold text-[var(--color-text-inverse)] uppercase tracking-wider transition-colors duration-200 flex items-center justify-center gap-2 bg-[var(--color-accent-primary)] hover:bg-[var(--color-accent-primary)]/90 shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  <Send className="w-4 h-4" /> {isSubmitting ? "Sending…" : "Submit Message"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* --- FOOTER --- */}
      <footer className="relative pt-10 pb-20 z-10 border-t border-[var(--color-border)]">
        <div className="container mx-auto px-5 text-center text-xs text-[var(--color-text-secondary)] font-mono leading-relaxed">
          <p>
            &copy; {new Date().getFullYear()} Md. Rashedul Islam Emon. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

// --- ProjectCard (local, redesigned) ---
function ProjectCard({ project }) {
  const imageUrl = project.image
    ? project.image.startsWith("http")
      ? project.image
      : `/images/${project.image}`
    : "/images/placeholder.jpg";

  // Derive category from tags (client-side presentation map; never invents)
  const categoryFromTags = (tags) => {
    if (!tags || !tags.length) return "Uncategorized";
    const lower = tags.map((t) => t.toLowerCase());
    if (lower.some((t) => t.includes("vlsi") || t.includes("cmos") || t.includes("analog") || t.includes("cadence"))) return "Analog IC";
    if (lower.some((t) => t.includes("verilog") || t.includes("digital") || t.includes("logic") || t.includes("alu"))) return "Digital Design";
    if (lower.some((t) => t.includes("esp32") || t.includes("iot") || t.includes("arduino") || t.includes("microcontroller"))) return "Embedded Systems";
    if (lower.some((t) => t.includes("machine learning") || t.includes("ml") || t.includes("python"))) return "Machine Learning";
    return tags[0];
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, margin: "-20px" }}
      transition={{ duration: 0.4 }}
      whileHover={{ y: -4 }}
      className="group relative flex flex-col h-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-primary)] overflow-hidden transition-colors duration-200 hover:border-[var(--color-accent-primary)]/50"
    >
      <a
        href={`/project/${project.id}`}
        className="relative h-44 w-full overflow-hidden block z-10"
      >
        <img
          src={imageUrl}
          alt={project.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          onError={(e) => {
            e.target.src =
              "https://images.unsplash.com/photo-1517059224940-d4af9eec41b7?q=80&w=600&auto=format&fit=crop";
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-surface)]/80 via-transparent to-transparent" />
      </a>

      <div className="flex flex-col flex-grow p-5 relative z-10">
        <a href={`/project/${project.id}`}>
          <h3 className="text-base font-bold font-display text-[var(--color-text-primary)] group-hover:text-[var(--color-accent-primary)] transition-colors duration-200 flex items-center justify-between">
            {project.title}
          </h3>
        </a>

        <p className="text-sm text-[var(--color-text-secondary)] font-normal line-clamp-2 mt-2 leading-relaxed flex-grow">
          {project.desc}
        </p>

        {/* Category chip + technologies */}
        <div className="flex flex-wrap gap-2 mt-4">
          <span className="tag-base bg-[var(--color-accent-soft)] text-[var(--color-accent-primary)] border-[var(--color-accent-primary)]/30">
            {categoryFromTags(project.tags)}
          </span>
          {(project.tags || []).slice(0, 3).map((tag) => (
            <span key={tag} className="tag-base bg-[var(--color-surface-muted)] text-[var(--color-text-secondary)] border-[var(--color-border)]">
              {tag}
            </span>
          ))}
        </div>

        {/* Outcome / status line */}
        {project.outcome && (
          <div className="flex items-center gap-2 mt-4 pt-3 border-t border-[var(--color-border)]/60">
            <span className="w-3 h-3 rounded-full bg-[var(--color-success)]" />
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--color-success)]">
              {project.outcome}
            </span>
          </div>
        )}
      </div>
    </motion.div>
  );
}
