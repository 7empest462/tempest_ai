import { useStore } from '../store';
import { TerminalSquare } from 'lucide-react';

export function MonacoSettingsPanel() {
  const settings = useStore((state) => state.monacoSettings);
  const updateMonacoSettings = useStore((state) => state.updateMonacoSettings);

  return (
    <div className="flex flex-col gap-2 mt-4">
      <h4 className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground flex items-center gap-1.5">
        <TerminalSquare size={12} /> Editor Settings
      </h4>
      <div className="bg-white/5 p-4 rounded-lg border border-white/5 flex flex-col gap-4">
        {/* Font Size */}
        <div>
          <div className="flex justify-between items-center text-xs font-mono mb-1 text-muted-foreground">
            <span>Font Size</span>
            <span className="text-white/80 text-[10px]">{settings.fontSize}px</span>
          </div>
          <input
            type="range"
            min="10"
            max="24"
            step="1"
            value={settings.fontSize}
            onChange={(e) => updateMonacoSettings({ fontSize: parseInt(e.target.value) })}
            className="w-full accent-accent h-1 bg-white/10 rounded-lg appearance-none cursor-pointer"
          />
        </div>

        {/* Font Family */}
        <div>
          <div className="text-xs font-mono mb-2 text-muted-foreground">Font Family</div>
          <select
            value={settings.fontFamily}
            onChange={(e) => updateMonacoSettings({ fontFamily: e.target.value })}
            className="w-full bg-black/40 border border-white/10 rounded text-xs font-mono px-3 py-2 text-white outline-none focus:border-accent"
          >
            <option value='"JetBrains Mono", monospace'>JetBrains Mono</option>
            <option value='"Fira Code", monospace'>Fira Code</option>
            <option value="Consolas, monospace">Consolas</option>
          </select>
        </div>

        {/* Theme Selector */}
        <div>
          <div className="text-xs font-mono mb-2 text-muted-foreground">Theme</div>
          <select
            value={settings.theme}
            onChange={(e) => updateMonacoSettings({ theme: e.target.value })}
            className="w-full bg-black/40 border border-white/10 rounded text-xs font-mono px-3 py-2 text-white outline-none focus:border-accent"
          >
            <option value="vs-dark">VS Dark</option>
            <option value="light">Light</option>
            <option value="hc-black">High Contrast</option>
          </select>
        </div>

        {/* Toggles */}
        <div className="flex flex-col gap-2 border-t border-white/5 pt-3">
          <label className="flex justify-between items-center cursor-pointer group">
            <span className="text-xs font-mono text-muted-foreground group-hover:text-white transition-colors">
              Show Minimap
            </span>
            <input
              type="checkbox"
              checked={settings.minimap}
              onChange={(e) => updateMonacoSettings({ minimap: e.target.checked })}
              className="accent-accent w-3.5 h-3.5 cursor-pointer"
            />
          </label>

          <label className="flex justify-between items-center cursor-pointer group">
            <span className="text-xs font-mono text-muted-foreground group-hover:text-white transition-colors">
              Word Wrap
            </span>
            <input
              type="checkbox"
              checked={settings.wordWrap}
              onChange={(e) => updateMonacoSettings({ wordWrap: e.target.checked })}
              className="accent-accent w-3.5 h-3.5 cursor-pointer"
            />
          </label>

          <label className="flex justify-between items-center cursor-pointer group">
            <span className="text-xs font-mono text-muted-foreground group-hover:text-white transition-colors">
              Line Numbers
            </span>
            <input
              type="checkbox"
              checked={settings.lineNumbers}
              onChange={(e) => updateMonacoSettings({ lineNumbers: e.target.checked })}
              className="accent-accent w-3.5 h-3.5 cursor-pointer"
            />
          </label>
        </div>
      </div>
    </div>
  );
}
