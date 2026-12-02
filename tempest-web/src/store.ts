import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type AgentPhase =
  | 'Idle'
  | 'Thinking'
  | 'Planning'
  | 'Executing'
  | 'PendingTools'
  | 'ExecutingTools'
  | 'StreamingContent'
  | 'Compacting'
  | 'Done';

export interface ToolCallResult {
  name: string;
  args?: string;
  output?: string;
  success: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'system' | 'ai' | 'user';
  content: string;
  reasoning?: string;
  tools?: ToolCallResult[];
}

export interface WebMemoryItem {
  topic: string;
  content: string;
  tags?: string;
  updated_at: string;
}

export interface ActiveToolExecution {
  id: string;
  name: string;
  args?: string;
  status: 'running' | 'success' | 'error';
  output?: string;
  progress: number;
}

export interface WebFileDiff {
  path: string;
  original: string;
  modified: string;
}

export interface FileItem {
  name: string;
  is_dir: boolean;
}

export interface SocialNpc {
  id: string;
  name: string;
  role: string;
  species: string;
  faction: string;
  location: string;
  personality_traits: string[];
  trust_toward_player: number;
  relationships: Record<string, number>;
  memories: Array<{
    id: string;
    timestamp: string;
    event_type: string;
    description: string;
    impact_on_trust: number;
    involves_player: boolean;
    is_gossip: boolean;
    origin_npc?: string;
  }>;
  known_gossip: string[];
}

export interface FactionReputation {
  faction: string;
  trust_score: number;
  notable_events: string[];
}

export interface StoryStage {
  stage_index: number;
  title: string;
  objective: string;
  target_location: string;
  assigned_npc: string;
  required_item?: string;
  required_count: number;
  current_progress: number;
  is_completed: boolean;
  moral_choice?: {
    prompt: string;
    option_a: {
      id: string;
      label: string;
      consequence_desc: string;
      favored_faction: string;
      opposed_faction: string;
      trust_reward: number;
      trust_penalty: number;
    };
    option_b: {
      id: string;
      label: string;
      consequence_desc: string;
      favored_faction: string;
      opposed_faction: string;
      trust_reward: number;
      trust_penalty: number;
    };
    chosen_option?: string;
  };
}

export interface DynamicStoryArc {
  id: string;
  title: string;
  synopsis: string;
  sponsoring_faction: string;
  target_species: string[];
  stages: StoryStage[];
  active_stage: number;
  is_completed: boolean;
  reputation_reward: number;
}

export interface SocialGraphState {
  npcs: Record<string, SocialNpc>;
  factions: Record<string, FactionReputation>;
  active_story_arcs: DynamicStoryArc[];
  recent_gossip_feed: string[];
  species_lore: Record<string, string>;
}

export type BackgroundIntensity = 'subtle' | 'medium' | 'full';

interface MonacoSettings {
  fontSize: number;
  fontFamily: string;
  minimap: boolean;
  wordWrap: boolean;
  lineNumbers: boolean;
  theme: string;
}

interface TempestState {
  // Connection
  isConnected: boolean;
  engineStatus: string;
  plannerModel: string;
  executorModel: string;
  verifierModel: string;
  setConnected: (val: boolean) => void;
  setEngineStatus: (status: string) => void;
  enabledFeatures: string[];
  setBackendInfo: (
    backend: string,
    planner: string,
    executor: string,
    verifier: string,
    features?: string[]
  ) => void;

  // Metrics
  cpu: number;
  gpu: number;
  ram: string;
  tps: string;
  ctxUsed: number;
  ctxTotal: number;
  kvCacheHitPct: number | null;
  planningDurationMs: number | null;
  executingDurationMs: number | null;
  verifyingDurationMs: number | null;
  setMetrics: (cpu: number, gpu: number, ram: string) => void;
  setTps: (tps: string) => void;
  setCtxUsed: (ctx: number) => void;
  setCtxTotal: (ctx: number) => void;
  setKvCacheHitPct: (val: number | null) => void;
  setPhaseDurations: (
    planning: number | null,
    executing: number | null,
    verifying: number | null
  ) => void;

  // Agent Lifecycle
  agentPhase: AgentPhase;
  currentTask: string;
  activeTools: string[];
  setAgentPhase: (phase: AgentPhase) => void;
  setCurrentTask: (task: string) => void;
  setActiveTools: (tools: string[]) => void;

