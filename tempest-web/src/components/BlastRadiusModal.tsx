import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore, sendPrompt } from '../store';
import { Zap, X, Search, ShieldAlert, Play } from 'lucide-react';

export function BlastRadiusModal() {
  const { isBlastRadiusOpen, targetBlastSymbol, setBlastRadiusOpen } = useStore();
  const [symbol, setSymbol] = useState(targetBlastSymbol || '');
  const [prevTarget, setPrevTarget] = useState(targetBlastSymbol);

  if (targetBlastSymbol !== prevTarget) {
    setPrevTarget(targetBlastSymbol);
    setSymbol(targetBlastSymbol || '');
  }

  if (!isBlastRadiusOpen) return null;

  const handleAnalyze = (targetSymbol?: string) => {
    const query = targetSymbol || symbol;
    if (!query.trim()) return;
    sendPrompt(`/blast-radius ${query.trim()}`);
    setBlastRadiusOpen(false);
  };

  const handleRunTests = () => {
    if (!symbol.trim()) return;
    sendPrompt(`cargo test ${symbol.trim()}`);
    setBlastRadiusOpen(false);
  };

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md"
        onClick={() => setBlastRadiusOpen(false)}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-xl glass-panel border border-amber-500/40 rounded-2xl shadow-[0_0_50px_rgba(245,158,11,0.2)] overflow-hidden flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-white/5">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/40">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold tracking-tight text-white flex items-center gap-2">
                  AST Blast-Radius Impact Inspector
                </h2>
                <p className="text-xs text-muted-foreground">
                  Compute structural dependencies, direct callers, and risk score
                </p>
              </div>
            </div>
            <button
              onClick={() => setBlastRadiusOpen(false)}
              className="p-1.5 rounded-lg text-muted-foreground hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body Content */}
          <div className="p-6 flex flex-col gap-5 text-sm">
            <div>
              <label className="block text-xs font-medium text-white/80 mb-2">
                Target Function / Struct / Trait Symbol
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-muted-foreground absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={symbol}
                    onChange={(e) => setSymbol(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAnalyze()}
                    placeholder="e.g. CreateModelTool, House::update, compact_history"
                    className="w-full bg-black/40 border border-white/10 rounded-xl pl-10 pr-3.5 py-2.5 text-white placeholder:text-white/30 focus:outline-none focus:border-amber-500/60 font-mono text-xs"
                    autoFocus
                  />
                </div>
                <button
                  onClick={() => handleAnalyze()}
                  className="px-4 py-2.5 bg-amber-500/20 border border-amber-500/40 text-amber-300 rounded-xl text-xs font-semibold hover:bg-amber-500/30 transition-colors"
                >
                  Analyze
                </button>
              </div>
            </div>

            {/* Quick Suggestion Chips */}
            <div>
              <label className="block text-[11px] font-medium text-muted-foreground mb-1.5">
                Suggested Workspace Symbols
              </label>
              <div className="flex flex-wrap gap-2">
                {['CreateModelTool', 'BlastRadiusTool', 'Agent::new', 'compact_history'].map(
                  (s) => (
                    <button
                      key={s}
                      onClick={() => {
                        setSymbol(s);
                        handleAnalyze(s);
                      }}
                      className="px-2.5 py-1 bg-white/5 border border-white/10 rounded-lg text-xs font-mono text-white/70 hover:text-white hover:bg-white/10 transition-colors"
                    >
                      {s}
                    </button>
                  )
                )}
              </div>
            </div>

            {/* Feature Description Card */}
            <div className="bg-black/30 border border-white/10 rounded-xl p-4 flex items-start gap-3 text-xs text-white/70">
              <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-white mb-1">How Blast-Radius Analysis Works</p>
                <p className="leading-relaxed">
                  Tempest AI performs tree-sitter AST parsing across all workspace files to
                  calculate reference counts, identify caller call-sites, assign a risk score, and
                  generate recommended verification commands.
                </p>
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-between px-6 py-4 border-t border-white/10 bg-white/5">
            <button
              onClick={handleRunTests}
              className="px-3.5 py-2 bg-white/5 border border-white/10 rounded-xl text-xs font-semibold text-white/80 hover:text-white hover:bg-white/10 transition-colors flex items-center gap-1.5"
            >
              <Play className="w-3.5 h-3.5 text-accent" />
              Run Targeted Tests
            </button>
            <div className="flex gap-2">
              <button
                onClick={() => setBlastRadiusOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-muted-foreground hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleAnalyze()}
                className="px-5 py-2 bg-gradient-to-r from-amber-500 to-orange-600 rounded-xl text-xs font-semibold text-black shadow-lg shadow-amber-500/20 hover:opacity-90 transition-all font-semibold"
              >
                Inspect Blast Radius
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
