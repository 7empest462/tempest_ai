import { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { ChevronRight, FileCode, Folder, Zap, Box, Code, Layers, ChevronDown, File } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../store';

export interface CodeSymbol {
  name: string;
  kind: 'function' | 'struct' | 'class' | 'impl' | 'module' | 'const';
  line: number;
}

interface FileItem {
  name: string;
  is_dir: boolean;
}

interface CodeBreadcrumbsProps {
  filePath: string;
  content: string;
  onJumpToLine?: (line: number) => void;
}

export function CodeBreadcrumbs({ filePath, content, onJumpToLine }: CodeBreadcrumbsProps) {
  const [isOutlineOpen, setIsOutlineOpen] = useState(false);
  const [activeFolderDropdown, setActiveFolderDropdown] = useState<string | null>(null);
  const [folderCache, setFolderCache] = useState<Record<string, { items: FileItem[]; loaded: boolean }>>({});
  const dropdownRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Parse path segments
  const segments = useMemo(() => filePath.split('/').filter(Boolean), [filePath]);
  const fileName = useMemo(() => segments[segments.length - 1] || filePath, [segments, filePath]);

  const normPath = useCallback((p: string) => {
    let cleaned = p.replace(/^\.\//, '').replace(/\/$/, '');
    if (filePath.startsWith('/') && !cleaned.startsWith('/')) {
      cleaned = '/' + cleaned;
    }
    return cleaned;
  }, [filePath]);

  // Listen for folder-items custom event broadcast from useNexusSocket
  useEffect(() => {
    const handleFolderItems = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail && detail.path != null && detail.items) {
        const key = normPath(detail.path);
        setFolderCache((prev) => ({
          ...prev,
          [key]: { items: detail.items, loaded: true },
        }));
      }
    };

    window.addEventListener('folder-items', handleFolderItems);
    return () => window.removeEventListener('folder-items', handleFolderItems);
  }, [normPath]);

  // Extract symbols from file content using useMemo
  const symbols = useMemo(() => {
    if (!content) return [];

    const lines = content.split('\n');
    const extracted: CodeSymbol[] = [];

    lines.forEach((line, idx) => {
      const lineNum = idx + 1;

      // Rust matcher
      const fnRust = line.match(/(?:pub\s+)?(?:async\s+)?fn\s+([a-zA-Z0-9_]+)/);
      const structRust = line.match(/(?:pub\s+)?struct\s+([a-zA-Z0-9_]+)/);
      const implRust = line.match(/impl(?:<[^>]+>)?\s+([a-zA-Z0-9_]+)/);
      const enumRust = line.match(/(?:pub\s+)?enum\s+([a-zA-Z0-9_]+)/);

      // JS/TS matcher
      const fnJs = line.match(/(?:export\s+)?(?:async\s+)?function\s+([a-zA-Z0-9_]+)/);
      const classJs = line.match(/(?:export\s+)?class\s+([a-zA-Z0-9_]+)/);
      const constFnJs = line.match(/(?:export\s+)?const\s+([a-zA-Z0-9_]+)\s*=\s*(?:\([^)]*\)|[a-zA-Z0-9_]+)\s*=>/);

      // Python matcher
      const defPy = line.match(/def\s+([a-zA-Z0-9_]+)\s*\(/);
      const classPy = line.match(/class\s+([a-zA-Z0-9_]+)/);

      if (fnRust) {
        extracted.push({ name: fnRust[1], kind: 'function', line: lineNum });
      } else if (structRust) {
        extracted.push({ name: structRust[1], kind: 'struct', line: lineNum });
      } else if (implRust) {
        extracted.push({ name: `impl ${implRust[1]}`, kind: 'impl', line: lineNum });
      } else if (enumRust) {
        extracted.push({ name: enumRust[1], kind: 'struct', line: lineNum });
      } else if (fnJs) {
        extracted.push({ name: fnJs[1], kind: 'function', line: lineNum });
      } else if (classJs) {
        extracted.push({ name: classJs[1], kind: 'class', line: lineNum });
      } else if (constFnJs) {
        extracted.push({ name: constFnJs[1], kind: 'function', line: lineNum });
      } else if (defPy) {
        extracted.push({ name: defPy[1], kind: 'function', line: lineNum });
      } else if (classPy) {
        extracted.push({ name: classPy[1], kind: 'class', line: lineNum });
      }
    });

    return extracted;
  }, [content]);

  // Click outside to close dropdowns
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOutlineOpen(false);
        setActiveFolderDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getSymbolIcon = (kind: CodeSymbol['kind']) => {
    switch (kind) {
      case 'function':
        return <Zap size={11} className="text-amber-400" />;
      case 'struct':
      case 'class':
        return <Box size={11} className="text-accent" />;
      case 'impl':
        return <Layers size={11} className="text-purple-400" />;
      default:
        return <Code size={11} className="text-emerald-400" />;
    }
  };

  // Toggle folder dropdown & request folder items
  const handleToggleFolder = (folderPath: string) => {
    const normalized = normPath(folderPath);
    if (activeFolderDropdown === normalized) {
      setActiveFolderDropdown(null);
    } else {
      setActiveFolderDropdown(normalized);
      setIsOutlineOpen(false);

      // Check store's current explorer items for instant match
      const storeState = useStore.getState();
      const currentExplorerPath = normPath(storeState.currentPath);
      if (currentExplorerPath === normalized && storeState.fileItems.length > 0) {
        setFolderCache((prev) => ({
          ...prev,
          [normalized]: { items: storeState.fileItems, loaded: true },
        }));
      }

      // @ts-ignore
      if (window.sendNexus) {
        // @ts-ignore
        window.sendNexus('ListFolderItems', { path: normalized });
      }
    }
  };

  // Open file from sister items dropdown
  const handleOpenFile = (fullPath: string) => {
    // @ts-ignore
    if (window.sendNexus) {
      // @ts-ignore
      window.sendNexus('ReadFile', { path: fullPath });
    }
    setActiveFolderDropdown(null);
  };

  return (
    <div
      ref={containerRef}
      className="relative flex items-center gap-1.5 px-3 py-1.5 bg-black/40 border-b border-white/5 text-[11px] font-mono text-muted-foreground select-none z-30 overflow-visible"
    >
      {/* Path Folders with Sister Dropdowns */}
      {segments.map((seg, idx) => {
        const rawFolderPath = segments.slice(0, idx + 1).join('/');
        const folderPath = normPath(rawFolderPath);
        const isDropdownOpen = activeFolderDropdown === folderPath;
        const cacheEntry = folderCache[folderPath] || { items: [], loaded: false };
        const items = cacheEntry.items;

        return (
          <div key={idx} className="relative flex items-center gap-1 shrink-0">
            <button
              onClick={() => handleToggleFolder(folderPath)}
              className={`flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-white/10 hover:text-white transition-all cursor-pointer ${
                isDropdownOpen ? 'bg-accent/20 text-accent font-bold' : ''
              }`}
              title={`View contents of ${folderPath}`}
            >
              <Folder size={12} className="text-accent/70" />
              <span>{seg}</span>
            </button>

            {/* Chevron Arrow Toggle */}
            <button
              onClick={() => handleToggleFolder(folderPath)}
              className="hover:text-accent p-0.5 rounded hover:bg-white/10 transition-all cursor-pointer"
              title={`Show sister files in ${folderPath}`}
            >
              <ChevronRight
                size={11}
                className={`transition-transform duration-200 ${isDropdownOpen ? 'rotate-90 text-accent' : 'opacity-40'}`}
              />
            </button>

            {/* Sister Files & Folders Dropdown */}
            <AnimatePresence>
              {isDropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 5 }}
                  className="absolute left-0 top-full mt-1.5 w-64 glass-panel border border-accent/50 rounded-xl p-2 shadow-[0_10px_30px_rgba(0,0,0,0.9)] bg-slate-950/98 backdrop-blur-md max-h-72 overflow-y-auto z-[1000]"
                >
                  <div className="text-[9px] uppercase font-bold text-muted-foreground px-2 py-1 border-b border-white/10 mb-1 flex justify-between items-center">
                    <span>Directory: {seg}</span>
                    <span className="text-accent font-mono">{items.length} items</span>
                  </div>
                  {!cacheEntry.loaded ? (
                    <div className="p-3 text-center text-xs text-muted-foreground animate-pulse">
                      Loading files...
                    </div>
                  ) : items.length === 0 ? (
                    <div className="p-3 text-center text-xs text-muted-foreground">
                      No files in directory
                    </div>
                  ) : (
                    items.map((item, i) => {
                      const itemPath = `${folderPath}/${item.name}`;
                      return (
                        <button
                          key={i}
                          onClick={() => {
                            if (item.is_dir) {
                              handleToggleFolder(itemPath);
                            } else {
                              handleOpenFile(itemPath);
                            }
                          }}
                          className="w-full text-left px-2 py-1.5 rounded hover:bg-accent/20 flex items-center gap-2 text-xs transition-colors group cursor-pointer"
                        >
                          {item.is_dir ? (
                            <Folder size={12} className="text-accent shrink-0" />
                          ) : (
                            <File size={12} className="text-muted-foreground group-hover:text-white shrink-0" />
                          )}
                          <span className={`truncate ${item.name === fileName ? 'text-accent font-bold' : 'text-white/80 group-hover:text-white'}`}>
                            {item.name}
                          </span>
                        </button>
                      );
                    })
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}

      {/* Active File Name */}
      <div className="flex items-center gap-1.5 font-bold text-white shrink-0 ml-0.5">
        <FileCode size={12} className="text-accent" />
        <span>{fileName}</span>
      </div>

      {/* Symbol Outline Picker Button */}
      {symbols.length > 0 && (
        <div className="relative shrink-0 ml-1" ref={dropdownRef}>
          <button
            onClick={() => {
              setIsOutlineOpen(!isOutlineOpen);
              setActiveFolderDropdown(null);
            }}
            className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-white/5 border border-white/10 hover:border-accent hover:text-accent transition-all text-[10px] cursor-pointer"
            title="Click to view symbol outline & jump to functions"
          >
            {getSymbolIcon(symbols[0].kind)}
            <span className="font-semibold text-white/90">{symbols[0].name}</span>
            <span className="text-[9px] text-muted-foreground">({symbols.length})</span>
            <ChevronDown size={10} className="text-muted-foreground ml-0.5" />
          </button>

          {/* Symbol Outline Dropdown */}
          <AnimatePresence>
            {isOutlineOpen && (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 5 }}
                className="absolute left-0 top-full mt-1.5 w-64 glass-panel border border-accent/40 rounded-xl p-1.5 shadow-2xl bg-slate-950/90 backdrop-blur-md max-h-64 overflow-y-auto z-50"
              >
                <div className="text-[9px] uppercase font-bold text-muted-foreground px-2 py-1 border-b border-white/10 mb-1 flex justify-between items-center">
                  <span>Symbol Outline</span>
                  <span className="text-accent font-mono">{symbols.length} symbols</span>
                </div>
                {symbols.map((sym, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      onJumpToLine?.(sym.line);
                      setIsOutlineOpen(false);
                    }}
                    className="w-full text-left px-2 py-1.5 rounded hover:bg-accent/20 flex items-center justify-between text-xs transition-colors group cursor-pointer"
                  >
                    <div className="flex items-center gap-2 font-mono text-white/90 group-hover:text-accent truncate max-w-[80%]">
                      {getSymbolIcon(sym.kind)}
                      <span className="truncate">{sym.name}</span>
                    </div>
                    <span className="text-[10px] font-mono text-muted-foreground">L{sym.line}</span>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