  // Chat
  messages: ChatMessage[];
  isStreaming: boolean;
  streamAccumulator: string;
  safeModeRequest: { rationale: string; diff: string } | null;
  askUserRequest: { question: string } | null;
  addMessage: (msg: ChatMessage) => void;
  setMessages: (messages: ChatMessage[]) => void;
  updateLastMessage: (content: string) => void;
  setStreaming: (val: boolean) => void;
  appendStreamContent: (chunk: string) => void;
  commitStream: () => void;
  setSafeModeRequest: (req: { rationale: string; diff: string } | null) => void;
  setAskUserRequest: (req: { question: string } | null) => void;

  // Memories
  memories: WebMemoryItem[];
  setMemories: (memories: WebMemoryItem[]) => void;

  // Active Tool Executions
  activeToolExecutions: ActiveToolExecution[];
  addActiveToolExecution: (name: string, args?: string) => void;
  updateActiveToolExecution: (
    name: string,
    args: string | undefined,
    status: 'success' | 'error',
    output?: string
  ) => void;
  clearActiveToolExecutions: () => void;

  // Turn Review Request
  turnReviewRequest: { diff: string; files: WebFileDiff[] } | null;
  setTurnReviewRequest: (req: { diff: string; files: WebFileDiff[] } | null) => void;

  // File Explorer
  currentPath: string;
  fileItems: FileItem[];
  setExplorer: (path: string, items: FileItem[]) => void;

  // Editor Focus
  activeFile: { name: string; content: string; ext: string } | null;
  setActiveFile: (file: { name: string; content: string; ext: string } | null) => void;
  updateActiveFileContent: (content: string) => void;
  isFileEditable: boolean;
  setFileEditable: (val: boolean) => void;
  monacoSettings: MonacoSettings;

  updateMonacoSettings: (newSettings: Partial<MonacoSettings>) => void;
  // Layout States
  isEditorFocused: boolean;
  setEditorFocused: (val: boolean) => void;
  isTerminalOpen: boolean;
  setTerminalOpen: (val: boolean) => void;

  // Settings
  backgroundIntensity: BackgroundIntensity;
  setBackgroundIntensity: (intensity: BackgroundIntensity) => void;
  sliderAggressiveCareful: number;
  sliderCreativePrecise: number;
  sliderFastThorough: number;
  activeRole:
    | 'pair-programmer'
    | 'senior-editor'
    | 'security-auditor'
    | 'code-poet'
    | 'refactor-ninja';
  contextLimit: number;
  setSliderAggressiveCareful: (val: number) => void;
  setSliderCreativePrecise: (val: number) => void;
  setSliderFastThorough: (val: number) => void;
  setActiveRole: (
    role: 'pair-programmer' | 'senior-editor' | 'security-auditor' | 'code-poet' | 'refactor-ninja'
  ) => void;
  setContextLimit: (val: number) => void;

  // Game Master Telemetry & Tactical Comm Link
  gameTelemetry: {
    position: [number, number, number];
    health: number;
    max_health?: number;
    health_packs?: number;
    level?: number;
    xp?: number;
    skill_points?: number;
    unlocked_perks?: string[];
    equipped_weapon?: string;
    equipped_armor?: string;
    equipped_axe?: string;
    has_flight_suit?: boolean;
    ammo_pistol?: number;
    ammo_revolver?: number;
    ammo_rifle?: number;
    ammo_sniper?: number;
    is_night: boolean;
    gravity_boost: number;
    decay_phase?: string;
    active_quest: string;
    quest_progress?: number;
    is_underground: boolean;
    is_flying: boolean;
    tamed_foxes?: number;
    alien_companions?: string[];
    active_defenders?: number;
    custom_crosshair_enabled?: boolean;
    inventory: Record<string, any>;
  } | null;
  gameConnected: boolean;
  commMessages: {
    id: string;
    sender: 'Player' | 'TempestAI' | 'System' | string;
    text: string;
    timestamp: string;
  }[];
  setGameTelemetry: (telemetry: any) => void;
  setGameConnected: (val: boolean) => void;
  addCommMessage: (msg: {
    id: string;
    sender: 'Player' | 'TempestAI' | 'System' | string;
    text: string;
    timestamp: string;
  }) => void;
  clearCommMessages: () => void;

  // Living Alien Society & Dynamic Narrative Store
  socialGraph: SocialGraphState | null;
  selectedNpcForDialogue: string | null;
  lastNpcDialogue: {
    npc_name: string;
    greeting: string;
    disposition: string;
    trust: number;
  } | null;
  setSocialGraph: (graph: SocialGraphState) => void;
  setSelectedNpcForDialogue: (npc: string | null) => void;
  setLastNpcDialogue: (dialogue: any) => void;

