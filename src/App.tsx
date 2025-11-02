import React, { useEffect, useState } from "react";
import VocabularyHub from "./VocabularyHub";
import DcatApLoader from "./DcatApLoader";

export type AccessPoints = {
  dcatap: string,
  pipeline: string,
}

/** Centralized theme (edit once, used everywhere) */
const THEME_CSS = `
:root{
  --color-primary: #2563eb;   /* primary */
  --color-secondary: #06b6d4; /* secondary */
  --color-bg: #f8fafc;
  --color-surface: #ffffff;
  --color-text: #111827;
  --color-border: #e5e7eb;
}

/* Base layout */
*{ box-sizing: border-box; }
html, body, #root { width: 100vw; height: 100vh; }
.app { height: 100%; background: var(--color-bg); display: flex; flex-direction: column; }

/* Header */
.header {
  height: 56px; display: flex; align-items: center; justify-content: space-between;
  padding: 0 16px; background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
  box-shadow: 0 1px 2px rgba(0,0,0,.04);
}
.title { font-weight: 600; font-size: 16px; color: var(--color-text); }

/* Right action group */
.actions { display: flex; align-items: center; gap: 8px; }
.btn {
  display: inline-flex; align-items: center; gap: 8px;
  padding: 8px 12px; font-size: 14px; text-decoration: none;
  color: var(--color-text); background: var(--color-surface);
  border: 1px solid var(--color-border); border-radius: 8px;
  transition: background .15s, border-color .15s, color .15s;
}
.btn:hover {
  background: var(--color-primary);
  color: #fff;
  border-color: var(--color-primary);
}
.logo {
  height: 28px; width: 28px; display: block; object-fit: contain;
  border-radius: 4px; background: var(--color-surface); border: 1px solid var(--color-border);
}

/* Main */
.main { flex: 1 1 auto; min-height: 0; margin: auto }
`;

export default function App() {

  const [accessPoints, setAccessPoints] = useState<AccessPoints>({
    dcatap: "https://pod.rubendedecker.be/scholar/dcat-ap-feed",
    pipeline: "https://pod.rubendedecker.be/scholar/pipeline-feed"
  })

  return (
    <div className="app">
      {/* Inject centralized theme */}
      <style>{THEME_CSS}</style>

      <header className="header">
        <div className="title">DeployEMDS Vocabulary Hub Demonstrator</div>
        <nav className="actions" aria-label="Header links">
          <a
            href="https://github.com/your-org/your-repo"
            target="_blank"
            rel="noreferrer noopener"
            className="btn"
          >
            GitHub
          </a>
          <a
            href="https://your-project-link.example"
            target="_blank"
            rel="noreferrer noopener"
            className="btn"
          >
            Project
          </a>
          <a
            href="https://www.example.edu"
            target="_blank"
            rel="noreferrer noopener"
            aria-label="Ghebt University"
          >
            {/* Put your real logo in /public and update the path if needed */}
            <img src="/ghebt-university-logo.svg" alt="Ghebt University" className="logo" />
          </a>
        </nav>
      </header>

      <main className="main">
        
        <h1 className="text-2xl font-semibold tracking-tight">Vocabulary Hub</h1>
        
        <div className="grid grid-cols-1 gap-6">
          {/* Registered Datasets */}
          <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
              <h2 className="text-lg font-medium">DCAT-AP Feed</h2>
              {/* DCAT AP Input field */}
              <DcatApLoader accessPoints={accessPoints} setAccessPoints={setAccessPoints}/>
            </div>
          </section>
        </div>

        {/* MAIN CONTENT */}
        <VocabularyHub accessPoints={accessPoints}/>
      
      </main>
    </div>
  );
}
