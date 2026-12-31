import { useState, useEffect, useRef } from "react";

/*
 * Interactive semiconductor chip visualization.
 * Built with inline SVG + CSS 3D transforms — no new dependency (no Three.js).
 * Respects prefers-reduced-motion (static fallback), does not block main content,
 * and works in both light and dark themes via CSS variables.
 */
export default function ChipVisual() {
  const containerRef = useRef(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [floating, setFloating] = useState(0);
  const [isReduced, setIsReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setIsReduced(mq.matches);
    const handler = () => setIsReduced(mq.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  // Gentle floating animation (disabled under reduced motion)
  useEffect(() => {
    if (isReduced) return;
    let start = null;
    const step = (ts) => {
      if (!start) start = ts;
      const elapsed = (ts - start) / 2000;
      setFloating(Math.sin(elapsed) * 6);
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [isReduced]);

  // Mouse-follow tilt (disabled on touch / reduced motion)
  useEffect(() => {
    if (isReduced) return;
    const el = containerRef.current;
    if (!el) return;
    const handleMove = (e) => {
      const rect = el.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const dx = (e.clientX - centerX) / (rect.width / 2);
      const dy = (e.clientY - centerY) / (rect.height / 2);
      setTilt({ x: -dy * 8, y: dx * 8 });
    };
    el.addEventListener("mousemove", handleMove);
    el.addEventListener("mouseleave", () => setTilt({ x: 0, y: 0 }));
    return () => {
      el.removeEventListener("mousemove", handleMove);
      el.removeEventListener("mouseleave", () => setTilt({ x: 0, y: 0 }));
    };
  }, [isReduced]);

  const transform = isReduced
    ? ""
    : `perspective(600px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) translateY(${floating}px)`;

  return (
    <div
      ref={containerRef}
      className="relative w-full max-w-md aspect-square mx-auto overflow-hidden"
      style={{ transform }}
      title="Interactive semiconductor chip — floating die, circuit traces, blue/cyan illumination"
    >
      {/* Subtle technical grid */}
      <div
        className="absolute inset-0 opacity-[0.25] pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(var(--color-grid) 1px, transparent 1px), linear-gradient(90deg, var(--color-grid) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />

      {/* Chip container — floats and tilts gently */}
      <div
        className="relative w-full h-full flex items-center justify-center transition-transform duration-300"
        style={{
          transform: isReduced ? "" : `translateY(${floating}px)`,
        }}
      >
        {/* Outer chip package */}
        <div
          className="relative w-[220px] h-[220px] rounded-[14px] bg-[var(--color-surface)] border border-[var(--color-border)] shadow-lg"
          style={{
            boxShadow:
              "0 20px 40px -10px rgba(0,0,0,0.15), 0 0 0 1px var(--color-border)",
          }}
        >
          {/* Inner die area */}
          <div
            className="absolute inset-2 rounded-[10px] bg-[var(--color-surface-muted)] border border-[var(--color-border)]/50 overflow-hidden"
          >
            {/* Circuit traces on the die */}
            <svg
              className="w-full h-full"
              viewBox="0 0 220 220"
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id="chipTraceGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="var(--color-accent-secondary)" stopOpacity="0.55" />
                  <stop offset="50%" stopColor="var(--color-accent-primary)" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="var(--color-accent-secondary)" stopOpacity="0.55" />
                </linearGradient>
              </defs>

              {/* Horizontal traces */}
              <path
                d="M 10,40 L 210,40 M 10,80 L 200,80 M 10,140 L 210,140 M 10,180 L 200,180"
                fill="none"
                stroke="var(--color-accent-secondary)"
                strokeWidth="1.2"
                opacity="0.35"
              />
              {/* Vertical traces */}
              <path
                d="M 40,10 L 40,210 M 90,10 L 90,210 M 130,10 L 130,210 M 170,10 L 170,210"
                fill="none"
                stroke="var(--color-accent-secondary)"
                strokeWidth="1.2"
                opacity="0.25"
              />
              {/* Die corner markers */}
              <circle cx="30" cy="30" r="2.5" fill="var(--color-accent-primary)" opacity="0.7" />
              <circle cx="190" cy="30" r="2.5" fill="var(--color-accent-primary)" opacity="0.7" />
              <circle cx="30" cy="190" r="2.5" fill="var(--color-accent-primary)" opacity="0.7" />
              <circle cx="190" cy="190" r="2.5" fill="var(--color-accent-primary)" opacity="0.7" />

              {/* Central logic block */}
              <rect
                x="70"
                y="70"
                width="80"
                height="80"
                rx="6"
                fill="none"
                stroke="var(--color-accent-primary)"
                strokeWidth="1.5"
                opacity="0.45"
              />
              <circle cx="110" cy="110" r="3" fill="var(--color-accent-secondary)" />
            </svg>

            {/* Hover highlight overlay (subtle glow) */}
            <div
              className="absolute inset-0 rounded-[10px] bg-[var(--color-accent-secondary)]/0 hover:bg-[var(--color-accent-secondary)]/8 transition-colors duration-300 pointer-events-none"
            />
          </div>
        </div>

        {/* Pin leads at bottom */}
        <div
          className="absolute bottom-[-14px] left-1/2 -translate-x-1/2 flex gap-1"
        >
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div
              key={i}
              className="w-1 h-3 rounded-t bg-[var(--color-text-secondary)]/40"
            />
          ))}
        </div>
      </div>

      {/* Caption */}
      <p className="mt-4 text-[10px] font-mono text-[var(--color-text-secondary)] text-center uppercase tracking-wider">
        Silicon die · VLSI exploration
      </p>
    </div>
  );
}