  // Active Tab
  activeTab: 'files' | 'agent' | 'search' | 'settings' | 'gamemaster';
  setActiveTab: (tab: 'files' | 'agent' | 'search' | 'settings' | 'gamemaster') => void;

  // View Mode
  chatViewMode: 'classic' | 'timeline';
  setChatViewMode: (mode: 'classic' | 'timeline') => void;

  // Reasoning & Tools
  reasoningAccumulator: string;
  appendReasoningContent: (chunk: string) => void;
  clearReasoning: () => void;
  currentToolResults: ToolCallResult[];
  addToolResult: (res: ToolCallResult) => void;
  clearToolResults: () => void;

  // Code Search
  searchResults: any[];
  isSearching: boolean;
  setSearchResults: (results: any[]) => void;
  setSearching: (val: boolean) => void;
  muteSounds: boolean;
  setMuteSounds: (val: boolean) => void;

  // Studio Modals
  isModelBuilderOpen: boolean;
  isBlastRadiusOpen: boolean;
  targetBlastSymbol: string;
  setModelBuilderOpen: (val: boolean) => void;
  setBlastRadiusOpen: (val: boolean, symbol?: string) => void;
}

export const useStore = create<TempestState>()(
  persist(
    (set) => ({
      isConnected: false,
      engineStatus: 'Initializing...',
      plannerModel: '--',
      executorModel: '--',
      verifierModel: '--',
      enabledFeatures: [],
      setConnected: (val) => set({ isConnected: val }),
      setEngineStatus: (status) => set({ engineStatus: status }),
      setBackendInfo: (backend, planner, executor, verifier, features = []) =>
        set((state) => ({
          engineStatus: backend,
          plannerModel: planner,
          executorModel: executor,
          verifierModel: verifier,
          enabledFeatures: features,
          activeTab:
            state.activeTab === 'gamemaster' && !features.includes('game-master')
              ? 'files'
              : state.activeTab,
        })),

      cpu: 0,
      gpu: 0,
      ram: '--',
      tps: 'idle',
      ctxUsed: 0,
      ctxTotal: 32768,
      kvCacheHitPct: null,
      planningDurationMs: null,
      executingDurationMs: null,
      verifyingDurationMs: null,
      setMetrics: (cpu, gpu, ram) => set({ cpu, gpu, ram }),
      setTps: (tps) => set({ tps }),
      setCtxUsed: (ctx) => set({ ctxUsed: ctx }),
      setCtxTotal: (ctx) => set({ ctxTotal: ctx }),
      setKvCacheHitPct: (val) => set((state) => ({ kvCacheHitPct: val ?? state.kvCacheHitPct })),
      setPhaseDurations: (planning, executing, verifying) =>
        set((state) => ({
          planningDurationMs: planning ?? state.planningDurationMs,
          executingDurationMs: executing ?? state.executingDurationMs,
          verifyingDurationMs: verifying ?? state.verifyingDurationMs,
        })),

      agentPhase: 'Idle',
      currentTask: '--',
      activeTools: [],
      setAgentPhase: (phase) => set({ agentPhase: phase }),
      setCurrentTask: (task) => set({ currentTask: task }),
      setActiveTools: (tools) => set({ activeTools: tools }),

      messages: [
        {
          id: 'init',
          role: 'system',
          content: '🌪️ [SYSTEM]: Neural link established. Environment grounded.',
        },
      ],
      isStreaming: false,
      streamAccumulator: '',
      safeModeRequest: null,
      askUserRequest: null,
      addMessage: (msg) => set((state) => ({ messages: [...state.messages, msg] })),
      setMessages: (messages) => set({ messages }),
      updateLastMessage: (content) =>
        set((state) => {
          const newMsgs = [...state.messages];
          if (newMsgs.length > 0) {
            newMsgs[newMsgs.length - 1].content = content;
          }
          return { messages: newMsgs };
        }),
      setStreaming: (val) =>
        set((state) => ({
          isStreaming: val,
          kvCacheHitPct: val ? state.kvCacheHitPct : state.kvCacheHitPct,
          planningDurationMs: val ? state.planningDurationMs : state.planningDurationMs,
          executingDurationMs: val ? state.executingDurationMs : state.executingDurationMs,
          verifyingDurationMs: val ? state.verifyingDurationMs : state.verifyingDurationMs,
        })),
      appendStreamContent: (chunk) =>
        set((state) => ({ streamAccumulator: state.streamAccumulator + chunk })),
      commitStream: () =>
        set((state) => {
          if (
            !state.streamAccumulator &&
            !state.reasoningAccumulator &&
            state.currentToolResults.length === 0
          ) {
            return { isStreaming: false };
          }
          return {
            messages: [
              ...state.messages,
              {
                id: Date.now().toString(),
                role: 'ai',
                content: state.streamAccumulator,
                reasoning: state.reasoningAccumulator,
                tools: state.currentToolResults,
              },
            ],
            streamAccumulator: '',
            reasoningAccumulator: '',
            currentToolResults: [],
            isStreaming: false,
          };
        }),
      setSafeModeRequest: (req) => set({ safeModeRequest: req }),
      setAskUserRequest: (req) => set({ askUserRequest: req }),

      monacoSettings: {
        fontSize: 10,
        fontFamily: '"JetBrains Mono", monospace',
        minimap: true,
        wordWrap: true,
        lineNumbers: true,
        theme: 'vs-dark',
      } as MonacoSettings,

      updateMonacoSettings: (newSettings: Partial<MonacoSettings>) =>
        set((state) => ({
          ...state, // Spread the full current state
          monacoSettings: {
            ...state.monacoSettings,
            ...newSettings,
          },
        })),
      // Memories
      memories: [],
      setMemories: (memories) => set({ memories }),

      // Studio Modals
      isModelBuilderOpen: false,
      isBlastRadiusOpen: false,
      targetBlastSymbol: '',
      setModelBuilderOpen: (val) => set({ isModelBuilderOpen: val }),
      setBlastRadiusOpen: (val, symbol) =>
        set((state) => ({
          isBlastRadiusOpen: val,
          targetBlastSymbol: symbol !== undefined ? symbol : state.targetBlastSymbol,
        })),

      // Active Tool Executions
      activeToolExecutions: [],
      addActiveToolExecution: (name, args) =>
        set((state) => {
          const id = `${name}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
          const newExec: ActiveToolExecution = {
            id,
            name,
            args,
            status: 'running',
            progress: 15,
          };
          return { activeToolExecutions: [...state.activeToolExecutions, newExec] };
        }),
      updateActiveToolExecution: (name, args, status, output) =>
        set((state) => {
          const executions = [...state.activeToolExecutions];
          let idx = -1;
          if (args) {
            idx = executions.findIndex(
              (e) => e.name === name && e.status === 'running' && e.args === args
            );
          }
          if (idx === -1) {
            idx = executions.findIndex((e) => e.name === name && e.status === 'running');
          }
          if (idx === -1) {
            idx = executions.findIndex((e) => e.name === name);
          }

          if (idx !== -1) {
            executions[idx] = {
              ...executions[idx],
              status,
              output,
              progress: 100,
            };
          } else {
            executions.push({
              id: `${name}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
              name,
              args,
              status,
              output,
              progress: 100,
            });
          }
          return { activeToolExecutions: executions };
        }),
      clearActiveToolExecutions: () => set({ activeToolExecutions: [] }),

      // Turn Review Request
      turnReviewRequest: null,
      setTurnReviewRequest: (req) => set({ turnReviewRequest: req }),

      currentPath: '/',
      fileItems: [],
      setExplorer: (path, items) => set({ currentPath: path, fileItems: items }),

      activeFile: null,
      setActiveFile: (file) => set({ activeFile: file, isFileEditable: false }), // Reset editable state when changing files
      updateActiveFileContent: (content) =>
        set((state) => ({
          activeFile: state.activeFile ? { ...state.activeFile, content } : null,
        })),
      isFileEditable: false,
      setFileEditable: (val) => set({ isFileEditable: val }),

      isEditorFocused: false,
      setEditorFocused: (val) => set({ isEditorFocused: val }),

      isTerminalOpen: false,
      setTerminalOpen: (val) => set({ isTerminalOpen: val }),

      backgroundIntensity: 'subtle',
      setBackgroundIntensity: (intensity) => set({ backgroundIntensity: intensity }),
      sliderAggressiveCareful: 0.3,
      sliderCreativePrecise: 0.4,
      sliderFastThorough: 0.3,
      activeRole: 'pair-programmer',
      contextLimit: 32768,
      muteSounds: false,
      setSliderAggressiveCareful: (val) => set({ sliderAggressiveCareful: val }),
      setSliderCreativePrecise: (val) => set({ sliderCreativePrecise: val }),
      setSliderFastThorough: (val) => set({ sliderFastThorough: val }),
      setActiveRole: (role) => set({ activeRole: role }),
      setContextLimit: (val) => set({ contextLimit: val }),
      setMuteSounds: (val: boolean) => set({ muteSounds: val }),

      gameTelemetry: null,
      gameConnected: false,
      commMessages: [],
      setGameTelemetry: (telemetry) => set({ gameTelemetry: telemetry }),
      setGameConnected: (val) => set({ gameConnected: val }),
      addCommMessage: (msg) =>
        set((state) => ({
          commMessages: [...state.commMessages.slice(-99), msg],
        })),
      clearCommMessages: () => set({ commMessages: [] }),

      socialGraph: null,
      selectedNpcForDialogue: null,
      lastNpcDialogue: null,
      setSocialGraph: (graph) => set({ socialGraph: graph }),
      setSelectedNpcForDialogue: (npc) => set({ selectedNpcForDialogue: npc }),
      setLastNpcDialogue: (dialogue) => set({ lastNpcDialogue: dialogue }),

      activeTab: 'files',
      setActiveTab: (tab) => set({ activeTab: tab }),

      chatViewMode: 'timeline',
      setChatViewMode: (mode) => set({ chatViewMode: mode }),

      reasoningAccumulator: '',
      appendReasoningContent: (chunk) =>
        set((state) => ({ reasoningAccumulator: state.reasoningAccumulator + chunk })),
      clearReasoning: () => set({ reasoningAccumulator: '' }),
      currentToolResults: [],
      addToolResult: (res) =>
        set((state) => ({ currentToolResults: [...state.currentToolResults, res] })),
      clearToolResults: () => set({ currentToolResults: [] }),

      searchResults: [],
      isSearching: false,
      setSearchResults: (results) => set({ searchResults: results }),
      setSearching: (val) => set({ isSearching: val }),
    }),
    {
      name: 'tempest-settings',
      partialize: (state) =>
        ({
          isTerminalOpen: state.isTerminalOpen,
          backgroundIntensity: state.backgroundIntensity,
          sliderAggressiveCareful: state.sliderAggressiveCareful,
          sliderCreativePrecise: state.sliderCreativePrecise,
          sliderFastThorough: state.sliderFastThorough,
          activeRole: state.activeRole,
          contextLimit: state.contextLimit,
          muteSounds: state.muteSounds,
        }) as any,
    }
  )
);

