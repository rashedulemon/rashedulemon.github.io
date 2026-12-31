import { useState } from "react";
import { ToggleLeft, ToggleRight, Info } from "lucide-react";

export default function CmosSim() {
  const [gateType, setGateType] = useState("inverter"); // "inverter" or "nand"
  const [inputA, setInputA] = useState(0); // 0 or 1
  const [inputB, setInputB] = useState(0); // 0 or 1 (used for NAND)

  // Calculate Logic output
  const outputInverter = inputA === 0 ? 1 : 0;
  const outputNand = !(inputA === 1 && inputB === 1) ? 1 : 0;
  const outVal = gateType === "inverter" ? outputInverter : outputNand;

  // Transistor States:
  // For Inverter:
  // PMOS (pull-up): conducts when Input A is 0
  const invPmosOn = inputA === 0;
  // NMOS (pull-down): conducts when Input A is 1
  const invNmosOn = inputA === 1;

  // For NAND:
  // PMOS A: conducts when Input A is 0
  const nandPmosAOn = inputA === 0;
  // PMOS B: conducts when Input B is 0
  const nandPmosBOn = inputB === 0;
  // NMOS A: conducts when Input A is 1
  const nandNmosAOn = inputA === 1;
  // NMOS B: conducts when Input B is 1
  const nandNmosBOn = inputB === 1;

  const activeColor = "var(--color-success)";
  const inactiveColor = "var(--color-border)";
  const signalColor = "var(--color-accent-primary)";
  const wireColor = "var(--color-text-secondary)";

  return (
    <div className="card-base p-5 rounded-xl w-full max-w-4xl mx-auto shadow-sm flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[var(--color-border)]/60 pb-3">
        <div>
          <h3 className="text-base font-bold font-[var(--font-display)] text-[var(--color-text-primary)] flex items-center gap-2">
            <span className="flex h-3 w-3 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--color-accent-primary)] opacity-35"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-[var(--color-accent-primary)]"></span>
            </span>
            CMOS Gate Transistor-Level Simulator
          </h3>
          <p className="text-[11px] font-[var(--font-technical)] text-[var(--color-text-secondary)] mt-1">
            VLSI Circuit Behavior & PMOS/NMOS Transistor Network Conducting Paths
          </p>
        </div>
        <div className="mt-3 sm:mt-0 flex bg-[var(--color-surface-muted)] p-1 rounded-lg border border-[var(--color-border)] self-start">
          <button
            type="button"
            onClick={() => setGateType("inverter")}
            className={
              gateType === "inverter"
                ? "px-3 py-1.5 text-[10px] font-[var(--font-technical)] font-bold rounded-md transition-all bg-[var(--color-accent-primary)] text-[var(--color-text-inverse)] shadow-sm border border-[var(--color-accent-primary)]/30"
                : "px-3 py-1.5 text-[10px] font-[var(--font-technical)] font-bold rounded-md transition-all text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] border-transparent"
            }
            aria-pressed={gateType === "inverter"}
            aria-label={gateType === "inverter" ? "CMOS Inverter (active)" : "Switch to CMOS Inverter"}
          >
            CMOS Inverter
          </button>
          <button
            type="button"
            onClick={() => setGateType("nand")}
            className={
              gateType === "nand"
                ? "px-3 py-1.5 text-[10px] font-[var(--font-technical)] font-bold rounded-md transition-all bg-[var(--color-accent-primary)] text-[var(--color-text-inverse)] shadow-sm border border-[var(--color-accent-primary)]/30"
                : "px-3 py-1.5 text-[10px] font-[var(--font-technical)] font-bold rounded-md transition-all text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] border-transparent"
            }
            aria-pressed={gateType === "nand"}
            aria-label={gateType === "nand" ? "CMOS NAND Gate (active)" : "Switch to CMOS NAND Gate"}
          >
            CMOS NAND Gate
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Left Control Panel & Truth Table */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          <div className="bg-[var(--color-surface-muted)] p-4 rounded-xl border border-[var(--color-border)]/60 flex flex-col gap-4 font-[var(--font-technical)]">
            <h4 className="text-[10px] font-bold text-[var(--color-text-secondary)] uppercase tracking-wider border-b border-[var(--color-border)]/60 pb-2">
              Gate Inputs
            </h4>

            <div className="flex items-center justify-between">
              <span className="text-sm text-[var(--color-text-secondary)]">Input A (V_inA):</span>
              <button
                type="button"
                onClick={() => setInputA(inputA === 0 ? 1 : 0)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[var(--color-surface)] border border-[var(--color-border)] hover:border-[${signalColor}]/50 shadow-sm transition-colors focus-visible:outline-[2px] focus-visible:outline-[var(--color-focus-ring)]"
                aria-pressed={inputA === 1}
                aria-label={inputA === 1 ? "Input A HIGH" : "Input A LOW"}
              >
                <span className={inputA === 1 ? "text-xs font-bold text-[var(--color-accent-primary)]" : "text-xs font-bold text-[var(--color-text-secondary)]"}>
                  {inputA === 1 ? "HIGH (1)" : "LOW (0)"}
                </span>
                {inputA === 1 ? (
                  <ToggleRight className="w-6 h-6 text-[var(--color-accent-primary)]" />
                ) : (
                  <ToggleLeft className="w-6 h-6 text-[var(--color-text-secondary)]" />
                )}
              </button>
            </div>

            {gateType === "nand" && (
              <div className="flex items-center justify-between">
                <span className="text-sm text-[var(--color-text-secondary)]">Input B (V_inB):</span>
                <button
                  type="button"
                  onClick={() => setInputB(inputB === 0 ? 1 : 0)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[var(--color-surface)] border border-[var(--color-border)] hover:border-[${signalColor}]/50 shadow-sm transition-colors focus-visible:outline-[2px] focus-visible:outline-[var(--color-focus-ring)]"
                  aria-pressed={inputB === 1}
                  aria-label={inputB === 1 ? "Input B HIGH" : "Input B LOW"}
                >
                  <span className={inputB === 1 ? "text-xs font-bold text-[var(--color-accent-primary)]" : "text-xs font-bold text-[var(--color-text-secondary)]"}>
                    {inputB === 1 ? "HIGH (1)" : "LOW (0)"}
                  </span>
                  {inputB === 1 ? (
                    <ToggleRight className="w-6 h-6 text-[var(--color-accent-primary)]" />
                  ) : (
                    <ToggleLeft className="w-6 h-6 text-[var(--color-text-secondary)]" />
                  )}
                </button>
              </div>
            )}
          </div>

          {/* Truth Table */}
          <div className="bg-[var(--color-surface-muted)] p-4 rounded-xl border border-[var(--color-border)]/60 flex flex-col gap-3 font-[var(--font-technical)]">
            <h4 className="text-[10px] font-bold text-[var(--color-text-secondary)] uppercase tracking-wider border-b border-[var(--color-border)]/60 pb-2">
              Static Truth Table
            </h4>

            <table className="w-full text-xs text-center border-collapse">
              <thead>
                <tr className="border-b border-[var(--color-border)] text-[var(--color-text-secondary)]">
                  <th className="py-2">Input A</th>
                  {gateType === "nand" && <th className="py-2">Input B</th>}
                  <th className="py-2 text-[var(--color-success)] font-bold">Output (Y)</th>
                </tr>
              </thead>
              <tbody>
                {gateType === "inverter" ? (
                  <>
                    <tr className={inputA === 0 ? "border-b border-[var(--color-border)]/60 transition-colors duration-150 bg-[var(--color-accent-primary)]/10 text-[var(--color-accent-primary)] font-bold" : "border-b border-[var(--color-border)]/60 transition-colors duration-150 text-[var(--color-text-secondary)]"}>
                      <td className="py-2">0</td>
                      <td className="py-2">1</td>
                    </tr>
                    <tr className={inputA === 1 ? "transition-colors duration-150 bg-[var(--color-accent-primary)]/10 text-[var(--color-accent-primary)] font-bold" : "transition-colors duration-150 text-[var(--color-text-secondary)]"}>
                      <td className="py-2">1</td>
                      <td className="py-2">0</td>
                    </tr>
                  </>
                ) : (
                  <>
                    <tr className={inputA === 0 && inputB === 0 ? "border-b border-[var(--color-border)]/60 transition-colors duration-150 bg-[var(--color-accent-primary)]/10 text-[var(--color-accent-primary)] font-bold" : "border-b border-[var(--color-border)]/60 transition-colors duration-150 text-[var(--color-text-secondary)]"}>
                      <td className="py-2">0</td>
                      <td className="py-2">0</td>
                      <td className="py-2">1</td>
                    </tr>
                    <tr className={inputA === 0 && inputB === 1 ? "border-b border-[var(--color-border)]/60 transition-colors duration-150 bg-[var(--color-accent-primary)]/10 text-[var(--color-accent-primary)] font-bold" : "border-b border-[var(--color-border)]/60 transition-colors duration-150 text-[var(--color-text-secondary)]"}>
                      <td className="py-2">0</td>
                      <td className="py-2">1</td>
                      <td className="py-2">1</td>
                    </tr>
                    <tr className={inputA === 1 && inputB === 0 ? "border-b border-[var(--color-border)]/60 transition-colors duration-150 bg-[var(--color-accent-primary)]/10 text-[var(--color-accent-primary)] font-bold" : "border-b border-[var(--color-border)]/60 transition-colors duration-150 text-[var(--color-text-secondary)]"}>
                      <td className="py-2">1</td>
                      <td className="py-2">0</td>
                      <td className="py-2">1</td>
                    </tr>
                    <tr className={inputA === 1 && inputB === 1 ? "transition-colors duration-150 bg-[var(--color-accent-primary)]/10 text-[var(--color-accent-primary)] font-bold" : "transition-colors duration-150 text-[var(--color-text-secondary)]"}>
                      <td className="py-2">1</td>
                      <td className="py-2">1</td>
                      <td className="py-2">0</td>
                    </tr>
                  </>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Transistor Schematic Diagram */}
        <div className="lg:col-span-7 bg-[var(--color-surface-muted)]/20 p-4 rounded-xl border border-[var(--color-border)] flex flex-col items-center relative min-h-[300px]">
          <span className="absolute top-2 left-3 text-[10px] font-[var(--font-technical)] text-[var(--color-text-secondary)] uppercase tracking-widest">
            {gateType === "inverter" ? "CMOS INVERTER SCHEMATIC" : "CMOS NAND SCHEMATIC"}
          </span>

          <div className="w-full flex justify-center items-center mt-6">
            {gateType === "inverter" ? (
              // INVERTER SVG
              <svg viewBox="0 0 240 280" className="w-full max-w-[240px] h-auto">
                {/* VDD Node (top) */}
                <line x1="120" y1="10" x2="120" y2="40" stroke="var(--color-danger)" strokeWidth="2.5" />
                <text x="120" y="8" fill="var(--color-danger)" fontSize="9" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
                  VDD (+5V)
                </text>

                {/* PMOS Transistor (Pull-up) */}
                {/* PMOS gate bubble */}
                <circle cx="85" cy="70" r="3.5" fill="none" stroke={invPmosOn ? activeColor : inactiveColor} strokeWidth="2" />
                {/* Gate line */}
                <line x1="60" y1="70" x2="81" y2="70" stroke={inputA === 0 ? signalColor : inactiveColor} strokeWidth="2" />
                <text x="50" y="65" fill={signalColor} fontSize="10" fontFamily="monospace" fontWeight="bold">
                  In A ({inputA})
                </text>
                {/* Gate backplate */}
                <line x1="92" y1="50" x2="92" y2="90" stroke={invPmosOn ? activeColor : inactiveColor} strokeWidth="2" />
                {/* Source/Drain plates */}
                <line x1="120" y1="50" x2="100" y2="50" stroke={invPmosOn ? activeColor : inactiveColor} strokeWidth="2" />
                <line x1="120" y1="90" x2="100" y2="90" stroke={invPmosOn ? activeColor : inactiveColor} strokeWidth="2" />
                <line x1="120" y1="40" x2="120" y2="50" stroke={invPmosOn ? activeColor : inactiveColor} strokeWidth="2" />
                <line x1="120" y1="90" x2="120" y2="105" stroke={invPmosOn ? activeColor : inactiveColor} strokeWidth="2" />
                <text x="135" y="74" fill={invPmosOn ? activeColor : "var(--color-text-secondary)"} fontSize="9" fontWeight="bold" fontFamily="monospace">
                  PMOS: {invPmosOn ? "ON (PullUp)" : "OFF"}
                </text>

                {/* Connection Output Node */}
                {/* Connection wire joining PMOS and NMOS */}
                <line x1="120" y1="105" x2="120" y2="175" stroke={outVal === 1 ? activeColor : signalColor} strokeWidth="2.5" />
                {/* Join dot */}
                <circle cx="120" cy="140" r="3.5" fill={outVal === 1 ? activeColor : signalColor} />
                {/* Output branch wire */}
                <line x1="120" y1="140" x2="180" y2="140" stroke={outVal === 1 ? activeColor : signalColor} strokeWidth="2.5" />
                {/* Output Label */}
                <text x="195" y="137" fill={outVal === 1 ? activeColor : "var(--color-text-secondary)"} fontSize="11" fontWeight="bold" fontFamily="monospace">
                  Out Y ({outVal})
                </text>
                {/* LED bulb indicator */}
                <circle cx="215" cy="140" r="6" fill={outVal === 1 ? activeColor : inactiveColor} stroke={outVal === 1 ? activeColor : inactiveColor} strokeWidth="1" />
                {outVal === 1 && <circle cx="215" cy="140" r="10" fill={activeColor} opacity="0.15" />}

                {/* NMOS Transistor (Pull-down) */}
                {/* Gate line */}
                <line x1="60" y1="210" x2="92" y2="210" stroke={inputA === 1 ? signalColor : inactiveColor} strokeWidth="2" />
                {/* Connection wire connecting gate A inputs */}
                <line x1="60" y1="70" x2="60" y2="210" stroke={signalColor} strokeWidth="2" />
                {/* Gate backplate */}
                <line x1="92" y1="190" x2="92" y2="230" stroke={invNmosOn ? activeColor : inactiveColor} strokeWidth="2" />
                {/* Source/Drain plates */}
                <line x1="120" y1="190" x2="100" y2="190" stroke={invNmosOn ? activeColor : inactiveColor} strokeWidth="2" />
                <line x1="120" y1="230" x2="100" y2="230" stroke={invNmosOn ? activeColor : inactiveColor} strokeWidth="2" />
                <line x1="120" y1="175" x2="120" y2="190" stroke={invNmosOn ? activeColor : inactiveColor} strokeWidth="2" />
                <line x1="120" y1="230" x2="120" y2="260" stroke={invNmosOn ? activeColor : inactiveColor} strokeWidth="2" />
                <text x="135" y="214" fill={invNmosOn ? activeColor : "var(--color-text-secondary)"} fontSize="9" fontWeight="bold" fontFamily="monospace">
                  NMOS: {invNmosOn ? "ON (PullDn)" : "OFF"}
                </text>

                {/* GND Node (bottom) */}
                <line x1="100" y1="260" x2="140" y2="260" stroke={wireColor} strokeWidth="2.5" />
                <line x1="105" y1="264" x2="135" y2="264" stroke={wireColor} strokeWidth="2" />
                <line x1="113" y1="268" x2="127" y2="268" stroke={wireColor} strokeWidth="1.5" />
                <text x="120" y="278" fill={wireColor} fontSize="9" textAnchor="middle" fontFamily="monospace">
                  GND (0V)
                </text>
              </svg>
            ) : (
              // NAND SVG
              <svg viewBox="0 0 300 280" className="w-full max-w-[300px] h-auto">
                {/* VDD Node */}
                <line x1="150" y1="10" x2="150" y2="30" stroke="var(--color-danger)" strokeWidth="2" />
                <line x1="100" y1="30" x2="200" y2="30" stroke="var(--color-danger)" strokeWidth="2" />
                <text x="150" y="8" fill="var(--color-danger)" fontSize="9" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
                  VDD (+5V)
                </text>

                {/* Parallel PMOS Transistor A */}
                {/* Bubble */}
                <circle cx="75" cy="65" r="3.5" fill="none" stroke={nandPmosAOn ? activeColor : inactiveColor} strokeWidth="2" />
                <line x1="50" y1="65" x2="71" y2="65" stroke={inputA === 0 ? signalColor : inactiveColor} strokeWidth="2" />
                <text x="35" y="60" fill={signalColor} fontSize="9" fontFamily="monospace" fontWeight="bold">
                  A ({inputA})
                </text>
                <line x1="82" y1="45" x2="82" y2="85" stroke={nandPmosAOn ? activeColor : inactiveColor} strokeWidth="2" />
                <line x1="100" y1="45" x2="90" y2="45" stroke={nandPmosAOn ? activeColor : inactiveColor} strokeWidth="2" />
                <line x1="100" y1="85" x2="90" y2="85" stroke={nandPmosAOn ? activeColor : inactiveColor} strokeWidth="2" />
                <line x1="100" y1="30" x2="100" y2="45" stroke={nandPmosAOn ? activeColor : inactiveColor} strokeWidth="2" />
                <line x1="100" y1="85" x2="100" y2="100" stroke={nandPmosAOn ? activeColor : inactiveColor} strokeWidth="2" />

                {/* Parallel PMOS Transistor B */}
                {/* Bubble */}
                <circle cx="175" cy="65" r="3.5" fill="none" stroke={nandPmosBOn ? activeColor : inactiveColor} strokeWidth="2" />
                <line x1="150" y1="65" x2="171" y2="65" stroke={inputB === 0 ? signalColor : inactiveColor} strokeWidth="2" />
                <text x="135" y="60" fill={signalColor} fontSize="9" fontFamily="monospace" fontWeight="bold">
                  B ({inputB})
                </text>
                <line x1="82" y1="45" x2="82" y2="85" stroke={nandPmosBOn ? activeColor : inactiveColor} strokeWidth="2" />
                <line x1="200" y1="45" x2="190" y2="45" stroke={nandPmosBOn ? activeColor : inactiveColor} strokeWidth="2" />
                <line x1="200" y1="85" x2="190" y2="85" stroke={nandPmosBOn ? activeColor : inactiveColor} strokeWidth="2" />
                <line x1="200" y1="30" x2="200" y2="45" stroke={nandPmosBOn ? activeColor : inactiveColor} strokeWidth="2" />
                <line x1="200" y1="85" x2="200" y2="100" stroke={nandPmosBOn ? activeColor : inactiveColor} strokeWidth="2" />

                {/* Join PMOS Outputs to Y */}
                <line x1="100" y1="100" x2="200" y2="100" stroke={(nandPmosAOn || nandPmosBOn) ? activeColor : inactiveColor} strokeWidth="2" />
                {/* Branch to Y */}
                <line x1="150" y1="100" x2="150" y2="120" stroke={outVal === 1 ? activeColor : signalColor} strokeWidth="2.5" />
                <line x1="150" y1="120" x2="230" y2="120" stroke={outVal === 1 ? activeColor : signalColor} strokeWidth="2.5" />
                <circle cx="150" cy="120" r="3" fill={outVal === 1 ? activeColor : signalColor} />
                <text x="240" y="117" fill={outVal === 1 ? activeColor : "var(--color-text-secondary)"} fontSize="11" fontWeight="bold" fontFamily="monospace">
                  Y ({outVal})
                </text>
                <circle cx="265" cy="120" r="5" fill={outVal === 1 ? activeColor : inactiveColor} stroke={outVal === 1 ? activeColor : inactiveColor} strokeWidth="1" />
                {outVal === 1 && <circle cx="265" cy="120" r="9" fill={activeColor} opacity="0.15" />}

                {/* Series NMOS A (top pull-down) */}
                <line x1="110" y1="150" x2="132" y2="150" stroke={inputA === 1 ? signalColor : inactiveColor} strokeWidth="2" />
                {/* Wire connecting gate A */}
                <line x1="50" y1="65" x2="50" y2="150" stroke={signalColor} strokeWidth="1.5" />
                <line x1="50" y1="150" x2="110" y2="150" stroke={signalColor} strokeWidth="1.5" />
                <line x1="132" y1="130" x2="132" y2="170" stroke={nandNmosAOn ? activeColor : inactiveColor} strokeWidth="2" />
                <line x1="150" y1="130" x2="140" y2="130" stroke={nandNmosAOn ? activeColor : inactiveColor} strokeWidth="2" />
                <line x1="150" y1="170" x2="140" y2="170" stroke={nandNmosAOn ? activeColor : inactiveColor} strokeWidth="2" />
                <line x1="150" y1="120" x2="150" y2="130" stroke={nandNmosAOn ? activeColor : inactiveColor} strokeWidth="2" />
                <line x1="150" y1="170" x2="150" y2="190" stroke={nandNmosAOn ? activeColor : inactiveColor} strokeWidth="2" />
                <text x="165" y="154" fill={nandNmosAOn ? activeColor : "var(--color-text-secondary)"} fontSize="8" fontWeight="bold" fontFamily="monospace">
                  NMOS A: {nandNmosAOn ? "ON" : "OFF"}
                </text>

                {/* Series NMOS B (bottom pull-down) */}
                <line x1="110" y1="210" x2="132" y2="210" stroke={inputB === 1 ? signalColor : inactiveColor} strokeWidth="2" />
                {/* Wire connecting gate B */}
                <line x1="150" y1="65" x2="105" y2="65" stroke={signalColor} strokeWidth="1.5" />
                <line x1="105" y1="65" x2="105" y2="210" stroke={signalColor} strokeWidth="1.5" />
                <line x1="105" y1="210" x2="110" y2="210" stroke={signalColor} strokeWidth="1.5" />
                <line x1="132" y1="190" x2="132" y2="230" stroke={nandNmosBOn ? activeColor : inactiveColor} strokeWidth="2" />
                <line x1="150" y1="190" x2="140" y2="190" stroke={nandNmosBOn ? activeColor : inactiveColor} strokeWidth="2" />
                <line x1="150" y1="230" x2="140" y2="230" stroke={nandNmosBOn ? activeColor : inactiveColor} strokeWidth="2" />
                <line x1="150" y1="190" x2="150" y2="190" stroke={nandNmosBOn ? activeColor : inactiveColor} strokeWidth="2" />
                <line x1="150" y1="230" x2="150" y2="250" stroke={nandNmosBOn ? activeColor : inactiveColor} strokeWidth="2" />
                <text x="165" y="214" fill={nandNmosBOn ? activeColor : "var(--color-text-secondary)"} fontSize="8" fontWeight="bold" fontFamily="monospace">
                  NMOS B: {nandNmosBOn ? "ON" : "OFF"}
                </text>

                {/* GND Connection */}
                <line x1="130" y1="250" x2="170" y2="250" stroke={wireColor} strokeWidth="2" />
                <line x1="135" y1="254" x2="165" y2="254" stroke={wireColor} strokeWidth="1.5" />
                <line x1="143" y1="258" x2="157" y2="258" stroke={wireColor} strokeWidth="1" />
                <text x="150" y="268" fill={wireColor} fontSize="8" textAnchor="middle" fontFamily="monospace">
                  GND (0V)
                </text>
              </svg>
            )}
          </div>

          <div className="mt-4 flex gap-2 items-start border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-3 rounded-lg w-full text-[10px] font-[var(--font-technical)] text-[var(--color-text-secondary)]">
            <Info className="w-4 h-4 text-[var(--color-accent-primary)] shrink-0 mt-0.5" />
            <div className="flex flex-col gap-1 leading-relaxed">
              <span className="text-[${textPrimary}] font-semibold uppercase tracking-wider text-[10px]">
                How it works:
              </span>
              {gateType === "inverter" ? (
                <p>
                  When Input A is <b className="text-[${textPrimary}]">LOW (0)</b>, the PMOS conducts current from VDD to Output Y (charging the load capacitor, Y = 1). When A is <b className="text-[${textPrimary}]">HIGH (1)</b>, the NMOS conducts discharging the output Y to GND (Y = 0).
                </p>
              ) : (
                <p>
                  For NAND, PMOS transistors are in parallel. Output Y is pulled <b className="text-[${textPrimary}]">HIGH (1)</b> if <i>either</i> Input A or B is <b className="text-[${textPrimary}]">LOW (0)</b>. The NMOS are in series; Output Y is pulled <b className="text-[${textPrimary}]">LOW (0)</b> only when <i>both</i> inputs are <b className="text-[${textPrimary}]">HIGH (1)</b>, completing the path to GND.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
