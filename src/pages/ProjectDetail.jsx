import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { fetchProjects } from "../firebase/db";
import {
  ArrowLeft,
  Cpu,
  BadgeAlert,
  CheckCircle2,
  X,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

// Custom inline parser to avoid dependency conflicts on React 19
function parseInline(text, onImageClick) {
  if (!text) return [];

  let parts = [{ text: text, type: "text" }];

  // 1. Parse image tags: `![alt](url)`
  parts = parts.flatMap((part) => {
    if (part.type !== "text") return [part];
    const regex = /!\[([^\]]*)\]\(([^)]+)\)/g;
    const result = [];
    let lastIndex = 0;
    let match;
    while ((match = regex.exec(part.text)) !== null) {
      if (match.index > lastIndex) {
        result.push({ text: part.text.substring(lastIndex, match.index), type: "text" });
      }
      result.push({ alt: match[1], src: match[2], type: "image" });
      lastIndex = regex.lastIndex;
    }
    if (lastIndex < part.text.length) {
      result.push({ text: part.text.substring(lastIndex), type: "text" });
    }
    return result;
  });

  // 2. Parse links: `[label](url)`
  parts = parts.flatMap((part) => {
    if (part.type !== "text") return [part];
    const regex = /\[([^\]]+)\]\(([^)]+)\)/g;
    const result = [];
    let lastIndex = 0;
    let match;
    while ((match = regex.exec(part.text)) !== null) {
      if (match.index > lastIndex) {
        result.push({ text: part.text.substring(lastIndex, match.index), type: "text" });
      }
      result.push({ label: match[1], url: match[2], type: "link" });
      lastIndex = regex.lastIndex;
    }
    if (lastIndex < part.text.length) {
      result.push({ text: part.text.substring(lastIndex), type: "text" });
    }
    return result;
  });

  // 3. Parse bold text: `**text**`
  parts = parts.flatMap((part) => {
    if (part.type !== "text") return [part];
    const regex = /\*\*([^*]+)\*\*/g;
    const result = [];
    let lastIndex = 0;
    let match;
    while ((match = regex.exec(part.text)) !== null) {
      if (match.index > lastIndex) {
        result.push({ text: part.text.substring(lastIndex, match.index), type: "text" });
      }
      result.push({ text: match[1], type: "bold" });
      lastIndex = regex.lastIndex;
    }
    if (lastIndex < part.text.length) {
      result.push({ text: part.text.substring(lastIndex), type: "text" });
    }
    return result;
  });

  // 4. Parse inline code: `` `code` ``
  parts = parts.flatMap((part) => {
    if (part.type !== "text") return [part];
    const regex = /`([^`]+)`/g;
    const result = [];
    let lastIndex = 0;
    let match;
    while ((match = regex.exec(part.text)) !== null) {
      if (match.index > lastIndex) {
        result.push({ text: part.text.substring(lastIndex, match.index), type: "text" });
      }
      result.push({ text: match[1], type: "code" });
      lastIndex = regex.lastIndex;
    }
    if (lastIndex < part.text.length) {
      result.push({ text: part.text.substring(lastIndex), type: "text" });
    }
    return result;
  });

  return parts.map((part, i) => {
    if (part.type === "image") {
      const src = part.src.startsWith("http") ? part.src : `/images/${part.src}`;
      return (
        <span key={i} className="inline-block my-2 mx-1">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (onImageClick) onImageClick(src, part.alt);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                if (onImageClick) onImageClick(src, part.alt);
              }
            }}
            aria-label={`View image: ${part.alt || "project image"}`}
            className="inline-block p-1 rounded-md focus-visible:outline-[2px] focus-visible:outline-[var(--color-focus-ring)]"
          >
            <img
              src={src}
              alt={part.alt}
              className="rounded-lg border border-[var(--color-border)] shadow-sm max-h-48 object-contain cursor-pointer inline-block transition-transform duration-200 group-focus-within:scale-[1.01]"
              onError={(e) => {
                e.target.style.display = "none";
              }}
            />
          </button>
        </span>
      );
    }
    if (part.type === "link") {
      return (
        <a
          key={i}
          href={part.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[var(--color-accent-primary)] hover:underline font-semibold"
        >
          {part.label}
        </a>
      );
    }
    if (part.type === "bold") {
      return <strong key={i} className="font-bold text-[var(--color-text-primary)]">{part.text}</strong>;
    }
    if (part.type === "code") {
      return (
        <code key={i} className="bg-[var(--color-surface-muted)] text-[var(--color-text-primary)] px-1.5 py-0.5 rounded font-[var(--font-technical)] text-[11px] border border-[var(--color-border)]/80">
          {part.text}
        </code>
      );
    }
    return part.text;
  });
}

function renderParagraphLines(text, onImageClick) {
  const lines = text.split("\n");
  return lines.map((line, i) => (
    <span key={i}>
      {i > 0 && <br />}
      {parseInline(line, onImageClick)}
    </span>
  ));
}

function MarkdownRenderer({ text, onImageClick }) {
  if (!text) return null;

  const normalizedText = text.replace(/\r\n/g, "\n");
  const blocks = normalizedText.split(/\n\n+/);

  return (
    <div className="space-y-5">
      {blocks.map((block, index) => {
        const trimmedBlock = block.trim();
        if (!trimmedBlock) return null;

        // 1. Headings
        if (trimmedBlock.startsWith("### ")) {
          return (
            <h3 key={index} className="text-sm font-bold font-[var(--font-technical)] text-[var(--color-text-primary)] uppercase tracking-wide mt-8 mb-2 border-b border-[var(--color-border)]/40 pb-1">
              {parseInline(trimmedBlock.slice(4), onImageClick)}
            </h3>
          );
        }
        if (trimmedBlock.startsWith("## ")) {
          return (
            <h2 key={index} className="text-base font-bold font-display text-[var(--color-text-primary)] mt-10 mb-3 border-b border-[var(--color-border)]/50 pb-1.5">
              {parseInline(trimmedBlock.slice(3), onImageClick)}
            </h2>
          );
        }
        if (trimmedBlock.startsWith("# ")) {
          return (
            <h1 key={index} className="text-lg font-extrabold font-display text-[var(--color-text-primary)] mt-12 mb-5 tracking-tight">
              {parseInline(trimmedBlock.slice(2), onImageClick)}
            </h1>
          );
        }

        // 2. Bullet list block
        const lines = trimmedBlock.split("\n");
        const isBulletList = lines.every((line) => /^\s*[-*•]\s+/.test(line));
        if (isBulletList) {
          return (
            <ul key={index} className="list-disc pl-6 space-y-2 text-[var(--color-text-secondary)] my-4">
              {lines.map((line, lIdx) => {
                const content = line.replace(/^\s*[-*•]\s+/, "");
                return <li key={lIdx}>{parseInline(content, onImageClick)}</li>;
              })}
            </ul>
          );
        }

        // 3. Numbered list block
        const isNumberedList = lines.every((line) => /^\s*\d+\.\s+/.test(line));
        if (isNumberedList) {
          return (
            <ol key={index} className="list-decimal pl-6 space-y-2 text-[var(--color-text-secondary)] my-4">
              {lines.map((line, lIdx) => {
                const content = line.replace(/^\s*\d+\.\s+/, "");
                return <li key={lIdx}>{parseInline(content, onImageClick)}</li>;
              })}
            </ol>
          );
        }

        // 4. Blockquote
        const isBlockquote = lines.every((line) => line.startsWith(">"));
        if (isBlockquote) {
          const content = lines.map((line) => line.replace(/^>\s?/, "")).join("\n");
          return (
            <blockquote key={index} className="border-l-3 border-[var(--color-accent-secondary)] pl-5 py-2 italic text-[var(--color-text-secondary)] my-4 bg-[var(--color-surface-muted)] rounded-r-lg">
              {renderParagraphLines(content, onImageClick)}
            </blockquote>
          );
        }

        // 5. Code block
        if (trimmedBlock.startsWith("```") && trimmedBlock.endsWith("```")) {
          const content = trimmedBlock.slice(3, -3).trim();
          const firstLineBreak = content.indexOf("\n");
          let codeText = content;
          let language = "";
          if (firstLineBreak !== -1) {
            const potentialLang = content.slice(0, firstLineBreak).trim();
            if (/^[a-zA-Z0-9_-]+$/.test(potentialLang)) {
              language = potentialLang;
              codeText = content.slice(firstLineBreak + 1);
            }
          }
          return (
            <figure key={index} className="my-6">
              {language && (
                <div className="text-[10px] font-[var(--font-technical)] font-semibold uppercase mb-2 border-b border-[var(--color-border)]/50 pb-1 select-none">
                  {language}
                </div>
              )}
              <pre className="bg-[#080E19] text-[#E8EEF8] p-4 rounded-lg font-[var(--font-technical)] text-[11px] overflow-x-auto border border-[var(--color-border)] shadow-sm">
                <code>{codeText}</code>
              </pre>
            </figure>
          );
        }

        // 6. Standalone image block (keyboard-activatable)
        const imageMatch = trimmedBlock.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
        if (imageMatch) {
          const alt = imageMatch[1];
          const rawSrc = imageMatch[2];
          const src = rawSrc.startsWith("http") ? rawSrc : `/images/${rawSrc}`;
          return (
            <div key={index} className="my-8 flex flex-col items-center gap-3">
              <button
                type="button"
                onClick={() => onImageClick(src, alt)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onImageClick(src, alt);
                  }
                }}
                aria-label={`View image: ${alt || "project image"}`}
                className="relative group overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] max-h-[450px] cursor-pointer focus-visible:outline-[2px] focus-visible:outline-[var(--color-focus-ring)]"
              >
                <img
                  src={src}
                  alt={alt}
                  className="max-w-full max-h-[450px] object-contain transition-transform duration-300 group-focus-within:scale-[1.01]"
                  onError={(e) => {
                    e.target.style.display = "none";
                  }}
                />
              </button>
              {alt && (
                <span className="text-[11px] font-[var(--font-technical)] text-[var(--color-text-secondary)] italic">
                  {alt}
                </span>
              )}
            </div>
          );
        }

        // 7. Standard text block
        return (
          <p key={index} className="text-[var(--color-text-secondary)] leading-relaxed font-normal text-sm">
            {renderParagraphLines(trimmedBlock, onImageClick)}
          </p>
        );
      })}
    </div>
  );
}

export default function ProjectDetail() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [zoomImage, setZoomImage] = useState(null);

  // Close Zoom Modal on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setZoomImage(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    const getProject = async () => {
      setLoading(true);
      try {
        const projs = await fetchProjects();
        const found = projs.find((p) => p.id === id);
        setProject(found || null);
      } catch (err) {
        console.error("Error fetching project detail:", err);
      } finally {
        setLoading(false);
      }
    };
    getProject();
  }, [id]);

  if (loading) {
    return (
      <div className="relative min-h-screen bg-[var(--color-bg)] text-[var(--color-text-primary)] flex items-center justify-center font-[var(--font-technical)] text-sm z-10">
        <div className="flex flex-col items-center gap-3 relative z-10">
          <Cpu className="w-8 h-8 text-[var(--color-accent-primary)] animate-spin" />
          <span className="text-[var(--color-text-secondary)]">Fetching device records…</span>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="relative min-h-screen bg-[var(--color-bg)] text-[var(--color-text-primary)] flex items-center justify-center font-[var(--font-technical)] text-sm z-10">
        <div className="flex flex-col items-center gap-4 relative z-10 bg-[var(--color-surface)] p-8 rounded-xl border border-[var(--color-border)] shadow-md max-w-md text-center">
          <BadgeAlert className="w-12 h-12 text-[var(--color-danger)]" />
          <div>
            <h3 className="text-base font-bold text-[var(--color-text-primary)]">Record Not Found</h3>
            <p className="text-xs text-[var(--color-text-secondary)] mt-1 leading-relaxed">The project ID specified does not exist in the database archives.</p>
          </div>
          <Link
            to="/#projects"
            className="px-4 py-2 bg-[var(--color-accent-primary)] text-[var(--color-text-inverse)] font-semibold rounded-lg text-xs hover:bg-[var(--color-text-primary)] transition-colors shadow-sm"
          >
            <ArrowLeft className="w-3.5 h-3.5 mr-1.5" /> Return to Projects
          </Link>
        </div>
      </div>
    );
  }

  const imageUrl = project.image
    ? project.image.startsWith("http")
      ? project.image
      : `/images/${project.image}`
    : "/images/placeholder.jpg";

  return (
    <div className="relative min-h-screen bg-[var(--color-bg)] text-[var(--color-text-primary)] z-10">
      {/* Simplified public header for project detail */}
      <header className="sticky top-0 z-40 border-b border-[var(--color-border)] bg-[var(--color-surface)]/95 backdrop-blur supports-[backdrop-filter]:bg-[var(--color-surface)]/80">
        <div className="container mx-auto px-5 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link
              to="/"
              onClick={(e) => {
                e.preventDefault();
                window.location.hash = "#projects";
              }}
              className="flex items-center gap-2"
              aria-label="Rashedul Islam Emon — Portfolio home"
            >
              <span className="font-display font-bold text-[var(--color-text-primary)] tracking-tight text-lg">
                Rashedul Islam Emon
              </span>
            </Link>
            <div className="flex items-center gap-3">
              <Link
                to="/#projects"
                className="flex items-center gap-2 px-3 py-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-muted)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:border-[var(--color-accent-primary)]/50 transition-colors text-sm font-mono font-medium"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back to Projects
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-5 sm:px-6 lg:px-8 pt-20 pb-20 max-w-4xl relative z-10">
        <motion.article
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm overflow-hidden"
        >
          {/* Cover image */}
          <div className="h-64 md:h-80 w-full relative overflow-hidden">
            <img
              src={imageUrl}
              alt={project.title}
              className="w-full h-full object-cover transition-transform duration-350"
              onError={(e) => {
                e.target.style.display = "none";
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-surface)]/90 via-transparent" />
          </div>

          <div className="p-6 md:p-10 flex flex-col gap-6">
            <div>
              <h1 className="font-display text-3xl md:text-5xl font-bold tracking-tight text-[var(--color-text-primary)] leading-[1.05]">
                {project.title}
              </h1>

              <div className="flex flex-wrap gap-2 items-center mt-4">
                {(project.tags || []).map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--color-accent-primary)] bg-[var(--color-accent-soft)] border border-[var(--color-accent-primary)]/30"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {project.outcome && (
              <div className="flex items-center gap-3 p-5 rounded-lg border border-[var(--color-success)]/30 bg-[var(--color-success)]/10">
                <CheckCircle2 className="w-5 h-5 text-[var(--color-success)] shrink-0" />
                <div>
                  <span className="text-[10px] uppercase text-[var(--color-success)]/70 block font-[var(--font-technical)] font-bold">
                    Project Outcome
                  </span>
                  <span className="font-bold text-[var(--color-text-primary)]">{project.outcome}</span>
                </div>
              </div>
            )}

            <div className="border-t border-[var(--color-border)] pt-8 font-normal text-sm text-[var(--color-text-secondary)] leading-relaxed">
              <h3 className="text-xs font-[var(--font-technical)] font-bold uppercase tracking-wider text-[var(--color-text-secondary)] mb-4 border-b border-[var(--color-border)]/40 pb-1">
                Technical Description & Architecture
              </h3>
              <MarkdownRenderer
                text={project.details || project.desc}
                onImageClick={(src, alt) => setZoomImage({ src, alt })}
              />
            </div>
          </div>
        </motion.article>
      </div>

      {/* Click-to-Zoom Backdrop Blur Modal */}
      <AnimatePresence>
        {zoomImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-[var(--color-bg)]/80 backdrop-blur-md z-50 flex items-center justify-center p-4 cursor-pointer"
            onClick={() => setZoomImage(null)}
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="relative max-w-5xl max-h-[85vh] w-full flex flex-col items-center justify-center"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close button */}
              <button
                type="button"
                onClick={() => setZoomImage(null)}
                className="absolute top-4 right-4 p-2 bg-[var(--color-surface)]/90 border border-[var(--color-border)] text-[var(--color-text-primary)] rounded-full hover:bg-[var(--color-text-primary)] hover:text-[var(--color-surface)] transition-colors shadow-lg z-10 focus-visible:outline-[2px] focus-visible:outline-[var(--color-focus-ring)]"
                aria-label="Close image"
              >
                <X className="w-4 h-4" />
              </button>

              <img
                src={zoomImage.src}
                alt={zoomImage.alt}
                className="max-w-full max-h-[80vh] object-contain rounded-xl shadow-2xl border border-[var(--color-border)]/40 select-none cursor-pointer"
                onClick={() => setZoomImage(null)}
                onError={(e) => {
                  e.target.style.display = "none";
                }}
              />
              {zoomImage.alt && (
                <p className="text-[var(--color-text-secondary)] font-[var(--font-technical)] text-xs mt-3 bg-[var(--color-surface-muted)] px-4 py-2 rounded-full border border-[var(--color-border)] shadow-md">
                  {zoomImage.alt}
                </p>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <footer className="relative py-8 z-10 border-t border-[var(--color-border)] bg-[var(--color-surface)]">
        <div className="container mx-auto px-5 text-center text-xs text-[var(--color-text-secondary)] font-[var(--font-technical)] leading-relaxed">
          <p>&copy; {new Date().getFullYear()} Md. Rashedul Islam Emon. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
