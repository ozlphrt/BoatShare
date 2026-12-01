'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { Sliders, X, RotateCcw, Copy, Check, Minimize2, Maximize2 } from 'lucide-react';

interface DebugThemePanelProps {
  theme: 'dark' | 'light';
}

interface ColorToken {
  varName: string;
  label: string;
  group: 'Background' | 'Cards' | 'Text' | 'Buttons' | 'Status';
  type?: 'color' | 'range';
}

const COLOR_TOKENS: ColorToken[] = [
  // Background
  { varName: '--background', label: 'Page Background', group: 'Background' },
  { varName: '--chart-opacity', label: 'Chart Overlay Opacity', group: 'Background', type: 'range' },

  // Cards
  { varName: '--helm-panel-top', label: 'Card Gradient Top', group: 'Cards' },
  { varName: '--helm-panel-mid', label: 'Card Gradient Mid', group: 'Cards' },
  { varName: '--helm-panel-bot', label: 'Card Gradient Bottom', group: 'Cards' },
  { varName: '--helm-panel-border', label: 'Card Border', group: 'Cards' },
  { varName: '--surface-card', label: 'Modal / Surface Card', group: 'Cards' },
  { varName: '--card-border', label: 'Inner Divider Border', group: 'Cards' },

  // Text
  { varName: '--foreground', label: 'Primary Text', group: 'Text' },
  { varName: '--text-muted', label: 'Muted / Label Text', group: 'Text' },

  // Buttons
  { varName: '--helm-gold-top', label: 'Gold Button Top', group: 'Buttons' },
  { varName: '--helm-gold-mid', label: 'Gold Button Mid', group: 'Buttons' },
  { varName: '--helm-gold-bot', label: 'Gold Button Bottom', group: 'Buttons' },
  { varName: '--helm-slate-top', label: 'Slate Button Top', group: 'Buttons' },
  { varName: '--helm-slate-bot', label: 'Slate Button Bottom', group: 'Buttons' },

  // Status
  { varName: '--status-green', label: 'Status Green / OK', group: 'Status' },
  { varName: '--status-yellow', label: 'Status Yellow', group: 'Status' },
  { varName: '--status-orange', label: 'Status Orange / Fuel', group: 'Status' },
  { varName: '--status-red', label: 'Status Red / Due', group: 'Status' },
];

const GROUPS: ColorToken['group'][] = ['Background', 'Cards', 'Text', 'Buttons', 'Status'];

function normalizeHex(val: string): string {
  const trimmed = val.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed;
  if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
    return `#${trimmed[1]}${trimmed[1]}${trimmed[2]}${trimmed[2]}${trimmed[3]}${trimmed[3]}`;
  }
  return '#000000';
}

