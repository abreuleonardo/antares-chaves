import React, { useState, useEffect } from "react";
import { Key, Responsible } from "../types";
import { 
  getKeys, 
  createKey, 
  updateKey, 
  deleteKey,
  getResponsibles,
  createResponsible,
  updateResponsible,
  deleteResponsible,
  resetDatabase
} from "../services/keyControlService";
import { 
  Settings, 
  Plus, 
  Edit2, 
  Trash2, 
  Lock, 
  UserPlus, 
  Tag, 
  Check, 
  X, 
  AlertTriangle,
  RefreshCw,
  Phone,
  Briefcase 
} from "lucide-react";

interface AdminPanelProps {
  onMutationTrigger: () => void;
}

export default function AdminPanel({ onMutationTrigger }: AdminPanelProps) {
  // Navigation tabs inside administration panel
  const [activeSubTab, setActiveSubTab] = useState<"keys" | "responsibles">("keys");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // States for Keys
  const [keys, setKeys] = useState<Key[]>([]);
  const [newKeyName, setNewKeyName] = useState("");
  const [editingKeyId, setEditingKeyId] = useState<string | null>(null);
  const [editingKeyName, setEditingKeyName] = useState("");

  // States for Responsibles
  const [responsibles, setResponsibles] = useState<Responsible[]>([]);
  const [newRespName, setNewRespName] = useState("");
  const [newRespRole, setNewRespRole] = useState("Professor");
  const [newRespPhone, setNewRespPhone] = useState("");
  
  const [editingRespId, setEditingRespId] = useState<string | null>(null);
  const [editingRespName, setEditingRespName] = useState("");
  const [editingRespRole, setEditingRespRole] = useState("");
  const [editingRespPhone, setEditingRespPhone] = useState("");

  // Confirmation Modal
  const [confirmDeleteTarget, setConfirmDeleteTarget] = useState<{
    type: "key" | "responsible" | "db-reset";
    id: string;
    name: string;
  } | null>(null);

  // Load current datasets
  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [fKeys, fResps] = await Promise.all([getKeys(), getResponsibles()]);
      setKeys(fKeys);
      setResponsibles(fResps);
    } catch (err: any) {
      setError("Falha ao carregar dados de administração: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Show a status notification bubble
  const showNotification = (msg: string, isError = false) => {
    if (isError) {
      setError(msg);
      setTimeout(() => setError(null), 4000);
    } else {
      setSuccess(msg);
      setTimeout(() => setSuccess(null), 4000);
    }
  };

  // ==========================================
  // KEYS CRUD IMPLEMENTATION
  // ==========================================
  
  const handleCreateKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKeyName.trim()) return;

    try {
      setLoading(true);
      await createKey(newKeyName.trim());
      showNotification(`Chave '${newKeyName}' cadastrada com sucesso!`);
      setNewKeyName("");
      await loadData();
      onMutationTrigger(); // Tell parent
    } catch (err: any) {
      showNotification(err.message, true);
    } finally {
      setLoading(false);
    }
  };

  const startEditKey = (key: Key) => {
    setEditingKeyId(key.id);
    setEditingKeyName(key.name);
  };

  const cancelEditKey = () => {
    setEditingKeyId(null);
    setEditingKeyName("");
  };

  const handleUpdateKey = async (id: string) => {
    if (!editingKeyName.trim()) return;

    try {
      setLoading(true);
      await updateKey(id, editingKeyName);
      showNotification("Nome da chave modificado!");
      setEditingKeyId(null);
      await loadData();
      onMutationTrigger();
    } catch (err: any) {
      showNotification(err.message, true);
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // RESPONSIBLES CRUD IMPLEMENTATION
  // ==========================================

  const handleCreateResponsible = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRespName.trim()) return;

    try {
      setLoading(true);
      await createResponsible(newRespName.trim(), newRespRole, newRespPhone);
      showNotification(`Cadastro de '${newRespName}' concluído!`);
      
      // Clear inputs
      setNewRespName("");
      setNewRespRole("Professor");
      setNewRespPhone("");
      
      await loadData();
      onMutationTrigger();
    } catch (err: any) {
      showNotification(err.message, true);
    } finally {
      setLoading(false);
    }
  };

  const startEditResp = (r: Responsible) => {
    setEditingRespId(r.id);
    setEditingRespName(r.name);
    setEditingRespRole(r.role || "Professor");
    setEditingRespPhone(r.phone || "");
  };

  const cancelEditResp = () => {
    setEditingRespId(null);
    setEditingRespName("");
    setEditingRespRole("");
    setEditingRespPhone("");
  };

  const handleUpdateResp = async (id: string) => {
    if (!editingRespName.trim()) return;

    try {
      setLoading(true);
      await updateResponsible(id, editingRespName, editingRespRole, editingRespPhone);
      showNotification("Dados cadastrais atualizados!");
      setEditingRespId(null);
      await loadData();
      onMutationTrigger();
    } catch (err: any) {
      showNotification(err.message, true);
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // DELETION TRIGGERS WITH SAFE UI DIALOG
  // ==========================================

  const triggerKeyDeletion = (key: Key) => {
    setConfirmDeleteTarget({
      type: "key",
      id: key.id,
      name: key.name
    });
  };

  const triggerResponsibleDeletion = (resp: Responsible) => {
    setConfirmDeleteTarget({
      type: "responsible",
      id: resp.id,
      name: resp.name
    });
  };

  const triggerDatabaseReset = () => {
    setConfirmDeleteTarget({
      type: "db-reset",
      id: "all",
      name: "Restaurar Banco de Dados para Configuração de Fábrica"
    });
  };

  const handleConfirmDeletion = async () => {
    if (!confirmDeleteTarget) return;

    try {
      setLoading(true);
      const { type, id, name } = confirmDeleteTarget;

      if (type === "key") {
        await deleteKey(id);
        showNotification(`Chave '${name}' excluída do sistema.`);
      } else if (type === "responsible") {
        await deleteResponsible(id);
        showNotification(`Cadastro de '${name}' removido.`);
      } else if (type === "db-reset") {
        await resetDatabase();
        showNotification("Banco de dados restaurado aos padrões de fábrica!");
      }

      setConfirmDeleteTarget(null);
      await loadData();
      onMutationTrigger();
    } catch (err: any) {
      showNotification(err.message, true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">

      {/* Floating Status alerts */}
      {success && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl flex items-center justify-between text-xs sm:text-sm font-semibold">
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span>{success}</span>
          </div>
          <button onClick={() => setSuccess(null)} className="text-emerald-500 hover:text-emerald-700">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 px-4 py-3 rounded-xl flex items-center justify-between text-xs sm:text-sm font-semibold animate-shake">
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-rose-500"></span>
            <span>{error}</span>
          </div>
          <button onClick={() => setError(null)} className="text-rose-500 hover:text-rose-700">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Primary Inner Segment Toggles */}
      <div id="admin-segment-nav" className="flex border-b border-slate-200 pb-px">
        <button
          id="btn-admin-tab-keys"
          onClick={() => {
            setActiveSubTab("keys");
            setError(null);
          }}
          className={`flex-1 sm:flex-initial px-6 py-3 font-bold text-xs sm:text-sm tracking-wide transition-colors duration-150 border-b-2 flex items-center justify-center space-x-2 ${
            activeSubTab === "keys"
              ? "border-[#A81313] text-[#A81313]"
              : "border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300"
          }`}
        >
          <Lock className="w-4 h-4" />
          <span>Salas & Chaves</span>
        </button>
        
        <button
          id="btn-admin-tab-responsibles"
          onClick={() => {
            setActiveSubTab("responsibles");
            setError(null);
          }}
          className={`flex-1 sm:flex-initial px-6 py-3 font-bold text-xs sm:text-sm tracking-wide transition-colors duration-150 border-b-2 flex items-center justify-center space-x-2 ${
            activeSubTab === "responsibles"
              ? "border-[#A81313] text-[#A81313]"
              : "border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300"
          }`}
        >
          <UserPlus className="w-4 h-4" />
          <span>Colaboradores</span>
        </button>
      </div>

      {loading && keys.length === 0 ? (
        <div className="py-20 text-center">
          <RefreshCw className="w-7 h-7 animate-spin mx-auto text-[#A81313] mb-2" />
          <span className="text-sm text-slate-500 justify-center">Buscando lista para modificações...</span>
        </div>
      ) : activeSubTab === "keys" ? (
        
        /* 1. GERENCIAR CHAVES PANEL */
        <div id="admin-keys-section" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Add Room Key Form Card */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm h-fit space-y-4">
            <div>
              <h3 className="font-bold text-slate-800 text-base">Novo Espaço / Sala</h3>
              <p className="text-xs text-slate-500 mt-0.5">Adicione chaves que podem ser retiradas.</p>
            </div>
            
            <form onSubmit={handleCreateKey} className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Nome do Espaço</label>
                <input
                  id="admin-new-key-input"
                  type="text"
                  required
                  placeholder="Ex: Laboratório de Robótica"
                  value={newKeyName}
                  onChange={(e) => setNewKeyName(e.target.value)}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-[#A81313] focus:outline-none"
                />
              </div>

              <button
                id="btn-submit-new-key"
                type="submit"
                disabled={loading}
                className="w-full bg-[#A81313] hover:bg-[#800F0F] text-white py-3 px-4 rounded-xl font-bold text-xs sm:text-sm transition-colors flex items-center justify-center space-x-2 disabled:opacity-50"
              >
                <Plus className="w-4 h-4" />
                <span>Salvar Nova Chave</span>
              </button>
            </form>
          </div>

          {/* Existing Keys Interactive List */}
          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-slate-100 flex justify-between items-center bg-[#FDFDFD]">
              <div>
                <h3 className="font-bold text-slate-800 text-sm sm:text-base">Lista Geral de Espaços ({keys.length})</h3>
                <p className="text-xs text-slate-400">Verifique status, edite ou remova chaves permanentemente.</p>
              </div>
            </div>

            <div className="divide-y divide-slate-100">
              {keys.map((key) => {
                const isEditing = editingKeyId === key.id;
                return (
                  <div key={key.id} className="p-4 flex items-center justify-between transition-colors hover:bg-slate-50/50">
                    
                    {/* Key Info or editing field */}
                    <div className="flex-1 mr-4">
                      {isEditing ? (
                        <div className="flex items-center space-x-2">
                          <input
                            id={`editing-key-input-${key.id}`}
                            type="text"
                            value={editingKeyName}
                            onChange={(e) => setEditingKeyName(e.target.value)}
                            className="bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-xs sm:text-sm focus:ring-1 focus:ring-[#A81313] focus:outline-none w-full max-w-sm"
                          />
                          <button
                            id={`btn-save-key-edit-${key.id}`}
                            onClick={() => handleUpdateKey(key.id)}
                            className="p-2 bg-emerald-50 text-emerald-700 rounded-lg hover:bg-emerald-100 border border-emerald-200 transition-colors"
                            title="Salvar alterações"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                          <button
                            id={`btn-cancel-key-edit-${key.id}`}
                            onClick={cancelEditKey}
                            className="p-2 bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200 transition-colors"
                            title="Cancelar"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center space-x-3">
                          <span className={`p-2 rounded-lg ${key.isAvailable ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-600"}`}>
                            <Lock className="w-4 h-4" />
                          </span>
                          <div>
                            <span className="font-bold text-slate-800 text-sm block">{key.name}</span>
                            <span className={`text-[10px] uppercase tracking-wider font-semibold ${key.isAvailable ? "text-emerald-600" : "text-rose-500"}`}>
                              {key.isAvailable ? "● Disponível para retirada" : `● em uso com ${key.currentResponsibleName}`}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Controls */}
                    {!isEditing && (
                      <div className="flex items-center space-x-1 flex-shrink-0">
                        <button
                          id={`btn-edit-key-trigger-${key.id}`}
                          onClick={() => startEditKey(key)}
                          className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
                          title="Melhorar nome da sala"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          id={`btn-delete-key-trigger-${key.id}`}
                          onClick={() => triggerKeyDeletion(key)}
                          className="p-2 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors"
                          title="Excluir chave"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}

              {keys.length === 0 && (
                <p className="p-8 text-center text-slate-400 text-xs">Nenhuma sala castrada no momento.</p>
              )}
            </div>
          </div>

        </div>
      ) : (

        /* 2. GERENCIAR RESPONSIBLES PANEL */
        <div id="admin-responsibles-section" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Add Responsible Form Card */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm h-fit space-y-4">
            <div>
              <h3 className="font-bold text-slate-800 text-base">Novo Colaborador</h3>
              <p className="text-xs text-slate-500 mt-0.5">Cadastre as pessoas autorizadas a retirar chaves.</p>
            </div>

            <form onSubmit={handleCreateResponsible} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Nome Completo</label>
                <input
                  id="admin-new-resp-name"
                  type="text"
                  required
                  placeholder="Ex: Prof. Pedro Santos"
                  value={newRespName}
                  onChange={(e) => setNewRespName(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-[#A81313] focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Cargo / Categoria</label>
                <select
                  id="admin-new-resp-role"
                  value={newRespRole}
                  onChange={(e) => setNewRespRole(e.target.value)}
                  className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-[#A81313] focus:outline-none cursor-pointer"
                >
                  <option value="Professor">Professor(a)</option>
                  <option value="Administrativo">Administrativo</option>
                  <option value="Coordenação">Coordenação</option>
                  <option value="Diretoria">Diretoria</option>
                  <option value="Conservação">Auxiliar de Serviços</option>
                  <option value="Estagiário">Estagiário(a)</option>
                  <option value="Outro">Outro</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Contato de Celular (Opcional)</label>
                <input
                  id="admin-new-resp-phone"
                  type="tel"
                  placeholder="Ex: (85) 99112-0000"
                  value={newRespPhone}
                  onChange={(e) => setNewRespPhone(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-[#A81313] focus:outline-none"
                />
              </div>

              <button
                id="btn-submit-new-resp"
                type="submit"
                disabled={loading}
                className="w-full bg-[#A81313] hover:bg-[#800F0F] text-white py-3 px-4 rounded-xl font-bold text-xs sm:text-sm transition-colors flex items-center justify-center space-x-2 disabled:opacity-50"
              >
                <UserPlus className="w-4 h-4" />
                <span>Salvar Cadastro</span>
              </button>
            </form>
          </div>

          {/* Registered Accounts Interactive List */}
          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-slate-100 flex justify-between items-center bg-[#FDFDFD]">
              <div>
                <h3 className="font-bold text-slate-800 text-sm sm:text-base">Colaboradores ({responsibles.length})</h3>
                <p className="text-xs text-slate-400">Clique para editar cargo, celular ou excluir registro.</p>
              </div>
            </div>

            <div className="divide-y divide-slate-100">
              {responsibles.map((resp) => {
                const isEditing = editingRespId === resp.id;
                return (
                  <div key={resp.id} className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between whitespace-nowrap gap-3 hover:bg-slate-50/50 transition-colors">
                    
                    {isEditing ? (
                      /* Editing form overlay state */
                      <div className="flex-1 space-y-3 sm:space-y-0 sm:flex sm:items-center sm:space-x-3 w-full">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 flex-1">
                          <input
                            id={`editing-resp-name-${resp.id}`}
                            type="text"
                            placeholder="Nome..."
                            value={editingRespName}
                            onChange={(e) => setEditingRespName(e.target.value)}
                            className="bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-[#A81313] focus:outline-none"
                          />
                          <select
                            id={`editing-resp-role-${resp.id}`}
                            value={editingRespRole}
                            onChange={(e) => setEditingRespRole(e.target.value)}
                            className="bg-white border border-slate-300 rounded-lg px-2 py-1.5 text-xs focus:ring-1 focus:ring-[#A81313] focus:outline-none"
                          >
                            <option value="Professor">Professor(a)</option>
                            <option value="Administrativo">Administrativo</option>
                            <option value="Coordenação">Coordenação</option>
                            <option value="Diretoria">Diretoria</option>
                            <option value="Conservação">Auxiliar de Serviços</option>
                            <option value="Outro">Outro</option>
                          </select>
                          <input
                            id={`editing-resp-phone-${resp.id}`}
                            type="tel"
                            placeholder="Telefone..."
                            value={editingRespPhone}
                            onChange={(e) => setEditingRespPhone(e.target.value)}
                            className="bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-[#A81313] focus:outline-none"
                          />
                        </div>
                        
                        <div className="flex items-center space-x-1.5">
                          <button
                            id={`btn-save-resp-edit-${resp.id}`}
                            onClick={() => handleUpdateResp(resp.id)}
                            className="p-2 bg-emerald-50 text-emerald-700 rounded-lg hover:bg-emerald-100 border border-emerald-250 border-emerald-200 transition-colors"
                          >
                            <Check className="w-4.5 h-4.5" />
                          </button>
                          <button
                            id={`btn-cancel-resp-edit-${resp.id}`}
                            onClick={cancelEditResp}
                            className="p-2 bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200 transition-colors"
                          >
                            <X className="w-4.5 h-4.5" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      /* Display State */
                      <>
                        <div className="flex items-center space-x-3 min-w-0">
                          <div className="p-2.5 rounded-xl bg-slate-50 text-slate-600 flex-shrink-0">
                            <Briefcase className="w-4.5 h-4.5 text-slate-500" />
                          </div>
                          <div className="min-w-0">
                            <span className="font-bold text-slate-800 text-sm block truncate">{resp.name}</span>
                            <div className="flex items-center space-x-3 text-xs text-slate-500 mt-0.5">
                              <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded-lg text-[10px] font-semibold">{resp.role || "Professor"}</span>
                              {resp.phone && (
                                <span className="flex items-center space-x-1 text-slate-400">
                                  <Phone className="w-3 h-3" />
                                  <span>{resp.phone}</span>
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center space-x-1 justify-end">
                          <button
                            id={`btn-edit-resp-trigger-${resp.id}`}
                            onClick={() => startEditResp(resp)}
                            className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            id={`btn-delete-resp-trigger-${resp.id}`}
                            onClick={() => triggerResponsibleDeletion(resp)}
                            className="p-2 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                );
              })}

              {responsibles.length === 0 && (
                <p className="p-8 text-center text-slate-400 text-xs">Nenhum colaborador cadastrado ainda.</p>
              )}
            </div>
          </div>

        </div>
      )}

      {/* Dangerous Diagnostic: Reset DB Pattern */}
      <div className="bg-amber-50/50 border border-amber-200 p-5 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mt-8">
        <div className="space-y-1">
          <h4 className="font-bold text-amber-900 text-xs sm:text-sm flex items-center space-x-1.5">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            <span>Ferramentas de Sistema</span>
          </h4>
          <p className="text-xs text-amber-800 max-w-2xl leading-normal">
            Precisa redefinir os dados padrão? Isso apagará todas as chaves criadas recentemente, 
            histórico de movimentações e carregará novamente os 8 espaços originais sugeridos do Colégio Antares.
          </p>
        </div>
        <button
          id="btn-trigger-factory-reset"
          onClick={triggerDatabaseReset}
          className="bg-amber-100 hover:bg-amber-200/80 active:bg-amber-200 border border-amber-300 text-amber-900 px-4 py-2.5 rounded-xl font-bold text-xs whitespace-nowrap transition-colors"
        >
          Limpar e Restaurar Originais
        </button>
      </div>

      {/* ==========================================
          🚨 SAFE DELETION CONFIRMATION DIALOG MODAL
         ========================================== */}
      {confirmDeleteTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="absolute inset-0" onClick={() => setConfirmDeleteTarget(null)}></div>
          
          <div id="delete-confirmation-container" className="bg-white rounded-2xl shadow-xl w-full max-w-md z-10 overflow-hidden transform transition-all animate-in zoom-in-95">
            
            <div className="bg-rose-700 text-white p-5 flex items-center space-x-3">
              <AlertTriangle className="w-6 h-6 text-amber-300" />
              <h3 className="font-bold text-base sm:text-lg">Ação de Alta Segurança</h3>
            </div>

            <div className="p-5 space-y-3 text-slate-600">
              <p className="text-sm font-medium leading-relaxed">
                Você tem certeza que deseja prosseguir com este comando?
              </p>
              
              <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl">
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Alvo de Operação:</span>
                <span className="text-sm font-bold text-slate-800 break-words">{confirmDeleteTarget.name}</span>
              </div>

              <p className="text-xs text-slate-400">
                Esta ação é irreversível e influenciará no banco de dados. Os logs de movimentação de chaves existentes 
                permanecerão como marcadores de referência histórica.
              </p>
            </div>

            {/* Actions Footer */}
            <div className="bg-slate-50 px-5 py-4 flex space-x-3 justify-end border-t border-slate-100">
              <button
                id="btn-delete-cancel"
                onClick={() => setConfirmDeleteTarget(null)}
                className="px-4 py-2.5 border border-slate-200 text-slate-700 rounded-xl font-bold text-xs sm:text-sm hover:bg-white transition-colors"
              >
                Voltar
              </button>
              <button
                id="btn-delete-confirm"
                onClick={handleConfirmDeletion}
                className="px-5 py-2.5 bg-rose-700 hover:bg-rose-800 text-white rounded-xl font-bold text-xs sm:text-sm transition-colors shadow-sm"
              >
                Confirmar e Excluir
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
