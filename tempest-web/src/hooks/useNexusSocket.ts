import { useEffect, useRef } from 'react';
import { useStore } from '../store';
import {
  playToolInitiationSound,
  playToolSuccessSound,
  playToolErrorSound,
  playCommandExecutionSound,
  playTerminalBurstSound,
} from '../utils/audio';

export function useNexusSocket() {
  const socketRef = useRef<WebSocket | null>(null);

  const sendNexus = (type: string, payload: any): boolean => {
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      try {
        socketRef.current.send(JSON.stringify({ type, payload }));
        return true;
      } catch (err) {
        console.error('❌ [NEXUS]: Send error:', err);
        return false;
      }
    }
    return false;
  };

  useEffect(() => {
    // Expose sending to window for global access (like ChatInterface)
    // @ts-expect-error window object declaration
    window.sendNexus = sendNexus;

    let reconnectTimer: any;

    const connect = () => {
      const wsUrl = import.meta.env.PROD
        ? `${window.location.protocol === 'https:' ? 'wss:' : 'ws:'}//${window.location.host}/ws`
        : 'ws://localhost:8080/ws';
      const socket = new WebSocket(wsUrl);
      socketRef.current = socket;

      socket.onopen = () => {
        console.log('📡 [NEXUS]: Connection established.');
        const store = useStore.getState();
        store.setConnected(true);
        // Dispatch event to fetch explorer, history, and memories
        sendNexus('ListFiles', { path: '.' });
        sendNexus('GetHistory', {});
        sendNexus('GetMemories', {});
      };

      socket.onerror = (err) => {
        console.error('❌ [NEXUS]: Socket error occurred:', err);
        const store = useStore.getState();
        store.setConnected(false);
      };

      socket.onclose = () => {
        console.log('❌ [NEXUS]: Connection lost. Retrying...');
        const store = useStore.getState();
        store.setConnected(false);
        store.setStreaming(false);
        reconnectTimer = setTimeout(connect, 2000);
      };

      socket.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          handleMessage(msg);
        } catch (err) {
          console.error('❌ [NEXUS]: Failed to parse WS message:', err);
        }
      };
    };

    const handleMessage = (msg: any) => {
      const store = useStore.getState();
      switch (msg.type) {
        case 'History':
          store.setMessages(msg.payload.messages || []);
          break;
        case 'StreamToken':
          store.appendStreamContent(msg.payload.token);
          break;
        case 'ReasoningToken':
          store.appendReasoningContent(msg.payload.token);
          break;
        case 'Done':
          store.commitStream();
          break;
        case 'Telemetry':
          store.setMetrics(msg.payload.cpu, msg.payload.gpu, `${msg.payload.ram}`);
          break;
        case 'PlayerTelemetry':
          store.setGameTelemetry(msg.payload);
          store.setGameConnected(true);
          break;
        case 'CommMessage':
          store.addCommMessage({
            id: Date.now().toString() + Math.random().toString(36).substring(2, 7),
            sender: msg.payload.sender,
            text: msg.payload.text,
            timestamp: msg.payload.timestamp || new Date().toLocaleTimeString(),
          });
          break;
        case 'InferenceMetrics':
          if (msg.payload.tps != null) {
            store.setTps(`${msg.payload.tps} t/s`);
          }
          if (msg.payload.ctx_used != null) {
            store.setCtxUsed(msg.payload.ctx_used);
          }
          if (msg.payload.ctx_total != null) {
            store.setCtxTotal(msg.payload.ctx_total);
          }
          if (msg.payload.kv_cache_hit_pct != null) {
            store.setKvCacheHitPct(msg.payload.kv_cache_hit_pct);
          }
          if (
            msg.payload.planning_duration_ms != null ||
            msg.payload.executing_duration_ms != null ||
            msg.payload.verifying_duration_ms != null
          ) {
            store.setPhaseDurations(
              msg.payload.planning_duration_ms ?? null,
              msg.payload.executing_duration_ms ?? null,
              msg.payload.verifying_duration_ms ?? null
            );
          }
          break;
        case 'FileTree':
          store.setExplorer(msg.payload.current_path, msg.payload.items);
          break;
        case 'FolderItems':
          window.dispatchEvent(new CustomEvent('folder-items', { detail: msg.payload }));
          break;
        case 'FileContent': {
          const filePath = msg.payload.path || 'unknown';
          const fileExt = filePath.split('.').pop() || '';
          store.setActiveFile({
            name: filePath,
            content: msg.payload.content,
            ext: fileExt,
          });
          break;
        }
        case 'TerminalOutput':
          playTerminalBurstSound();
          window.dispatchEvent(new CustomEvent('terminal-output', { detail: msg.payload.data }));
          break;
        case 'BackendInfo': {
          const features: string[] = msg.payload.features || [];
          store.setBackendInfo(
            msg.payload.backend,
            msg.payload.planner,
            msg.payload.executor,
            msg.payload.verifier,
            features
          );
          if (features.includes('game-master')) {
            sendNexus('GetSocialGraph', {});
          }
          break;
        }
        case 'AgentStateChange':
          store.setAgentPhase(msg.payload.state);
          if (msg.payload.state === 'Done') {
            store.setActiveTools([]);
            store.setStreaming(false);
          }
          break;
        case 'ActiveTools':
          store.setActiveTools(msg.payload.tools);
          break;
        case 'ToolStart':
          if (msg.payload.name === 'run_command') {
            playCommandExecutionSound();
          } else {
            playToolInitiationSound();
          }
          store.addActiveToolExecution(msg.payload.name, msg.payload.args);
          break;
        case 'ToolResult':
          if (msg.payload.success) {
            playToolSuccessSound();
          } else {
            playToolErrorSound();
          }
          store.addToolResult({
            name: msg.payload.name,
            args: msg.payload.args,
            output: msg.payload.output,
            success: msg.payload.success,
          });
          store.updateActiveToolExecution(
            msg.payload.name,
            msg.payload.args,
            msg.payload.success ? 'success' : 'error',
            msg.payload.output
          );
          if (msg.payload.name === 'store_memory' && msg.payload.success) {
            sendNexus('GetMemories', {});
          }
          break;
        case 'SafeModeRequest':
          console.log('🔒 [NEXUS]: SafeModeRequest received', msg.payload);
          store.setSafeModeRequest({
            rationale: msg.payload.rationale,
            diff: msg.payload.diff,
          });
          break;
        case 'AskUserRequest':
          console.log('❓ [NEXUS]: AskUserRequest received', msg.payload);
          store.setAskUserRequest({
            question: msg.payload.question,
          });
          break;
        case 'Memories':
          store.setMemories(msg.payload.memories || []);
          break;
        case 'TurnReviewRequest':
          console.log('🔍 [NEXUS]: TurnReviewRequest received', msg.payload);
          store.setTurnReviewRequest({
            diff: msg.payload.diff,
            files: msg.payload.files || [],
          });
          break;
        case 'SearchResults':
          store.setSearchResults(msg.payload.matches || []);
          store.setSearching(false);
          break;
        case 'SocialGraphData':
          store.setSocialGraph(msg.payload.graph);
          break;
        case 'NpcDialogueResponse':
          store.setLastNpcDialogue(msg.payload);
          break;
        case 'Error':
          store.appendStreamContent(`\n\n**System Error:** ${msg.payload.message}\n`);
          store.commitStream();
          store.clearReasoning();
          store.setStreaming(false);
          break;
      }
    };

    connect();

    return () => {
      clearTimeout(reconnectTimer);
      if (socketRef.current) {
        socketRef.current.close();
      }
    };
  }, []); // Run once on mount

  return { sendNexus };
}