export function DebugThemePanel({ theme }: DebugThemePanelProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [values, setValues] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);

  const storageKey = `myboys_debug_palette_${theme}`;

  const readComputedTokens = useCallback(() => {
    const computed = getComputedStyle(document.documentElement);
    const next: Record<string, string> = {};
    for (const token of COLOR_TOKENS) {
      const raw = computed.getPropertyValue(token.varName).trim();
      next[token.varName] = token.type === 'range' ? raw || '1' : normalizeHex(raw);
    }
    return next;
  }, []);

  // Load saved overrides for current theme & apply
  useEffect(() => {
    // Clear previous inline overrides first so theme CSS defaults apply cleanly
    for (const token of COLOR_TOKENS) {
      document.documentElement.style.removeProperty(token.varName);
    }

    try {
      const savedRaw = localStorage.getItem(storageKey);
      if (savedRaw) {
        const saved = JSON.parse(savedRaw) as Record<string, string>;
        for (const [k, v] of Object.entries(saved)) {
          document.documentElement.style.setProperty(k, v);
        }
      }
    } catch {
      // Ignore storage errors
    }

    // Read resolved values after styles settle
    const id = requestAnimationFrame(() => {
      setValues(readComputedTokens());
    });
    return () => cancelAnimationFrame(id);
  }, [theme, storageKey, readComputedTokens]);

  // Global keyboard shortcut: Ctrl + Shift + Alt + D
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.altKey && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        setIsOpen((prev) => {
          const next = !prev;
          if (next) {
            setValues(readComputedTokens());
            setIsMinimized(false);
          }
          return next;
        });
      } else if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, readComputedTokens]);

  const handleTokenChange = (varName: string, newValue: string) => {
    document.documentElement.style.setProperty(varName, newValue);
    setValues((prev) => {
      const updated = { ...prev, [varName]: newValue };
      try {
        localStorage.setItem(storageKey, JSON.stringify(updated));
      } catch {
        // Ignore storage errors
      }
      return updated;
    });
  };

  const handleReset = () => {
    for (const token of COLOR_TOKENS) {
      document.documentElement.style.removeProperty(token.varName);
    }
    try {
      localStorage.removeItem(storageKey);
    } catch {
      // Ignore storage errors
    }
    requestAnimationFrame(() => {
      setValues(readComputedTokens());
    });
  };

  const handleCopyCss = async () => {
    const lines = COLOR_TOKENS.map(
      (t) => `  ${t.varName}: ${values[t.varName] ?? ''};`
    ).join('\n');
    const block = `/* ${theme.toUpperCase()} THEME PALETTE */\n{\n${lines}\n}`;
    try {
      await navigator.clipboard.writeText(block);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed bottom-20 right-3 sm:right-5 z-50 w-[320px] sm:w-[350px] max-w-[calc(100vw-24px)] helm-panel rounded-2xl shadow-2xl overflow-hidden text-[var(--foreground)] select-none"
      role="dialog"
      aria-label="Theme Color Debug Panel"
    >
      {/* Header */}
      <div className="px-3.5 py-2.5 border-b border-[var(--card-border)] bg-black/25 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Sliders className="w-4 h-4 text-amber-400 shrink-0" />
          <span className="text-xs font-black uppercase tracking-wider truncate">
            Color Debug
          </span>
          <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-400 border border-amber-500/30">
            {theme}
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setIsMinimized((m) => !m)}
            className="p-1.5 rounded-lg hover:bg-white/10 text-[var(--text-muted)] hover:text-[var(--foreground)] transition-colors cursor-pointer"
            title={isMinimized ? 'Expand' : 'Minimize'}
            aria-label={isMinimized ? 'Expand debug panel' : 'Minimize debug panel'}
          >
            {isMinimized ? <Maximize2 className="w-3.5 h-3.5" /> : <Minimize2 className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="p-1.5 rounded-lg hover:bg-white/10 text-[var(--text-muted)] hover:text-rose-400 transition-colors cursor-pointer"
            title="Close (Esc)"
            aria-label="Close debug panel"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {!isMinimized && (
        <>
          {/* Scrollable Color Pickers */}
          <div className="max-h-[55vh] overflow-y-auto p-3.5 space-y-4">
            {GROUPS.map((group) => {
              const groupTokens = COLOR_TOKENS.filter((t) => t.group === group);
              return (
                <div key={group} className="space-y-2">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-amber-500 border-b border-[var(--card-border)] pb-1">
                    {group}
                  </h4>
                  <div className="space-y-2">
                    {groupTokens.map((token) => {
                      const val = values[token.varName] ?? (token.type === 'range' ? '1' : '#000000');
                      return (
                        <div
                          key={token.varName}
                          className="flex items-center justify-between gap-2 text-xs"
                        >
                          <div className="min-w-0">
                            <div className="font-bold text-[var(--foreground)] truncate">
                              {token.label}
                            </div>
                            <div className="text-[10px] font-mono text-[var(--text-muted)] truncate">
                              {token.varName}
                            </div>
                          </div>

                          {token.type === 'range' ? (
                            <div className="flex items-center gap-2 shrink-0">
                              <input
                                type="range"
                                min="0"
                                max="1"
                                step="0.05"
                                value={val}
                                onChange={(e) => handleTokenChange(token.varName, e.target.value)}
                                className="w-20 accent-amber-500 cursor-pointer"
                              />
                              <span className="w-8 text-right font-mono text-[11px] font-bold">
                                {Number(val).toFixed(2)}
                              </span>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1.5 shrink-0">
                              <input
                                type="color"
                                value={normalizeHex(val)}
                                onChange={(e) => handleTokenChange(token.varName, e.target.value)}
                                className="w-7 h-7 rounded-md border border-[var(--card-border)] bg-transparent cursor-pointer p-0"
                                aria-label={`Pick color for ${token.label}`}
                              />
                              <input
                                type="text"
                                value={val}
                                onChange={(e) => handleTokenChange(token.varName, e.target.value)}
                                className="w-[72px] h-7 px-1.5 rounded-md bg-[var(--input-bg)] border border-[var(--input-border)] text-[11px] font-mono font-bold text-[var(--foreground)] focus:outline-none focus:border-amber-500"
                                aria-label={`Hex value for ${token.label}`}
                              />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Footer Actions */}
          <div className="px-3.5 py-2.5 border-t border-[var(--card-border)] bg-black/20 flex items-center gap-2">
            <button
              type="button"
              onClick={handleReset}
              className="helm-btn-slate flex-1 h-9 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
            <button
              type="button"
              onClick={handleCopyCss}
              className="helm-btn-gold flex-1 h-9 rounded-xl text-[#05080e] text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied!' : 'Copy CSS'}</span>
            </button>
          </div>
        </>
      )}
    </div>
  );
}
