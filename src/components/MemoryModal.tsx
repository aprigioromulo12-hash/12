import React, { useRef, useState } from 'react';
import { X, HardDrive, Download, Upload, Trash2 } from 'lucide-react';
import { MemoryEntry } from '../types/noct.ts';
import { formatMemoryExport, parseImportedMemory } from '../utils/noctEngine.ts';

interface MemoryModalProps {
  isOpen: boolean;
  memory: MemoryEntry[];
  onClose: () => void;
  onImportMemory: (entries: MemoryEntry[]) => void;
  onDeleteEntry: (id: string) => void;
  onClearAll: () => void;
}

export const MemoryModal: React.FC<MemoryModalProps> = ({
  isOpen,
  memory,
  onClose,
  onImportMemory,
  onDeleteEntry,
  onClearAll,
}) => {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleExport = (scope: 'full' | 'context30') => {
    const json = formatMemoryExport(memory, scope);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `noct_v12_memoria_${scope}_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg(
      scope === 'full'
        ? `Exportado backup completo (${memory.length} registros).`
        : `Exportados últimos ${Math.min(memory.length, 30)} registros de contexto.`
    );
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = parseImportedMemory(String(reader.result || ''));
        onImportMemory(imported);
        setStatusMsg(`Importados ${imported.length} registros para a Memória Viva.`);
      } catch (err) {
        setStatusMsg(err instanceof Error ? err.message : 'Erro ao importar arquivo JSON.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div
      className="fixed inset-0 bg-black/85 z-[9000] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mem-modal-title"
    >
      <div className="bg-[#0d131a] border border-[#00ff66] rounded-[4px] w-full max-w-[620px] h-[82vh] flex flex-col shadow-2xl">
        <div className="px-4 py-3 border-b border-[#1a2c22] flex justify-between items-center text-[#00ff66]">
          <h3 id="mem-modal-title" className="font-bold text-sm flex items-center gap-2">
            <HardDrive className="w-4 h-4" />
            <span>MEMÓRIA VIVA ({memory.length}/500)</span>
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar memória viva"
            className="text-[#e0f8e9] hover:text-[#00ff66] p-1 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-4 py-2.5 border-b border-[#1a2c22] flex gap-1.5 flex-wrap items-center">
          <button
            type="button"
            onClick={() => handleExport('full')}
            className="px-2.5 py-1.5 text-[11px] bg-[#131d27] hover:bg-[#192634] text-[#e0f8e9] border border-[#1a2c22] rounded-[3px] flex items-center gap-1 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#00ff66]" />
            <span>EXPORTAR TUDO</span>
          </button>

          <button
            type="button"
            onClick={() => handleExport('context30')}
            className="px-2.5 py-1.5 text-[11px] bg-[#131d27] hover:bg-[#192634] text-[#e0f8e9] border border-[#1a2c22] rounded-[3px] flex items-center gap-1 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#ffaa00]" />
            <span>EXPORTAR (ÚLTIMOS 30)</span>
          </button>

          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="px-2.5 py-1.5 text-[11px] bg-[#131d27] hover:bg-[#192634] text-[#e0f8e9] border border-[#1a2c22] rounded-[3px] flex items-center gap-1 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 text-[#00ff66]" />
            <span>IMPORTAR</span>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".json"
            className="hidden"
            onChange={handleImportFile}
            aria-label="Importar JSON de memória viva"
          />

          {!confirmClear ? (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="px-2.5 py-1.5 text-[11px] bg-[#ff007f] hover:bg-[#d6006b] text-white font-bold rounded-[3px] ml-auto flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>LIMPAR TUDO</span>
            </button>
          ) : (
            <div className="ml-auto flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  onClearAll();
                  setConfirmClear(false);
                  setStatusMsg('Memória Viva limpa.');
                }}
                className="px-2.5 py-1.5 text-[11px] bg-[#ff007f] text-white font-bold rounded-[3px] cursor-pointer"
              >
                CONFIRMAR
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="px-2.5 py-1.5 text-[11px] bg-[#131d27] text-[#e0f8e9] border border-[#1a2c22] rounded-[3px] cursor-pointer"
              >
                CANCELAR
              </button>
            </div>
          )}
        </div>

        {statusMsg && (
          <div className="px-4 py-1.5 bg-[#070a0e] border-b border-[#1a2c22] text-[11px] text-[#00ff66]">
            {statusMsg}
          </div>
        )}

        <div className="p-4 overflow-y-auto flex-1 flex flex-col gap-2 text-[12px]">
          {memory.length === 0 ? (
            <div className="m-auto text-center text-[#7da58d]">
              Nenhuma memória gravada ainda.
            </div>
          ) : (
            [...memory].reverse().map((item) => (
              <div
                key={item.id}
                className="p-2.5 rounded-[3px] bg-[#070a0e] border border-[#1a2c22] flex flex-col gap-1"
              >
                <div className="flex items-center justify-between text-[10px]">
                  <span
                    className="font-bold"
                    style={{
                      color: item.role === 'faixa' ? 'var(--magenta)' : 'var(--green)',
                    }}
                  >
                    {item.role === 'faixa' ? 'FAIXA' : 'NOCT'} • {item.data}
                    {item.model ? ` [${item.model}]` : ''}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeleteEntry(item.id)}
                    aria-label="Apagar registro de memória"
                    className="text-[#7da58d] hover:text-[#ff007f] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-[#e0f8e9] whitespace-pre-wrap break-words text-[12px]">
                  {item.text}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
