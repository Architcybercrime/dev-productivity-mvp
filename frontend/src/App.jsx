import { useState } from "react";
import ICView from "./pages/ICView.jsx";
import ManagerView from "./pages/ManagerView.jsx";

export default function App() {
  const [view, setView] = useState("ic");

  return (
    <div className="min-h-screen">
      {/* Sticky tab bar */}
      <nav className="sticky top-0 z-10 backdrop-blur bg-cream/80 border-b border-cream-200">
        <div className="max-w-6xl mx-auto px-5 lg:px-8 py-3 flex items-center justify-between">
          <div className="flex items-center gap-1">
            <TabButton active={view === "ic"}      onClick={() => setView("ic")}>IC View</TabButton>
            <TabButton active={view === "manager"} onClick={() => setView("manager")}>Manager View</TabButton>
          </div>
          <span className="hidden sm:block text-[11px] text-graphite-400 font-mono">
            v1.0 · developer-productivity-mvp
          </span>
        </div>
      </nav>

      {view === "ic" ? <ICView /> : <ManagerView />}

      <footer className="max-w-6xl mx-auto px-5 lg:px-8 py-8 border-t border-cream-200 mt-12 text-xs text-graphite-400">
        Intern assignment · Built with React + Node/Express · Rule-based interpretation engine (no LLM calls at runtime)
      </footer>
    </div>
  );
}

function TabButton({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-1.5 text-sm font-medium rounded-full transition-colors ${
        active ? "bg-graphite text-cream" : "text-graphite-600 hover:bg-cream-100"
      }`}
    >
      {children}
    </button>
  );
}
