import { useState, useEffect } from "react";
import { Movement, Key } from "../types";
import { getMovements, getKeys } from "../services/keyControlService";
import { 
  History, 
  Search, 
  Calendar, 
  CheckCircle, 
  AlertCircle, 
  Tag, 
  Trash2,
  Download,
  Filter,
  X 
} from "lucide-react";

interface HistoryLogProps {
  mutationCounter: number;
}

export default function HistoryLog({ mutationCounter }: HistoryLogProps) {
  const [movements, setMovements] = useState<Movement[]>([]);
  const [keysList, setKeysList] = useState<Key[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filtering States
  const [searchName, setSearchName] = useState("");
  const [selectedKeyId, setSelectedKeyId] = useState("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "returned">("all");
  const [dateRangeFilter, setDateRangeFilter] = useState<"all" | "today" | "yesterday" | "week">("all");

  const loadMovementsData = async () => {
    try {
      setLoading(true);
      const [fetchedMovs, fetchedKeys] = await Promise.all([
        getMovements(),
        getKeys()
      ]);
      setMovements(fetchedMovs);
      setKeysList(fetchedKeys);
    } catch (err) {
      console.error("Erro ao carregar histórico: ", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMovementsData();
  }, [mutationCounter]);

  // Handle formatters
  const formatDateTime = (isoString?: string) => {
    if (!isoString) return "-";
    const date = new Date(isoString);
    
    const formattedDate = date.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric"
    });

    const formattedTime = date.toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit"
    });

    return `${formattedDate} às ${formattedTime}`;
  };

  /**
   * Calculates the elapsed time between withdrawal and return, or current elapsed time
   */
  const calculateDuration = (withdrawnAtStr: string, returnedAtStr?: string) => {
    const start = new Date(withdrawnAtStr).getTime();
    const end = returnedAtStr ? new Date(returnedAtStr).getTime() : Date.now();
    const diffMs = end - start;
    
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMins / 60);
    const remainingMins = diffMins % 60;

    if (diffMins < 1) return "Menos de 1 min";
    if (diffHours < 1) return `${diffMins} min`;
    return `${diffHours}h ${remainingMins}min`;
  };

  // Filter application helper
  const filteredMovements = movements.filter((mov) => {
    // 1. Search text by responsible name
    const matchName = mov.responsibleName.toLowerCase().includes(searchName.toLowerCase()) || 
                      mov.keyName.toLowerCase().includes(searchName.toLowerCase());

    // 2. Filter by selected room/key ID
    const matchKey = selectedKeyId === "all" || mov.keyId === selectedKeyId;

    // 3. Filter by Return status
    const matchStatus = 
      statusFilter === "all" ||
      (statusFilter === "active" && !mov.returnedAt) ||
      (statusFilter === "returned" && !!mov.returnedAt);

    // 4. Quick Date Filter
    if (dateRangeFilter === "all") {
      return matchName && matchKey && matchStatus;
    }

    const movDate = new Date(mov.withdrawnAt);
    const today = new Date();
    
    // Set hours to 0 to compare purely day bounds
    today.setHours(0, 0, 0, 0);

    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const sevenDaysAgo = new Date(today);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const recordTime = movDate.getTime();

    if (dateRangeFilter === "today") {
      return matchName && matchKey && matchStatus && recordTime >= today.getTime();
    }
    if (dateRangeFilter === "yesterday") {
      return matchName && matchKey && matchStatus && 
             recordTime >= yesterday.getTime() && recordTime < today.getTime();
    }
    if (dateRangeFilter === "week") {
      return matchName && matchKey && matchStatus && recordTime >= sevenDaysAgo.getTime();
    }

    return matchName && matchKey && matchStatus;
  });

  return (
    <div className="space-y-6">
      
      {/* Search and Advanced Filters Area */}
      <div id="history-filters-card" className="bg-white border border-slate-200/80 rounded-2xl p-4 md:p-6 shadow-sm space-y-4">
        
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500/90 flex items-center space-x-2">
            <Filter className="w-4 h-4 text-[#A81313]" />
            <span>Filtros do Histórico</span>
          </h3>
          <button
            onClick={() => {
              setSearchName("");
              setSelectedKeyId("all");
              setStatusFilter("all");
              setDateRangeFilter("all");
            }}
            className="text-xs text-[#A81313] hover:text-[#800F0F] font-bold"
          >
            Limpar todos os filtros
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          
          {/* Filter A: Search Keyword */}
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Palavra-chave
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                <Search className="w-4 h-4" />
              </span>
              <input
                id="history-search-responsible"
                type="text"
                placeholder="Nome ou sala..."
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl text-xs sm:text-sm focus:ring-2 focus:ring-[#A81313] focus:outline-none"
              />
            </div>
          </div>

          {/* Filter B: Key Selection */}
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Filtrar por Sala
            </label>
            <select
              id="history-filter-key"
              value={selectedKeyId}
              onChange={(e) => setSelectedKeyId(e.target.value)}
              className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm focus:ring-2 focus:ring-[#A81313] focus:outline-none cursor-pointer"
            >
              <option value="all">Todas as salas ({keysList.length})</option>
              {keysList.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.name}
                </option>
              ))}
            </select>
          </div>

          {/* Filter C: Status Check */}
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Status Devolução
            </label>
            <select
              id="history-filter-status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm focus:ring-2 focus:ring-[#A81313] focus:outline-none cursor-pointer"
            >
              <option value="all">Todos as ações</option>
              <option value="active">🔴 Ativo (Mão do Responsável)</option>
              <option value="returned">🟢 Devolvido</option>
            </select>
          </div>

          {/* Filter D: Quick Dates */}
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Período
            </label>
            <select
              id="history-filter-period"
              value={dateRangeFilter}
              onChange={(e) => setDateRangeFilter(e.target.value as any)}
              className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm focus:ring-2 focus:ring-[#A81313] focus:outline-none cursor-pointer"
            >
              <option value="all">Todo o histórico</option>
              <option value="today">Hoje (Últimas 24h)</option>
              <option value="yesterday">Ontem</option>
              <option value="week">Últimos 7 dias</option>
            </select>
          </div>

        </div>
      </div>

      {loading ? (
        <div className="py-20 text-center text-slate-400">
          <History className="w-8 h-8 mx-auto animate-spin mb-3 text-[#A81313]" />
          <span>Carregando logs do armazenamento...</span>
        </div>
      ) : filteredMovements.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl py-16 px-4 text-center">
          <History className="w-12 h-12 text-slate-200 mx-auto mb-3" />
          <p className="text-slate-600 font-medium text-sm">Nenhum registro de movimentação encontrado.</p>
          <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">
            Não existem movimentações salvas com os filtros selecionados no momento.
          </p>
        </div>
      ) : (
        <div id="log-list-container">
          
          {/* DESKTOP TABLE VIEW - Hidden on small mobile screens */}
          <div className="hidden sm:block overflow-hidden bg-white border border-slate-200 rounded-2xl shadow-sm">
            <table className="min-w-full divide-y divide-slate-200 text-left text-xs sm:text-sm">
              <thead className="bg-[#A81313] text-white">
                <tr>
                  <th scope="col" className="px-5 py-4 font-bold tracking-wider">Sala / Chave</th>
                  <th scope="col" className="px-5 py-4 font-bold tracking-wider">Responsável</th>
                  <th scope="col" className="px-5 py-4 font-bold tracking-wider">Retirado em</th>
                  <th scope="col" className="px-5 py-4 font-bold tracking-wider">Devolvido em</th>
                  <th scope="col" className="px-5 py-4 font-bold tracking-wider">Duração total</th>
                  <th scope="col" className="px-5 py-4 font-bold tracking-wider text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {filteredMovements.map((mov) => {
                  const isActive = !mov.returnedAt;
                  return (
                    <tr key={mov.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-5 py-4 whitespace-nowrap">
                        <div className="flex items-center space-x-2">
                          <span className={`p-1.5 rounded-lg ${isActive ? "bg-rose-50 text-rose-600" : "bg-emerald-50 text-emerald-600"}`}>
                            <Tag className="w-3.5 h-3.5" />
                          </span>
                          <span className="font-bold text-slate-800">{mov.keyName}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap font-medium text-slate-700">
                        {mov.responsibleName}
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap text-slate-500">
                        {formatDateTime(mov.withdrawnAt)}
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap text-slate-500 font-medium">
                        {mov.returnedAt ? (
                          <span className="text-slate-600">{formatDateTime(mov.returnedAt)}</span>
                        ) : (
                          <span className="text-rose-500 font-semibold italic">Não devolvido</span>
                        )}
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap text-slate-500">
                        {calculateDuration(mov.withdrawnAt, mov.returnedAt)}
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap text-center">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                          isActive 
                            ? "bg-rose-50 text-rose-700 border border-rose-100" 
                            : "bg-emerald-50 text-emerald-700 border border-emerald-100/55"
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${isActive ? "bg-rose-500" : "bg-emerald-500"}`}></span>
                          {isActive ? "Em Aberto" : "Finalizado"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* MOBILE CARD VIEW - High performance touch layout */}
          <div className="sm:hidden space-y-3">
            {filteredMovements.map((mov) => {
              const isActive = !mov.returnedAt;
              return (
                <div 
                  key={mov.id}
                  className={`bg-white border p-4 rounded-xl space-y-2.5 shadow-sm ${
                    isActive ? "border-rose-100/85 bg-[#FFFDFD]" : "border-slate-100"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Sala de Chave</span>
                      <span className="text-sm font-bold text-slate-800 block">{mov.keyName}</span>
                    </div>
                    
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold ${
                      isActive 
                        ? "bg-rose-50 text-rose-700 border border-rose-100" 
                        : "bg-emerald-50 text-emerald-700 border border-emerald-100"
                    }`}>
                      {isActive ? "🔴 Pendente" : "🟢 Devolvido"}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs pt-1.5 border-t border-slate-100/70">
                    <div>
                      <span className="text-slate-400 block pb-0.5">Responsável</span>
                      <span className="font-semibold text-slate-700 block truncate">{mov.responsibleName}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block pb-0.5">Tempo</span>
                      <span className="font-medium text-slate-600 block">
                        {calculateDuration(mov.withdrawnAt, mov.returnedAt)}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1 text-[11px] pt-1.5 border-t border-dashed border-slate-100/80">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Retirado:</span>
                      <span className="font-medium text-slate-600">{formatDateTime(mov.withdrawnAt)}</span>
                    </div>
                    {mov.returnedAt && (
                      <div className="flex justify-between">
                        <span className="text-slate-400">Devolvido:</span>
                        <span className="font-medium text-slate-600">{formatDateTime(mov.returnedAt)}</span>
                      </div>
                    )}
                  </div>

                </div>
              );
            })}
          </div>

        </div>
      )}

    </div>
  );
}
