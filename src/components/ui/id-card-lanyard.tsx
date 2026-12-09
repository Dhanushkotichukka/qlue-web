"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";

export interface IDCardLanyardProps {
  /** Full name shown on the card and used for the back-face signature. */
  name?: string;
  /** Job title / role line under the name. */
  role?: string;
  /** Optional profile photo URL; falls back to vector avatar if omitted or broken. */
  photoUrl?: string;
  /** Wordmark shown top-left on the front face. */
  brand?: string;
  /** Small caption under the wordmark. */
  brandTagline?: string;
  /** Three short values stacked top-right (e.g. your working pillars). */
  pillars?: [string, string, string];
  location?: string;
  idNumber?: string;
  validThru?: string;
  /** URL/label shown next to the back-face QR code. */
  site?: string;
  /** Footer motto on the front face. */
  footerText?: string;
  /** Social links shown as small icon buttons on the back face. Omit any you don't want rendered. */
  githubUrl?: string;
  linkedinUrl?: string;
  instagramUrl?: string;
  /** Horizontal anchor for the lanyard clip: e.g. "50%". */
  anchorX?: string;
  /** Vertical anchor offset in px from the top of the viewport. */
  anchorY?: number;
  /** Stacking order of the fixed overlay. */
  zIndex?: number;
  /** Show the "drag to swing" hint until the visitor first interacts with the card. */
  showHint?: boolean;
  className?: string;
}

