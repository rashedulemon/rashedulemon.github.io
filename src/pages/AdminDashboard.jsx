import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  auth,
  isFirebaseSupported,
  googleProvider,
} from "../firebase/config";
import {
  signInWithPopup,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";
import {
  fetchProjects,
  fetchEducation,
  fetchExperience,
  fetchCertificates,
  fetchActivities,
  fetchMessages,
  updateMessageStatus,
  deleteMessage,
  addPortfolioItem,
  updatePortfolioItem,
  deletePortfolioItem,
  seedFirestore,
} from "../firebase/db";
import ThemeToggle from "../components/ThemeToggle";
import {
  Cpu,
  ArrowLeft,
  LogIn,
  LogOut,
  Trash2,
  MailOpen,
  Mail,
  Plus,
  Pencil,
  Check,
  Database,
  RefreshCw,
  LayoutDashboard,
  Briefcase,
  FlameKindling,
  ShieldAlert,
  CheckCircle2,
  Settings,
} from "lucide-react";

const ADMIN_EMAIL = "emonrasedul@gmail.com";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [activeTab, setActiveTab] = useState("messages");
  const [messages, setMessages] = useState([]);
  const [projects, setProjects] = useState([]);
  const [education, setEducation] = useState([]);
  const [experience, setExperience] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loadingData, setLoadingData] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [isAdding, setIsAdding] = useState(false);
  const [projectForm, setProjectForm] = useState({
    id: "", title: "", desc: "", image: "", tags: "", outcome: "", details: "",
  });
  const [educationForm, setEducationForm] = useState({
    degree: "", institution: "", date: "", details: "",
  });
  const [experienceForm, setExperienceForm] = useState({
    role: "", company: "", date: "", details: "", category: "work",
  });
  const [certificateForm, setCertificateForm] = useState({
    title: "", issuer: "", date: "", description: "",
  });
  const [activityForm, setActivityForm] = useState({
    title: "", desc: "", date: "", image: "",
  });
  const [alertMsg, setAlertMsg] = useState({ type: null, text: "" });

  const triggerAlert = (type, text) => {
    setAlertMsg({ type, text });
    setTimeout(() => setAlertMsg({ type: null, text: "" }), 5000);
  };

  const isAdminAuthorized = () => {
    if (!currentUser) return false;
    if (!isFirebaseSupported) return true;
    return currentUser.email === ADMIN_EMAIL;
  };

  useEffect(() => {
    if (!isFirebaseSupported) {
      setCurrentUser({ email: "local-admin@local.host", displayName: "Local Admin" });
      setLoadingAuth(false);
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user || null);
      setLoadingAuth(false);
    });
    return () => unsubscribe();
  }, []);

  const loadDashboardData = async () => {
    if (!isAdminAuthorized()) return;
    setLoadingData(true);
    try {
      const [msgs, projs, edu, exp, certs, acts] = await Promise.all([
        fetchMessages(), fetchProjects(), fetchEducation(),
        fetchExperience(), fetchCertificates(), fetchActivities(),
      ]);
      setMessages(msgs || []);
      setProjects(projs || []);
      setEducation(edu || []);
      setExperience(exp || []);
      setCertificates(certs || []);
      setActivities(acts || []);
    } catch (_e) {
      console.error("Error loading dashboard data:", _e);
      triggerAlert("error", "Failed to retrieve database records.");
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser]);

  const handleSignIn = async () => {
    if (!isFirebaseSupported) return;
    try {
      setAlertMsg({ type: null, text: "" });
      await signInWithPopup(auth, googleProvider);
    } catch (e) {
      console.error("Admin sign in failed:", e);
      triggerAlert("error", "Sign in failed: " + e.message);
    }
  };

  const handleSignOut = async () => {
    if (!isFirebaseSupported) return;
    try {
      await signOut(auth);
      setCurrentUser(null);
      navigate("/");
    } catch (e) {
      console.error("Sign out failed:", e);
    }
  };

  const handleToggleMessageRead = async (msg) => {
    setActionLoading(true);
    const newStatus = msg.status === "unread" ? "read" : "unread";
    try {
      await updateMessageStatus(msg.id, newStatus);
      setMessages((prev) =>
        prev.map((m) => (m.id === msg.id ? { ...m, status: newStatus } : m))
      );
      triggerAlert("success", "Message status marked as " + newStatus + ".");
    } catch (_err) {
      triggerAlert("error", "Failed to update message status.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteMessage = async (id) => {
    if (!window.confirm("Are you sure you want to delete this message?")) return;
    setActionLoading(true);
    try {
      await deleteMessage(id);
      setMessages((prev) => prev.filter((m) => m.id !== id));
      triggerAlert("success", "Message deleted successfully.");
    } catch (_err) {
      triggerAlert("error", "Failed to delete message.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleSeedDatabase = async () => {
    if (!isFirebaseSupported) {
      triggerAlert("error", "Cannot seed database: Firebase connection is inactive.");
      return;
    }
    if (
      !window.confirm(
        "This will overwrite existing items with baseline EEE portfolio documents. Proceed?"
      )
    )
      return;
    setActionLoading(true);
    try {
      const res = await seedFirestore();
      if (res) {
        triggerAlert("success", "Firestore successfully seeded with portfolio data!");
        await loadDashboardData();
      } else {
        triggerAlert("error", "Failed to seed Firestore database.");
      }
    } catch (e) {
      triggerAlert("error", "Seeding error: " + e.message);
    } finally {
      setActionLoading(false);
    }
  };

  const resetForms = () => {
    setEditingItem(null);
    setIsAdding(false);
    setProjectForm({ id: "", title: "", desc: "", image: "", tags: "", outcome: "", details: "" });
    setEducationForm({ degree: "", institution: "", date: "", details: "" });
    setExperienceForm({ role: "", company: "", date: "", details: "", category: "work" });
    setCertificateForm({ title: "", issuer: "", date: "", description: "" });
    setActivityForm({ title: "", desc: "", date: "", image: "" });
  };

  const populateEditForm = (type, item) => {
    setEditingItem({ type, data: item });
    setIsAdding(false);
    if (type === "project") {
      setProjectForm({
        id: item.id,
        title: item.title || "",
        desc: item.desc || "",
        image: item.image || "",
        tags: item.tags ? item.tags.join(", ") : "",
        outcome: item.outcome || "",
        details: item.details || "",
      });
    } else if (type === "education") {
      setEducationForm({
        degree: item.degree || "",
        institution: item.institution || "",
        date: item.date || "",
        details: item.details || "",
      });
    } else if (type === "experience") {
      setExperienceForm({
        role: item.role || "",
        company: item.company || "",
        date: item.date || "",
        details: item.details ? item.details.join("\n") : "",
        category: item.category || "work",
      });
    } else if (type === "certificate") {
      setCertificateForm({
        title: item.title || "",
        issuer: item.issuer || "",
        date: item.date || "",
        description: item.description || "",
      });
    } else if (type === "activity") {
      setActivityForm({
        title: item.title || "",
        desc: item.desc || "",
        date: item.date || "",
        image: item.image || "",
      });
    }
  };

  const handleCreateOrUpdateItem = async (e, type) => {
    e.preventDefault();
    setActionLoading(true);
    let colName = "";
    let localKey = "";
    let formattedData = {};
    let isEdit = !!editingItem;
    let targetId = isEdit ? editingItem.data.id : null;

    if (type === "project") {
      colName = "projects";
      localKey = "portfolio_projects";
      const customId = projectForm.id.trim() || "proj-" + Date.now();
      formattedData = {
        title: projectForm.title,
        desc: projectForm.desc,
        image: projectForm.image,
        tags: projectForm.tags.split(",").map((t) => t.trim()).filter(Boolean),
        outcome: projectForm.outcome,
        details: projectForm.details,
      };
      if (!isEdit) {
        formattedData.id = customId;
      } else {
        formattedData.id = targetId;
      }
    } else if (type === "education") {
      colName = "education";
      localKey = "portfolio_education";
      formattedData = { ...educationForm };
    } else if (type === "experience") {
      colName = "experience";
      localKey = "portfolio_experience";
      formattedData = {
        role: experienceForm.role,
        company: experienceForm.company,
        date: experienceForm.date,
        details: experienceForm.details.split("\n").map((line) => line.trim()).filter(Boolean),
        category: experienceForm.category,
      };
    } else if (type === "certificate") {
      colName = "certificates";
      localKey = "portfolio_certificates";
      formattedData = { ...certificateForm };
    } else if (type === "activity") {
      colName = "activities";
      localKey = "portfolio_activities";
      formattedData = { ...activityForm, image: activityForm.image || null };
    }

    try {
      if (isEdit) {
        await updatePortfolioItem(colName, localKey, targetId, formattedData);
        triggerAlert("success", type.toUpperCase() + " item updated successfully.");
      } else {
        await addPortfolioItem(colName, localKey, formattedData);
        triggerAlert("success", type.toUpperCase() + " item created successfully.");
      }
      resetForms();
      await loadDashboardData();
    } catch (_err) {
      console.error(_err);
      triggerAlert("error", "Failed to complete " + (isEdit ? "update" : "creation") + " operation.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteItem = async (type, id) => {
    if (!window.confirm("Are you sure you want to delete this " + type + " item?")) return;
    setActionLoading(true);
    let colName = "";
    let localKey = "";
    if (type === "project") { colName = "projects"; localKey = "portfolio_projects"; }
    else if (type === "education") { colName = "education"; localKey = "portfolio_education"; }
    else if (type === "experience") { colName = "experience"; localKey = "portfolio_experience"; }
    else if (type === "certificate") { colName = "certificates"; localKey = "portfolio_certificates"; }
    else if (type === "activity") { colName = "activities"; localKey = "portfolio_activities"; }
    try {
      await deletePortfolioItem(colName, localKey, id);
      triggerAlert("success", "Item deleted successfully.");
      await loadDashboardData();
    } catch (err) {
      console.error(err);
      triggerAlert("error", "Failed to delete item.");
    } finally {
      setActionLoading(false);
    }
  };

  if (loadingAuth) {
    return (
      <div className="relative min-h-screen bg-[var(--color-bg)] text-[var(--color-text-primary)] flex items-center justify-center font-[var(--font-technical)] text-sm z-10">
        <div className="flex flex-col items-center gap-3 relative z-10">
          <Cpu className="w-8 h-8 text-[var(--color-accent-primary)] animate-spin" />
          <span className="text-[var(--color-text-secondary)]">Authenticating Administrator…</span>
        </div>
      </div>
    );
  }

  if (!currentUser || !isAdminAuthorized()) {
    return (
      <div className="relative min-h-screen bg-[var(--color-bg)] text-[var(--color-text-primary)] flex items-center justify-center font-[var(--font-technical)] text-sm z-10">
        <div className="relative z-10 w-full max-w-md p-8 card-base border border-[var(--color-border)] rounded-2xl flex flex-col items-center gap-6 shadow-lg text-center">
          <div className="h-16 w-16 rounded-full bg-[var(--color-danger)]/10 border border-[var(--color-danger)]/30 text-[var(--color-danger)] flex items-center justify-center mb-2">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-[var(--color-text-primary)] uppercase tracking-wider">
              Admin Gate
            </h2>
            <p className="text-xs text-[var(--color-text-secondary)] mt-2 leading-relaxed">
              {currentUser
                ? "Authorized access only. Account " + currentUser.email + " is not permitted."
                : "Enter administrator credentials to configure and manage database nodes."}
            </p>
          </div>
          {alertMsg.text && (
            <div className="w-full p-3 rounded-lg text-xs bg-[var(--color-danger)]/10 border border-[var(--color-danger)]/30 text-[var(--color-danger)]">
              {alertMsg.text}
            </div>
          )}
          {currentUser ? (
            <div className="flex flex-col gap-3 w-full">
              <span className="text-[10px] text-[var(--color-text-secondary)]">SIGNED IN AS: {currentUser.email}</span>
              <button
                onClick={handleSignOut}
                className="w-full py-2.5 rounded-lg border border-[var(--color-border)] text-[var(--color-text-secondary)] bg-[var(--color-surface-muted)] hover:bg-[var(--color-accent-soft)] text-xs font-bold uppercase transition-all flex items-center justify-center gap-2"
              >
                Sign Out / Disconnect
              </button>
            </div>
          ) : (
            <button
              onClick={handleSignIn}
              className="w-full py-3 rounded-lg font-mono text-xs font-bold text-[var(--color-text-inverse)] uppercase tracking-wider transition-colors duration-200 flex items-center justify-center gap-2 bg-[var(--color-accent-primary)] hover:bg-[var(--color-accent-primary)]/90 shadow-sm"
            >
              <LogIn className="w-4 h-4" /> Google Admin Login
            </button>
          )}
          <Link
            to="/"
            className="text-xs text-[var(--color-accent-primary)] hover:text-[var(--color-accent-primary)]/80 flex items-center gap-1.5 transition-colors border-t border-[var(--color-border)]/50 pt-4 w-full justify-center"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Return to Public Shell
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-[var(--color-bg)] text-[var(--color-text-primary)] z-10 font-[var(--font-sans)]">
      <div className="sticky top-0 z-40 border-b border-[var(--color-border)] bg-[var(--color-surface)]/95 backdrop-blur supports-[backdrop-filter]:bg-[var(--color-surface)]/80">
        <div className="container mx-auto px-5 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl border border-[var(--color-accent-primary)]/30 flex items-center justify-center text-[var(--color-accent-primary)] bg-[var(--color-accent-soft)]">
                <LayoutDashboard className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-base font-bold font-[var(--font-display)] text-[var(--color-text-primary)] uppercase tracking-wider flex items-center gap-1.5">
                  Core Control Panel
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-[var(--color-accent-primary)]/10 border border-[var(--color-accent-primary)]/30 text-[var(--color-accent-primary)] lowercase">
                    admin
                  </span>
                </h1>
                <p className="text-[10px] text-[var(--color-text-secondary)] font-[var(--font-technical)]">
                  Operator Node: <span className="text-[var(--color-accent-primary)] font-bold">{currentUser.email}</span>
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Link
                to="/"
                className="px-4 py-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-muted)] text-[var(--color-text-secondary)] font-mono text-xs font-bold hover:text-[var(--color-text-primary)] hover:border-[var(--color-accent-primary)]/50 transition-colors flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back to Site
              </Link>
              <ThemeToggle className="ml-2" />
              <button
                onClick={handleSignOut}
                className="px-4 py-2 rounded-lg border border-[var(--color-danger)]/30 bg-[var(--color-danger)]/10 text-[var(--color-danger)] font-mono text-xs font-bold hover:bg-[var(--color-danger)]/20 transition-colors flex items-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" /> Terminate Node
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-5 sm:px-6 lg:px-8 pt-8 pb-32 relative z-10 max-w-6xl">
        {alertMsg.text && (
          <div className={`p-4 rounded-xl text-xs font-[var(--font-technical)] font-semibold border mb-6 flex items-center gap-2 ${
            alertMsg.type === "success"
              ? "bg-[var(--color-success)]/10 text-[var(--color-success)] border-[var(--color-success)]/30"
              : "bg-[var(--color-danger)]/10 text-[var(--color-danger)] border-[var(--color-danger)]/30"
          }`}>
            {alertMsg.type === "success" ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <ShieldAlert className="w-4 h-4 shrink-0" />}
            {alertMsg.text}
          </div>
        )}

        {!isFirebaseSupported && (
          <div className="flex items-start gap-2 bg-[var(--color-warning)]/10 border border-[var(--color-warning)]/30 p-4 rounded-xl text-[var(--color-warning)] font-[var(--font-technical)] text-xs leading-relaxed mb-6">
            <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold block uppercase mb-0.5">Offline Database Mode</span>
              Firestore is currently offline (no VITE_FIREBASE_API_KEY credentials found in environment).{" "}
              Edits made below will persist directly to this browser's{" "}
              <code className="bg-[var(--color-border)] border border-[var(--color-border)]/50 px-1 py-0.5 rounded text-[var(--color-text-primary)]">localStorage</code>.
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-1 flex flex-col gap-2">
            <button
              onClick={() => { setActiveTab("messages"); resetForms(); }}
              aria-pressed={activeTab === "messages"}
              className={`w-full p-4 rounded-lg text-left font-[var(--font-technical)] text-xs font-bold transition-all flex items-center justify-between border ${
                activeTab === "messages"
                  ? "bg-[var(--color-accent-primary)] text-[var(--color-text-inverse)] border-[var(--color-accent-primary)]/30 shadow-sm"
                  : "bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-muted)] border-[var(--color-border)]"
              }`}
            >
              <span className="flex items-center gap-2">
                <Mail className="w-4 h-4" /> Message Inbox
              </span>
              <span className={`text-[9px] px-2 py-0.5 rounded-full ${
                activeTab === "messages" ? "bg-[var(--color-text-inverse)]/10 text-[var(--color-text-inverse)]" : "bg-[var(--color-border)] text-[var(--color-text-secondary)]"
              }`}>
                {messages.filter((m) => m.status === "unread").length} unread
              </span>
            </button>

            <button
              onClick={() => { setActiveTab("projects"); resetForms(); }}
              aria-pressed={activeTab === "projects"}
              className={`w-full p-4 rounded-lg text-left font-[var(--font-technical)] text-xs font-bold transition-all flex items-center gap-2 border ${
                activeTab === "projects"
                  ? "bg-[var(--color-accent-primary)] text-[var(--color-text-inverse)] border-[var(--color-accent-primary)]/30 shadow-sm"
                  : "bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-muted)] border-[var(--color-border)]"
              }`}
            >
              <span className="flex items-center gap-2">
                <Cpu className="w-4 h-4" /> Projects CMS
              </span>
            </button>

            <button
              onClick={() => { setActiveTab("resume"); resetForms(); }}
              aria-pressed={activeTab === "resume"}
              className={`w-full p-4 rounded-lg text-left font-[var(--font-technical)] text-xs font-bold transition-all flex items-center gap-2 border ${
                activeTab === "resume"
                  ? "bg-[var(--color-accent-primary)] text-[var(--color-text-inverse)] border-[var(--color-accent-primary)]/30 shadow-sm"
                  : "bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-muted)] border-[var(--color-border)]"
              }`}
            >
              <span className="flex items-center gap-2">
                <Briefcase className="w-4 h-4" /> Resume / Education
              </span>
            </button>

            <button
              onClick={() => { setActiveTab("activities"); resetForms(); }}
              aria-pressed={activeTab === "activities"}
              className={`w-full p-4 rounded-lg text-left font-[var(--font-technical)] text-xs font-bold transition-all flex items-center gap-2 border ${
                activeTab === "activities"
                  ? "bg-[var(--color-accent-primary)] text-[var(--color-text-inverse)] border-[var(--color-accent-primary)]/30 shadow-sm"
                  : "bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-muted)] border-[var(--color-border)]"
              }`}
            >
              <span className="flex items-center gap-2">
                <FlameKindling className="w-4 h-4" /> Activities Tracker
              </span>
            </button>

            <button
              onClick={() => { setActiveTab("settings"); resetForms(); }}
              aria-pressed={activeTab === "settings"}
              className={`w-full p-4 rounded-lg text-left font-[var(--font-technical)] text-xs font-bold transition-all flex items-center gap-2 border ${
                activeTab === "settings"
                  ? "bg-[var(--color-accent-primary)] text-[var(--color-text-inverse)] border-[var(--color-accent-primary)]/30 shadow-sm"
                  : "bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-muted)] border-[var(--color-border)]"
              }`}
            >
              <span className="flex items-center gap-2">
                <Settings className="w-4 h-4" /> Settings & Cloud
              </span>
            </button>
          </div>

          <div className="lg:col-span-3">
            <div className="card-base p-6 md:p-8 rounded-xl shadow-sm min-h-[400px]">

              {activeTab === "messages" && (
                <div>
                  <div className="flex justify-between items-center border-b border-[var(--color-border)]/60 pb-4 mb-6">
                    <h2 className="text-lg font-bold font-[var(--font-technical)] text-[var(--color-text-primary)] uppercase tracking-wider flex items-center gap-2">
                      <Mail className="w-5 h-5 text-[var(--color-accent-primary)]" /> Submissions Inbox
                    </h2>
                    <button
                      onClick={loadDashboardData}
                      disabled={loadingData}
                      className="p-2 hover:bg-[var(--color-surface-muted)] rounded-lg text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
                    >
                      <RefreshCw className={loadingData ? "w-4 h-4 animate-spin" : "w-4 h-4"} />
                    </button>
                  </div>
                  {loadingData ? (
                    <div className="py-12 flex flex-col items-center justify-center gap-2 text-xs font-[var(--font-technical)] text-[var(--color-text-secondary)]">
                      <RefreshCw className="w-6 h-6 text-[var(--color-accent-primary)] animate-spin" />
                      Loading records…
                    </div>
                  ) : messages.length > 0 ? (
                    <div className="space-y-4">
                      {messages.map((msg) => (
                        <div
                          key={msg.id}
                          className={`p-5 rounded-lg border transition-all flex flex-col md:flex-row justify-between items-start md:items-center gap-4 ${
                            msg.status === "unread"
                              ? "bg-[var(--color-accent-primary)]/10 border-[var(--color-accent-primary)]/20"
                              : "bg-[var(--color-surface-muted)]/50 border-[var(--color-border)]"
                          }`}
                        >
                          <div className="flex-grow space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-bold text-[var(--color-text-primary)] text-sm font-[var(--font-technical)]">{msg.name}</span>
                              <a href={`mailto:${msg.email}`} className="text-xs text-[var(--color-accent-primary)] hover:underline font-[var(--font-technical)]">
                                ({msg.email})
                              </a>
                              {msg.status === "unread" && (
                                <span className="text-[8px] font-mono px-1.5 py-0.5 rounded bg-[var(--color-accent-primary)] text-[var(--color-text-inverse)] uppercase font-extrabold tracking-wide">
                                  NEW
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-[var(--color-text-secondary)] mt-2 whitespace-pre-wrap leading-relaxed">{msg.message}</p>
                            <span className="text-[9px] font-[var(--font-technical)] text-[var(--color-text-secondary)] block mt-2">
                              Logged: {new Date(msg.date).toLocaleString()}
                            </span>
                          </div>
                          <div className="flex gap-2 shrink-0 self-end md:self-center">
                            <button
                              onClick={() => handleToggleMessageRead(msg)}
                              disabled={actionLoading}
                              title={msg.status === "unread" ? "Mark as Read" : "Mark as Unread"}
                              className={`p-2 rounded-lg border transition-all hover:scale-105 ${
                                msg.status === "unread"
                                  ? "bg-[var(--color-accent-primary)]/10 border-[var(--color-accent-primary)]/30 text-[var(--color-accent-primary)] hover:bg-[var(--color-accent-primary)]/20"
                                  : "bg-[var(--color-surface)] border-[var(--color-border)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-muted)]"
                              }`}
                            >
                              {msg.status === "unread" ? <MailOpen className="w-4 h-4" /> : <Mail className="w-4 h-4" />}
                            </button>
                            <button
                              onClick={() => handleDeleteMessage(msg.id)}
                              disabled={actionLoading}
                              title="Delete Message"
                              className="p-2 rounded-lg border border-[var(--color-danger)]/30 bg-[var(--color-danger)]/10 text-[var(--color-danger)] hover:bg-[var(--color-danger)]/20 hover:scale-105 transition-all"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="py-12 text-center text-xs font-[var(--font-technical)] text-[var(--color-text-secondary)]">
                      Inbox is empty. No messages received yet.
                    </div>
                  )}
                </div>
              )}

              {activeTab === "projects" && (
                <div>
                  <div className="flex justify-between items-center border-b border-[var(--color-border)]/60 pb-4 mb-6">
                    <h2 className="text-lg font-bold font-[var(--font-technical)] text-[var(--color-text-primary)] uppercase tracking-wider flex items-center gap-2">
                      <Cpu className="w-5 h-5 text-[var(--color-accent-primary)]" /> Projects CMS
                    </h2>
                    {!isAdding && !editingItem && (
                      <button
                        onClick={() => { resetForms(); setIsAdding(true); }}
                        className="px-4 py-2 bg-[var(--color-accent-primary)] text-[var(--color-text-inverse)] font-bold font-[var(--font-technical)] text-xs rounded-xl flex items-center gap-1 shadow-sm hover:bg-[var(--color-accent-primary)]/90 transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Project
                      </button>
                    )}
                  </div>

                  {isAdding || editingItem ? (
                    <form onSubmit={(e) => handleCreateOrUpdateItem(e, "project")} className="space-y-4">
                      <h3 className="text-xs font-bold font-[var(--font-technical)] uppercase text-[var(--color-accent-primary)]">
                        {editingItem ? "Editing: " + editingItem.data.title : "New Silicon Design Project"}
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1.5">
                          <label className="text-[10px] font-[var(--font-technical)] font-semibold uppercase text-[var(--color-text-secondary)]">Project Key ID (slug)</label>
                          <input
                            type="text"
                            value={projectForm.id}
                            onChange={(e) => setProjectForm((prev) => ({ ...prev, id: e.target.value }))}
                            placeholder="e.g. op-amp-v2"
                            disabled={!!editingItem}
                            className="px-3 py-2 rounded-lg bg-[var(--color-surface-muted)] border border-[var(--color-border)] text-xs text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent-primary)] focus:bg-[var(--color-surface)] font-[var(--font-technical)] transition-colors disabled:opacity-40"
                            required
                          />
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <label className="text-[10px] font-[var(--font-technical)] font-semibold uppercase text-[var(--color-text-secondary)]">Title</label>
                          <input
                            type="text"
                            value={projectForm.title}
                            onChange={(e) => setProjectForm((prev) => ({ ...prev, title: e.target.value }))}
                            placeholder="Project Title"
                            className="px-3 py-2 rounded-lg bg-[var(--color-surface-muted)] border border-[var(--color-border)] text-xs text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent-primary)] focus:bg-[var(--color-surface)] transition-colors"
                            required
                          />
                        </div>
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-[var(--font-technical)] font-semibold uppercase text-[var(--color-text-secondary)]">Short Summary</label>
                        <input
                          type="text"
                          value={projectForm.desc}
                          onChange={(e) => setProjectForm((prev) => ({ ...prev, desc: e.target.value }))}
                          placeholder="Short description displayed on card grid"
                          className="px-3 py-2 rounded-lg bg-[var(--color-surface-muted)] border border-[var(--color-border)] text-xs text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent-primary)] focus:bg-[var(--color-surface)] transition-colors"
                          required
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="flex flex-col gap-1.5">
                          <label className="text-[10px] font-[var(--font-technical)] font-semibold uppercase text-[var(--color-text-secondary)]">Image Filename</label>
                          <input
                            type="text"
                            value={projectForm.image}
                            onChange={(e) => setProjectForm((prev) => ({ ...prev, image: e.target.value }))}
                            placeholder="e.g. op-amp.jpg"
                            className="px-3 py-2 rounded-lg bg-[var(--color-surface-muted)] border border-[var(--color-border)] text-xs text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent-primary)] focus:bg-[var(--color-surface)] font-[var(--font-technical)] transition-colors"
                          />
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <label className="text-[10px] font-[var(--font-technical)] font-semibold uppercase text-[var(--color-text-secondary)]">Tags (comma separated)</label>
                          <input
                            type="text"
                            value={projectForm.tags}
                            onChange={(e) => setProjectForm((prev) => ({ ...prev, tags: e.target.value }))}
                            placeholder="e.g. Cadence, VLSI, ADE"
                            className="px-3 py-2 rounded-lg bg-[var(--color-surface-muted)] border border-[var(--color-border)] text-xs text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent-primary)] focus:bg-[var(--color-surface)] font-[var(--font-technical)] transition-colors"
                          />
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <label className="text-[10px] font-[var(--font-technical)] font-semibold uppercase text-[var(--color-text-secondary)]">Outcome</label>
                          <input
                            type="text"
                            value={projectForm.outcome}
                            onChange={(e) => setProjectForm((prev) => ({ ...prev, outcome: e.target.value }))}
                            placeholder="e.g. 85% Efficiency verified"
                            className="px-3 py-2 rounded-lg bg-[var(--color-surface-muted)] border border-[var(--color-border)] text-xs text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent-primary)] focus:bg-[var(--color-surface)] transition-colors"
                          />
                        </div>
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-[var(--font-technical)] font-semibold uppercase text-[var(--color-text-secondary)]">Detailed Report (markdown/text)</label>
                        <textarea
                          value={projectForm.details}
                          onChange={(e) => setProjectForm((prev) => ({ ...prev, details: e.target.value }))}
                          placeholder="Comprehensive implementation details, testing configurations, and experimental outcomes…"
                          rows="6"
                          className="px-4 py-2.5 rounded-lg bg-[var(--color-surface-muted)] border border-[var(--color-border)] text-xs text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent-primary)] focus:bg-[var(--color-surface)] transition-colors resize-none"
                          required
                        />
                        <div className="text-[10px] text-[var(--color-text-secondary)] font-[var(--font-technical)] leading-relaxed mt-1 bg-[var(--color-surface-muted)] p-3.5 rounded-lg border border-[var(--color-border)]/60">
                          <span className="font-bold text-[var(--color-text-primary)] block mb-1">Markdown Formatting Reference:</span>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1">
                            <div>• <code className="bg-[var(--color-border)]/50 px-1 py-0.5 rounded text-[var(--color-text-primary)] font-bold">### Heading</code> for subsections</div>
                            <div>• <code className="bg-[var(--color-border)]/50 px-1 py-0.5 rounded text-[var(--color-text-primary)] font-bold">**bold text**</code> for bolding</div>
                            <div>• <code className="bg-[var(--color-border)]/50 px-1 py-0.5 rounded text-[var(--color-text-primary)] font-bold">- Bullet point</code> (or <code className="bg-[var(--color-border)]/50 px-1 py-0.5 rounded text-[var(--color-text-primary)] font-bold">*</code>) for list item</div>
                            <div>• <code className="bg-[var(--color-border)]/50 px-1 py-0.5 rounded text-[var(--color-text-primary)] font-bold">1. Numbered list</code> for ordered list</div>
                            <div>• <code className="bg-[var(--color-border)]/50 px-1 py-0.5 rounded text-[var(--color-text-primary)] font-bold">![Caption](filename.jpg)</code> for inline images</div>
                            <div>• <code className="bg-[var(--color-border)]/50 px-1 py-0.5 rounded text-[var(--color-text-primary)] font-bold">[Link Text](url)</code> for links</div>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-3 justify-end pt-4 border-t border-[var(--color-border)]/60">
                        <button
                          type="button"
                          onClick={resetForms}
                          className="px-4 py-2 bg-[var(--color-surface-muted)] text-[var(--color-text-secondary)] font-[var(--font-technical)] text-xs rounded-lg hover:bg-[var(--color-border)]/50 transition-colors"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={actionLoading}
                          className="px-5 py-2 bg-[var(--color-accent-primary)] text-[var(--color-text-inverse)] font-bold font-[var(--font-technical)] text-xs rounded-xl hover:bg-[var(--color-accent-primary)]/90 transition-colors shadow flex items-center gap-1.5"
                        >
                          {actionLoading ? "Writing…" : <><Check className="w-3.5 h-3.5" /> Save Record</>}
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="space-y-4">
                      {projects.map((proj) => (
                        <div key={proj.id} className="p-4 bg-[var(--color-surface-muted)] border border-[var(--color-border)] hover:border-[var(--color-accent-primary)]/50 rounded-lg flex items-center justify-between gap-4 transition-colors">
                          <div>
                            <h4 className="text-sm font-bold text-[var(--color-text-primary)]">{proj.title}</h4>
                            <span className="text-[10px] text-[var(--color-accent-primary)] font-[var(--font-technical)] font-semibold">ID Key: {proj.id}</span>
                            <p className="text-xs text-[var(--color-text-secondary)] mt-1 line-clamp-1">{proj.desc}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => populateEditForm("project", proj)}
                              title="Edit Record"
                              className="p-2 bg-[var(--color-surface)] hover:bg-[var(--color-surface-muted)] text-[var(--color-accent-primary)] border border-[var(--color-border)] rounded-lg transition-all"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteItem("project", proj.id)}
                              title="Delete Record"
                              className="p-2 bg-[var(--color-danger)]/10 hover:bg-[var(--color-danger)]/20 text-[var(--color-danger)] border border-[var(--color-danger)]/30 rounded-lg transition-all"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === "resume" && (
                <div>
                  <div className="flex justify-between items-center border-b border-[var(--color-border)]/60 pb-4 mb-6">
                    <h2 className="text-lg font-bold font-[var(--font-technical)] text-[var(--color-text-primary)] uppercase tracking-wider flex items-center gap-2">
                      <Briefcase className="w-5 h-5 text-[var(--color-accent-primary)]" /> Resume & CV Items
                    </h2>
                    {!isAdding && !editingItem && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => { resetForms(); setIsAdding("experience"); }}
                          className="px-3 py-1.5 bg-[var(--color-accent-primary)] text-[var(--color-text-inverse)] font-bold font-[var(--font-technical)] text-[10px] rounded-lg flex items-center gap-1 hover:bg-[var(--color-accent-primary)]/90 hover:scale-105 transition-colors"
                        >
                          <Plus className="w-3 h-3" /> Add Experience
                        </button>
                        <button
                          onClick={() => { resetForms(); setIsAdding("education"); }}
                          className="px-3 py-1.5 bg-[var(--color-surface-muted)] text-[var(--color-text-primary)] font-bold font-[var(--font-technical)] text-[10px] border border-[var(--color-border)] rounded-lg flex items-center gap-1 hover:bg-[var(--color-border)]/50 hover:scale-105 transition-colors"
                        >
                          <Plus className="w-3 h-3" /> Add Education
                        </button>
                        <button
                          onClick={() => { resetForms(); setIsAdding("certificate"); }}
                          className="px-3 py-1.5 bg-[var(--color-success)]/10 text-[var(--color-success)] font-bold font-[var(--font-technical)] text-[10px] border border-[var(--color-success)]/30 rounded-lg flex items-center gap-1 hover:bg-[var(--color-success)]/20 hover:scale-105 transition-colors"
                        >
                          <Plus className="w-3 h-3" /> Add Cert
                        </button>
                      </div>
                    )}
                  </div>

                  {isAdding === "experience" || (editingItem && editingItem.type === "experience") ? (
                    <form onSubmit={(e) => handleCreateOrUpdateItem(e, "experience")} className="space-y-4">
                      <h3 className="text-xs font-bold font-[var(--font-technical)] uppercase text-[var(--color-accent-primary)]">
                        {editingItem ? "Edit Experience Entry" : "New Experience Log"}
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1.5">
                          <label className="text-[10px] font-[var(--font-technical)] font-semibold uppercase text-[var(--color-text-secondary)]">Role / Designation</label>
                          <input
                            type="text"
                            value={experienceForm.role}
                            onChange={(e) => setExperienceForm((prev) => ({ ...prev, role: e.target.value }))}
                            placeholder="e.g. Silicon Layout Engineer"
                            className="px-3 py-2 rounded-lg bg-[var(--color-surface-muted)] border border-[var(--color-border)] text-xs text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent-primary)] focus:bg-[var(--color-surface)]"
                            required
                          />
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <label className="text-[10px] font-[var(--font-technical)] font-semibold uppercase text-[var(--color-text-secondary)]">Company / Organization</label>
                          <input
                            type="text"
                            value={experienceForm.company}
                            onChange={(e) => setExperienceForm((prev) => ({ ...prev, company: e.target.value }))}
                            placeholder="e.g. Ulkasemi"
                            className="px-3 py-2 rounded-lg bg-[var(--color-surface-muted)] border border-[var(--color-border)] text-xs text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent-primary)] focus:bg-[var(--color-surface)]"
                            required
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1.5">
                          <label className="text-[10px] font-[var(--font-technical)] font-semibold uppercase text-[var(--color-text-secondary)]">Date Range</label>
                          <input
                            type="text"
                            value={experienceForm.date}
                            onChange={(e) => setExperienceForm((prev) => ({ ...prev, date: e.target.value }))}
                            placeholder="e.g. Mar 2026 - Present"
                            className="px-3 py-2 rounded-lg bg-[var(--color-surface-muted)] border border-[var(--color-border)] text-xs text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent-primary)] focus:bg-[var(--color-surface)]"
                            required
                          />
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <label className="text-[10px] font-[var(--font-technical)] font-semibold uppercase text-[var(--color-text-secondary)]">Category</label>
                          <select
                            value={experienceForm.category}
                            onChange={(e) => setExperienceForm((prev) => ({ ...prev, category: e.target.value }))}
                            className="px-3 py-2 rounded-lg bg-[var(--color-surface-muted)] border border-[var(--color-border)] text-xs text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent-primary)] focus:bg-[var(--color-surface)] font-[var(--font-technical)]"
                          >
                            <option value="work">Professional Work</option>
                            <option value="volunteering">Volunteering / Club Activity</option>
                          </select>
                        </div>
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-[var(--font-technical)] font-semibold uppercase text-[var(--color-text-secondary)]">Responsibility Bullets (One per line)</label>
                        <textarea
                          value={experienceForm.details}
                          onChange={(e) => setExperienceForm((prev) => ({ ...prev, details: e.target.value }))}
                          placeholder="Represented campus events…&#10;Coordinated physical chip workshops…"
                          rows="4"
                          className="px-4 py-2.5 rounded-lg bg-[var(--color-surface-muted)] border border-[var(--color-border)] text-xs text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent-primary)] focus:bg-[var(--color-surface)] transition-colors resize-none font-[var(--font-technical)]"
                          required
                        />
                      </div>
                      <div className="flex gap-3 justify-end pt-4 border-t border-[var(--color-border)]/60">
                        <button type="button" onClick={resetForms} className="px-4 py-2 bg-[var(--color-surface-muted)] text-[var(--color-text-secondary)] font-[var(--font-technical)] text-xs rounded-lg hover:bg-[var(--color-border)]/50 transition-colors">Cancel</button>
                        <button type="submit" className="px-5 py-2 bg-[var(--color-accent-primary)] text-[var(--color-text-inverse)] font-bold font-[var(--font-technical)] text-xs rounded-lg hover:bg-[var(--color-accent-primary)]/90 shadow">Save</button>
                      </div>
                    </form>
                  ) : isAdding === "education" || (editingItem && editingItem.type === "education") ? (
                    <form onSubmit={(e) => handleCreateOrUpdateItem(e, "education")} className="space-y-4">
                      <h3 className="text-xs font-bold font-[var(--font-technical)] uppercase text-[var(--color-accent-primary)]">
                        {editingItem ? "Edit Education Entry" : "New Academic Document"}
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1.5">
                          <label className="text-[10px] font-[var(--font-technical)] font-semibold uppercase text-[var(--color-text-secondary)]">Degree / Diploma</label>
                          <input
                            type="text"
                            value={educationForm.degree}
                            onChange={(e) => setEducationForm((prev) => ({ ...prev, degree: e.target.value }))}
                            placeholder="Degree details"
                            className="px-3 py-2 rounded-lg bg-[var(--color-surface-muted)] border border-[var(--color-border)] text-xs text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent-primary)] focus:bg-[var(--color-surface)]"
                            required
                          />
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <label className="text-[10px] font-[var(--font-technical)] font-semibold uppercase text-[var(--color-text-secondary)]">Institution</label>
                          <input
                            type="text"
                            value={educationForm.institution}
                            onChange={(e) => setEducationForm((prev) => ({ ...prev, institution: e.target.value }))}
                            placeholder="School/University"
                            className="px-3 py-2 rounded-lg bg-[var(--color-surface-muted)] border border-[var(--color-border)] text-xs text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent-primary)] focus:bg-[var(--color-surface)]"
                            required
                          />
                        </div>
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-[var(--font-technical)] font-semibold uppercase text-[var(--color-text-secondary)]">Timeframe Date</label>
                        <input
                          type="text"
                          value={educationForm.date}
                          onChange={(e) => setEducationForm((prev) => ({ ...prev, date: e.target.value }))}
                          placeholder="e.g. 2022 - Present"
                          className="px-3 py-2 rounded-lg bg-[var(--color-surface-muted)] border border-[var(--color-border)] text-xs text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent-primary)] focus:bg-[var(--color-surface)]"
                          required
                        />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-[var(--font-technical)] font-semibold uppercase text-[var(--color-text-secondary)]">Additional Details (GPA, Key Focus Areas)</label>
                        <input
                          type="text"
                          value={educationForm.details}
                          onChange={(e) => setEducationForm((prev) => ({ ...prev, details: e.target.value }))}
                          placeholder="CGPA: 3.92 / 4.00. Focus areas include…"
                          className="px-3 py-2 rounded-lg bg-[var(--color-surface-muted)] border border-[var(--color-border)] text-xs text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent-primary)] focus:bg-[var(--color-surface)]"
                          required
                        />
                      </div>
                      <div className="flex gap-3 justify-end pt-4 border-t border-[var(--color-border)]/60">
                        <button type="button" onClick={resetForms} className="px-4 py-2 bg-[var(--color-surface-muted)] text-[var(--color-text-secondary)] font-[var(--font-technical)] text-xs rounded-lg hover:bg-[var(--color-border)]/50 transition-colors">Cancel</button>
                        <button type="submit" className="px-5 py-2 bg-[var(--color-accent-primary)] text-[var(--color-text-inverse)] font-bold font-[var(--font-technical)] text-xs rounded-lg hover:bg-[var(--color-accent-primary)]/90 shadow">Save</button>
                      </div>
                    </form>
                  ) : isAdding === "certificate" || (editingItem && editingItem.type === "certificate") ? (
                    <form onSubmit={(e) => handleCreateOrUpdateItem(e, "certificate")} className="space-y-4">
                      <h3 className="text-xs font-bold font-[var(--font-technical)] uppercase text-[var(--color-accent-primary)]">
                        {editingItem ? "Edit Certificate Item" : "New Certificate Record"}
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1.5">
                          <label className="text-[10px] font-[var(--font-technical)] font-semibold uppercase text-[var(--color-text-secondary)]">Title</label>
                          <input
                            type="text"
                            value={certificateForm.title}
                            onChange={(e) => setCertificateForm((prev) => ({ ...prev, title: e.target.value }))}
                            placeholder="e.g. Certified Python"
                            className="px-3 py-2 rounded-lg bg-[var(--color-surface-muted)] border border-[var(--color-border)] text-xs text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent-primary)] focus:bg-[var(--color-surface)]"
                            required
                          />
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <label className="text-[10px] font-[var(--font-technical)] font-semibold uppercase text-[var(--color-text-secondary)]">Issuer Agency</label>
                          <input
                            type="text"
                            value={certificateForm.issuer}
                            onChange={(e) => setCertificateForm((prev) => ({ ...prev, issuer: e.target.value }))}
                            placeholder="e.g. HackerRank"
                            className="px-3 py-2 rounded-lg bg-[var(--color-surface-muted)] border border-[var(--color-border)] text-xs text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent-primary)] focus:bg-[var(--color-surface)]"
                            required
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1.5">
                          <label className="text-[10px] font-[var(--font-technical)] font-semibold uppercase text-[var(--color-text-secondary)]">Date Issued</label>
                          <input
                            type="text"
                            value={certificateForm.date}
                            onChange={(e) => setCertificateForm((prev) => ({ ...prev, date: e.target.value }))}
                            placeholder="e.g. Dec 2017"
                            className="px-3 py-2 rounded-lg bg-[var(--color-surface-muted)] border border-[var(--color-border)] text-xs text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent-primary)] focus:bg-[var(--color-surface)]"
                            required
                          />
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <label className="text-[10px] font-[var(--font-technical)] font-semibold uppercase text-[var(--color-text-secondary)]">Description</label>
                          <input
                            type="text"
                            value={certificateForm.description}
                            onChange={(e) => setCertificateForm((prev) => ({ ...prev, description: e.target.value }))}
                            placeholder="Focus of verification…"
                            className="px-3 py-2 rounded-lg bg-[var(--color-surface-muted)] border border-[var(--color-border)] text-xs text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent-primary)] focus:bg-[var(--color-surface)]"
                            required
                          />
                        </div>
                      </div>
                      <div className="flex gap-3 justify-end pt-4 border-t border-[var(--color-border)]/60">
                        <button type="button" onClick={resetForms} className="px-4 py-2 bg-[var(--color-surface-muted)] text-[var(--color-text-secondary)] font-[var(--font-technical)] text-xs rounded-lg hover:bg-[var(--color-border)]/50 transition-colors">Cancel</button>
                        <button type="submit" className="px-5 py-2 bg-[var(--color-accent-primary)] text-[var(--color-text-inverse)] font-bold font-[var(--font-technical)] text-xs rounded-lg hover:bg-[var(--color-accent-primary)]/90 shadow">Save</button>
                      </div>
                    </form>
                  ) : (
                    <div className="space-y-8">
                      <div>
                        <h3 className="text-xs font-bold font-[var(--font-technical)] uppercase text-[var(--color-accent-primary)] tracking-wider border-b border-[var(--color-border)]/60 pb-2 mb-3">
                          Experiences
                        </h3>
                        <div className="space-y-2">
                          {experience.map((exp) => (
                            <div key={exp.id} className="p-3 bg-[var(--color-surface-muted)] border border-[var(--color-border)]/60 rounded-lg flex items-center justify-between gap-4">
                              <div>
                                <h4 className="text-xs font-bold text-[var(--color-text-primary)]">{exp.role} @ {exp.company}</h4>
                                <span className="text-[9px] text-[var(--color-text-secondary)] font-[var(--font-technical)]">{exp.date} | <code className="text-[var(--color-success)] font-semibold">{exp.category}</code></span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <button onClick={() => populateEditForm("experience", exp)} className="p-1.5 text-[var(--color-accent-primary)] hover:bg-[var(--color-accent-soft)] rounded"><Pencil className="w-3.5 h-3.5" /></button>
                                <button onClick={() => handleDeleteItem("experience", exp.id)} className="p-1.5 text-[var(--color-danger)] hover:bg-[var(--color-danger)]/10 rounded"><Trash2 className="w-3.5 h-3.5" /></button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div>
                        <h3 className="text-xs font-bold font-[var(--font-technical)] uppercase text-[var(--color-accent-primary)] tracking-wider border-b border-[var(--color-border)]/60 pb-2 mb-3 mt-6">
                          Academic records
                        </h3>
                        <div className="space-y-2">
                          {education.map((edu) => (
                            <div key={edu.id} className="p-3 bg-[var(--color-surface-muted)] border border-[var(--color-border)]/60 rounded-lg flex items-center justify-between gap-4">
                              <div>
                                <h4 className="text-xs font-bold text-[var(--color-text-primary)]">{edu.degree}</h4>
                                <span className="text-[9px] text-[var(--color-text-secondary)] font-[var(--font-technical)]">{edu.institution} | {edu.date}</span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <button onClick={() => populateEditForm("education", edu)} className="p-1.5 text-[var(--color-accent-primary)] hover:bg-[var(--color-accent-soft)] rounded"><Pencil className="w-3.5 h-3.5" /></button>
                                <button onClick={() => handleDeleteItem("education", edu.id)} className="p-1.5 text-[var(--color-danger)] hover:bg-[var(--color-danger)]/10 rounded"><Trash2 className="w-3.5 h-3.5" /></button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div>
                        <h3 className="text-xs font-bold font-[var(--font-technical)] uppercase text-[var(--color-success)] tracking-wider border-b border-[var(--color-border)]/60 pb-2 mb-3 mt-6">
                          Certificates & Credentials
                        </h3>
                        <div className="space-y-2">
                          {certificates.map((cert) => (
                            <div key={cert.id} className="p-3 bg-[var(--color-surface-muted)] border border-[var(--color-border)]/60 rounded-lg flex items-center justify-between gap-4">
                              <div>
                                <h4 className="text-xs font-bold text-[var(--color-text-primary)]">{cert.title}</h4>
                                <span className="text-[9px] text-[var(--color-text-secondary)] font-[var(--font-technical)]">{cert.issuer} | {cert.date}</span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <button onClick={() => populateEditForm("certificate", cert)} className="p-1.5 text-[var(--color-accent-primary)] hover:bg-[var(--color-accent-soft)] rounded"><Pencil className="w-3.5 h-3.5" /></button>
                                <button onClick={() => handleDeleteItem("certificate", cert.id)} className="p-1.5 text-[var(--color-danger)] hover:bg-[var(--color-danger)]/10 rounded"><Trash2 className="w-3.5 h-3.5" /></button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activeTab === "activities" && (
                <div>
                  <div className="flex justify-between items-center border-b border-[var(--color-border)]/60 pb-4 mb-6">
                    <h2 className="text-lg font-bold font-[var(--font-technical)] text-[var(--color-text-primary)] uppercase tracking-wider flex items-center gap-2">
                      <FlameKindling className="w-5 h-5 text-[var(--color-accent-primary)]" /> Recent Activities
                    </h2>
                    {!isAdding && !editingItem && (
                      <button
                        onClick={() => { resetForms(); setIsAdding(true); }}
                        className="px-4 py-2 bg-[var(--color-accent-primary)] text-[var(--color-text-inverse)] font-bold font-[var(--font-technical)] text-xs rounded-lg flex items-center gap-1 transition-colors hover:scale-105 hover:bg-[var(--color-accent-primary)]/90 shadow"
                      >
                        <Plus className="w-3.5 h-3.5" /> Log Activity
                      </button>
                    )}
                  </div>
                  {isAdding || editingItem ? (
                    <form onSubmit={(e) => handleCreateOrUpdateItem(e, "activity")} className="space-y-4">
                      <h3 className="text-xs font-bold font-[var(--font-technical)] uppercase text-[var(--color-accent-primary)]">
                        {editingItem ? "Edit Activity Log" : "New Recent Activity"}
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1.5">
                          <label className="text-[10px] font-[var(--font-technical)] font-semibold uppercase text-[var(--color-text-secondary)]">Activity Title</label>
                          <input
                            type="text"
                            value={activityForm.title}
                            onChange={(e) => setActivityForm((prev) => ({ ...prev, title: e.target.value }))}
                            placeholder="Title of event/activity"
                            className="px-3 py-2 rounded-lg bg-[var(--color-surface-muted)] border border-[var(--color-border)] text-xs text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent-primary)] focus:bg-[var(--color-surface)] transition-colors"
                            required
                          />
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <label className="text-[10px] font-[var(--font-technical)] font-semibold uppercase text-[var(--color-text-secondary)]">Timeframe Date</label>
                          <input
                            type="text"
                            value={activityForm.date}
                            onChange={(e) => setActivityForm((prev) => ({ ...prev, date: e.target.value }))}
                            placeholder="e.g. April 2026"
                            className="px-3 py-2 rounded-lg bg-[var(--color-surface-muted)] border border-[var(--color-border)] text-xs text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent-primary)] focus:bg-[var(--color-surface)] transition-colors"
                            required
                          />
                        </div>
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-[var(--font-technical)] font-semibold uppercase text-[var(--color-text-secondary)]">Summary description</label>
                        <input
                          type="text"
                          value={activityForm.desc}
                          onChange={(e) => setActivityForm((prev) => ({ ...prev, desc: e.target.value }))}
                          placeholder="Short summary of accomplishment…"
                          className="px-3 py-2 rounded-lg bg-[var(--color-surface-muted)] border border-[var(--color-border)] text-xs text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent-primary)] focus:bg-[var(--color-surface)] transition-colors"
                          required
                        />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-[var(--font-technical)] font-semibold uppercase text-[var(--color-text-secondary)]">Attached Image Filename (Saved in public/activity/)</label>
                        <input
                          type="text"
                          value={activityForm.image}
                          onChange={(e) => setActivityForm((prev) => ({ ...prev, image: e.target.value }))}
                          placeholder="e.g. ca_ulkasemi.png (leave empty if none)"
                          className="px-3 py-2 rounded-lg bg-[var(--color-surface-muted)] border border-[var(--color-border)] text-xs text-[var(--color-text-primary)] font-[var(--font-technical)] transition-colors focus:outline-none focus:border-[var(--color-accent-primary)] focus:bg-[var(--color-surface)]"
                        />
                      </div>
                      <div className="flex gap-3 justify-end pt-4 border-t border-[var(--color-border)]/60">
                        <button type="button" onClick={resetForms} className="px-4 py-2 bg-[var(--color-surface-muted)] text-[var(--color-text-secondary)] font-[var(--font-technical)] text-xs rounded-lg hover:bg-[var(--color-border)]/50 transition-colors">Cancel</button>
                        <button type="submit" disabled={actionLoading} className="px-5 py-2 bg-[var(--color-accent-primary)] text-[var(--color-text-inverse)] font-bold font-[var(--font-technical)] text-xs rounded-lg hover:bg-[var(--color-accent-primary)]/90 transition-colors shadow flex items-center gap-1.5">
                          {actionLoading ? "Writing…" : <><Check className="w-3.5 h-3.5" /> Save Record</>}
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="space-y-4">
                      {activities.map((act) => (
                        <div key={act.id} className="p-4 bg-[var(--color-surface-muted)] border border-[var(--color-border)] hover:border-[var(--color-accent-primary)]/50 rounded-lg flex items-center justify-between gap-4 transition-colors">
                          <div>
                            <h4 className="text-sm font-bold text-[var(--color-text-primary)]">{act.title}</h4>
                            <span className="text-[10px] text-[var(--color-text-secondary)] font-[var(--font-technical)]">{act.date} {act.image && (" | File: " + act.image)}</span>
                            <p className="text-xs text-[var(--color-text-secondary)] mt-1">{act.desc}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => {
                                setEditingItem({ type: "activity", data: act });
                                setActivityForm({
                                  title: act.title || "",
                                  desc: act.desc || "",
                                  date: act.date || "",
                                  image: act.image || "",
                                });
                              }}
                              className="p-2 bg-[var(--color-surface)] hover:bg-[var(--color-surface-muted)] text-[var(--color-accent-primary)] border border-[var(--color-border)] rounded-lg transition-all"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteItem("activity", act.id)}
                              className="p-2 bg-[var(--color-danger)]/10 hover:bg-[var(--color-danger)]/20 text-[var(--color-danger)] border border-[var(--color-danger)]/30 rounded-lg transition-all"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === "settings" && (
                <div className="space-y-6">
                  <div className="border-b border-[var(--color-border)]/60 pb-4">
                    <h2 className="text-lg font-bold font-[var(--font-technical)] text-[var(--color-text-primary)] uppercase tracking-wider flex items-center gap-2">
                      <Database className="w-5 h-5 text-[var(--color-accent-primary)]" /> Cloud Config & Sync
                    </h2>
                  </div>
                  <div className="card-base p-5 rounded-lg border border-[var(--color-border)]">
                    <h3 className="text-sm font-bold text-[var(--color-text-primary)] font-[var(--font-technical)] uppercase">Firestore Seed Controller</h3>
                    <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
                      If you've just initialized a fresh Cloud Firestore node in the Firebase Console, you can push the complete set of baseline EEE/VLSI portfolio documents (baseline projects, experiences, certifications) with one click.
                    </p>
                    <div className="flex items-center gap-3 pt-2">
                      <button
                        onClick={handleSeedDatabase}
                        disabled={actionLoading || !isFirebaseSupported}
                        className={`px-5 py-3 rounded-lg font-[var(--font-technical)] text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${
                          actionLoading || !isFirebaseSupported
                            ? "bg-[var(--color-border)]/50 text-[var(--color-text-secondary)] border-[var(--color-border)] cursor-not-allowed"
                            : "bg-[var(--color-accent-primary)] text-[var(--color-text-inverse)] hover:bg-[var(--color-accent-primary)]/90 cursor-pointer shadow hover:shadow-md"
                        }`}
                      >
                        <RefreshCw className={actionLoading ? "w-4 h-4 animate-spin" : "w-4 h-4"} />
                        Seed Cloud Firestore
                      </button>
                      {!isFirebaseSupported && (
                        <span className="text-[10px] text-[var(--color-danger)] font-[var(--font-technical)] font-semibold">
                          (Disabled: Firebase connection inactive)
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="card-base p-5 rounded-lg border border-[var(--color-border)] space-y-3 font-[var(--font-technical)] text-xs text-[var(--color-text-secondary)]">
                    <h3 className="text-xs font-bold text-[var(--color-text-primary)] uppercase flex items-center gap-2">
                      <Settings className="w-4 h-4 text-[var(--color-accent-primary)]" /> Diagnostics Info
                    </h3>
                    <ul className="space-y-1.5 pl-2 list-disc">
                      <li>
                        Environment Integration:{" "}
                        <span className={isFirebaseSupported ? "text-[var(--color-success)] font-bold" : "text-[var(--color-warning)] font-bold"}>
                          {isFirebaseSupported ? "Cloud (Firebase)" : "Offline (Local Storage)"}
                        </span>
                      </li>
                      <li>Authorized Administrator: <span className="text-[var(--color-accent-primary)] font-bold">{ADMIN_EMAIL}</span></li>
                      <li>Current User Session: <span className="text-[var(--color-text-primary)] font-semibold">{currentUser ? currentUser.email : "none"}</span></li>
                      <li>Local Storage Key Cache: <span className="text-[var(--color-text-secondary)]">portfolio_projects, portfolio_experience, portfolio_education, portfolio_certificates, portfolio_activities</span></li>
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
