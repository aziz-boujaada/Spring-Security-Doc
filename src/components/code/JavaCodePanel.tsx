import React, { useState } from 'react';
import { Highlight, themes } from 'prism-react-renderer';
import { Check, Copy, Info, Columns2 } from 'lucide-react';
import { useThemeStore } from '../../stores/useThemeStore';

interface AnnotationItem {
  token: string;
  description: string;
}

const SPRING_ANNOTATIONS: AnnotationItem[] = [
  {
    token: '@Configuration',
    description: 'Indique a Spring que cette classe declare des definitions de @Bean dans le conteneur IoC.',
  },
  {
    token: '@EnableWebSecurity',
    description: 'Active la chaine de filtres web Spring Security et expose le bean FilterChainProxy.',
  },
  {
    token: '@Bean SecurityFilterChain',
    description: 'Remplace WebSecurityConfigurerAdapter depuis Spring Security 6. Definit la chaine HTTP.',
  },
  {
    token: 'authorizeHttpRequests',
    description: 'Configure AuthorizationFilter selon la regle first-match-wins sur les requestMatchers.',
  },
  {
    token: 'sessionManagement',
    description: 'SessionCreationPolicy.STATELESS interdit la creation et la lecture de HttpSession.',
  },
  {
    token: 'httpBasic',
    description: 'Active BasicAuthenticationFilter pour decoder le header Authorization: Basic.',
  },
];

interface JavaCodePanelProps {
  code: string;
  fileName?: string;
  highlightLines?: number[];
  compareCode?: string;
  compareTitle?: string;
  mainTitle?: string;
  compact?: boolean;
}

export const JavaCodePanel: React.FC<JavaCodePanelProps> = ({
  code,
  fileName = 'SecurityConfig.java',
  highlightLines = [],
  compareCode,
  compareTitle = 'Spring Security 5 (Obsolete)',
  mainTitle = 'Spring Security 6 (Moderne)',
  compact = false,
}) => {
  const theme = useThemeStore((s) => s.theme);
  const [copied, setCopied] = useState(false);
  const [showCompare, setShowCompare] = useState(false);
  const [selectedAnnotation, setSelectedAnnotation] = useState<AnnotationItem | null>(null);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored
    }
  };

  const detectedAnnotations = SPRING_ANNOTATIONS.filter((a) =>
    code.includes(a.token.replace('@Bean ', ''))
  );

  const prismTheme = theme === 'dark' ? themes.vsDark : themes.github;

  const renderCodeBlock = (source: string, highlights: number[]) => (
    <Highlight theme={prismTheme} code={source.trim()} language="java">
      {({ className, style, tokens, getLineProps, getTokenProps }) => (
        <pre
          className={`${className} overflow-x-auto font-mono text-xs leading-6 py-3 ${compact ? 'max-h-[340px]' : ''}`}
          style={{
            ...style,
            backgroundColor: 'transparent',
            margin: 0,
          }}
        >
          {tokens.map((line, i) => {
            const lineNumber = i + 1;
            const isHighlighted = highlights.includes(lineNumber);
            return (
              <div
                key={lineNumber}
                {...getLineProps({ line })}
                className={`flex px-3 transition-colors duration-150 ${
                  isHighlighted
                    ? 'bg-[#6DB33F]/15 border-r-2 border-[#6DB33F]'
                    : 'hover:bg-slate-100/60 dark:hover:bg-white/[0.03]'
                }`}
              >
                <span
                  className={`select-none w-8 shrink-0 text-right pr-3 tabular-nums ${
                    isHighlighted
                      ? 'text-[#6DB33F] font-semibold'
                      : 'text-slate-400 dark:text-slate-600'
                  }`}
                >
                  {lineNumber}
                </span>
                <span className="whitespace-pre">
                  {line.map((token, key) => (
                    <span key={key} {...getTokenProps({ token })} />
                  ))}
                </span>
              </div>
            );
          })}
        </pre>
      )}
    </Highlight>
  );

  return (
    <div className="rounded-xl border border-slate-200 dark:border-[#232936] bg-white dark:bg-[#0E1117] overflow-hidden">
      {/* IDE Header */}
      <div className="flex items-center justify-between gap-3 px-4 py-2.5 border-b border-slate-200 dark:border-[#232936] bg-slate-50 dark:bg-[#12151C]">
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-mono text-xs font-medium text-slate-800 dark:text-slate-200 truncate">
            {fileName}
          </span>
          <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
            ·
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
            Java 17 / Spring Security 6
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {compareCode && (
            <button
              type="button"
              onClick={() => setShowCompare(!showCompare)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                showCompare
                  ? 'bg-[#6DB33F]/15 text-[#6DB33F]'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/5'
              }`}
            >
              <Columns2 className="w-3.5 h-3.5" />
              <span>Comparer SS5 / SS6</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            aria-label="Copier le code Java"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#6DB33F]" />
                <span className="text-[#6DB33F]">Copie</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copier</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Code Viewport */}
      {showCompare && compareCode ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-[#232936]">
          <div>
            <div className="px-4 py-1.5 text-xs font-medium text-amber-700 dark:text-amber-400 bg-amber-50/70 dark:bg-amber-950/20 border-b border-slate-200 dark:border-[#232936]">
              {compareTitle}
            </div>
            {renderCodeBlock(compareCode, [])}
          </div>
          <div>
            <div className="px-4 py-1.5 text-xs font-medium text-[#528E2B] dark:text-[#6DB33F] bg-[#6DB33F]/10 border-b border-slate-200 dark:border-[#232936]">
              {mainTitle}
            </div>
            {renderCodeBlock(code, highlightLines)}
          </div>
        </div>
      ) : (
        renderCodeBlock(code, highlightLines)
      )}

      {/* Interactive Annotations Bar */}
      {detectedAnnotations.length > 0 && (
        <div className="border-t border-slate-200 dark:border-[#232936] bg-slate-50/70 dark:bg-[#12151C]/70 px-4 py-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 mr-1">
              <Info className="w-3.5 h-3.5" />
              <span>Annotations & methodes :</span>
            </span>
            {detectedAnnotations.map((item) => {
              const active = selectedAnnotation?.token === item.token;
              return (
                <button
                  key={item.token}
                  type="button"
                  onClick={() => setSelectedAnnotation(active ? null : item)}
                  className={`px-2 py-0.5 rounded text-xs font-mono transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#6DB33F] text-slate-950 font-medium'
                      : 'bg-slate-200/80 dark:bg-[#1D2330] text-slate-700 dark:text-slate-300 hover:bg-slate-300/80 dark:hover:bg-[#272F40]'
                  }`}
                >
                  {item.token}
                </button>
              );
            })}
          </div>
          {selectedAnnotation && (
            <p className="mt-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              <span className="font-mono font-semibold text-[#528E2B] dark:text-[#6DB33F]">
                {selectedAnnotation.token}
              </span>{' '}
              — {selectedAnnotation.description}
            </p>
          )}
        </div>
      )}
    </div>
  );
};
