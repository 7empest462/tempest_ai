import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore, sendPrompt } from '../store';
import { Cpu, X, Sparkles, Plus, Trash2, Sliders, FileText } from 'lucide-react';

export function ModelBuilderModal() {
  const { isModelBuilderOpen, setModelBuilderOpen, fileItems, activeFile } = useStore();

  const [name, setName] = useState('tempest-rust-expert:8b');
  const [baseModel, setBaseModel] = useState('lfm2.5:8b');
  const [systemPrompt, setSystemPrompt] = useState(
    'You are a specialized Rust systems engineer. Write robust, memory-safe code.'
  );
  const [adapter, setAdapter] = useState('');
  const [isAdapterPickerOpen, setIsAdapterPickerOpen] = useState(false);
  const [ragInput, setRagInput] = useState('');
  const [ragFiles, setRagFiles] = useState<string[]>(['AGENTS.md']);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [numCtx, setNumCtx] = useState(32768);
  const [temperature, setTemperature] = useState(0.1);

  if (!isModelBuilderOpen) return null;

  // Candidate GGUF LoRA adapter paths on system
  const candidateAdapters = [
    '/Volumes/Corsair_Lab/Home/.lmstudio/leliuga/all-MiniLM-L12-v2-GGUF/all-MiniLM-L12-v2.F16.gguf',
    '/Volumes/Corsair_Lab/Home/.lmstudio/lmstudio-community/gemma-4-12B-it-QAT-GGUF/gemma-4-12B-it-QAT-Q4_0.gguf',
    '/Volumes/Corsair_Lab/Home/.lmstudio/lmstudio-community/Qwen3.5-9B-GGUF/Qwen3.5-9B-Q6_K.gguf',
    './adapters/security_auditor.gguf',
    './adapters/coder_lora.gguf',
    './adapters/rust_expert.gguf',
  ];

  const filteredAdapters = candidateAdapters.filter((ad) =>
    ad.toLowerCase().includes(adapter.trim().toLowerCase())
  );

  // Build candidate project files list
  const candidateFiles = Array.from(
    new Set([
      'AGENTS.md',
      'MANUAL.md',
      'config.toml',
      'Cargo.toml',
      'src/main.rs',
      'src/agent.rs',
      'src/tools/create_model.rs',
      'src/tools/blast_radius.rs',
      ...(activeFile?.name ? [activeFile.name] : []),
      ...(fileItems ? fileItems.filter((f) => !f.is_dir).map((f) => f.name) : []),
    ])
  ).filter((file) => !ragFiles.includes(file));

  const filteredSuggestions = candidateFiles.filter((file) =>
    file.toLowerCase().includes(ragInput.trim().toLowerCase())
  );

  const handleAddRagFile = (specificFile?: string) => {
    const fileToAdd = (specificFile || ragInput).trim();
    if (fileToAdd) {
      if (!ragFiles.includes(fileToAdd)) {
        setRagFiles([...ragFiles, fileToAdd]);
      }
      setRagInput('');
      setIsPickerOpen(false);
    } else {
      // Toggle file browser picker if input is empty
      setIsPickerOpen(!isPickerOpen);
    }
  };

  const handleRemoveRagFile = (fileToRemove: string) => {
    setRagFiles(ragFiles.filter((f) => f !== fileToRemove));
  };

  const handleBuild = () => {
    if (!name.trim() || !baseModel.trim()) return;

    let cmd = `/create-model ${name.trim()} ${baseModel.trim()} "${systemPrompt.replace(/"/g, '\\"')}"`;

    if (adapter.trim()) {
      cmd += ` --adapter ${adapter.trim()}`;
    }

    ragFiles.forEach((file) => {
      cmd += ` --rag ${file}`;
    });

    if (numCtx !== 32768) {
      cmd += ` --num_ctx ${numCtx}`;
    }

    if (temperature !== 0.1) {
      cmd += ` --temp ${temperature}`;
    }

    sendPrompt(cmd);
    setModelBuilderOpen(false);
  };

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md"
        onClick={() => setModelBuilderOpen(false)}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-2xl glass-panel border border-accent/40 rounded-2xl shadow-[0_0_50px_rgba(112,0,255,0.3)] overflow-hidden flex flex-col max-h-[90vh]"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-white/5">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-accent/20 text-accent border border-accent/40">
                <Cpu className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold tracking-tight text-white flex items-center gap-2">
                  Custom Ollama Model Studio
                  <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-accent/30 text-accent-light border border-accent/40">
                    Pro
                  </span>
                </h2>
                <p className="text-xs text-muted-foreground">
                  Build fine-tuned local LLMs with LoRA adapters, pre-baked RAG, and custom params
                </p>
              </div>
            </div>
            <button
              onClick={() => setModelBuilderOpen(false)}
              className="p-1.5 rounded-lg text-muted-foreground hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Form Content */}
          <div className="p-6 overflow-y-auto flex flex-col gap-5 text-sm">
            {/* Model Name & Base Model */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-white/80 mb-1.5">
                  New Model Tag / Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. tempest-rust-expert:8b"
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-3.5 py-2.5 text-white placeholder:text-white/30 focus:outline-none focus:border-accent/60 font-mono text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-white/80 mb-1.5">
                  Base Model Inheritance
                </label>
                <select
                  value={baseModel}
                  onChange={(e) => setBaseModel(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-accent/60 font-mono text-xs"
                >
                  <option value="lfm2.5:8b">lfm2.5:8b (Liquid AI - High tool call accuracy)</option>
                  <option value="qwen2.5-coder:7b">qwen2.5-coder:7b (Coding specialist)</option>
                  <option value="deepseek-r1:8b">deepseek-r1:8b (Reasoning model)</option>
                  <option value="llama3.2:1b">llama3.2:1b (Fast, lightweight)</option>
                  <option value="mistral:7b">mistral:7b (General purpose)</option>
                  <option value="codellama:7b">codellama:7b (Code completion)</option>
                </select>
              </div>
            </div>

            {/* System Prompt Persona */}
            <div>
              <label className="block text-xs font-medium text-white/80 mb-1.5">
                System Prompt Persona & Rules
              </label>
              <textarea
                rows={3}
                value={systemPrompt}
                onChange={(e) => setSystemPrompt(e.target.value)}
                placeholder="Define persona, domain rules, syntax constraints..."
                className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-white placeholder:text-white/30 focus:outline-none focus:border-accent/60 font-mono text-xs leading-relaxed"
              />
            </div>

            {/* LoRA Adapter Path */}
            <div className="relative">
              <label className="block text-xs font-medium text-white/80 mb-1.5 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5 text-accent" />
                  LoRA Adapter (.gguf path)
                </span>
                <span className="text-[10px] text-muted-foreground">Optional GGUF Delta Weights</span>
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={adapter}
                  onChange={(e) => {
                    setAdapter(e.target.value);
                    if (!isAdapterPickerOpen) setIsAdapterPickerOpen(true);
                  }}
                  onFocus={() => setIsAdapterPickerOpen(true)}
                  placeholder="./adapters/security_auditor.gguf or click Browse..."
                  className="flex-1 bg-black/40 border border-white/10 rounded-xl px-3.5 py-2.5 text-white placeholder:text-white/30 focus:outline-none focus:border-accent/60 font-mono text-xs"
                />
                <button
                  type="button"
                  onClick={() => setIsAdapterPickerOpen(!isAdapterPickerOpen)}
                  className="px-3.5 py-2 bg-accent/20 border border-accent/40 rounded-xl text-accent hover:bg-accent/30 text-xs font-semibold flex items-center gap-1.5 transition-all shadow-md shadow-accent/10"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Browse Adapters
                </button>
              </div>

              {/* Adapter Autocomplete / Picker Dropdown */}
              <AnimatePresence>
                {isAdapterPickerOpen && filteredAdapters.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    className="absolute left-0 right-0 z-50 mt-1 bg-zinc-950/95 border border-accent/40 rounded-xl shadow-2xl backdrop-blur-xl max-h-48 overflow-y-auto p-1.5 flex flex-col gap-1"
                  >
                    <div className="px-2 py-1 text-[10px] uppercase font-mono text-muted-foreground border-b border-white/10 flex justify-between items-center">
                      <span>Available GGUF Adapters & Models</span>
                      <button
                        type="button"
                        onClick={() => setIsAdapterPickerOpen(false)}
                        className="text-white/40 hover:text-white"
                      >
                        ✕
                      </button>
                    </div>
                    {filteredAdapters.map((adPath) => (
                      <button
                        key={adPath}
                        type="button"
                        onClick={() => {
                          setAdapter(adPath);
                          setIsAdapterPickerOpen(false);
                        }}
                        className="w-full text-left px-3 py-2 rounded-lg text-xs font-mono text-white/90 hover:bg-accent/20 hover:text-white flex items-center justify-between transition-colors group"
                      >
                        <span className="truncate flex items-center gap-2 max-w-[85%]">
                          🧠 {adPath}
                        </span>
                        <span className="text-[10px] text-accent opacity-0 group-hover:opacity-100 transition-opacity font-semibold">
                          Select
                        </span>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Pre-baked RAG Files */}
            <div className="relative">
              <label className="block text-xs font-medium text-white/80 mb-1.5 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-accent" />
                  Pre-baked RAG Knowledge Base Files
                </span>
                <span className="text-[10px] text-muted-foreground">Baked into system prompt</span>
              </label>
              <div className="flex gap-2 mb-2">
                <input
                  type="text"
                  value={ragInput}
                  onChange={(e) => {
                    setRagInput(e.target.value);
                    if (!isPickerOpen) setIsPickerOpen(true);
                  }}
                  onFocus={() => setIsPickerOpen(true)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddRagFile();
                    }
                  }}
                  placeholder="Type file path (e.g. AGENTS.md, src/schema.rs) or click Browse..."
                  className="flex-1 bg-black/40 border border-white/10 rounded-xl px-3.5 py-2 text-white placeholder:text-white/30 focus:outline-none focus:border-accent/60 font-mono text-xs"
                />
                <button
                  type="button"
                  onClick={() => handleAddRagFile()}
                  className="px-3.5 py-2 bg-accent/20 border border-accent/40 rounded-xl text-accent hover:bg-accent/30 text-xs font-semibold flex items-center gap-1.5 transition-all shadow-md shadow-accent/10"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {ragInput.trim() ? 'Add File' : 'Browse Files'}
                </button>
              </div>

              {/* File Search Autocomplete Dropdown */}
              <AnimatePresence>
                {isPickerOpen && filteredSuggestions.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    className="absolute left-0 right-0 z-50 mt-1 bg-zinc-950/95 border border-accent/40 rounded-xl shadow-2xl backdrop-blur-xl max-h-48 overflow-y-auto p-1.5 flex flex-col gap-1"
                  >
                    <div className="px-2 py-1 text-[10px] uppercase font-mono text-muted-foreground border-b border-white/10 flex justify-between items-center">
                      <span>Project File Suggestions</span>
                      <button
                        onClick={() => setIsPickerOpen(false)}
                        className="text-white/40 hover:text-white"
                      >
                        ✕
                      </button>
                    </div>
                    {filteredSuggestions.map((file) => (
                      <button
                        key={file}
                        type="button"
                        onClick={() => handleAddRagFile(file)}
                        className="w-full text-left px-3 py-2 rounded-lg text-xs font-mono text-white/90 hover:bg-accent/20 hover:text-white flex items-center justify-between transition-colors group"
                      >
                        <span className="flex items-center gap-2">📄 {file}</span>
                        <span className="text-[10px] text-accent opacity-0 group-hover:opacity-100 transition-opacity font-semibold">
                          + Add
                        </span>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>

              {ragFiles.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {ragFiles.map((file) => (
                    <span
                      key={file}
                      className="px-2.5 py-1 bg-white/5 border border-white/10 rounded-lg text-xs font-mono flex items-center gap-2 text-white/90"
                    >
                      📄 {file}
                      <button
                        type="button"
                        onClick={() => handleRemoveRagFile(file)}
                        className="text-white/40 hover:text-red-400 transition-colors"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Hyperparameters */}
            <div className="bg-black/30 border border-white/10 rounded-xl p-4 flex flex-col gap-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-white/90">
                <Sliders className="w-4 h-4 text-accent" />
                Hyperparameter Fine-Tuning
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-muted-foreground">Context Window (num_ctx)</span>
                    <span className="font-mono text-accent">{numCtx.toLocaleString()} tokens</span>
                  </div>
                  <input
                    type="range"
                    min={4096}
                    max={65536}
                    step={4096}
                    value={numCtx}
                    onChange={(e) => setNumCtx(Number(e.target.value))}
                    className="w-full accent-accent cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-muted-foreground">Temperature</span>
                    <span className="font-mono text-accent">{temperature}</span>
                  </div>
                  <input
                    type="range"
                    min={0.0}
                    max={1.0}
                    step={0.05}
                    value={temperature}
                    onChange={(e) => setTemperature(Number(e.target.value))}
                    className="w-full accent-accent cursor-pointer"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-white/10 bg-white/5">
            <button
              onClick={() => setModelBuilderOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-muted-foreground hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleBuild}
              className="px-5 py-2.5 bg-gradient-to-r from-accent to-purple-600 rounded-xl text-xs font-semibold text-white shadow-lg shadow-accent/30 hover:opacity-90 transition-all flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              Spawn Custom Model
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
