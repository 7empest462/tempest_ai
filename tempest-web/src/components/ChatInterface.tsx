import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore, sendPrompt } from '../store';
import { Send, Square, Zap, Cpu, ShieldCheck, Terminal, RotateCcw, Sparkles, Wrench } from 'lucide-react';

const SLASH_COMMANDS = [
  {
    cmd: '/blast-radius',
    desc: 'Analyze AST structural dependencies & risk score',
    icon: '💥',
  },
  {
    cmd: '/create-model',
    desc: 'Spawn custom Ollama model with LoRA & RAG',
    icon: '🎛️',
  },
  {
    cmd: '/safemode',
    desc: 'Toggle explicit approval diff previews',
    icon: '🛡️',
  },
  {
    cmd: '/undo',
    desc: 'Revert modified files to pre-turn checkpoint',
    icon: '↩️',
  },
  {
    cmd: '/compact',
    desc: 'Summarize context history to free memory',
    icon: '🧹',
  },
  {
    cmd: '/switch',
    desc: 'Switch active backend model',
    icon: '⚡',
  },
];

export function ChatInterface() {
  const {
    messages,
    isStreaming,
    streamAccumulator,
    reasoningAccumulator,
    currentToolResults,
    agentPhase,
    setModelBuilderOpen,
    setBlastRadiusOpen,
  } = useStore();

  const [input, setInput] = useState('');
  const [showSlashMenu, setShowSlashMenu] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
    }
  }, [
    messages,
    isStreaming,
    streamAccumulator,
    reasoningAccumulator,
    currentToolResults,
    agentPhase,
  ]);

  const handleInputChange = (val: string) => {
    setInput(val);
    setShowSlashMenu(val.startsWith('/'));
  };

  const handleSend = () => {
    if (!input.trim() || isStreaming) return;
    sendPrompt(input);
    setInput('');
    setShowSlashMenu(false);
  };

  const handleStop = () => {
    // @ts-ignore
    if (window.sendNexus) {
      // @ts-ignore
      window.sendNexus('StopStream', {});
    }
    useStore.getState().commitStream();
  };

  const selectSlashCommand = (cmd: string) => {
    setInput(`${cmd} `);
    setShowSlashMenu(false);
  };

  return (
    <div className="flex flex-col h-full w-full relative">
      {/* Scrollable Chat Transcript */}
      <div ref={scrollContainerRef} className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
        <AnimatePresence>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`max-w-[85%] p-4 rounded-xl text-sm leading-relaxed ${
                msg.role === 'system'
                  ? 'bg-accent/10 border border-accent/20 font-mono self-start'
                  : msg.role === 'ai'
                    ? 'bg-white/5 border border-white/10 self-start'
                    : 'bg-[rgba(112,0,255,0.2)] border border-[rgba(112,0,255,0.4)] self-end'
              }`}
            >
              {msg.role === 'system' && <span className="mr-2">⚡</span>}
              {msg.reasoning && (
                <details className="text-xs text-muted-foreground border-l-2 border-accent/50 pl-2 mb-2">
                  <summary className="cursor-pointer font-semibold select-none hover:text-white transition-colors">
                    Thought Process
                  </summary>
                  <div className="mt-1 font-mono whitespace-pre-wrap opacity-70">
                    {msg.reasoning}
                  </div>
                </details>
              )}
              {msg.tools && msg.tools.length > 0 && (
                <div className="flex flex-col gap-2 mb-2">
                  {msg.tools.map((t, idx) => (
                    <details key={idx} className="bg-black/20 border border-white/5 rounded block">
                      <summary className="text-xs cursor-pointer select-none py-1 px-2 text-purple-400 font-semibold hover:bg-white/5 transition-colors">
                        🔧 Tool: {t.name} {t.success ? '✅' : '❌'}
                      </summary>
                      <div className="p-2 border-t border-white/5 text-[10px] font-mono">
                        {t.args && (
                          <div className="mb-1">
                            <strong className="text-muted-foreground">Input:</strong>
                            <pre className="whitespace-pre-wrap text-white/70 overflow-x-auto">
                              {t.args}
                            </pre>
                          </div>
                        )}
                        {t.output && (
                          <div>
                            <strong className="text-muted-foreground">Output:</strong>
                            <pre className="whitespace-pre-wrap text-white/70 overflow-x-auto max-h-40">
                              {t.output}
                            </pre>
                          </div>
                        )}
                      </div>
                    </details>
                  ))}
                </div>
              )}
              {msg.content && <div className="whitespace-pre-wrap">{msg.content}</div>}
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Real-time Streaming & Reasoning Indicators */}
        {isStreaming &&
          (reasoningAccumulator || streamAccumulator || currentToolResults.length > 0) && (
            <div className="max-w-[85%] p-4 rounded-xl text-sm leading-relaxed bg-white/5 border border-white/10 self-start flex flex-col gap-2">
              {reasoningAccumulator && (
                <details
                  open
                  className="text-xs text-muted-foreground border-l-2 border-accent/50 pl-2 mb-1"
                >
                  <summary className="cursor-pointer font-semibold select-none hover:text-white transition-colors">
                    Thinking Process
                  </summary>
                  <div className="mt-1 font-mono whitespace-pre-wrap opacity-70">
                    {reasoningAccumulator}
                  </div>
                </details>
              )}
              {currentToolResults.length > 0 && (
                <div className="flex flex-col gap-2 mb-1">
                  {currentToolResults.map((t, idx) => (
                    <details
                      key={idx}
                      open
                      className="bg-black/20 border border-white/5 rounded block"
                    >
                      <summary className="text-xs cursor-pointer select-none py-1 px-2 text-purple-400 font-semibold hover:bg-white/5 transition-colors">
                        🔧 Tool: {t.name} {t.success ? '✅' : '❌'}
                      </summary>
                      <div className="p-2 border-t border-white/5 text-[10px] font-mono">
                        {t.args && (
                          <div className="mb-1">
                            <strong className="text-muted-foreground">Input:</strong>
                            <pre className="whitespace-pre-wrap text-white/70 overflow-x-auto">
                              {t.args}
                            </pre>
                          </div>
                        )}
                        {t.output && (
                          <div>
                            <strong className="text-muted-foreground">Output:</strong>
                            <pre className="whitespace-pre-wrap text-white/70 overflow-x-auto max-h-40">
                              {t.output}
                            </pre>
                          </div>
                        )}
                      </div>
                    </details>
                  ))}
                </div>
              )}
              {streamAccumulator && <div className="whitespace-pre-wrap">{streamAccumulator}</div>}
            </div>
          )}
        {agentPhase === 'Compacting' && (
          <div className="max-w-[85%] p-4 rounded-xl text-sm leading-relaxed bg-white/5 border border-white/10 self-start flex items-center gap-3">
            <span className="animate-spin text-base">🌪️</span>
            <span className="text-purple-400 font-mono font-bold animate-pulse">
              agent is compacting history. Please wait one moment.
            </span>
          </div>
        )}
      </div>

      {/* Floating Slash Command Autocomplete Menu */}
      <AnimatePresence>
        {showSlashMenu && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute bottom-24 left-4 right-4 z-50 glass-panel border border-accent/40 rounded-xl p-2 shadow-2xl bg-black/80 backdrop-blur-md max-h-56 overflow-y-auto"
          >
            <div className="text-[10px] font-mono uppercase text-muted-foreground px-2 py-1 flex items-center gap-1.5 border-b border-white/10 mb-1">
              <Terminal className="w-3 h-3 text-accent" />
              Slash Commands
            </div>
            {SLASH_COMMANDS.filter((c) => c.cmd.startsWith(input.trim())).map((c) => (
              <button
                key={c.cmd}
                onClick={() => selectSlashCommand(c.cmd)}
                className="w-full text-left px-3 py-2 rounded-lg hover:bg-accent/20 flex items-center justify-between text-xs transition-colors group"
              >
                <div className="flex items-center gap-2 font-mono text-white group-hover:text-accent">
                  <span>{c.icon}</span>
                  <span className="font-bold">{c.cmd}</span>
                </div>
                <span className="text-[11px] text-muted-foreground">{c.desc}</span>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer Controls & Quick Action Chips */}
      <div className="p-4 bg-black/20 border-t border-border/50 flex flex-col gap-2.5">
        {/* Quick Action Chips Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs no-scrollbar">
          <button
            onClick={() => setBlastRadiusOpen(true)}
            className="px-2.5 py-1 bg-amber-500/10 border border-amber-500/30 rounded-lg text-amber-300 hover:bg-amber-500/20 transition-all flex items-center gap-1.5 font-medium shrink-0 cursor-pointer"
            title="Analyze AST structural blast radius"
          >
            <Zap className="w-3.5 h-3.5" />
            💥 Blast Radius
          </button>
          <button
            onClick={() => setModelBuilderOpen(true)}
            className="px-2.5 py-1 bg-purple-500/10 border border-purple-500/30 rounded-lg text-purple-300 hover:bg-purple-500/20 transition-all flex items-center gap-1.5 font-medium shrink-0 cursor-pointer"
            title="Open Model Studio"
          >
            <Cpu className="w-3.5 h-3.5" />
            🎛️ Model Studio
          </button>
          <button
            onClick={() => sendPrompt('/safemode')}
            className="px-2.5 py-1 bg-accent/10 border border-accent/30 rounded-lg text-accent-light hover:bg-accent/20 transition-all flex items-center gap-1.5 font-medium shrink-0 cursor-pointer"
            title="Toggle Safe Mode Approval"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            🛡️ Safe Mode
          </button>
          <button
            onClick={() => sendPrompt('/undo')}
            className="px-2.5 py-1 bg-blue-500/10 border border-blue-500/30 rounded-lg text-blue-300 hover:bg-blue-500/20 transition-all flex items-center gap-1.5 font-medium shrink-0 cursor-pointer"
            title="Revert modified files to pre-turn checkpoint"
          >
            <RotateCcw className="w-3.5 h-3.5 text-blue-400" />
            ↩️ Undo
          </button>
          <button
            onClick={() => sendPrompt('/compact')}
            className="px-2.5 py-1 bg-emerald-500/10 border border-emerald-500/30 rounded-lg text-emerald-300 hover:bg-emerald-500/20 transition-all flex items-center gap-1.5 font-medium shrink-0 cursor-pointer"
            title="Compact history to reduce token pressure"
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            🧹 Compact
          </button>
          <button
            onClick={() => sendPrompt('Run cargo check to verify current project compilation')}
            className="px-2.5 py-1 bg-rose-500/10 border border-rose-500/30 rounded-lg text-rose-300 hover:bg-rose-500/20 transition-all flex items-center gap-1.5 font-medium shrink-0 cursor-pointer"
            title="Run cargo check build verification"
          >
            <Wrench className="w-3.5 h-3.5 text-rose-400" />
            ⚡ Build Check
          </button>
        </div>

        {/* Text Input Row */}
        <div className="flex gap-3">
          <input
            value={input}
            onChange={(e) => handleInputChange(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            className="flex-1 bg-white/5 border border-border/50 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-accent transition-colors shadow-inner text-white placeholder-muted-foreground font-sans"
            placeholder="Enter objective or type '/' for commands..."
            disabled={isStreaming}
          />
          <button
            onClick={isStreaming ? handleStop : handleSend}
            disabled={!isStreaming && !input}
            className={`font-bold px-6 py-3 rounded-lg flex items-center justify-center transition-all shadow-lg hover:-translate-y-0.5 active:translate-y-0 ${
              isStreaming
                ? 'bg-destructive hover:bg-destructive/90 text-white'
                : 'bg-accent hover:bg-accent/90 text-background'
            }`}
          >
            {isStreaming ? <Square size={18} className="fill-current" /> : <Send size={18} />}
          </button>
        </div>
      </div>
    </div>
  );
}