const CSS = `
.idcl-root{
  --idcl-accent:#0f766e;
  --idcl-accent-dim:#115e59;
  --idcl-card:#f8fafc;
  --idcl-card-2:#e2e8f0;
  --idcl-card-ink:#0f172a;
  --idcl-card-soft:#475569;
  --idcl-card-line:#cbd5e1;
  --idcl-font-display:'Archivo','Arial Narrow',sans-serif;
  --idcl-font-mono:'JetBrains Mono','Consolas',monospace;
  --idcl-font-script:'Caveat',cursive;
  font-family:'Work Sans',system-ui,sans-serif;
}
.idcl-root *{ box-sizing:border-box; }

.idcl-stage{
  position:fixed;
  inset:0;
  z-index:var(--idcl-z, 40);
  pointer-events:none;
  display:flex;
  flex-direction:column;
  align-items:center;
}

.idcl-lanyard-wrap{
  position:absolute;
  top:0;
  transform:translateX(-50%);
  display:flex;
  flex-direction:column;
  align-items:center;
  pointer-events:none;
}

.idcl-rail{
  width:64px;
  height:6px;
  background:linear-gradient(180deg, #3a4150, #181b22);
  border-radius:0 0 4px 4px;
  box-shadow:0 2px 6px rgba(0,0,0,.4);
}

.idcl-clip{
  width:22px;
  height:14px;
  margin-top:-2px;
  border-radius:4px;
  background:linear-gradient(135deg, #e7e9ec 0%, #9ca3af 60%, #4b5563 100%);
  border:1px solid rgba(0,0,0,.25);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.6);
}

.idcl-strap-pivot{
  transform-origin:top center;
  display:flex;
  flex-direction:column;
  align-items:center;
  will-change:transform;
}

.idcl-strap{
  width:14px;
  height:86px;
  margin-top:-2px;
  background:linear-gradient(90deg, #111318 0%, #272b35 48%, #111318 100%);
  border-radius:0 0 4px 4px;
  box-shadow:0 4px 10px rgba(0,0,0,.28);
}

.idcl-card{
  margin-top:-6px;
  width:clamp(210px, 24vw, 248px);
  aspect-ratio: 236 / 450;
  perspective:1100px;
  cursor:grab;
  touch-action:none;
  user-select:none;
  pointer-events:auto;
}
.idcl-card:active{ cursor:grabbing; }

.idcl-flipper{
  position:relative;
  width:100%;
  height:100%;
  transform-style:preserve-3d;
  transition:transform 0.48s cubic-bezier(0.22, 1, 0.36, 1);
}

.idcl-face{
  position:absolute; inset:0; border-radius:18px;
  padding:16px 16px 14px;
  display:flex; flex-direction:column;
  backface-visibility:hidden;
  -webkit-backface-visibility:hidden;
  box-shadow:
    0 24px 44px -14px rgba(0,0,0,.42),
    0 8px 16px -6px rgba(0,0,0,.25),
    inset 0 1px 0 rgba(255,255,255,.75),
    inset 0 0 0 1px rgba(0,0,0,.06);
}

.idcl-front{ background:linear-gradient(165deg, var(--idcl-card), var(--idcl-card-2)); align-items:stretch; text-align:left; }
.idcl-back{ background:linear-gradient(165deg, var(--idcl-card-2), var(--idcl-card)); transform:rotateY(180deg); }

.idcl-holo{
  position:absolute; top:14px; bottom:14px; right:5px; width:6px; border-radius:5px;
  background:linear-gradient(180deg, #e2e8f0, #cbd5e1, #94a3b8, #e2e8f0);
  box-shadow:inset 0 0 0 1px rgba(0,0,0,.08);
}

.idcl-hole{ width:32px; height:9px; background:var(--idcl-card-ink); border-radius:5px; margin:0 auto 10px; flex-shrink:0; opacity:.85; }

.idcl-header{ display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:12px; }
.idcl-brand{ display:flex; align-items:flex-start; gap:6px; }
.idcl-brand-mark{ font-size:12px; color:var(--idcl-accent); line-height:1; margin-top:1px; }
.idcl-brand-text{ display:flex; flex-direction:column; }
.idcl-brand-text b{ font-family:var(--idcl-font-display); font-weight:800; font-size:12px; letter-spacing:.02em; color:var(--idcl-card-ink); line-height:1.2; }
.idcl-brand-text small{ font-family:var(--idcl-font-mono); font-size:6.5px; letter-spacing:.09em; text-transform:uppercase; color:var(--idcl-card-soft); }
.idcl-pillars{ display:flex; flex-direction:column; align-items:flex-end; gap:1px; }
.idcl-pillars span{ font-family:var(--idcl-font-mono); font-size:7px; letter-spacing:.1em; text-transform:uppercase; color:var(--idcl-card-soft); }
.idcl-pillars i{ width:16px; height:2px; background:var(--idcl-card-ink); margin-top:3px; }

.idcl-photo{
  position:relative; width:100%; height:114px; border-radius:10px;
  background:#eae7de; overflow:hidden; margin-bottom:12px; flex-shrink:0;
  box-shadow:inset 0 0 0 1px rgba(0,0,0,.08);
}
.idcl-photo svg, .idcl-photo img{ width:100%; height:100%; display:block; object-fit:cover; }
.idcl-verified{
  position:absolute; right:-6px; bottom:-6px; width:22px; height:22px; border-radius:50%;
  background:linear-gradient(160deg, var(--idcl-accent), var(--idcl-accent-dim));
  display:flex; align-items:center; justify-content:center;
  box-shadow:0 2px 6px rgba(0,0,0,.35), 0 0 0 3px var(--idcl-card);
}
.idcl-verified svg{ width:11px; height:11px; }

.idcl-name{ margin:0 0 2px; font-family:var(--idcl-font-display); font-weight:800; font-size:19px; color:var(--idcl-card-ink); letter-spacing:-.01em; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.idcl-role{ margin:0 0 10px; font-size:10.5px; color:var(--idcl-card-soft); font-weight:600; letter-spacing:.09em; text-transform:uppercase; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }

.idcl-divider{ width:100%; height:1px; background:var(--idcl-card-line); margin-bottom:10px; }

.idcl-idrow{ width:100%; display:flex; justify-content:space-between; align-items:flex-start; gap:10px; margin-bottom:12px; }
.idcl-idrow-labels{ display:flex; flex-direction:column; gap:5px; font-family:var(--idcl-font-mono); min-width:0; }
.idcl-idrow-labels div{ display:flex; gap:8px; align-items:baseline; }
.idcl-idrow-labels span{ width:56px; flex-shrink:0; font-size:7.6px; letter-spacing:.06em; text-transform:uppercase; color:var(--idcl-card-soft); }
.idcl-idrow-labels b{ font-size:9.5px; font-weight:600; color:var(--idcl-card-ink); overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }

.idcl-footer{
  width:100%; margin-top:auto; padding-top:10px; border-top:1px solid var(--idcl-card-line);
  text-align:center; font-family:var(--idcl-font-mono); font-size:8.5px; letter-spacing:.14em; text-transform:uppercase;
  color:var(--idcl-card-soft);
}

.idcl-stripe{ width:100%; height:28px; background:repeating-linear-gradient(45deg, #1b1d24, #1b1d24 6px, #26282f 6px, #26282f 12px); border-radius:3px; margin-bottom:12px; }
.idcl-barcode{ display:flex; align-items:flex-end; gap:2px; height:30px; width:100%; background:#fff; border-radius:3px; padding:0 4px; margin-bottom:8px; overflow:hidden; }
.idcl-barcode span{ width:2px; background:#1a1c22; }
.idcl-idnum{ margin:0 0 8px; font-family:var(--idcl-font-mono); font-size:10px; font-weight:600; color:var(--idcl-card-ink); letter-spacing:.03em; display:flex; justify-content:space-between; font-variant-numeric: tabular-nums; }
.idcl-idnum em{ font-style:normal; color:var(--idcl-card-soft); }

.idcl-backrow{ display:flex; gap:12px; align-items:flex-start; margin-bottom:10px; }
.idcl-qr{ display:grid; grid-template-columns:repeat(9,1fr); gap:1px; width:56px; height:56px; background:#fff; padding:4px; border-radius:4px; flex-shrink:0; box-shadow:0 0 0 1px var(--idcl-card-line); }
.idcl-qr i{ background:transparent; }
.idcl-qr i.on{ background:#181a20; }
.idcl-qr.idcl-small{ width:46px; height:46px; padding:3px; }

.idcl-scan{ font-family:var(--idcl-font-mono); font-size:8.4px; color:var(--idcl-card-soft); line-height:1.5; padding-top:2px; text-align:left; min-width:0; word-break:break-word; }
.idcl-scan b{ color:var(--idcl-card-ink); display:block; font-size:9px; margin-bottom:2px; letter-spacing:.03em; }

.idcl-connect{ display:flex; align-items:center; justify-content:space-between; margin-top:12px; }
.idcl-connect span{ font-family:var(--idcl-font-mono); font-size:8px; letter-spacing:.1em; text-transform:uppercase; color:var(--idcl-card-soft); }
.idcl-connect-icons{ display:flex; gap:6px; }
.idcl-connect-icons a{
  width:24px; height:24px; border-radius:50%;
  display:flex; align-items:center; justify-content:center;
  border:1px solid var(--idcl-card-line); color:var(--idcl-card-soft);
}
.idcl-connect-icons svg{ width:12px; height:12px; }

.idcl-sig{ margin-top:auto; }
.idcl-sig .idcl-script{ font-family:var(--idcl-font-script); font-size:26px; color:var(--idcl-card-ink); line-height:1; }
.idcl-sig small{ display:block; font-family:var(--idcl-font-mono); font-size:8px; letter-spacing:.08em; text-transform:uppercase; color:var(--idcl-card-soft); border-top:1px solid var(--idcl-card-line); margin-top:4px; padding-top:4px; }

.idcl-hint{
  position:fixed; top:14px; left:50%; transform:translateX(-50%);
  display:flex; align-items:center; gap:6px;
  background:rgba(10,12,16,.72);
  color:#f3f0e9;
  padding:6px 14px;
  border-radius:999px;
  font-family:var(--idcl-font-mono);
  font-size:11px; letter-spacing:.03em;
  pointer-events:none;
  opacity:1;
  transition:opacity .35s ease;
  white-space:nowrap;
}
.idcl-hint.idcl-hint-hidden{ opacity:0; }
.idcl-hint svg{ width:13px; height:13px; opacity:.75; flex-shrink:0; }
`;

