import React, { useState } from 'react';
import {
  X,
  Search,
  Trash2,
  Copy,
  Check,
  Download,
  Bookmark,
  Calendar,
  MessageSquare,
  PenTool,
  Code2,
  Eye,
  Wand2,
} from 'lucide-react';
import { SavedItem, AppMode } from '../types/index.ts';
import { MarkdownRenderer } from './MarkdownRenderer.tsx';

interface HistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: SavedItem[];
  onDeleteItem: (id: string) => void;
  onClearAll: () => void;
}

export const HistoryModal: React.FC<HistoryModalProps> = ({
  isOpen,
  onClose,
  items,
  onDeleteItem,
  onClearAll,
}) => {
  const [search, setSearch] = useState('');
  const [selectedMode, setSelectedMode] = useState<AppMode | 'all'>('all');
  const [activeItem, setActiveItem] = useState<SavedItem | null>(null);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const filteredItems = items.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.content.toLowerCase().includes(search.toLowerCase());
    const matchesMode = selectedMode === 'all' || item.mode === selectedMode;
    return matchesSearch && matchesMode;
  });

  const getModeIcon = (mode: AppMode) => {
    switch (mode) {
      case 'chat':
        return <MessageSquare className="w-3.5 h-3.5 text-indigo-400" />;
      case 'writer':
        return <PenTool className="w-3.5 h-3.5 text-emerald-400" />;
      case 'coder':
        return <Code2 className="w-3.5 h-3.5 text-cyan-400" />;
      case 'vision':
        return <Eye className="w-3.5 h-3.5 text-violet-400" />;
      case 'enhancer':
        return <Wand2 className="w-3.5 h-3.5 text-pink-400" />;
    }
  };

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  };

  const handleExportAll = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(items, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `nexus-ai-historico-${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md">
      <div className="relative w-full max-w-4xl h-[85vh] bg-slate-900 border border-slate-800 rounded-2xl flex flex-col overflow-hidden shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <Bookmark className="w-5 h-5 text-indigo-400" />
            <div>
              <h2 className="text-sm sm:text-base font-bold text-white">
                Biblioteca de Gerações Salvas
              </h2>
              <p className="text-xs text-slate-400">
                {items.length} {items.length === 1 ? 'item salvo' : 'itens salvos'} localmente
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {items.length > 0 && (
              <>
                <button
                  onClick={handleExportAll}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 transition cursor-pointer"
                  title="Exportar tudo como JSON"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Exportar JSON</span>
                </button>
                <button
                  onClick={onClearAll}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 text-xs border border-rose-500/20 transition cursor-pointer"
                  title="Apagar todos os salvos"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Limpar Tudo</span>
                </button>
              </>
            )}
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition cursor-pointer"
              aria-label="Fechar janela de favoritos"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="p-3 bg-slate-950/60 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar nas gerações salvas..."
              className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex items-center gap-1 overflow-x-auto">
            {(['all', 'chat', 'writer', 'coder', 'vision', 'enhancer'] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setSelectedMode(mode)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition cursor-pointer ${
                  selectedMode === mode
                    ? 'bg-indigo-600 text-white font-semibold'
                    : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {mode === 'all' ? 'Todos' : mode}
              </button>
            ))}
          </div>
        </div>

        {/* Body Split: List Left, Preview Right */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-12 overflow-hidden">
          {/* List items */}
          <div className="md:col-span-5 border-r border-slate-800 overflow-y-auto p-2 space-y-2 scrollbar-thin">
            {filteredItems.length === 0 ? (
              <div className="p-8 text-center text-slate-500">
                <Bookmark className="w-8 h-8 mx-auto mb-2 opacity-30" />
                <p className="text-xs">Nenhum item salvo encontrado.</p>
              </div>
            ) : (
              filteredItems.map((item) => (
                <div
                  key={item.id}
                  onClick={() => setActiveItem(item)}
                  className={`p-3 rounded-xl border text-left transition cursor-pointer group ${
                    activeItem?.id === item.id
                      ? 'bg-indigo-950/50 border-indigo-500/60'
                      : 'bg-slate-900/60 border-slate-800/80 hover:border-slate-700 hover:bg-slate-850'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-200 truncate">
                      {getModeIcon(item.mode)}
                      {item.title}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteItem(item.id);
                        if (activeItem?.id === item.id) setActiveItem(null);
                      }}
                      className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-rose-400 transition"
                      title="Excluir este item"
                      aria-label="Excluir este item"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
                    {item.content}
                  </p>
                  <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-slate-800/60 text-[10px] text-slate-500">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {new Date(item.createdAt).toLocaleDateString()}
                    </span>
                    <span className="uppercase font-mono text-[9px] bg-slate-800 px-1.5 py-0.2 rounded text-slate-400">
                      {item.mode}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Item Preview */}
          <div className="md:col-span-7 overflow-y-auto p-4 bg-slate-950/50 scrollbar-thin flex flex-col">
            {activeItem ? (
              <div>
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800">
                  <div className="overflow-hidden">
                    <h3 className="text-sm font-bold text-white truncate">{activeItem.title}</h3>
                    <p className="text-[11px] text-slate-400">Prompt: {activeItem.prompt}</p>
                  </div>
                  <button
                    onClick={() => handleCopy(activeItem.content)}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium transition cursor-pointer shrink-0 ml-2"
                  >
                    {copied ? <Check className="w-3 h-3 text-emerald-300" /> : <Copy className="w-3 h-3" />}
                    <span>{copied ? 'Copiado' : 'Copiar'}</span>
                  </button>
                </div>
                <div className="text-sm text-slate-200">
                  <MarkdownRenderer content={activeItem.content} />
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center text-slate-500 p-8">
                <Bookmark className="w-8 h-8 mb-2 opacity-30" />
                <p className="text-sm">Selecione um item à esquerda para visualizar seus detalhes.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
