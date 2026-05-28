import React, { useState, useEffect } from "react";
import { Key, Responsible } from "../types";
import { getKeys, getResponsibles, createWithdrawal, returnKey } from "../services/keyControlService";
import { 
  Key as KeyIcon, 
  User, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  Search, 
  Filter, 
  RefreshCw, 
  Plus, 
  ChevronRight, 
  X 
} from "lucide-react";

interface DashboardProps {
  onMutationTrigger: () => void;
}

export default function Dashboard({ onMutationTrigger }: DashboardProps) {
  const [keys, setKeys] = useState<Key[]>([]);
  const [responsibles, setResponsibles] = useState<Responsible[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "available" | "in-use">("all");

  // Withdrawal Modal State
  const [selectedKeyForWithdrawal, setSelectedKeyForWithdrawal] = useState<Key | null>(null);
  const [selectedResponsibleId, setSelectedResponsibleId] = useState("");
  const [newResponsibleName, setNewResponsibleName] = useState("");
  const [isAddingNewResponsible, setIsAddingNewResponsible] = useState(true);
  const [isSubmittingWithdrawal, setIsSubmittingWithdrawal] = useState(false);

  // Load essential data
  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [fetchedKeys, fetchedResponsibles] = await Promise.all([
        getKeys(),
        getResponsibles(),
      ]);
      setKeys(fetchedKeys);
      setResponsibles(fetchedResponsibles);
    } catch (err: any) {
      setError("Erro ao carregar dados do painel: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Handle key return/devolução
  const handleReturnKey = async (keyId: string, keyName: string) => {
    try {
      setLoading(true);
      await returnKey(keyId);
      showSuccess(`Chave '${keyName}' devolvida com sucesso!`);
      await loadData();
      onMutationTrigger(); // Tell parent to update logs/stats
    } catch (err: any) {
      setError("Erro ao devolver chave: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Open withdrawal checkout drawer/modal
  const openWithdrawalModal = (key: Key) => {
    setSelectedKeyForWithdrawal(key);
    setSelectedResponsibleId("");
    setNewResponsibleName("");
    setIsAddingNewResponsible(true);
    setError(null);
  };

  const closeWithdrawalModal = () => {
    setSelectedKeyForWithdrawal(null);
    setSelectedResponsibleId("");
    setNewResponsibleName("");
    setIsAddingNewResponsible(true);
  };

  // Submit withdrawal form
  const handleWithdrawalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedKeyForWithdrawal) return;

    let targetResponsibleId = selectedResponsibleId;

    try {
      setIsSubmittingWithdrawal(true);
      setError(null);

      // Optionally create a new temporary/quick responsible if toggled
      if (isAddingNewResponsible && newResponsibleName.trim()) {
        const { createResponsible } = await import("../services/keyControlService");
        const resp = await createResponsible(newResponsibleName.trim(), "Funcionário");
        targetResponsibleId = resp.id;
      }

      if (!targetResponsibleId) {
        setError("Por favor, selecione quem está retirando a chave.");
        setIsSubmittingWithdrawal(false);
        return;
      }

      await createWithdrawal(selectedKeyForWithdrawal.id, targetResponsibleId);
      
      showSuccess(`Chave '${selectedKeyForWithdrawal.name}' retirada com sucesso!`);
      closeWithdrawalModal();
      await loadData();
      onMutationTrigger(); // update other panels
    } catch (err: any) {
      setError(err.message || "Erro ao registrar retirada.");
    } finally {
      setIsSubmittingWithdrawal(false);
    }
  };

  // Utility to show temporary success bubble
  const showSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => {
      setSuccessMsg((current) => current === msg ? null : current);
    }, 4000);
  };

  // Format date helper
  const formatTime = (value?: any) => {
    if (!value) return "";
    let date: Date;
    if (value?.toDate) {
      date = value.toDate(); // Firebase Timestamp
    } else {
      date = new Date(value); // string ISO normal
    }
    if (isNaN(date.getTime())) return "";
    return date.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  };

  // Statistics calculation
  const totalKeys = keys.length;
  const availableKeys = keys.filter((k) => k.isAvailable).length;
  const keysInUse = totalKeys - availableKeys;

  // Filtered keys calculation
  const filteredKeys = keys.filter((key) => {
    const matchesSearch = key.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (key.currentResponsibleName && key.currentResponsibleName.toLowerCase().includes(searchQuery.toLowerCase()));
    
    if (statusFilter === "available") {
      return matchesSearch && key.isAvailable;
    }
    if (statusFilter === "in-use") {
      return matchesSearch && !key.isAvailable;
    }
    return matchesSearch;
  });

  return (
    <div className="space-y-6">
      
      {/* Dynamic Success Toast Alert */}
      {successMsg && (
        <div id="toast-success" className="fixed bottom-20 sm:bottom-6 right-4 left-4 sm:left-auto sm:max-w-md z-50 bg-emerald-600 text-white p-4 rounded-xl shadow-2xl flex items-center justify-between border border-emerald-500 animate-[fadeIn_0.2s_ease-out]">
          <div className="flex items-center space-x-3">
            <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
            <span className="font-medium text-sm sm:text-base">{successMsg}</span>
          </div>
          <button 
            id="btn-close-toast"
            onClick={() => setSuccessMsg(null)}
            className="p-1 text-emerald-100 hover:text-white hover:bg-emerald-700 rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Overview Statistics Header Board */}
      <div id="status-dashboard-overview" className="grid grid-cols-3 gap-3 md:gap-6">
        
        {/* Total card */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-3 md:p-5 shadow-sm flex flex-col justify-between">
          <span className="text-xs text-slate-500 font-medium tracking-wide uppercase">Total</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl md:text-4xl font-extrabold text-[#A81313] font-sans">{totalKeys}</span>
            <span className="bg-slate-100 text-slate-700 text-[10px] md:text-xs font-semibold px-2 py-0.5 rounded-full hidden sm:inline-block">
              Chaves
            </span>
          </div>
        </div>

        {/* Disponíveis Cards */}
        <div className="bg-[#FAFDF9] border border-emerald-100 rounded-2xl p-3 md:p-5 shadow-sm flex flex-col justify-between">
          <span className="text-xs text-emerald-700 font-semibold tracking-wide uppercase flex items-center space-x-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500 mr-1.5 animate-pulse inline-block"></span>
            Disponíveis
          </span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl md:text-4xl font-extrabold text-emerald-700 font-sans">{availableKeys}</span>
            <span className="bg-emerald-100/50 text-emerald-800 text-[10px] md:text-xs font-semibold px-2 py-0.5 rounded-full hidden sm:inline-block">
              Livres
            </span>
          </div>
        </div>

        {/* Em Uso Cards */}
        <div className="bg-[#FFFDFD] border border-rose-100 rounded-2xl p-3 md:p-5 shadow-sm flex flex-col justify-between">
          <span className="text-xs text-rose-700 font-semibold tracking-wide uppercase flex items-center space-x-1">
            <span className="w-2 h-2 rounded-full bg-rose-500 mr-1.5 inline-block"></span>
            Em Uso
          </span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl md:text-4xl font-extrabold text-rose-700 font-sans">{keysInUse}</span>
            <span className="bg-rose-100/50 text-rose-800 text-[10px] md:text-xs font-semibold px-2 py-0.5 rounded-full hidden sm:inline-block">
              Com Alguém
            </span>
          </div>
        </div>
      </div>

      {/* Search and Filters Layout */}
      <div id="dashboard-filters-layout" className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm space-y-3 sm:space-y-0 sm:flex sm:items-center sm:justify-between sm:space-x-4">
        
        {/* Search input - Mobile touch target compliant */}
        <div className="relative flex-1">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
            <Search className="w-5 h-5" />
          </span>
          <input
            id="input-search-keys"
            type="text"
            placeholder="Buscar por sala ou responsável..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#A81313] focus:border-transparent text-sm transition-colors placeholder-slate-400"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Status Filter buttons */}
        <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          <button
            id="filter-btn-all"
            onClick={() => setStatusFilter("all")}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors duration-150 ${
              statusFilter === "all"
                ? "bg-[#A81313] text-white"
                : "bg-slate-50 text-slate-600 hover:bg-slate-100"
            }`}
          >
            Todos ({totalKeys})
          </button>
          <button
            id="filter-btn-available"
            onClick={() => setStatusFilter("available")}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors duration-150 flex items-center space-x-1 ${
              statusFilter === "available"
                ? "bg-emerald-600 text-white"
                : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100/70"
            }`}
          >
            <span className={`w-2 h-2 rounded-full mr-1.5 ${statusFilter === "available" ? "bg-white" : "bg-emerald-500"}`}></span>
            Disponíveis ({availableKeys})
          </button>
          <button
            id="filter-btn-in-use"
            onClick={() => setStatusFilter("in-use")}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors duration-150 flex items-center space-x-1 ${
              statusFilter === "in-use"
                ? "bg-rose-600 text-white"
                : "bg-rose-50 text-rose-700 hover:bg-rose-100/70"
            }`}
          >
            <span className={`w-2 h-2 rounded-full mr-1.5 ${statusFilter === "in-use" ? "bg-white" : "bg-rose-500"}`}></span>
            Em Uso ({keysInUse})
          </button>
        </div>
      </div>

      {loading && keys.length === 0 ? (
        <div className="py-20 flex flex-col items-center justify-center space-y-3">
          <RefreshCw className="w-8 h-8 text-[#A81313] animate-spin" />
          <span className="text-sm text-slate-500">Buscando dados das chaves...</span>
        </div>
      ) : filteredKeys.length === 0 ? (
        <div className="bg-slate-50 border border-dashed border-slate-200 rounded-2xl py-12 px-4 text-center">
          <Filter className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-600 font-medium">Nenhuma chave cadastrada ou encontrada.</p>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            Tente mudar o termo da busca ou cadastre novas salas nas configurações.
          </p>
        </div>
      ) : (
        /* Visual Key Cards Grid */
        <div id="keys-status-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredKeys.map((key) => {
            return (
              <div 
                key={key.id}
                id={`key-card-${key.id}`}
                className={`flex flex-col justify-between bg-white border rounded-2xl shadow-sm transition-all duration-200 overflow-hidden ${
                  key.isAvailable 
                    ? "border-slate-200 hover:border-emerald-300 hover:shadow-md" 
                    : "border-rose-100/90 bg-[#FDFDFD]"
                }`}
              >
                
                {/* Card Header & Space Name */}
                <div className="p-4 sm:p-5 flex-1">
                  
                  {/* Row: Icon and Status Tag */}
                  <div className="flex items-start justify-between mb-3.5">
                    <div className={`p-2.5 rounded-xl ${key.isAvailable ? "bg-[#A81313]/5 text-[#A81313]" : "bg-rose-50 text-rose-600"}`}>
                      <KeyIcon className="w-5 h-5" />
                    </div>
                    
                    {/* Compact Status Indicator */}
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                      key.isAvailable 
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-100/60" 
                        : "bg-rose-50 text-rose-700 border border-rose-100"
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${key.isAvailable ? "bg-emerald-500 animate-pulse" : "bg-rose-500"}`}></span>
                      {key.isAvailable ? "Disponível" : "Em uso"}
                    </span>
                  </div>

                  {/* Room Name display */}
                  <h3 className="font-bold text-slate-800 text-base md:text-lg leading-snug tracking-tight mb-2">
                    {key.name}
                  </h3>

                  {/* Active Holder Context (If Taken) */}
                  {!key.isAvailable && (
                    <div className="mt-4 pt-4 border-t border-slate-100/60 space-y-2">
                      <div className="flex items-center text-xs text-slate-600 space-x-2">
                        <User className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                        <span className="font-semibold text-slate-800 truncate" title={key.currentResponsibleName}>
                          {key.currentResponsibleName}
                        </span>
                      </div>
                      
                      <div className="flex items-center text-xs text-slate-500 space-x-2">
                        <Clock className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                        <span>Retirada às <strong>{formatTime(key.withdrawnAt)}</strong></span>
                      </div>
                    </div>
                  )}
                  
                  {key.isAvailable && (
                    <p className="text-xs text-slate-400 mt-2">
                      Chave guardada no painel principal. Aguardando retirada de responsável.
                    </p>
                  )}
                </div>

                {/* Card Action footer button - Responsive & big tap targets for mobile */}
                <div className="px-4 pb-4 pt-0">
                  {key.isAvailable ? (
                    <button
                      id={`btn-retirar-${key.id}`}
                      onClick={() => openWithdrawalModal(key)}
                      className="w-full bg-[#A81313] hover:bg-[#800F0F] text-white py-3 px-4 rounded-xl font-bold text-xs sm:text-sm tracking-wide transition-colors flex items-center justify-center space-x-1.5 border border-transparent shadow-sm"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Retirar Chave 🔑</span>
                    </button>
                  ) : (
                    <button
                      id={`btn-devolver-${key.id}`}
                      onClick={() => handleReturnKey(key.id, key.name)}
                      className="w-full bg-rose-50 hover:bg-rose-100/80 text-rose-700 py-3 px-4 rounded-xl font-bold text-xs sm:text-sm tracking-wide transition-colors flex items-center justify-center space-x-1.5 border border-rose-200"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Devolver Chave ↩️</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 🧾 SLIDE-UP BOTTOM SHEET OR OVERLAY MODAL FOR WITHDRAWAL */}
      {selectedKeyForWithdrawal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          
          {/* Backdrop closer */}
          <div className="absolute inset-0" onClick={closeWithdrawalModal}></div>
          
          {/* Modal Container */}
          <div 
            id="withdrawal-form-container"
            className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl shadow-xl z-10 overflow-hidden transform transition-all animate-in slide-in-from-bottom"
          >
            {/* Modal Header bar */}
            <div className="bg-[#A81313] text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <KeyIcon className="w-5 h-5 text-yellow-300" />
                <div>
                  <h3 className="font-bold text-sm sm:text-base">Registrar Retirada</h3>
                  <p className="text-[10px] text-slate-300">Colégio Antares — Sede S.I.M</p>
                </div>
              </div>
              <button 
                onClick={closeWithdrawalModal}
                className="p-1 rounded-full text-slate-300 hover:text-white hover:bg-[#800F0F]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleWithdrawalSubmit} className="p-5 space-y-4">
              
              {/* Highlight Target Key */}
              <div className="bg-slate-50 border border-slate-200/60 rounded-xl p-3 flex justify-between items-center">
                <span className="text-xs text-slate-500 font-semibold uppercase">Sala selecionada</span>
                <span className="text-sm font-bold text-slate-800">{selectedKeyForWithdrawal.name}</span>
              </div>

              {/* Choose layout: Cadastro list vs Quick add typing */}
              <div className="space-y-3">
                
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold uppercase tracking-wide text-slate-500">
                    {isAddingNewResponsible ? "Digitar Nome Inteiro" : "Selecionar Nome da Lista"}
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setIsAddingNewResponsible(!isAddingNewResponsible);
                      setError(null);
                    }}
                    className="text-xs font-bold text-[#A81313] hover:underline"
                  >
                    {isAddingNewResponsible ? "Selecionar nome já salvo" : "+ Digitar Novo Nome"}
                  </button>
                </div>

                {isAddingNewResponsible ? (
                  /* Option A: Quick manual Add */
                  <div className="space-y-1">
                    <input
                      id="input-quick-add-responsible"
                      type="text"
                      required
                      placeholder="Ex: Prof. Roberto Andrade"
                      value={newResponsibleName}
                      onChange={(e) => setNewResponsibleName(e.target.value)}
                      className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-[#A81313] focus:outline-none"
                    />
                    <p className="text-[10px] text-slate-400">
                      O nome digitado será cadastrado e salvo para seleções futuras.
                    </p>
                  </div>
                ) : (
                  /* Option B: Standard Selection dropdown list with large clickable size */
                  <div className="space-y-1">
                    <select
                      id="select-responsible-dropdown"
                      required
                      value={selectedResponsibleId}
                      onChange={(e) => setSelectedResponsibleId(e.target.value)}
                      className="w-full px-4 py-3 border border-slate-200 bg-white rounded-xl text-sm focus:ring-2 focus:ring-[#A81313] focus:outline-none cursor-pointer"
                    >
                      <option value="">Selecione um nome da lista...</option>
                      {responsibles.map((resp) => (
                        <option key={resp.id} value={resp.id}>
                          {resp.name}
                        </option>
                      ))}
                    </select>
                    {responsibles.length === 0 && (
                      <p className="text-xs text-red-600 mt-1">
                        ⚠️ Nenhum nome cadastrado ainda. Selecione a opção acima para digitar o nome de quem está retirando a chave.
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Automatic Metadata Log Date info */}
              <div className="text-xs text-slate-400 bg-slate-50/50 p-2.5 rounded-lg flex items-center space-x-2 border border-slate-100">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                <span>Horário registrado automaticamente com base no fuso local.</span>
              </div>

              {/* Field Level Error banner */}
              {error && (
                <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold p-3 rounded-xl">
                  {error}
                </div>
              )}

              {/* Dialog Footer Actions */}
              <div className="pt-2 flex space-x-3">
                <button
                  id="btn-withdraw-cancel"
                  type="button"
                  onClick={closeWithdrawalModal}
                  className="flex-1 py-3 border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-50 transition-colors text-xs sm:text-sm"
                >
                  Cancelar
                </button>
                <button
                  id="btn-withdraw-confirm"
                  type="submit"
                  disabled={isSubmittingWithdrawal}
                  className="flex-1 bg-[#A81313] hover:bg-[#800F0F] text-white py-3 rounded-xl font-bold transition-colors text-xs sm:text-sm shadow-md disabled:opacity-50"
                >
                  {isSubmittingWithdrawal ? "Salvando..." : "Confirmar Retirada"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
