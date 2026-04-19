import { useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";

const NAV_LINKS = ["Features", "How it works", "Stack"];

const FEATURES = [
  {
    icon: (
      <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
    ),
    title: "Semantic search",
    desc: "Finds meaning, not just keywords. Retrieves the most relevant chunks using vector embeddings.",
    accent: "#3b82f6",
    bg: "rgba(59,130,246,0.08)",
  },
  {
    icon: (
      <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
    title: "Source citations",
    desc: "Every answer comes with exact page numbers and line references so you can verify instantly.",
    accent: "#10b981",
    bg: "rgba(16,185,129,0.08)",
  },
  {
    icon: (
      <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
    title: "Streaming answers",
    desc: "Responses stream in real-time token by token via Groq LLaMA 3. No waiting.",
    accent: "#8b5cf6",
    bg: "rgba(139,92,246,0.08)",
  },
  {
    icon: (
      <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
      </svg>
    ),
    title: "Chat memory",
    desc: "Remembers conversation context so follow-up questions always make sense.",
    accent: "#f59e0b",
    bg: "rgba(245,158,11,0.08)",
  },
  {
    icon: (
      <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
      </svg>
    ),
    title: "Isolated contexts",
    desc: "Each PDF chat is fully isolated. Answers never bleed between documents.",
    accent: "#ef4444",
    bg: "rgba(239,68,68,0.08)",
  },
  {
    icon: (
      <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    title: "Persistent history",
    desc: "All your chats are saved. Come back anytime and continue where you left off.",
    accent: "#06b6d4",
    bg: "rgba(6,182,212,0.08)",
  },
];

const STEPS = [
  { num: "01", title: "Upload your PDF", desc: "Drag and drop any PDF up to 10MB. Text is extracted and chunked automatically." },
  { num: "02", title: "We embed it", desc: "Every chunk is vectorized and stored in Pinecone for lightning-fast semantic retrieval." },
  { num: "03", title: "Ask anything", desc: "Your question is embedded and matched against the most relevant chunks in your document." },
  { num: "04", title: "Get cited answers", desc: "Groq streams a precise answer with exact page and line references in real time." },
];

const STACK = [
  { label: "Frontend", name: "React + Vite" },
  { label: "Styling", name: "Tailwind CSS" },
  { label: "Backend", name: "Node + Express" },
  { label: "Database", name: "MongoDB" },
  { label: "Vector DB", name: "Pinecone" },
  { label: "Embeddings", name: "HuggingFace" },
  { label: "LLM", name: "Groq LLaMA 3" },
  { label: "Auth", name: "JWT" },
];

const DEMO_MESSAGES = [
  { role: "user", text: "What is the Event Loop in JavaScript?" },
  { role: "ai", text: "The Event Loop checks if the Call Stack is empty, then pushes waiting callbacks from the Callback Queue for execution — ensuring async code never blocks the main thread.", sources: ["Page 1, Lines 1–45", "Page 3, Lines 12–28"] },
  { role: "user", text: "How does it differ from the microtask queue?" },
  { role: "ai", text: "Microtasks (Promises) run before the next macro task...", streaming: true },
];

function useInView(threshold = 0.15) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setInView(true); }, { threshold });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  return [ref, inView];
}

export default function Landing() {
  const navigate = useNavigate();
  const [heroRef, heroIn] = useInView(0.1);
  const [featRef, featIn] = useInView(0.1);
  const [howRef, howIn] = useInView(0.1);
  const [stackRef, stackIn] = useInView(0.1);
  const [ctaRef, ctaIn] = useInView(0.1);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);

  return (
    <div style={{ background: "#0a0a0f", minHeight: "100vh", fontFamily: "'DM Sans', system-ui, sans-serif", color: "#e8e8f0", overflowX: "hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500&family=DM+Serif+Display&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::selection { background: rgba(59,130,246,0.3); }
        .fade-up { opacity: 0; transform: translateY(28px); transition: opacity 0.6s ease, transform 0.6s ease; }
        .fade-up.in { opacity: 1; transform: translateY(0); }
        .fade-up.d1 { transition-delay: 0.1s; }
        .fade-up.d2 { transition-delay: 0.2s; }
        .fade-up.d3 { transition-delay: 0.3s; }
        .fade-up.d4 { transition-delay: 0.4s; }
        .fade-up.d5 { transition-delay: 0.5s; }
        .fade-up.d6 { transition-delay: 0.6s; }
        .feat-card { transition: transform 0.2s ease, border-color 0.2s ease; }
        .feat-card:hover { transform: translateY(-3px); }
        .step-card { transition: transform 0.2s ease; }
        .step-card:hover { transform: translateY(-2px); }
        .btn-cta { transition: transform 0.15s ease, box-shadow 0.15s ease; }
        .btn-cta:hover { transform: translateY(-2px); box-shadow: 0 8px 30px rgba(59,130,246,0.35); }
        .btn-cta:active { transform: translateY(0); }
        .btn-ghost-nav { transition: color 0.15s ease, background 0.15s ease; }
        .btn-ghost-nav:hover { background: rgba(255,255,255,0.06); }
        .cursor-blink { animation: blink 1s infinite; }
        @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0} }
        .grid-bg { background-image: linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px); background-size: 40px 40px; }
        .glow { position: absolute; border-radius: 50%; filter: blur(80px); pointer-events: none; }
        .scroll-line { height: 1px; background: linear-gradient(90deg, transparent, rgba(59,130,246,0.6), transparent); width: 100%; }
      `}</style>

      {/* Navbar */}
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "0 2rem", height: "60px",
        background: scrolled ? "rgba(10,10,15,0.85)" : "transparent",
        backdropFilter: scrolled ? "blur(12px)" : "none",
        borderBottom: scrolled ? "1px solid rgba(255,255,255,0.06)" : "none",
        transition: "all 0.3s ease",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <div style={{ width: "28px", height: "28px", background: "linear-gradient(135deg,#3b82f6,#8b5cf6)", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="14" height="14" fill="none" stroke="#fff" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
          </div>
          <span style={{ fontSize: "16px", fontWeight: "500", color: "#fff" }}>PdfMind</span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
          <button className="btn-ghost-nav" onClick={() => navigate("/login")} style={{ padding: "7px 16px", borderRadius: "8px", border: "none", background: "transparent", color: "#a0a0b8", fontSize: "13px", cursor: "pointer", fontFamily: "inherit" }}>
            Sign in
          </button>
          <button className="btn-cta" onClick={() => navigate("/register")} style={{ padding: "7px 16px", borderRadius: "8px", border: "none", background: "linear-gradient(135deg,#3b82f6,#6366f1)", color: "#fff", fontSize: "13px", fontWeight: "500", cursor: "pointer", fontFamily: "inherit" }}>
            Get started
          </button>
        </div>
      </nav>

      {/* Hero */}
      <section ref={heroRef} className="grid-bg" style={{ position: "relative", minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "6rem 1.5rem 4rem", textAlign: "center", overflow: "hidden" }}>
        <div className="glow" style={{ width: "600px", height: "400px", background: "rgba(59,130,246,0.12)", top: "20%", left: "50%", transform: "translateX(-50%)" }} />
        <div className="glow" style={{ width: "300px", height: "300px", background: "rgba(139,92,246,0.1)", top: "10%", right: "10%" }} />

        <div className={`fade-up ${heroIn ? "in" : ""}`} style={{ display: "inline-flex", alignItems: "center", gap: "8px", padding: "5px 14px", borderRadius: "999px", background: "rgba(59,130,246,0.1)", border: "1px solid rgba(59,130,246,0.25)", fontSize: "12px", color: "#93c5fd", marginBottom: "1.5rem" }}>
          <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#10b981" }} />
          Powered by RAG + Groq LLM
        </div>

        <h1 className={`fade-up d1 ${heroIn ? "in" : ""}`} style={{ fontFamily: "'DM Serif Display', serif", fontSize: "clamp(2.5rem, 6vw, 5rem)", fontWeight: "400", lineHeight: "1.1", color: "#fff", marginBottom: "1.25rem", maxWidth: "800px" }}>
          Chat with any PDF,<br />
          <span style={{ background: "linear-gradient(135deg,#3b82f6,#8b5cf6)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>get cited answers</span>
        </h1>

        <p className={`fade-up d2 ${heroIn ? "in" : ""}`} style={{ fontSize: "16px", color: "#7070a0", lineHeight: "1.8", marginBottom: "2.5rem", maxWidth: "500px" }}>
          Upload a PDF and ask questions in plain English. PdfMind retrieves exact context, answers accurately, and always shows source page and line numbers.
        </p>

        <div className={`fade-up d3 ${heroIn ? "in" : ""}`} style={{ display: "flex", gap: "12px", flexWrap: "wrap", justifyContent: "center", marginBottom: "4rem" }}>
          <button className="btn-cta" onClick={() => navigate("/register")} style={{ padding: "12px 28px", borderRadius: "10px", border: "none", background: "linear-gradient(135deg,#3b82f6,#6366f1)", color: "#fff", fontSize: "15px", fontWeight: "500", cursor: "pointer", fontFamily: "inherit" }}>
            Start for free
          </button>
          <button className="btn-ghost-nav" onClick={() => navigate("/login")} style={{ padding: "12px 28px", borderRadius: "10px", border: "1px solid rgba(255,255,255,0.1)", background: "transparent", color: "#c0c0d8", fontSize: "15px", cursor: "pointer", fontFamily: "inherit" }}>
            Sign in
          </button>
        </div>

        {/* App preview */}
        <div className={`fade-up d4 ${heroIn ? "in" : ""}`} style={{ width: "100%", maxWidth: "760px", borderRadius: "16px", border: "1px solid rgba(255,255,255,0.08)", overflow: "hidden", background: "#111118" }}>
          {/* Window chrome */}
          <div style={{ display: "flex", alignItems: "center", gap: "6px", padding: "10px 14px", borderBottom: "1px solid rgba(255,255,255,0.06)", background: "#0d0d14" }}>
            <div style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#ff5f57" }} />
            <div style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#ffbd2e" }} />
            <div style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#28c840" }} />
            <span style={{ marginLeft: "8px", fontSize: "11px", color: "#3a3a5c" }}>pdfmind.app</span>
          </div>
          <div style={{ display: "flex", height: "280px" }}>
            {/* Sidebar */}
            <div style={{ width: "170px", borderRight: "1px solid rgba(255,255,255,0.06)", padding: "12px", flexShrink: 0, background: "#0d0d14" }}>
              <div style={{ fontSize: "10px", color: "#3a3a5c", textTransform: "uppercase", letterSpacing: "0.8px", marginBottom: "10px" }}>Recent</div>
              {[{ name: "JavaScript Topics.pdf", date: "Today", active: true }, { name: "System Design.pdf", date: "Yesterday", active: false }, { name: "React Patterns.pdf", date: "15 Apr", active: false }].map((c, i) => (
                <div key={i} style={{ padding: "8px 10px", borderRadius: "6px", marginBottom: "4px", background: c.active ? "rgba(59,130,246,0.12)" : "transparent", border: c.active ? "1px solid rgba(59,130,246,0.2)" : "1px solid transparent" }}>
                  <div style={{ fontSize: "11px", color: c.active ? "#93c5fd" : "#5a5a7a", fontWeight: c.active ? "500" : "400", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{c.name}</div>
                  <div style={{ fontSize: "10px", color: "#3a3a5c", marginTop: "2px" }}>{c.date}</div>
                </div>
              ))}
            </div>
            {/* Chat */}
            <div style={{ flex: 1, padding: "16px", display: "flex", flexDirection: "column", gap: "14px", overflowY: "auto" }}>
              {DEMO_MESSAGES.map((msg, i) => (
                <div key={i} style={{ display: "flex", gap: "8px", alignItems: "flex-start", flexDirection: msg.role === "user" ? "row-reverse" : "row" }}>
                  <div style={{ width: "22px", height: "22px", borderRadius: "50%", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "9px", fontWeight: "500", background: msg.role === "user" ? "rgba(255,255,255,0.08)" : "linear-gradient(135deg,#3b82f6,#6366f1)", color: "#fff" }}>
                    {msg.role === "user" ? "U" : "AI"}
                  </div>
                  <div style={{ maxWidth: "72%" }}>
                    <div style={{ padding: "8px 12px", borderRadius: "10px", fontSize: "11px", lineHeight: "1.6", background: msg.role === "user" ? "rgba(59,130,246,0.15)" : "rgba(255,255,255,0.04)", border: msg.role === "user" ? "1px solid rgba(59,130,246,0.25)" : "1px solid rgba(255,255,255,0.06)", color: msg.role === "user" ? "#bfdbfe" : "#c0c0d8" }}>
                      {msg.text}
                      {msg.streaming && <span className="cursor-blink" style={{ display: "inline-block", width: "6px", height: "12px", background: "#3b82f6", marginLeft: "3px", borderRadius: "1px", verticalAlign: "middle" }} />}
                    </div>
                    {msg.sources && (
                      <div style={{ display: "flex", gap: "6px", marginTop: "5px", flexWrap: "wrap" }}>
                        {msg.sources.map((s, j) => (
                          <span key={j} style={{ display: "inline-flex", alignItems: "center", gap: "4px", fontSize: "9px", padding: "2px 8px", borderRadius: "4px", background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.2)", color: "#6ee7b7" }}>
                            📄 {s}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="scroll-line" />

      {/* Features */}
      <section ref={featRef} id="features" style={{ padding: "6rem 1.5rem" }}>
        <div style={{ maxWidth: "900px", margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: "3.5rem" }}>
            <div className={`fade-up ${featIn ? "in" : ""}`} style={{ fontSize: "11px", color: "#3b82f6", textTransform: "uppercase", letterSpacing: "2px", marginBottom: "0.75rem" }}>Features</div>
            <h2 className={`fade-up d1 ${featIn ? "in" : ""}`} style={{ fontFamily: "'DM Serif Display', serif", fontSize: "clamp(1.8rem, 4vw, 2.8rem)", fontWeight: "400", color: "#fff", marginBottom: "0.75rem" }}>Everything you need</h2>
            <p className={`fade-up d2 ${featIn ? "in" : ""}`} style={{ fontSize: "15px", color: "#5a5a7a", maxWidth: "440px", margin: "0 auto" }}>Built for developers, students, and researchers who need real answers from real documents.</p>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "16px" }}>
            {FEATURES.map((f, i) => (
              <div key={i} className={`feat-card fade-up d${i % 3 + 1} ${featIn ? "in" : ""}`} style={{ background: "#111118", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "12px", padding: "1.5rem" }}>
                <div style={{ width: "38px", height: "38px", borderRadius: "10px", background: f.bg, border: `1px solid ${f.accent}22`, display: "flex", alignItems: "center", justifyContent: "center", color: f.accent, marginBottom: "14px" }}>
                  {f.icon}
                </div>
                <div style={{ fontSize: "14px", fontWeight: "500", color: "#e0e0f0", marginBottom: "6px" }}>{f.title}</div>
                <div style={{ fontSize: "13px", color: "#5a5a7a", lineHeight: "1.7" }}>{f.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="scroll-line" />

      {/* How it works */}
      <section ref={howRef} id="how-it-works" style={{ padding: "6rem 1.5rem", background: "#0d0d14" }}>
        <div style={{ maxWidth: "900px", margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: "3.5rem" }}>
            <div className={`fade-up ${howIn ? "in" : ""}`} style={{ fontSize: "11px", color: "#3b82f6", textTransform: "uppercase", letterSpacing: "2px", marginBottom: "0.75rem" }}>How it works</div>
            <h2 className={`fade-up d1 ${howIn ? "in" : ""}`} style={{ fontFamily: "'DM Serif Display', serif", fontSize: "clamp(1.8rem, 4vw, 2.8rem)", fontWeight: "400", color: "#fff" }}>From upload to answer in seconds</h2>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "16px" }}>
            {STEPS.map((s, i) => (
              <div key={i} className={`step-card fade-up d${i + 1} ${howIn ? "in" : ""}`} style={{ background: "#111118", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "12px", padding: "1.5rem", position: "relative", overflow: "hidden" }}>
                <div style={{ fontFamily: "'DM Serif Display', serif", fontSize: "48px", color: "rgba(59,130,246,0.08)", position: "absolute", top: "8px", right: "14px", lineHeight: 1, userSelect: "none" }}>{s.num}</div>
                <div style={{ width: "32px", height: "32px", borderRadius: "8px", background: "linear-gradient(135deg,#3b82f6,#6366f1)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: "13px", fontWeight: "500", marginBottom: "14px" }}>{i + 1}</div>
                <div style={{ fontSize: "14px", fontWeight: "500", color: "#e0e0f0", marginBottom: "8px" }}>{s.title}</div>
                <div style={{ fontSize: "12px", color: "#5a5a7a", lineHeight: "1.7" }}>{s.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="scroll-line" />

      {/* Stack */}
      <section ref={stackRef} id="stack" style={{ padding: "6rem 1.5rem" }}>
        <div style={{ maxWidth: "900px", margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: "3rem" }}>
            <div className={`fade-up ${stackIn ? "in" : ""}`} style={{ fontSize: "11px", color: "#3b82f6", textTransform: "uppercase", letterSpacing: "2px", marginBottom: "0.75rem" }}>Tech stack</div>
            <h2 className={`fade-up d1 ${stackIn ? "in" : ""}`} style={{ fontFamily: "'DM Serif Display', serif", fontSize: "clamp(1.8rem, 4vw, 2.8rem)", fontWeight: "400", color: "#fff" }}>Built with modern tools</h2>
          </div>
          <div className={`fade-up d2 ${stackIn ? "in" : ""}`} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: "12px" }}>
            {STACK.map((s, i) => (
              <div key={i} style={{ background: "#111118", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "10px", padding: "1rem", textAlign: "center" }}>
                <div style={{ fontSize: "10px", color: "#3a3a5c", textTransform: "uppercase", letterSpacing: "0.8px", marginBottom: "5px" }}>{s.label}</div>
                <div style={{ fontSize: "13px", fontWeight: "500", color: "#c0c0d8" }}>{s.name}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="scroll-line" />

      {/* CTA */}
      <section ref={ctaRef} style={{ padding: "7rem 1.5rem", textAlign: "center", position: "relative", overflow: "hidden" }}>
        <div className="glow" style={{ width: "500px", height: "300px", background: "rgba(99,102,241,0.1)", top: "50%", left: "50%", transform: "translate(-50%,-50%)" }} />
        <h2 className={`fade-up ${ctaIn ? "in" : ""}`} style={{ fontFamily: "'DM Serif Display', serif", fontSize: "clamp(2rem, 5vw, 3.5rem)", fontWeight: "400", color: "#fff", marginBottom: "1rem", position: "relative" }}>
          Ready to chat with<br />your PDFs?
        </h2>
        <p className={`fade-up d1 ${ctaIn ? "in" : ""}`} style={{ fontSize: "15px", color: "#5a5a7a", marginBottom: "2.5rem", position: "relative" }}>Free to use. No credit card required.</p>
        <div className={`fade-up d2 ${ctaIn ? "in" : ""}`} style={{ position: "relative" }}>
          <button className="btn-cta" onClick={() => navigate("/register")} style={{ padding: "14px 36px", borderRadius: "10px", border: "none", background: "linear-gradient(135deg,#3b82f6,#6366f1)", color: "#fff", fontSize: "16px", fontWeight: "500", cursor: "pointer", fontFamily: "inherit" }}>
            Get started for free
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ padding: "1.5rem 2rem", borderTop: "1px solid rgba(255,255,255,0.06)", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "12px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <div style={{ width: "20px", height: "20px", background: "linear-gradient(135deg,#3b82f6,#8b5cf6)", borderRadius: "5px", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="10" height="10" fill="none" stroke="#fff" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
          </div>
          <span style={{ fontSize: "12px", color: "#3a3a5c" }}>© 2025 PdfMind. Built with MERN + RAG.</span>
        </div>
        <div style={{ display: "flex", gap: "20px" }}>
          {["Sign in", "Register"].map((l, i) => (
            <span key={i} onClick={() => navigate(i === 0 ? "/login" : "/register")} style={{ fontSize: "12px", color: "#3a3a5c", cursor: "pointer", transition: "color 0.15s" }}
              onMouseEnter={e => e.target.style.color = "#7070a0"}
              onMouseLeave={e => e.target.style.color = "#3a3a5c"}
            >{l}</span>
          ))}
        </div>
      </footer>
    </div>
  );
}