export const sendPrompt = (query: string) => {
  const text = query.trim();
  if (!text) return;

  const state = useStore.getState();
  if (state.isStreaming) return;

  if (!state.isConnected) {
    state.addMessage({
      id: Date.now().toString(),
      role: 'system',
      content: '❌ [SYSTEM ERROR]: Disconnected from Tempest AI backend. Retrying connection...',
    });
    return;
  }

  state.addMessage({ id: Date.now().toString(), role: 'user', content: text });
  state.clearActiveToolExecutions();
  state.setStreaming(true);
  state.setActiveTab('agent');

  // @ts-ignore
  if (window.sendNexus) {
    let editorContext = undefined;
    const { activeFile } = state;
    if (activeFile && activeFile.name) {
      const content = activeFile.content || '';
      editorContext = `${activeFile.name}\n\nFile Contents:\n\`\`\`${activeFile.ext || 'txt'}\n${content}\n\`\`\``;
    }

    const calculatedTemp = Math.max(
      0.01,
      state.sliderCreativePrecise * 1.0 +
        state.sliderAggressiveCareful * 0.6 +
        state.sliderFastThorough * 0.4
    );

    // @ts-ignore
    const success = window.sendNexus('Chat', {
      message: text,
      editor_context: editorContext,
      temperature: calculatedTemp,
      context_limit: state.contextLimit,
      role: state.activeRole,
    });

    if (!success) {
      state.addMessage({
        id: Date.now().toString(),
        role: 'system',
        content: '❌ [SYSTEM ERROR]: Failed to deliver message to Tempest AI server.',
      });
      state.setStreaming(false);
    }
  } else {
    state.addMessage({
      id: Date.now().toString(),
      role: 'system',
      content: '❌ [SYSTEM ERROR]: Nexus socket interface uninitialized.',
    });
    state.setStreaming(false);
  }
};
