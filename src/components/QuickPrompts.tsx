import React from 'react';
import { Target, Brain, Code2, ShieldAlert, Sparkles, HeartHandshake } from 'lucide-react';

interface QuickPromptsProps {
  onSelectPrompt: (promptText: string) => void;
  disabled?: boolean;
}

export const QuickPrompts: React.FC<QuickPromptsProps> = ({ onSelectPrompt, disabled }) => {
  const prompts = [
    {
      label: 'Papo Reto RJ',
      icon: HeartHandshake,
      text: 'Fala meu irmão, me dá uma visão sincera e leal de parceiro sobre essa situação:',
    },
    {
      label: 'Núcleo Vivo',
      icon: Sparkles,
      text: 'Acione o Núcleo de Raciocínio Vivo (Pipeline Ativo) e me entregue a decisão determinística para:',
    },
    {
      label: 'Código Limpo',
      icon: Code2,
      text: 'Escreva um código limpo e direto sem enrolação para:',
    },
    {
      label: 'Plano 1, 2, 3',
      icon: Target,
      text: 'Monte um plano estratégico 1, 2, 3 acionável agora para:',
    },
    {
      label: 'Blindagem',
      icon: ShieldAlert,
      text: 'Como blindar o foco e eliminar distrações para vencer:',
    },
    {
      label: 'Jung / Freud',
      icon: Brain,
      text: 'Analise com Jung/Freud direto e cru a seguinte situação:',
    },
  ];

  return (
    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 text-[11px] w-full">
      {prompts.map((p, i) => {
        const Icon = p.icon;
        return (
          <button
            key={i}
            disabled={disabled}
            onClick={() => onSelectPrompt(p.text)}
            className="flex items-center gap-1 px-2.5 py-1 rounded-full border border-cyan-500/30 bg-[#071529]/80 hover:bg-sky-500/20 hover:border-[#00e5ff] text-sky-100 transition-colors whitespace-nowrap shrink-0 disabled:opacity-40 cursor-pointer"
          >
            <Icon className="w-3 h-3 text-[#38bdf8]" />
            <span>{p.label}</span>
          </button>
        );
      })}
    </div>
  );
};