function buildQrCells(seed: number): boolean[] {
  const N = 9;
  const seedOn = new Set([
    0, 1, 2, 9, 10, 11, 18, 19, 20,
    6, 7, 8, 15, 16, 17, 24, 25, 26,
    54, 55, 56, 63, 64, 65, 72, 73, 74,
  ]);
  return Array.from({ length: N * N }, (_, i) => seedOn.has(i) || (i * seed) % 97 < 46);
}

export function IDCardLanyard({
  name = "Maya Chen",
  role = "Creative Developer",
  photoUrl,
  brand = "QLUE",
  brandTagline = "AI Career Studio",
  pillars = ["Practice", "Analyze", "Grow"],
  location = "Global",
  idNumber = "QL-042026",
  validThru = "12/2029",
  site = "qlue.ai",
  footerText = "Practice · Analyze · Grow",
  githubUrl,
  linkedinUrl,
  instagramUrl,
  anchorX = "50%",
  anchorY = 6,
  zIndex = 35,
  showHint = true,
  className = "",
}: IDCardLanyardProps) {
  const [interacted, setInteracted] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [swingDeg, setSwingDeg] = useState(0);
  const [dragging, setDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    setImgFailed(false);
  }, [photoUrl]);

  useEffect(() => {
    const id = "idcl-fonts";
    if (document.getElementById(id)) return;
    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href =
      "https://fonts.googleapis.com/css2?family=Archivo:wght@600;700;800&family=Work+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400;500;600&family=Caveat:wght@600;700&display=swap";
    document.head.appendChild(link);
  }, []);

  const qrFront = useMemo(() => buildQrCells(574123), []);
  const qrBack = useMemo(() => buildQrCells(928371), []);
  const barcodeHeights = useMemo(
    () => Array.from({ length: 30 }, (_, i) => ((i * 37) % 100 > 40 ? 100 : 55)),
    [],
  );

  return (
    <div className={`idcl-root ${className}`} style={{ "--idcl-z": zIndex } as React.CSSProperties}>
      <style>{CSS}</style>

      <div className="idcl-stage">
        <div className="idcl-lanyard-wrap" style={{ left: anchorX, top: anchorY }}>
          <div className="idcl-rail" />
          <div className="idcl-clip" />

          <div
            className="idcl-strap-pivot"
            style={{
              transform: `rotate(${swingDeg}deg)`,
              transition: dragging ? "none" : "transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          >
            <div className="idcl-strap" />

            <div
              className="idcl-card"
              onPointerDown={(e) => {
                if ((e.target as HTMLElement).closest("a")) return;
                e.preventDefault();
                setInteracted(true);
                setDragging(true);
                dragStartRef.current = { x: e.clientX, y: e.clientY };
                e.currentTarget.setPointerCapture(e.pointerId);
              }}
              onPointerMove={(e) => {
                if (!dragging || !dragStartRef.current) return;
                const dx = e.clientX - dragStartRef.current.x;
                const clamped = Math.max(-14, Math.min(14, -dx * 0.08));
                setSwingDeg(clamped);
              }}
              onPointerUp={(e) => {
                if (!dragging || !dragStartRef.current) return;
                const dist = Math.hypot(
                  e.clientX - dragStartRef.current.x,
                  e.clientY - dragStartRef.current.y,
                );
                setDragging(false);
                dragStartRef.current = null;
                setSwingDeg(0);
                if (dist < 6) {
                  setFlipped((f) => !f);
                }
              }}
              onPointerCancel={() => {
                setDragging(false);
                dragStartRef.current = null;
                setSwingDeg(0);
              }}
            >
              <div
                className="idcl-flipper"
                style={{ transform: `rotateY(${flipped ? 180 : 0}deg)` }}
              >
                <div className="idcl-face idcl-front">
                  <div className="idcl-hole" />
                  <div className="idcl-holo" />

                  <div className="idcl-header">
                    <div className="idcl-brand">
                      <span className="idcl-brand-mark">▲</span>
                      <div className="idcl-brand-text">
                        <b>{brand}</b>
                        <small>{brandTagline}</small>
                      </div>
                    </div>
                    <div className="idcl-pillars">
                      {pillars.map((p) => (
                        <span key={p}>{p}</span>
                      ))}
                      <i />
                    </div>
                  </div>

                  <div className="idcl-photo">
                    {photoUrl && !imgFailed ? (
                      <img src={photoUrl} alt={name} onError={() => setImgFailed(true)} />
                    ) : (
                      <svg viewBox="0 0 182 100" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
                        <defs>
                          <linearGradient id="idcl-faceGrad" x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0" stopColor="#2dd4bf" />
                            <stop offset="1" stopColor="#0f766e" />
                          </linearGradient>
                        </defs>
                        <rect width="182" height="100" fill="#12151c" />
                        <circle cx="91" cy="62" r="46" fill="url(#idcl-faceGrad)" />
                        <path d="M42,46 Q91,-18 140,46 L140,66 Q91,38 42,66 Z" fill="#1c2029" />
                        <circle cx="72" cy="62" r="3.6" fill="#12151c" />
                        <circle cx="110" cy="62" r="3.6" fill="#12151c" />
                        <path d="M75,78 Q91,86 107,78" stroke="#12151c" strokeWidth="2.8" fill="none" strokeLinecap="round" />
                      </svg>
                    )}
                    <span className="idcl-verified">
                      <svg viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
                        <path d="M4 12l5 5L20 6" />
                      </svg>
                    </span>
                  </div>

                  <h2 className="idcl-name">{name}</h2>
                  <p className="idcl-role">{role}</p>
                  <div className="idcl-divider" />

                  <div className="idcl-idrow">
                    <div className="idcl-idrow-labels">
                      <div>
                        <span>ID</span>
                        <b>{idNumber}</b>
                      </div>
                      <div>
                        <span>Track</span>
                        <b>{location}</b>
                      </div>
                      <div>
                        <span>Valid Thru</span>
                        <b>{validThru}</b>
                      </div>
                    </div>
                    <div className="idcl-qr idcl-small">
                      {qrFront.map((on, idx) => (
                        <i key={idx} className={on ? "on" : ""} />
                      ))}
                    </div>
                  </div>

                  <div className="idcl-footer">{footerText}</div>
                </div>

                <div className="idcl-face idcl-back">
                  <div className="idcl-hole" />
                  <div className="idcl-holo" />
                  <div className="idcl-stripe" />

                  <div className="idcl-idnum">
                    <span>NO. {idNumber}</span>
                    <em>VALID {validThru}</em>
                  </div>
                  <div className="idcl-barcode">
                    {barcodeHeights.map((h, i) => (
                      <span key={i} style={{ height: `${h}%` }} />
                    ))}
                  </div>

                  <div className="idcl-backrow">
                    <div className="idcl-qr">
                      {qrBack.map((on, idx) => (
                        <i key={idx} className={on ? "on" : ""} />
                      ))}
                    </div>
                    <div className="idcl-scan">
                      <b>Qlue Candidate Pass</b>
                      {site}
                      <br />
                      Verified AI interview
                      <br />
                      workspace member.
                    </div>
                  </div>

                  {(githubUrl || linkedinUrl || instagramUrl) && (
                    <div className="idcl-connect">
                      <span>Connect</span>
                      <div className="idcl-connect-icons">
                        {githubUrl && (
                          <a href={githubUrl} target="_blank" rel="noopener noreferrer" aria-label="GitHub">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                              <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
                            </svg>
                          </a>
                        )}
                        {linkedinUrl && (
                          <a href={linkedinUrl} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                              <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                              <rect x="2" y="9" width="4" height="12" />
                              <circle cx="4" cy="4" r="2" />
                            </svg>
                          </a>
                        )}
                        {instagramUrl && (
                          <a href={instagramUrl} target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                              <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                              <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                              <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                            </svg>
                          </a>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="idcl-sig">
                    <div className="idcl-script">{name}</div>
                    <small>Authorized Signature</small>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {showHint && (
          <div className={`idcl-hint ${interacted ? "idcl-hint-hidden" : ""}`}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M12 3v18M7 8l-4 4 4 4M17 8l4 4-4 4" />
            </svg>
            Drag to swing · Click to flip
          </div>
        )}
      </div>
    </div>
  );
}

export default IDCardLanyard;
