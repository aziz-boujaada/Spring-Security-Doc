import React, { useState } from 'react';
import {
  BookOpen,
  AlertTriangle,
  Cpu,
  ShieldCheck,
  ExternalLink,
  CheckCircle2,
} from 'lucide-react';
import { ConceptGuide } from '../../types/academy';

interface ConceptPedagogyPanelProps {
  guide: ConceptGuide;
}

type GuideTab = 'overview' | 'mechanics' | 'practices' | 'references';

export const ConceptPedagogyPanel: React.FC<ConceptPedagogyPanelProps> = ({ guide }) => {
  const [activeTab, setActiveTab] = useState<GuideTab>('overview');

  return (
    <div className="rounded-xl border border-slate-200 dark:border-[#232936] bg-white dark:bg-[#12151C] overflow-hidden">
      {/* Structured 7-step pedagogy strip + interactive tab selector */}
      <div className="px-4 py-2.5 border-b border-slate-200 dark:border-[#232936] bg-slate-50/70 dark:bg-[#0E1117] flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#0B0D11] border border-slate-200 dark:border-[#232936]">
          {(
            [
              { id: 'overview', label: '1. Definition & Probleme', icon: BookOpen },
              { id: 'mechanics', label: '2. Fonctionnement interne', icon: Cpu },
              { id: 'practices', label: '3. Bonnes pratiques (SS6)', icon: ShieldCheck },
              { id: 'references', label: `References (${guide.references.length})`, icon: ExternalLink },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-white dark:bg-[#1B202B] text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5 text-[#528E2B] dark:text-[#6DB33F] shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <a
          href="#validation-quiz"
          className="text-[11px] font-mono text-slate-500 dark:text-slate-400 hover:text-[#528E2B] dark:hover:text-[#6DB33F] transition-colors whitespace-nowrap"
        >
          Parcours : Definition · Simulation · Java · Validation →
        </a>
      </div>

      {/* Tab Panel Body */}
      <div className="p-4 sm:p-5">
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-lg border border-slate-200 dark:border-[#232936] bg-slate-50/70 dark:bg-[#0B0D11] p-3.5 space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#528E2B] dark:text-[#6DB33F]">
                <BookOpen className="w-3.5 h-3.5 shrink-0" />
                <span>Definition</span>
              </div>
              <p className="text-xs sm:text-[13px] text-slate-700 dark:text-slate-200 leading-relaxed">
                {guide.definition}
              </p>
            </div>

            <div className="rounded-lg border border-amber-500/30 bg-amber-50/50 dark:bg-amber-950/15 p-3.5 space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                <span>Probleme resolu</span>
              </div>
              <p className="text-xs sm:text-[13px] text-slate-700 dark:text-slate-200 leading-relaxed">
                {guide.problem}
              </p>
            </div>
          </div>
        )}

        {activeTab === 'mechanics' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {guide.internalMechanics.map((step, idx) => (
              <div
                key={idx}
                className="rounded-lg border border-slate-200 dark:border-[#232936] bg-slate-50/70 dark:bg-[#0B0D11] p-3 flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-200 leading-relaxed"
              >
                <span className="font-mono font-semibold text-[#528E2B] dark:text-[#6DB33F] shrink-0">
                  0{idx + 1}
                </span>
                <span>{step}</span>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'practices' && (
          <div className="space-y-2">
            {guide.bestPractices.map((item, idx) => (
              <div
                key={idx}
                className="rounded-lg border border-slate-200 dark:border-[#232936] bg-slate-50/70 dark:bg-[#0B0D11] px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-200 leading-relaxed"
              >
                <CheckCircle2 className="w-4 h-4 text-[#6DB33F] shrink-0 mt-0.5" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'references' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {guide.references.map((ref) => (
              <a
                key={ref.url}
                href={ref.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group rounded-lg border border-slate-200 dark:border-[#232936] bg-slate-50/70 dark:bg-[#0B0D11] p-3.5 space-y-1.5 hover:border-[#6DB33F] transition-colors flex flex-col justify-between"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold text-[#528E2B] dark:text-[#6DB33F]">
                      {ref.source}
                    </span>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#6DB33F] shrink-0" />
                  </div>
                  <div className="text-xs font-semibold text-slate-900 dark:text-white leading-snug">
                    {ref.title}
                  </div>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  {ref.note}
                </p>
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
