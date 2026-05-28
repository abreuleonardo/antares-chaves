import { useState } from "react";
import { 
  Key, 
  LayoutDashboard, 
  History, 
  SlidersHorizontal, 
  Clock, 
  Info,
  ExternalLink
} from "lucide-react";
import Dashboard from "./components/Dashboard";
import HistoryLog from "./components/HistoryLog";
import AdminPanel from "./components/AdminPanel";

export default function App() {
  // Navigation: "dashboard" | "history" | "admin"
  const [activeTab, setActiveTab] = useState<"dashboard" | "history" | "admin">("dashboard");
  
  // Central state to sync datastores between different tabs on mutation
  const [mutationCounter, setMutationCounter] = useState(0);

  const triggerMutationSync = () => {
    setMutationCounter((prev) => prev + 1);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans pb-24 md:pb-8">
      
      {/* 🏫 TOP ANTARES SYSTEM HEADER BAR */}
      <header id="app-main-header" className="bg-[#A81313] text-white shadow-lg relative overflow-hidden border-b-4 border-yellow-400">
        
        {/* Subtle visual branding shapes */}
        <div className="absolute right-[-40px] top-[-45px] w-36 h-36 bg-yellow-400/10 rounded-full blur-xl pointer-events-none"></div>
        <div className="absolute left-[-20px] bottom-[-20px] w-28 h-28 bg-white/5 rounded-full blur-lg pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-4 py-4 md:py-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          
          {/* Logo, Title and Subtitle Container */}
          <div className="flex items-center space-x-3.5">
            <div className="bg-yellow-400 p-2.5 rounded-2xl flex items-center justify-center text-[#A81313] shadow-lg shadow-yellow-400/20 transform hover:scale-105 transition-transform duration-150">
              <Key className="w-6 h-6 animate-pulse" />
            </div>
            
            <div className="space-y-0.5">
              <div className="flex items-center space-x-2">
                <span className="text-[10px] bg-yellow-400/20 border border-yellow-400/30 text-yellow-300 uppercase tracking-wider px-2 py-0.5 rounded-md font-extrabold font-mono">
                  Antares S.I.M
                </span>
                <span className="text-[10px] bg-red-950 text-red-200 border border-red-850 px-2 py-0.5 rounded-md font-semibold font-mono hidden sm:inline-block">
                  v1.2.5
                </span>
              </div>
              <h1 className="text-xl md:text-2xl font-black tracking-tight text-white flex items-center uppercase">
                Antares <span className="text-yellow-300 ml-1.5 font-light normal-case font-semibold">Controle de Chaves</span>
              </h1>
              <p className="text-xs text-slate-200 font-medium tracking-wide">
                Sede Irmã Maria — Rastreamento e Logística Interna
              </p>
            </div>
          </div>

          {/* DESKTOP NAVIGATION TABS - Hidden on mobile screens */}
          <nav id="desktop-nav-tabs" className="hidden md:flex items-center bg-red-950/65 border border-[#A81313]/60 p-1.5 rounded-xl space-x-1">
            <button
              id="desktop-tab-dashboard"
              onClick={() => setActiveTab("dashboard")}
              className={`px-5 py-2.5 rounded-lg text-sm font-bold flex items-center space-x-2 transition-all duration-150 ${
                activeTab === "dashboard"
                  ? "bg-yellow-400 text-[#A81313] shadow-md"
                  : "text-slate-200 hover:text-white hover:bg-white/5"
              }`}
            >
              <LayoutDashboard className="w-4.5 h-4.5" />
              <span>Painel Geral</span>
            </button>
            <button
              id="desktop-tab-history"
              onClick={() => setActiveTab("history")}
              className={`px-5 py-2.5 rounded-lg text-sm font-bold flex items-center space-x-2 transition-all duration-150 ${
                activeTab === "history"
                  ? "bg-yellow-400 text-[#A81313] shadow-md"
                  : "text-slate-200 hover:text-white hover:bg-white/5"
              }`}
            >
              <History className="w-4.5 h-4.5" />
              <span>Histórico Completo</span>
            </button>
            <button
              id="desktop-tab-admin"
              onClick={() => setActiveTab("admin")}
              className={`px-5 py-2.5 rounded-lg text-sm font-bold flex items-center space-x-2 transition-all duration-150 ${
                activeTab === "admin"
                  ? "bg-yellow-400 text-[#A81313] shadow-md"
                  : "text-slate-200 hover:text-white hover:bg-white/5"
              }`}
            >
              <SlidersHorizontal className="w-4.5 h-4.5" />
              <span>Administração</span>
            </button>
          </nav>
        </div>
      </header>

      {/* 📌 SYSTEM INFORMATION SUBBAR */}
      <div className="bg-[#A81313]/90 text-slate-100 py-2 border-b border-red-900">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-[11px] sm:text-xs">
          <div className="flex items-center space-x-2">
            <Clock className="w-3.5 h-3.5 text-yellow-300" />
            <span>Informações e registros consolidados em tempo real no fuso de Fortaleza/CE</span>
          </div>
          <div className="flex items-center space-x-1 text-slate-200">
            <Info className="w-3.5 h-3.5 text-yellow-300" />
            <span>Sistema Offline-First com espelhamento para Banco de Dados de Produção</span>
          </div>
        </div>
      </div>

      {/* 🚀 CORE VIEW CONTAINER */}
      <main id="app-main-content" className="flex-1 max-w-7xl w-full mx-auto px-4 py-6 md:py-8">
        
        {/* Active Tab Routing Selection render */}
        {activeTab === "dashboard" && (
          <div className="animate-in fade-in duration-200">
            <Dashboard onMutationTrigger={triggerMutationSync} />
          </div>
        )}

        {activeTab === "history" && (
          <div className="animate-in fade-in duration-200">
            <HistoryLog mutationCounter={mutationCounter} />
          </div>
        )}

        {activeTab === "admin" && (
          <div className="animate-in fade-in duration-200">
            <AdminPanel onMutationTrigger={triggerMutationSync} />
          </div>
        )}
      </main>

      {/* 🎨 SOLID COMPLIANT ACCESSIBLE FOOTER */}
      <footer id="app-footer" className="bg-slate-900 text-slate-400 py-6 border-t border-slate-800 hidden sm:block">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <p>© 2026 Colégio Antares — Todos os direitos reservados. Sede Irmã Maria.</p>
          <div className="flex items-center space-x-4">
            <span className="text-slate-500">Desenvolvido com React + Vite + TailwindCSS</span>
            <span className="text-slate-600">|</span>
            <span className="flex items-center text-yellow-500 hover:underline cursor-pointer">
              <span>Termos de Uso</span>
              <ExternalLink className="w-3 h-3 ml-1" />
            </span>
          </div>
        </div>
      </footer>

      {/* 📱 PORTAL MOBILE NAVIGATION BAR - Bottom navigation for ultimate single-handed hallway operation */}
      <nav id="mobile-bottom-navbar" className="md:hidden fixed bottom-0 inset-x-0 bg-[#A81313] border-t-2 border-yellow-400 shadow-2xl z-40 flex justify-between items-center px-4 py-2 bg-gradient-to-b from-[#A81313] to-[#800F0F]">
        
         {/* Mobile Tab Dashboard */}
         <button
          id="mobile-tab-dashboard"
          onClick={() => setActiveTab("dashboard")}
          className={`flex-1 flex flex-col items-center justify-center py-1 rounded-xl transition-all duration-200 ${
            activeTab === "dashboard"
              ? "text-yellow-300 scale-105"
              : "text-red-200 hover:text-white"
          }`}
        >
          <LayoutDashboard className="w-5 h-5 mb-1" />
          <span className="text-[10px] font-bold">Painel Geral</span>
        </button>

        {/* Mobile Tab History */}
        <button
          id="mobile-tab-history"
          onClick={() => setActiveTab("history")}
          className={`flex-1 flex flex-col items-center justify-center py-1 rounded-xl transition-all duration-200 ${
            activeTab === "history"
              ? "text-yellow-300 scale-105"
              : "text-red-200 hover:text-white"
          }`}
        >
          <History className="w-5 h-5 mb-1" />
          <span className="text-[10px] font-bold">Histórico</span>
        </button>

         {/* Mobile Tab Admin */}
         <button
          id="mobile-tab-admin"
          onClick={() => setActiveTab("admin")}
          className={`flex-1 flex flex-col items-center justify-center py-1 rounded-xl transition-all duration-205 ${
            activeTab === "admin"
               ? "text-yellow-300 scale-105"
              : "text-red-200 hover:text-white"
          }`}
        >
          <SlidersHorizontal className="w-5 h-5 mb-1" />
          <span className="text-[10px] font-bold">Ajustes</span>
        </button>

      </nav>

    </div>
  );
}
