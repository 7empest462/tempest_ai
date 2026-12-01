import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore, sendPrompt } from '../store';
import {
  Gamepad2,
  Heart,
  Moon,
  Sun,
  Zap,
  MapPin,
  Package,
  Sparkles,
  Sliders,
  Flame,
  Bot,
  Boxes,
  Activity,
  Award,
  CloudRain,
  CloudFog,
  Mountain,
  Castle,
  RotateCcw,
  Radio,
  Crosshair,
  Shield,
  Send,
  MessageSquare,
  Snowflake,
  Wind,
  Trash2,
  Compass,
  RefreshCw,
  Users,
  GitBranch,
  CheckCircle2,
  AlertTriangle,
  Gift,
  Skull,
  Coins,
  Rocket,
} from 'lucide-react';

type GMTab =
  | 'telemetry'
  | 'caverns'
  | 'arsenal'
  | 'terrain'
  | 'social'
  | 'narrative'
  | 'trade'
  | 'supply'
  | 'drones'
  | 'aliens'
  | 'celestial'
  | 'build'
  | 'comms';

export function GameMasterPanel() {
  const {
    gameTelemetry,
    gameConnected,
    commMessages,
    addCommMessage,
    socialGraph,
    selectedNpcForDialogue,
    setSelectedNpcForDialogue,
    lastNpcDialogue,
  } = useStore();

  // Active Sub-Tab
  const [activeTab, setActiveTab] = useState<GMTab>('telemetry');

  // Sliders & Controls
  const [jumpMult, setJumpMult] = useState(2.0);
  const [ascentFloat, setAscentFloat] = useState(0.45);
  const [descentFloat, setDescentFloat] = useState(0.82);
  const [daySpeed, setDaySpeed] = useState(0.0168);
  const [bhStrength, setBhStrength] = useState(1.0);
  const [fogDensity, setFogDensity] = useState(0.2);
  const [stormIntensity, setStormIntensity] = useState(0.0);

  // Biomes & Topography
  const [selectedBiome, setSelectedBiome] = useState('Temperate');
  const [selectedTopography, setSelectedTopography] = useState('AlpineRidges');
  const [mountainScale, setMountainScale] = useState(35.0);
  const [ridgeSharpness, setRidgeSharpness] = useState(2.2);
  const [valleyFlatness, setValleyFlatness] = useState(0.7);
  const [domainWarp, setDomainWarp] = useState(1.4);
  const [terraceSteps, setTerraceSteps] = useState(0.0);
  const [flattenRadius, setFlattenRadius] = useState(20.0);
  const [flattenHeight, setFlattenHeight] = useState(2.0);

  // Trade & Starship Economy
  const [selectedTradeItem, setSelectedTradeItem] = useState('alien_tech');
  const [tradeQuantity, setTradeQuantity] = useState(10);
  const [tradeRatio, setTradeRatio] = useState(2.5);

  // Supply Drop Customizer
  const [customAmmoQty, setCustomAmmoQty] = useState(120);
  const [customMedkitQty, setCustomMedkitQty] = useState(5);
  const [customCrystalQty, setCustomCrystalQty] = useState(20);
  const [customTechQty, setCustomTechQty] = useState(10);

  // Drone & Companion Customizer
  const [droneCount, setDroneCount] = useState(3);
  const [foxName, setFoxName] = useState('Blaze');

  // Alien Encounter & Quest Customizer
  const [npcSpeaker, setNpcSpeaker] = useState('Chieftain Zylar');
  const [npcDialogue, setNpcDialogue] = useState(
    'Greetings, Commander! The black hole tidal anomalies are destabilizing our power grid. Bring 3 Crystal Shards to our sacred temple platform to stabilize our realm.'
  );
  const [questTitle, setQuestTitle] = useState('Sacred Crystal Ritual');
  const [questDesc, setQuestDesc] = useState(
    'Deliver 3 Crystal Shards to Chieftain Zylar near the temple platform.'
  );
  const [questCount, setQuestCount] = useState(3);

  // Comm Terminal Local Input
  const [commInput, setCommInput] = useState('');
  const [aiPromptInput, setAiPromptInput] = useState('');

  // Story Arc Synthesizer Input
  const [arcPromptInput, setArcPromptInput] = useState('');
  const [interrogationInput, setInterrogationInput] = useState('');

  // Demolition Radius
  const [demoRadius, setDemoRadius] = useState(25.0);

  const sendWorldSpec = (spec: any) => {
    // @ts-expect-error global window sendNexus
    if (window.sendNexus) {
      // @ts-expect-error global window sendNexus
      window.sendNexus('GameMasterCommand', { spec });
    }
  };

  const sendCommDirective = (text: string) => {
    if (!text.trim()) return;
    const msgText = text.trim();
    // @ts-expect-error global window sendNexus
    if (window.sendNexus) {
      // @ts-expect-error global window sendNexus
      window.sendNexus('SendCommMessage', {
        sender: 'TempestAI',
        text: msgText,
      });
    }
    addCommMessage({
      id: Date.now().toString(),
      sender: 'TempestAI',
      text: msgText,
      timestamp: new Date().toLocaleTimeString(),
    });
    setCommInput('');
  };

  const handleSimulateSocialAction = (
    actionName: string,
    npcTarget: string,
    deltaTrust: number,
    gossip: string
  ) => {
    // @ts-expect-error global window sendNexus
    if (window.sendNexus) {
      // @ts-expect-error global window sendNexus
      window.sendNexus('SimulateSocialEvent', {
        action_name: actionName,
        npc_target: npcTarget,
        delta_trust: deltaTrust,
        gossip,
      });
    }
  };

  const handleInterrogateNpc = (npcName: string, query: string) => {
    // @ts-expect-error global window sendNexus
    if (window.sendNexus) {
      // @ts-expect-error global window sendNexus
      window.sendNexus('GetNpcDialogue', {
        npc_name: npcName,
        player_query: query || undefined,
      });
    }
  };

  const handleChooseStoryOption = (arcId: string, stageIndex: number, optionId: string) => {
    // @ts-expect-error global window sendNexus
    if (window.sendNexus) {
      // @ts-expect-error global window sendNexus
      window.sendNexus('ChooseStoryBranch', {
        arc_id: arcId,
        stage_index: stageIndex,
        option_id: optionId,
      });
    }
  };

  const handleSynthesizeStoryArc = (prompt: string) => {
    if (!prompt.trim()) return;
    // @ts-expect-error global window sendNexus
    if (window.sendNexus) {
      // @ts-expect-error global window sendNexus
      window.sendNexus('GenerateStoryArc', {
        prompt: prompt.trim(),
      });
    }
    setArcPromptInput('');
  };

  const pos = gameTelemetry?.position || [0, 0, 0];
  const health = gameTelemetry?.health ?? 100;
  const maxHealth = gameTelemetry?.max_health ?? 100;
  const healthPct = Math.min(100, Math.max(0, (health / maxHealth) * 100));
  const isNight = gameTelemetry?.is_night ?? false;
  const gravityBoost = gameTelemetry?.gravity_boost ?? 0.0;
  const quest = gameTelemetry?.active_quest || 'None';
  const isUnderground = gameTelemetry?.is_underground ?? false;
  const isFlying = gameTelemetry?.is_flying ?? false;
  const inventory = gameTelemetry?.inventory || {};
  const level = gameTelemetry?.level ?? 1;
  const xp = gameTelemetry?.xp ?? 0;
  const skillPoints = gameTelemetry?.skill_points ?? 0;
  const unlockedPerks = gameTelemetry?.unlocked_perks ?? [];
  const equippedWeapon = gameTelemetry?.equipped_weapon || 'None';
  const equippedArmor = gameTelemetry?.equipped_armor || 'None';
  const equippedAxe = gameTelemetry?.equipped_axe || 'Woodsman';
  const hasFlightSuit = gameTelemetry?.has_flight_suit ?? false;
  const ammoPistol = gameTelemetry?.ammo_pistol ?? 0;
  const ammoRevolver = gameTelemetry?.ammo_revolver ?? 0;
  const ammoRifle = gameTelemetry?.ammo_rifle ?? 0;
  const ammoSniper = gameTelemetry?.ammo_sniper ?? 0;
  const healthPacks = gameTelemetry?.health_packs ?? 0;
  const tamedFoxes = gameTelemetry?.tamed_foxes ?? 0;
  const customCrosshairEnabled = gameTelemetry?.custom_crosshair_enabled ?? false;

  // Fallback / active social graph
  const npcs = socialGraph?.npcs || {
    'Chieftain Zylar': {
      id: 'npc_zylar',
      name: 'Chieftain Zylar',
      role: 'High Elder & Spire Overseer',
      species: 'Zolyrian',
      faction: 'Zolyrian Council',
      location: 'Spire Temple Platform',
      personality_traits: ['Stoic', 'Ancient', 'Honor-bound'],
      trust_toward_player: 30,
      relationships: { 'Scout Kael': 60, 'Geomancer Korvath': 45, 'Trade-Baron Krynn': -10 },
      memories: [
        {
          id: 'mem_1',
          timestamp: 'RECENT',
          event_type: 'FirstContact',
          description: 'Observed the newcomer arriving via dimensional vortex.',
          impact_on_trust: 10,
          involves_player: true,
          is_gossip: false,
        },
      ],
      known_gossip: ['The High Spire is resonant with dimensional energy.'],
    },
    'Scout Kael': {
      id: 'npc_kael',
      name: 'Scout Kael',
      role: 'Vanguard Pathfinder',
      species: 'Astronavi',
      faction: 'Scout Vanguard',
      location: 'Northern Lookout Plateau',
      personality_traits: ['Inquisitive', 'Agile', 'Perceptive'],
      trust_toward_player: 45,
      relationships: { 'Chieftain Zylar': 55, 'Trade-Baron Krynn': 20 },
      memories: [
        {
          id: 'mem_2',
          timestamp: 'RECENT',
          event_type: 'Assistance',
          description: 'Provided coordinates for the cavern ore veins.',
          impact_on_trust: 15,
          involves_player: true,
          is_gossip: false,
        },
      ],
      known_gossip: ['Triangaroos leap three times higher when the moon ascends.'],
    },
    'Geomancer Korvath': {
      id: 'npc_korvath',
      name: 'Geomancer Korvath',
      role: 'Crystal Harmonizer',
      species: 'Lithari',
      faction: 'Lithari Circle',
      location: 'Crystalline Cavern Core',
      personality_traits: ['Mystical', 'Methodical', 'Pragmatic'],
      trust_toward_player: 20,
      relationships: { 'Chieftain Zylar': 40, 'Priestess Vaelith': 70 },
      memories: [
        {
          id: 'mem_3',
          timestamp: 'RECENT',
          event_type: 'Ritual',
          description: 'Attuned the resonance harmonics of the blue crystal veins.',
          impact_on_trust: 5,
          involves_player: false,
          is_gossip: false,
        },
      ],
      known_gossip: ['Underground tremor frequencies align with the doomed planet consumption.'],
    },
    'Trade-Baron Krynn': {
      id: 'npc_krynn',
      name: 'Trade-Baron Krynn',
      role: 'Guild Quartermaster',
      species: 'Astronavi',
      faction: 'Merchant Guild',
      location: 'Central Bazaar Hub',
      personality_traits: ['Astute', 'Materialistic', 'Opportunistic'],
      trust_toward_player: 15,
      relationships: { 'Chieftain Zylar': -15, 'Scout Kael': 25 },
      memories: [],
      known_gossip: ['High profit margins on recovered ancient tech relics.'],
    },
    'Priestess Vaelith': {
      id: 'npc_vaelith',
      name: 'Priestess Vaelith',
      role: 'Resonance Oracle',
      species: 'Lithari',
      faction: 'Lithari Circle',
      location: 'Sanctuary of the Moon',
      personality_traits: ['Cryptic', 'Devout', 'Compassionate'],
      trust_toward_player: 35,
      relationships: { 'Geomancer Korvath': 75, 'Chieftain Zylar': 50 },
      memories: [],
      known_gossip: ['The gravitational wave tides are opening celestial rifts.'],
    },
  };

  const factions = socialGraph?.factions || {
    ZolyrianCouncil: {
      faction: 'Zolyrian Council',
      trust_score: 25,
      notable_events: ['Granted audience at the High Spire'],
    },
    ScoutVanguard: {
      faction: 'Scout Vanguard',
      trust_score: 40,
      notable_events: ['Shared perimeter scout maps'],
    },
    LithariCircle: {
      faction: 'Lithari Circle',
      trust_score: 20,
      notable_events: ['Observed crystal attunement ritual'],
    },
    MerchantGuild: {
      faction: 'Merchant Guild',
      trust_score: 15,
      notable_events: ['Completed initial supply trade'],
    },
    SubterraneanOutcasts: {
      faction: 'Subterranean Outcasts',
      trust_score: -35,
      notable_events: ['Skirmish near subterranean mines'],
    },
  };

  const storyArcs = socialGraph?.active_story_arcs || [
    {
      id: 'arc_spire_awakening',
      title: '⚡ The Spire Awakening',
      synopsis:
        'Ancient planetary capacitors are destabilizing. Restore the resonance nodes before orbital decay occurs.',
      sponsoring_faction: 'Zolyrian Council',
      target_species: ['Zolyrian', 'Lithari'],
      active_stage: 0,
      is_completed: false,
      reputation_reward: 50,
      stages: [
        {
          stage_index: 0,
          title: 'Harvest Resonant Shards',
          objective: 'Gather 3 Crystal Shards and deliver them to Geomancer Korvath.',
          target_location: 'Crystalline Caverns',
          assigned_npc: 'Geomancer Korvath',
          required_item: 'crystal_shard',
          required_count: 3,
          current_progress: 1,
          is_completed: false,
        },
        {
          stage_index: 1,
          title: 'Harmonize the High Spire',
          objective: 'Calibrate the frequency array atop the central temple platform.',
          target_location: 'Temple Platform',
          assigned_npc: 'Chieftain Zylar',
          required_count: 1,
          current_progress: 0,
          is_completed: false,
        },
        {
          stage_index: 2,
          title: 'Pivotal Core Allocation',
          objective: 'Choose the energy distribution pathway for the Spire matrix.',
          target_location: 'Sanctuary of the Moon',
          assigned_npc: 'Priestess Vaelith',
          required_count: 1,
          current_progress: 0,
          is_completed: false,
          moral_choice: {
            prompt: 'Where should the Spire Core distribute the newly harvested planetary energy?',
            option_a: {
              id: 'spire_overcharge',
              label: 'Power the High Spire Shield Array',
              consequence_desc: 'Protects the surface temple from orbital debris. Favors Council.',
              favored_faction: 'Zolyrian Council',
              opposed_faction: 'Subterranean Outcasts',
              trust_reward: 35,
              trust_penalty: 25,
            },
            option_b: {
              id: 'subterranean_divert',
              label: 'Divert Energy to Subterranean Habitats',
              consequence_desc: 'Powers geothermal heat for the outcasts in deep caves.',
              favored_faction: 'Subterranean Outcasts',
              opposed_faction: 'Zolyrian Council',
              trust_reward: 45,
              trust_penalty: 20,
            },
          },
        },
      ],
    },
  ];

  const gossipFeed = socialGraph?.recent_gossip_feed || [
    'Chieftain Zylar praised the newcomer for restoring the High Spire beacon.',
    'Scout Kael observed unusual tidal spikes near the northern rift.',
    'Geomancer Korvath detected pure acoustic resonance in the deep crystal beds.',
  ];

  const selectedNpcObj = selectedNpcForDialogue
    ? npcs[selectedNpcForDialogue] || Object.values(npcs)[0]
    : Object.values(npcs)[0];

  const getDisposition = (trust: number) => {
    if (trust >= 70) return { label: 'Revered', color: 'text-cyan-300 border-cyan-400 bg-cyan-500/20' };
    if (trust >= 30) return { label: 'Trusted Ally', color: 'text-emerald-300 border-emerald-400 bg-emerald-500/20' };
    if (trust >= 0) return { label: 'Neutral', color: 'text-slate-300 border-slate-400 bg-slate-500/20' };
    if (trust >= -40) return { label: 'Unfriendly', color: 'text-amber-300 border-amber-400 bg-amber-500/20' };
    return { label: 'Sworn Nemesis', color: 'text-rose-400 border-rose-500 bg-rose-500/20 animate-pulse' };
  };

  return (
    <div className="flex flex-col gap-4 p-1 text-white font-mono text-xs select-none">
      {/* Title & Live Connection Status */}
      <div className="flex items-center justify-between pb-3 border-b border-border/50">
        <div className="flex items-center gap-2">
          <Gamepad2 className="w-5 h-5 text-accent animate-pulse" />
          <div>
            <h2 className="text-sm font-bold tracking-wider uppercase text-white leading-none">
              Game Master Studio
            </h2>
            <span className="text-[9px] text-muted-foreground">Tactical Bevy ECS & Alien Society Hub</span>
          </div>
        </div>
        <div className="flex items-center gap-2 bg-black/40 px-2.5 py-1 rounded-full border border-white/5">
          <span
            className={`w-2 h-2 rounded-full ${
              gameConnected
                ? 'bg-emerald-500 shadow-[0_0_8px_#00ff88]'
                : 'bg-amber-500 shadow-[0_0_8px_#ffbb00] animate-ping'
            }`}
          />
          <span className="text-[10px] text-muted-foreground uppercase font-semibold">
            {gameConnected ? 'LIVE ENGINE LINK' : 'STANDBY'}
          </span>
        </div>
      </div>

      {/* ── SUB-NAVIGATION TABS ── */}
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-1 bg-black/40 p-1 rounded-xl border border-white/5">
        {[
          { id: 'telemetry', label: 'Telemetry', icon: Activity },
          { id: 'caverns', label: 'Caves & Boss', icon: Skull },
          { id: 'arsenal', label: 'Arsenal & Perks', icon: Crosshair },
          { id: 'terrain', label: 'Biomes & Topo', icon: Mountain },
          { id: 'trade', label: 'Trade & Ship', icon: Award },
          { id: 'social', label: 'Alien Society', icon: Users },
          { id: 'narrative', label: 'Story Arcs', icon: GitBranch },
          { id: 'supply', label: 'Supply Drops', icon: Package },
          { id: 'drones', label: 'Drones & Beasts', icon: Bot },
          { id: 'aliens', label: 'Alien Quests', icon: Compass },
          { id: 'celestial', label: 'Weather & Stars', icon: Flame },
          { id: 'build', label: 'Architect', icon: Castle },
          { id: 'comms', label: 'Comm Link', icon: Radio },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as GMTab)}
              className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                isActive
                  ? 'bg-accent text-accent-foreground shadow-[0_0_12px_rgba(0,255,200,0.3)]'
                  : 'text-muted-foreground hover:text-white hover:bg-white/5'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ── TAB CONTENT ── */}
      <AnimatePresence mode="wait">
        {/* ══════════════════ TAB 1: TELEMETRY & VITALS ══════════════════ */}
        {activeTab === 'telemetry' && (
          <motion.div
            key="telemetry"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="flex flex-col gap-3.5"
          >
            {/* Live Status Card */}
            <div className="bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-3 backdrop-blur-md shadow-lg">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold tracking-wider text-accent uppercase flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-accent" /> Planetary Telemetry
                </span>
                <span className="text-[10px] text-muted-foreground font-semibold">
                  {isNight ? '🌙 NIGHT ORBIT' : '☀️ DAY PHASE'}
                </span>
              </div>

              {/* Health Bar */}
              <div className="flex flex-col gap-1">
                <div className="flex justify-between items-center text-[10px]">
                  <span className="flex items-center gap-1 text-red-400 font-semibold">
                    <Heart className="w-3 h-3 fill-red-400 text-red-400" /> Player Vitals
                  </span>
                  <span className="font-bold text-white">{health.toFixed(0)} / 100 HP</span>
                </div>
                <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden p-0.5 border border-white/5">
                  <motion.div
                    className={`h-full rounded-full transition-all ${
                      healthPct > 60
                        ? 'bg-gradient-to-r from-emerald-500 to-green-400 shadow-[0_0_8px_#00ff88]'
                        : healthPct > 25
                          ? 'bg-gradient-to-r from-amber-500 to-yellow-400'
                          : 'bg-gradient-to-r from-red-600 to-rose-500 animate-pulse'
                    }`}
                    initial={{ width: '0%' }}
                    animate={{ width: `${healthPct}%` }}
                  />
                </div>
              </div>

              {/* Grid Stats: Position, Gravity, Biome */}
              <div className="grid grid-cols-2 gap-2 text-[10px]">
                <div className="bg-white/5 border border-white/5 rounded-lg p-2 flex flex-col gap-0.5">
                  <span className="text-muted-foreground flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-cyan-400" /> Coordinates (X, Y, Z)
                  </span>
                  <span className="font-bold text-white tracking-wide truncate">
                    [{pos[0]?.toFixed(1)}, {pos[1]?.toFixed(1)}, {pos[2]?.toFixed(1)}]
                  </span>
                </div>

                <div className="bg-white/5 border border-white/5 rounded-lg p-2 flex flex-col gap-0.5">
                  <span className="text-muted-foreground flex items-center gap-1">
                    <Zap className="w-3 h-3 text-amber-400" /> Gravity Boost
                  </span>
                  <span className="font-bold text-amber-400 tracking-wide">
                    {(gravityBoost * 100).toFixed(0)}% Tidal Lift
                  </span>
                </div>
              </div>

              {/* Hero Progression & Perk Matrix */}
              <div className="bg-white/5 border border-white/5 rounded-lg p-2.5 flex flex-col gap-2">
                <div className="flex justify-between items-center text-[10px]">
                  <span className="text-amber-400 font-bold flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Hero Level {level}
                  </span>
                  <span className="text-[9px] bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded-full font-semibold">
                    {skillPoints} Skill Points Available
                  </span>
                </div>
                {/* XP Bar */}
                <div className="flex flex-col gap-0.5">
                  <div className="flex justify-between text-[8.5px] text-muted-foreground">
                    <span>XP Progress</span>
                    <span>{xp % 1000} / 1000 XP</span>
                  </div>
                  <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden border border-white/5">
                    <div
                      className="h-full bg-gradient-to-r from-amber-500 to-yellow-300 rounded-full transition-all duration-300"
                      style={{ width: `${Math.min(100, ((xp % 1000) / 1000) * 100)}%` }}
                    />
                  </div>
                </div>
                {/* Unlocked Perks Badges */}
                <div className="flex flex-wrap gap-1 mt-0.5">
                  {unlockedPerks.length > 0 ? (
                    unlockedPerks.map((perk) => (
                      <span
                        key={perk}
                        className="text-[8.5px] bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-1.5 py-0.5 rounded font-mono font-bold"
                      >
                        ⚡ {perk}
                      </span>
                    ))
                  ) : (
                    <span className="text-[8.5px] text-muted-foreground italic">No skill perks unlocked yet</span>
                  )}
                </div>
              </div>

              {/* Active Arsenal & Munitions Breakdown */}
              <div className="bg-white/5 border border-white/5 rounded-lg p-2.5 flex flex-col gap-2">
                <div className="flex justify-between items-center text-[10px]">
                  <span className="text-cyan-400 font-bold flex items-center gap-1.5">
                    <Crosshair className="w-3.5 h-3.5 text-cyan-400" /> Active Weapon:
                  </span>
                  <span className="text-white font-mono font-bold bg-cyan-500/20 border border-cyan-500/30 px-2 py-0.5 rounded text-[10px]">
                    {equippedWeapon}
                  </span>
                </div>
                <div className="grid grid-cols-5 gap-1 text-[8.5px] text-center">
                  <div className="bg-black/40 border border-white/5 rounded p-1">
                    <span className="text-muted-foreground block text-[7px] uppercase">Pistol</span>
                    <span className="font-bold text-cyan-300">{ammoPistol}</span>
                  </div>
                  <div className="bg-black/40 border border-white/5 rounded p-1">
                    <span className="text-muted-foreground block text-[7px] uppercase">Revolver</span>
                    <span className="font-bold text-amber-300">{ammoRevolver}</span>
                  </div>
                  <div className="bg-black/40 border border-white/5 rounded p-1">
                    <span className="text-muted-foreground block text-[7px] uppercase">Rifle</span>
                    <span className="font-bold text-emerald-300">{ammoRifle}</span>
                  </div>
                  <div className="bg-black/40 border border-white/5 rounded p-1">
                    <span className="text-muted-foreground block text-[7px] uppercase">Sniper</span>
                    <span className="font-bold text-purple-300">{ammoSniper}</span>
                  </div>
                  <div className="bg-black/40 border border-white/5 rounded p-1">
                    <span className="text-muted-foreground block text-[7px] uppercase">Medkits</span>
                    <span className="font-bold text-rose-300">{healthPacks}</span>
                  </div>
                </div>
              </div>

              {/* Equipment & Mobility Badges */}
              <div className="grid grid-cols-3 gap-1.5 text-[8.5px]">
                <div className="bg-white/5 border border-white/5 rounded-lg p-2 flex flex-col gap-1">
                  <span className="text-muted-foreground flex items-center gap-1 text-[8px]">
                    <Shield className="w-3 h-3 text-emerald-400" /> Armor Tier
                  </span>
                  <span className="font-bold text-emerald-300 truncate">{equippedArmor}</span>
                </div>
                <div className="bg-white/5 border border-white/5 rounded-lg p-2 flex flex-col gap-1">
                  <span className="text-muted-foreground flex items-center gap-1 text-[8px]">
                    <Award className="w-3 h-3 text-purple-400" /> Axe Tier
                  </span>
                  <span className="font-bold text-purple-300 truncate">{equippedAxe}</span>
                </div>
                <div className="bg-white/5 border border-white/5 rounded-lg p-2 flex flex-col gap-1">
                  <span className="text-muted-foreground flex items-center gap-1 text-[8px]">
                    <Rocket className="w-3 h-3 text-cyan-400" /> Flight Suit
                  </span>
                  <span className={`font-bold truncate ${hasFlightSuit ? 'text-cyan-300' : 'text-muted-foreground'}`}>
                    {hasFlightSuit ? '⚡ Active' : '❌ Offline'}
                  </span>
                </div>
              </div>

              {/* Active Quest & State Badges */}
              <div className="bg-white/5 border border-white/5 rounded-lg p-2.5 flex flex-col gap-1.5">
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground flex items-center gap-1 text-[10px]">
                    <Award className="w-3 h-3 text-purple-400" /> Active Directive
                  </span>
                  <span className="text-purple-300 font-bold text-[10px] truncate max-w-[170px]">
                    {quest}
                  </span>
                </div>
                <div className="flex gap-1.5 flex-wrap text-[9px]">
                  {isUnderground && (
                    <span className="bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded font-semibold">
                      🕳️ Subterranean Cavern (Depth: {pos[1]?.toFixed(0)}m)
                    </span>
                  )}
                  {isFlying && (
                    <span className="bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 px-2 py-0.5 rounded font-semibold">
                      🚀 Starship Flight
                    </span>
                  )}
                  {customCrosshairEnabled && (
                    <span className="bg-purple-500/20 text-purple-300 border border-purple-500/30 px-2 py-0.5 rounded font-semibold">
                      🎯 Custom HUD Reticle
                    </span>
                  )}
                  {tamedFoxes > 0 && (
                    <span className="bg-orange-500/20 text-orange-300 border border-orange-500/30 px-2 py-0.5 rounded font-semibold">
                      🦊 {tamedFoxes} Tamed Fox
                    </span>
                  )}
                  {!isUnderground && !isFlying && (
                    <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded font-semibold">
                      🌲 Surface Biome
                    </span>
                  )}
                </div>
              </div>

              {/* Full Inventory Breakdown */}
              <div className="flex flex-col gap-1.5">
                <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                  <Package className="w-3 h-3 text-indigo-400" /> Material & Tech Inventory
                </span>
                <div className="grid grid-cols-4 gap-1.5 text-[9px]">
                  {Object.keys(inventory).length > 0 ? (
                    Object.entries(inventory).map(([k, v]) => (
                      <div
                        key={k}
                        className="bg-black/40 border border-white/5 rounded px-2 py-1 flex flex-col items-center truncate"
                      >
                        <span className="text-muted-foreground uppercase block text-[7.5px] truncate w-full text-center">
                          {k.replace('_', ' ')}
                        </span>
                        <span className="font-bold text-accent">{String(v)}</span>
                      </div>
                    ))
                  ) : (
                    <div className="col-span-4 text-center text-muted-foreground py-2 italic text-[9px]">
                      No items gathered yet
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Quick Player Interventions */}
            <div className="bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-2 backdrop-blur-md">
              <span className="text-[11px] font-bold tracking-wider text-accent uppercase flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-accent" /> Player Tactical Interventions
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => sendWorldSpec({ player: { heal: 100 } })}
                  className="flex items-center gap-2 p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 hover:bg-emerald-500/20 text-emerald-300 font-semibold transition-all cursor-pointer active:scale-95 text-[10px]"
                >
                  <Heart className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Full Health Restore</span>
                </button>
                <button
                  onClick={() => sendWorldSpec({ player: { teleport: [0.0, 10.0, 0.0] } })}
                  className="flex items-center gap-2 p-2.5 rounded-lg bg-cyan-500/10 border border-cyan-500/30 hover:bg-cyan-500/20 text-cyan-300 font-semibold transition-all cursor-pointer active:scale-95 text-[10px]"
                >
                  <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Teleport to Base</span>
                </button>
                <button
                  onClick={() => sendWorldSpec({ player: { teleport: [100.0, 8.0, 120.0] } })}
                  className="flex items-center gap-2 p-2.5 rounded-lg bg-purple-500/10 border border-purple-500/30 hover:bg-purple-500/20 text-purple-300 font-semibold transition-all cursor-pointer active:scale-95 text-[10px]"
                >
                  <Castle className="w-3.5 h-3.5 text-purple-400" />
                  <span>Teleport to Temple</span>
                </button>
                <button
                  onClick={() =>
                    sendWorldSpec({
                      player: {
                        give_items: [
                          { item: 'ammo_rifle', quantity: 120 },
                          { item: 'ammo_pistol', quantity: 100 },
                          { item: 'health_pack', quantity: 5 },
                          { item: 'crystal_shard', quantity: 10 },
                          { item: 'titan_core', quantity: 1 },
                        ],
                      },
                    })
                  }
                  className="flex items-center gap-2 p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 hover:bg-amber-500/20 text-amber-300 font-semibold transition-all cursor-pointer active:scale-95 text-[10px]"
                >
                  <Package className="w-3.5 h-3.5 text-amber-400" />
                  <span>Refill Ammo & Cores</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* ══════════════════ TAB: SUBTERRANEAN CAVERNS & BOSS ══════════════════ */}
        {activeTab === 'caverns' && (
          <motion.div
            key="caverns"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="flex flex-col gap-3.5"
          >
            {/* 1. Subterranean Transit Hub */}
            <div className="bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-3 backdrop-blur-md">
              <span className="text-[11px] font-bold tracking-wider text-amber-400 uppercase flex items-center gap-1.5">
                <Skull className="w-3.5 h-3.5 text-amber-400" /> Subterranean Caverns Transit
              </span>
              <p className="text-[10px] text-muted-foreground">
                Descend into the deep obsidian caverns (Y = -145m) with magma rivers, stalactite pillars, and ancient Lithari crystal geodes.
              </p>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => sendWorldSpec({ cave: { teleport_to_cave: true } })}
                  className="flex items-center gap-2 p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 hover:bg-amber-500/20 text-amber-300 font-bold transition-all cursor-pointer active:scale-95 text-[10px]"
                >
                  <span className="text-base">🕳️</span>
                  <div className="flex flex-col text-left">
                    <span>Descent to Caverns</span>
                    <span className="text-[8px] text-amber-400/70 font-normal">Teleport to Y = -145m</span>
                  </div>
                </button>

                <button
                  onClick={() => sendWorldSpec({ cave: { teleport_to_surface: true } })}
                  className="flex items-center gap-2 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 hover:bg-emerald-500/20 text-emerald-300 font-bold transition-all cursor-pointer active:scale-95 text-[10px]"
                >
                  <span className="text-base">🌍</span>
                  <div className="flex flex-col text-left">
                    <span>Ascend to Surface</span>
                    <span className="text-[8px] text-emerald-400/70 font-normal">Return to Y = 5m</span>
                  </div>
                </button>
              </div>
            </div>

            {/* 2. Cave Leviathan Boss Arena */}
            <div className="bg-black/30 border border-rose-500/20 rounded-xl p-3.5 flex flex-col gap-3 backdrop-blur-md">
              <span className="text-[11px] font-bold tracking-wider text-rose-400 uppercase flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-rose-400 animate-pulse" /> Cave Leviathan Boss Encounter
              </span>
              <p className="text-[10px] text-muted-foreground">
                Summon or direct the ancient Subterranean Cave Leviathan. Enrage it into Primordial Fury or discharge an orbital beam strike.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  onClick={() =>
                    sendWorldSpec({
                      cave: { spawn_leviathan: true, enrage_leviathan: true },
                      creatures: [
                        { action: 'Spawn', creature_type: 'Monster', position: [0.0, -145.0, 0.0], count: 1 },
                      ],
                    })
                  }
                  className="flex flex-col items-center justify-center p-3 rounded-lg bg-rose-500/15 border border-rose-500/40 hover:bg-rose-500/25 text-rose-300 font-bold transition-all cursor-pointer active:scale-95 text-[10px] text-center gap-1"
                >
                  <span className="text-lg">🐉</span>
                  <span>Awaken Leviathan</span>
                  <span className="text-[8px] text-rose-400/80 font-normal">Spawn Boss in Arena</span>
                </button>

                <button
                  onClick={() => sendWorldSpec({ cave: { enrage_leviathan: true } })}
                  className="flex flex-col items-center justify-center p-3 rounded-lg bg-amber-500/15 border border-amber-500/40 hover:bg-amber-500/25 text-amber-300 font-bold transition-all cursor-pointer active:scale-95 text-[10px] text-center gap-1"
                >
                  <span className="text-lg">🔥</span>
                  <span>Primordial Fury</span>
                  <span className="text-[8px] text-amber-400/80 font-normal">Enrage Boss (Speed + Dmg)</span>
                </button>

                <button
                  onClick={() => sendWorldSpec({ cave: { defeat_leviathan: true } })}
                  className="flex flex-col items-center justify-center p-3 rounded-lg bg-cyan-500/15 border border-cyan-500/40 hover:bg-cyan-500/25 text-cyan-300 font-bold transition-all cursor-pointer active:scale-95 text-[10px] text-center gap-1"
                >
                  <span className="text-lg">⚡</span>
                  <span>Orbital Strike</span>
                  <span className="text-[8px] text-cyan-400/80 font-normal">Defeat Active Boss</span>
                </button>
              </div>
            </div>

            {/* 3. Deep Cavern Resources & Lore */}
            <div className="bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-2.5 backdrop-blur-md">
              <span className="text-[11px] font-bold tracking-wider text-accent uppercase flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-accent" /> Cavern Geodes & Lore Directives
              </span>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() =>
                    sendWorldSpec({
                      loot: [
                        {
                          action: 'SpawnCoffer',
                          position: [pos[0], -145.0, pos[2]],
                          contents: [
                            { item: 'crystal_shard', quantity: 8 },
                            { item: 'platinum', quantity: 3 },
                            { item: 'titan_core', quantity: 1 },
                          ],
                        },
                      ],
                    })
                  }
                  className="flex items-center gap-2 p-2.5 rounded-lg bg-purple-500/10 border border-purple-500/30 hover:bg-purple-500/20 text-purple-300 font-semibold transition-all cursor-pointer active:scale-95 text-[10px]"
                >
                  <Package className="w-3.5 h-3.5 text-purple-400" />
                  <span>Spawn Crystal Geode</span>
                </button>

                <button
                  onClick={() =>
                    sendWorldSpec({
                      dialogue: {
                        speaker: 'Geomancer Korvath',
                        text: 'The Primordial Leviathan stirs in the subterranean core. Equip your heaviest firearms and void armor before entering the arena!',
                      },
                    })
                  }
                  className="flex items-center gap-2 p-2.5 rounded-lg bg-cyan-500/10 border border-cyan-500/30 hover:bg-cyan-500/20 text-cyan-300 font-semibold transition-all cursor-pointer active:scale-95 text-[10px]"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Broadcast Lithari Lore</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* ══════════════════ TAB: ARSENAL, MUNITIONS & PERKS ══════════════════ */}
        {activeTab === 'arsenal' && (
          <motion.div
            key="arsenal"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="flex flex-col gap-3.5"
          >
            {/* 1. Weapon Loadout Selector */}
            <div className="bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-3 backdrop-blur-md">
              <div className="flex justify-between items-center">
                <span className="text-[11px] font-bold tracking-wider text-cyan-400 uppercase flex items-center gap-1.5">
                  <Crosshair className="w-3.5 h-3.5 text-cyan-400" /> Weapon Loadout Selector
                </span>
                <span className="text-[10px] text-muted-foreground font-semibold">
                  Equipped: <strong className="text-cyan-300">{equippedWeapon}</strong>
                </span>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
                {[
                  { id: 'Pistol', label: 'Blaster Pistol', icon: '🔫' },
                  { id: 'Revolver', label: 'Magnum Revolver', icon: '💥' },
                  { id: 'Rifle', label: 'Assault Rifle', icon: '🎯' },
                  { id: 'Sniper', label: 'Heavy Sniper', icon: '🔭' },
                  { id: 'Melee', label: 'Broadsword', icon: '⚔️' },
                ].map((w) => (
                  <button
                    key={w.id}
                    onClick={() => sendWorldSpec({ player: { equip_weapon: w.id } })}
                    className={`flex flex-col items-center justify-center p-2 rounded-lg border transition-all cursor-pointer active:scale-95 text-[9.5px] gap-1 ${
                      equippedWeapon === w.id
                        ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200 shadow-[0_0_10px_rgba(0,255,255,0.25)]'
                        : 'bg-black/40 border-white/5 hover:border-cyan-500/30 text-muted-foreground hover:text-white'
                    }`}
                  >
                    <span className="text-base">{w.icon}</span>
                    <span className="font-bold">{w.id}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Tactical Munitions Drops */}
            <div className="bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-3 backdrop-blur-md">
              <span className="text-[11px] font-bold tracking-wider text-amber-400 uppercase flex items-center gap-1.5">
                <Package className="w-3.5 h-3.5 text-amber-400" /> Tactical Munitions Drops
              </span>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                <button
                  onClick={() =>
                    sendWorldSpec({
                      player: {
                        give_items: [
                          { item: 'ammo_pistol', quantity: 100 },
                          { item: 'ammo_revolver', quantity: 60 },
                          { item: 'ammo_rifle', quantity: 120 },
                          { item: 'ammo_sniper', quantity: 30 },
                          { item: 'health_pack', quantity: 5 },
                        ],
                      },
                    })
                  }
                  className="col-span-2 sm:col-span-3 flex items-center justify-center gap-2 p-2.5 rounded-lg bg-amber-500/15 border border-amber-500/30 hover:bg-amber-500/25 text-amber-300 font-bold transition-all cursor-pointer active:scale-95 text-[10px]"
                >
                  <Package className="w-3.5 h-3.5 text-amber-400" />
                  <span>📦 Full Munitions & Medkit Crate (+All Ammo Types & 5 Medkits)</span>
                </button>

                <button
                  onClick={() => sendWorldSpec({ player: { give_items: [{ item: 'ammo_pistol', quantity: 100 }] } })}
                  className="flex items-center gap-1.5 p-2 rounded-lg bg-black/40 border border-white/5 hover:border-white/20 text-white font-semibold text-[9.5px] cursor-pointer active:scale-95"
                >
                  <span>🔫</span>
                  <span>+100 Pistol Ammo</span>
                </button>

                <button
                  onClick={() => sendWorldSpec({ player: { give_items: [{ item: 'ammo_revolver', quantity: 60 }] } })}
                  className="flex items-center gap-1.5 p-2 rounded-lg bg-black/40 border border-white/5 hover:border-white/20 text-white font-semibold text-[9.5px] cursor-pointer active:scale-95"
                >
                  <span>💥</span>
                  <span>+60 Revolver Ammo</span>
                </button>

                <button
                  onClick={() => sendWorldSpec({ player: { give_items: [{ item: 'ammo_rifle', quantity: 120 }] } })}
                  className="flex items-center gap-1.5 p-2 rounded-lg bg-black/40 border border-white/5 hover:border-white/20 text-white font-semibold text-[9.5px] cursor-pointer active:scale-95"
                >
                  <span>🎯</span>
                  <span>+120 Rifle Ammo</span>
                </button>

                <button
                  onClick={() => sendWorldSpec({ player: { give_items: [{ item: 'ammo_sniper', quantity: 30 }] } })}
                  className="flex items-center gap-1.5 p-2 rounded-lg bg-black/40 border border-white/5 hover:border-white/20 text-white font-semibold text-[9.5px] cursor-pointer active:scale-95"
                >
                  <span>🔭</span>
                  <span>+30 Sniper Ammo</span>
                </button>

                <button
                  onClick={() => sendWorldSpec({ player: { give_items: [{ item: 'health_pack', quantity: 5 }] } })}
                  className="flex items-center gap-1.5 p-2 rounded-lg bg-rose-500/10 border border-rose-500/30 hover:bg-rose-500/20 text-rose-300 font-semibold text-[9.5px] cursor-pointer active:scale-95"
                >
                  <span>💉</span>
                  <span>+5 Nanite Medkits</span>
                </button>

                <button
                  onClick={() => sendWorldSpec({ player: { give_items: [{ item: 'titan_core', quantity: 2 }] } })}
                  className="flex items-center gap-1.5 p-2 rounded-lg bg-indigo-500/10 border border-indigo-500/30 hover:bg-indigo-500/20 text-indigo-300 font-semibold text-[9.5px] cursor-pointer active:scale-95"
                >
                  <span>🔮</span>
                  <span>+2 Titan Void Cores</span>
                </button>
              </div>
            </div>

            {/* 3. Hero Progression & Skill Tree Perks */}
            <div className="bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-3 backdrop-blur-md">
              <span className="text-[11px] font-bold tracking-wider text-purple-400 uppercase flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-purple-400" /> Hero Progression & Skill Perks
              </span>

              {/* XP & Skill Point Grants */}
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => sendWorldSpec({ player: { add_xp: 500 } })}
                  className="flex items-center justify-center gap-1.5 p-2 rounded-lg bg-purple-500/10 border border-purple-500/30 hover:bg-purple-500/20 text-purple-300 font-bold text-[9.5px] cursor-pointer active:scale-95"
                >
                  <span>⭐ +500 XP</span>
                </button>

                <button
                  onClick={() => sendWorldSpec({ player: { add_xp: 1000 } })}
                  className="flex items-center justify-center gap-1.5 p-2 rounded-lg bg-purple-500/10 border border-purple-500/30 hover:bg-purple-500/20 text-purple-300 font-bold text-[9.5px] cursor-pointer active:scale-95"
                >
                  <span>🌟 +1000 XP (Level Up)</span>
                </button>

                <button
                  onClick={() => sendWorldSpec({ player: { add_skill_points: 3 } })}
                  className="flex items-center justify-center gap-1.5 p-2 rounded-lg bg-amber-500/10 border border-amber-500/30 hover:bg-amber-500/20 text-amber-300 font-bold text-[9.5px] cursor-pointer active:scale-95"
                >
                  <span>✨ +3 Skill Points</span>
                </button>
              </div>

              {/* Unlockable Perks */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {[
                  { id: 'TitanVigor', label: 'Titan Vigor', desc: '+50 Max Health', icon: '🛡️' },
                  { id: 'Overcharge', label: 'Overcharge', desc: '2x Blaster Damage', icon: '⚡' },
                  { id: 'VoidSight', label: 'Void Sight', desc: 'Thermal Target HUD', icon: '👁️' },
                  { id: 'Marksman', label: 'Marksman', desc: '2x Sniper Zoom', icon: '🎯' },
                  { id: 'Quickdraw', label: 'Quickdraw', desc: 'Instant Weapon Swap', icon: '💨' },
                  { id: 'Agility', label: 'Agility Leap', desc: '+50% Jump Boost', icon: '🦘' },
                ].map((perk) => {
                  const isUnlocked = unlockedPerks.includes(perk.id);
                  return (
                    <button
                      key={perk.id}
                      onClick={() => sendWorldSpec({ player: { unlock_perks: [perk.id] } })}
                      className={`flex flex-col text-left p-2.5 rounded-lg border transition-all cursor-pointer active:scale-95 ${
                        isUnlocked
                          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200 shadow-[0_0_8px_rgba(0,255,136,0.2)]'
                          : 'bg-black/40 border-white/5 hover:border-purple-500/30 text-muted-foreground hover:text-white'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold flex items-center gap-1">
                          <span>{perk.icon}</span> {perk.label}
                        </span>
                        {isUnlocked && <span className="text-[8px] text-emerald-400 font-mono">UNLOCKED</span>}
                      </div>
                      <span className="text-[8px] text-muted-foreground mt-0.5">{perk.desc}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 4. Legendary Gear & Mobility */}
            <div className="bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-3 backdrop-blur-md">
              <span className="text-[11px] font-bold tracking-wider text-emerald-400 uppercase flex items-center gap-1.5">
                <Rocket className="w-3.5 h-3.5 text-emerald-400" /> Legendary Gear & Mobility Clearance
              </span>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => sendWorldSpec({ player: { give_items: [{ item: 'flight_suit', quantity: 1 }] } })}
                  className="flex items-center gap-2 p-2.5 rounded-lg bg-cyan-500/10 border border-cyan-500/30 hover:bg-cyan-500/20 text-cyan-300 font-bold transition-all cursor-pointer active:scale-95 text-[10px]"
                >
                  <Rocket className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Grant Cyber Flight Suit</span>
                </button>

                <button
                  onClick={() => sendWorldSpec({ player: { give_items: [{ item: 'platinum_axe', quantity: 1 }] } })}
                  className="flex items-center gap-2 p-2.5 rounded-lg bg-purple-500/10 border border-purple-500/30 hover:bg-purple-500/20 text-purple-300 font-bold transition-all cursor-pointer active:scale-95 text-[10px]"
                >
                  <Award className="w-3.5 h-3.5 text-purple-400" />
                  <span>Grant Platinum Excalibur Axe</span>
                </button>

                <button
                  onClick={() => sendWorldSpec({ player: { give_items: [{ item: 'titan_armor', quantity: 1 }] } })}
                  className="flex items-center gap-2 p-2.5 rounded-lg bg-indigo-500/10 border border-indigo-500/30 hover:bg-indigo-500/20 text-indigo-300 font-bold transition-all cursor-pointer active:scale-95 text-[10px]"
                >
                  <Shield className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Grant Titan Void Battle Armor</span>
                </button>

                <button
                  onClick={() => sendWorldSpec({ player: { give_items: [{ item: 'titan_core', quantity: 3 }] } })}
                  className="flex items-center gap-2 p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 hover:bg-amber-500/20 text-amber-300 font-bold transition-all cursor-pointer active:scale-95 text-[10px]"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>Grant 3x Titan Void Cores</span>
                </button>
              </div>
            </div>

            {/* 5. Live HUD Reticle & Crosshair Calibrator */}
            <div className="bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-3 backdrop-blur-md">
              <div className="flex justify-between items-center">
                <span className="text-[11px] font-bold tracking-wider text-purple-400 uppercase flex items-center gap-1.5">
                  <Crosshair className="w-3.5 h-3.5 text-purple-400" /> Live HUD Reticle Calibrator
                </span>
                <span className="text-[10px] text-muted-foreground font-semibold">
                  Status: <strong className={customCrosshairEnabled ? 'text-emerald-400' : 'text-muted-foreground'}>
                    {customCrosshairEnabled ? 'Custom Reticle Active' : 'Default HUD'}
                  </strong>
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <button
                  onClick={() => sendWorldSpec({ crosshair: { enabled: true, preset: 'Tactical Cross' } })}
                  className="flex flex-col items-center justify-center p-2.5 rounded-lg bg-black/40 border border-white/10 hover:border-purple-500/40 text-purple-300 font-bold transition-all cursor-pointer active:scale-95 text-[9.5px] gap-1"
                >
                  <span className="text-lg">🎯</span>
                  <span>Tactical Cross</span>
                  <span className="text-[7.5px] text-muted-foreground font-normal">Precision Mil-Dot</span>
                </button>

                <button
                  onClick={() => sendWorldSpec({ crosshair: { enabled: true, preset: 'Cyber Ring' } })}
                  className="flex flex-col items-center justify-center p-2.5 rounded-lg bg-black/40 border border-white/10 hover:border-cyan-500/40 text-cyan-300 font-bold transition-all cursor-pointer active:scale-95 text-[9.5px] gap-1"
                >
                  <span className="text-lg">⭕</span>
                  <span>Cyber Ring</span>
                  <span className="text-[7.5px] text-muted-foreground font-normal">Holo Arc Sight</span>
                </button>

                <button
                  onClick={() => sendWorldSpec({ crosshair: { enabled: true, preset: 'Sniper Scope' } })}
                  className="flex flex-col items-center justify-center p-2.5 rounded-lg bg-black/40 border border-white/10 hover:border-amber-500/40 text-amber-300 font-bold transition-all cursor-pointer active:scale-95 text-[9.5px] gap-1"
                >
                  <span className="text-lg">🔭</span>
                  <span>Sniper Scope</span>
                  <span className="text-[7.5px] text-muted-foreground font-normal">Long-Range Rangefinder</span>
                </button>

                <button
                  onClick={() => sendWorldSpec({ crosshair: { enabled: false, preset: 'Default' } })}
                  className="flex flex-col items-center justify-center p-2.5 rounded-lg bg-black/40 border border-white/10 hover:border-white/20 text-muted-foreground hover:text-white font-bold transition-all cursor-pointer active:scale-95 text-[9.5px] gap-1"
                >
                  <span className="text-lg">🖥️</span>
                  <span>Default HUD</span>
                  <span className="text-[7.5px] text-muted-foreground font-normal">Classic Reticle</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* ══════════════════ TAB: BIOMES & TOPOGRAPHY ══════════════════ */}
        {activeTab === 'terrain' && (
          <motion.div
            key="terrain"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="flex flex-col gap-3.5"
          >
            {/* 1. 7 Biomes Selector & Real-Time Biome Mutator */}
            <div className="bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-3 backdrop-blur-md">
              <span className="text-[11px] font-bold tracking-wider text-emerald-400 uppercase flex items-center gap-1.5">
                <Mountain className="w-3.5 h-3.5 text-emerald-400" /> Planetary Biomes & Splatmaps
              </span>
              <p className="text-[10px] text-muted-foreground">
                Select a biome to mutate the ecosystem, shader splatmaps, and vegetation rules.
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {[
                  { id: 'Temperate', name: 'Temperate (Lush)', color: 'border-emerald-500/40 text-emerald-300 bg-emerald-950/20' },
                  { id: 'Arid', name: 'Arid (Desert / Clay)', color: 'border-amber-500/40 text-amber-300 bg-amber-950/20' },
                  { id: 'Tundra', name: 'Tundra (Moss / Charcoal)', color: 'border-teal-500/40 text-teal-300 bg-teal-950/20' },
                  { id: 'Arctic', name: 'Arctic (Glacial Snow)', color: 'border-cyan-500/40 text-cyan-300 bg-cyan-950/20' },
                  { id: 'Volcanic', name: '🌋 Volcanic (Ash / Obsidian)', color: 'border-orange-500/40 text-orange-300 bg-orange-950/20' },
                  { id: 'SkyIsland', name: '🪐 Sky Island (Crystal Flora)', color: 'border-purple-500/40 text-purple-300 bg-purple-950/20' },
                  { id: 'DeepCavern', name: '💎 Deep Cavern (Glow Fungi)', color: 'border-indigo-500/40 text-indigo-300 bg-indigo-950/20' },
                ].map((b) => (
                  <button
                    key={b.id}
                    onClick={() => {
                      setSelectedBiome(b.id);
                      const px = Math.round(pos[0] + 600);
                      const pz = Math.round(pos[2] + 600);
                      sendWorldSpec({
                        terrain: {
                          set_biomes: [
                            { x: Math.max(0, px), z: Math.max(0, pz), biome: b.id },
                          ],
                        },
                      });
                    }}
                    className={`p-2 rounded-lg border text-left text-[10px] font-bold transition-all cursor-pointer ${
                      selectedBiome === b.id
                        ? 'border-accent bg-accent/20 text-accent shadow-[0_0_10px_rgba(0,255,200,0.3)]'
                        : `${b.color} hover:brightness-125`
                    }`}
                  >
                    {b.name}
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Topography Presets & Mountain/Ridge Controls */}
            <div className="bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-3 backdrop-blur-md">
              <span className="text-[11px] font-bold tracking-wider text-accent uppercase flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-accent" /> Topography Presets & Multifractals
              </span>

              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { id: 'AlpineRidges', name: '🏔️ Alpine Ranges & Razor Ridges', scale: 35.0, sharp: 2.2, flat: 0.7, warp: 1.4, step: 0.0 },
                  { id: 'CanyonMesas', name: '🏜️ Canyonlands & Terraced Mesas', scale: 24.0, sharp: 0.8, flat: 0.85, warp: 0.6, step: 6.0 },
                  { id: 'RollingPlains', name: '🌲 Rolling Foothills & Plains', scale: 10.0, sharp: 0.3, flat: 0.9, warp: 0.4, step: 0.0 },
                  { id: 'VolcanicCalderas', name: '🌋 Volcanic Calderas & Crags', scale: 40.0, sharp: 2.8, flat: 0.4, warp: 1.8, step: 2.0 },
                  { id: 'SkySpirePlateaus', name: '🪐 Sky Spire Archipelagos', scale: 48.0, sharp: 2.6, flat: 0.5, warp: 2.2, step: 4.0 },
                ].map((preset) => (
                  <button
                    key={preset.id}
                    onClick={() => {
                      setSelectedTopography(preset.id);
                      setMountainScale(preset.scale);
                      setRidgeSharpness(preset.sharp);
                      setValleyFlatness(preset.flat);
                      setDomainWarp(preset.warp);
                      setTerraceSteps(preset.step);
                      sendWorldSpec({
                        terrain: {
                          topography_preset: preset.id,
                          mountain_scale: preset.scale,
                          ridge_sharpness: preset.sharp,
                          valley_flatness: preset.flat,
                          domain_warp: preset.warp,
                          terrace_steps: preset.step,
                        },
                      });
                    }}
                    className={`p-2 rounded-lg border text-left text-[9.5px] font-semibold transition-all cursor-pointer ${
                      selectedTopography === preset.id
                        ? 'border-accent bg-accent/20 text-accent shadow-[0_0_8px_rgba(0,255,200,0.3)]'
                        : 'border-white/10 bg-white/5 text-white/80 hover:bg-white/10'
                    }`}
                  >
                    {preset.name}
                  </button>
                ))}
              </div>

              {/* Sliders */}
              <div className="flex flex-col gap-2.5 mt-1 text-[10px]">
                {/* Mountain Scale */}
                <div className="flex flex-col gap-1">
                  <div className="flex justify-between items-center text-muted-foreground">
                    <span>🏔️ Mountain Elevation Scale</span>
                    <span className="font-bold text-white">{mountainScale.toFixed(0)}m</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="60"
                    step="1"
                    value={mountainScale}
                    onChange={(e) => setMountainScale(parseFloat(e.target.value))}
                    className="accent-accent cursor-pointer h-1.5 bg-white/10 rounded-lg appearance-none"
                  />
                </div>

                {/* Ridge Sharpness */}
                <div className="flex flex-col gap-1">
                  <div className="flex justify-between items-center text-muted-foreground">
                    <span>🔪 Ridge Sharpness (Razor Spines)</span>
                    <span className="font-bold text-white">{ridgeSharpness.toFixed(1)}</span>
                  </div>
                  <input
                    type="range"
                    min="0.1"
                    max="3.5"
                    step="0.1"
                    value={ridgeSharpness}
                    onChange={(e) => setRidgeSharpness(parseFloat(e.target.value))}
                    className="accent-cyan-400 cursor-pointer h-1.5 bg-white/10 rounded-lg appearance-none"
                  />
                </div>

                {/* Valley Flatness */}
                <div className="flex flex-col gap-1">
                  <div className="flex justify-between items-center text-muted-foreground">
                    <span>🏡 Valley Flatness (Habitable Plains)</span>
                    <span className="font-bold text-white">{(valleyFlatness * 100).toFixed(0)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0.0"
                    max="1.0"
                    step="0.05"
                    value={valleyFlatness}
                    onChange={(e) => setValleyFlatness(parseFloat(e.target.value))}
                    className="accent-emerald-400 cursor-pointer h-1.5 bg-white/10 rounded-lg appearance-none"
                  />
                </div>

                {/* Domain Warping */}
                <div className="flex flex-col gap-1">
                  <div className="flex justify-between items-center text-muted-foreground">
                    <span>Snaking Ridge Curvature (Domain Warp)</span>
                    <span className="font-bold text-white">{domainWarp.toFixed(1)}</span>
                  </div>
                  <input
                    type="range"
                    min="0.0"
                    max="3.0"
                    step="0.1"
                    value={domainWarp}
                    onChange={(e) => setDomainWarp(parseFloat(e.target.value))}
                    className="accent-purple-400 cursor-pointer h-1.5 bg-white/10 rounded-lg appearance-none"
                  />
                </div>

                {/* Terrace Cliff Steps */}
                <div className="flex flex-col gap-1">
                  <div className="flex justify-between items-center text-muted-foreground">
                    <span>🏛️ Terrace / Mesa Step Interval</span>
                    <span className="font-bold text-white">{terraceSteps > 0.5 ? `${terraceSteps.toFixed(1)}m` : 'Smooth (Off)'}</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="12"
                    step="1"
                    value={terraceSteps}
                    onChange={(e) => setTerraceSteps(parseFloat(e.target.value))}
                    className="accent-amber-400 cursor-pointer h-1.5 bg-white/10 rounded-lg appearance-none"
                  />
                </div>
              </div>
            </div>

            {/* 3. Circular Ground Flattening */}
            <div className="bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-2.5 backdrop-blur-md">
              <span className="text-[11px] font-bold tracking-wider text-cyan-400 uppercase flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-cyan-400" /> Ground Leveling & Foundation Excavator
              </span>
              <div className="grid grid-cols-2 gap-2 text-[10px]">
                <div className="flex flex-col gap-1">
                  <span className="text-muted-foreground">Radius: {flattenRadius}m</span>
                  <input
                    type="range"
                    min="5"
                    max="60"
                    step="5"
                    value={flattenRadius}
                    onChange={(e) => setFlattenRadius(parseFloat(e.target.value))}
                    className="accent-cyan-400 cursor-pointer h-1.5 bg-white/10 rounded-lg appearance-none"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-muted-foreground">Target Height: {flattenHeight}m</span>
                  <input
                    type="range"
                    min="-5"
                    max="30"
                    step="0.5"
                    value={flattenHeight}
                    onChange={(e) => setFlattenHeight(parseFloat(e.target.value))}
                    className="accent-cyan-400 cursor-pointer h-1.5 bg-white/10 rounded-lg appearance-none"
                  />
                </div>
              </div>
              <button
                onClick={() =>
                  sendWorldSpec({
                    terrain: {
                      flatten_area: {
                        center: [pos[0], pos[2]],
                        radius: flattenRadius,
                        target_height: flattenHeight,
                      },
                    },
                  })
                }
                className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-gradient-to-r from-cyan-600 to-blue-600 text-white font-bold hover:brightness-110 transition-all text-xs cursor-pointer active:scale-95 shadow-[0_0_10px_rgba(0,200,255,0.2)]"
              >
                <span>🚜 Flatten Ground Under Player</span>
              </button>
            </div>
          </motion.div>
        )}

        {/* ══════════════════ TAB 2: LIVING ALIEN SOCIETY & FACTION MATRIX ══════════════════ */}
        {activeTab === 'social' && (
          <motion.div
            key="social"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="flex flex-col gap-3.5"
          >
            {/* Faction Trust Dashboard */}
            <div className="bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-3 backdrop-blur-md">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold tracking-wider text-cyan-400 uppercase flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-cyan-400" /> Alien Faction Trust Matrix
                </span>
                <span className="text-[9px] text-muted-foreground">Dynamic Reputation Engine</span>
              </div>

              <div className="flex flex-col gap-2">
                {Object.entries(factions).map(([key, f]) => {
                  const trust = f.trust_score;
                  const disp = getDisposition(trust);
                  const trustPct = Math.min(100, Math.max(0, ((trust + 100) / 200) * 100));

                  return (
                    <div
                      key={key}
                      className="bg-white/5 border border-white/5 rounded-lg p-2.5 flex flex-col gap-1.5"
                    >
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-white text-[10.5px]">{f.faction}</span>
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-[8.5px] px-1.5 py-0.5 rounded font-bold border ${disp.color}`}
                          >
                            {disp.label}
                          </span>
                          <span
                            className={`font-bold text-[10px] ${
                              trust >= 0 ? 'text-emerald-400' : 'text-rose-400'
                            }`}
                          >
                            {trust > 0 ? `+${trust}` : trust} Trust
                          </span>
                        </div>
                      </div>

                      {/* Trust Bar */}
                      <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            trust >= 30
                              ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                              : trust >= 0
                                ? 'bg-gradient-to-r from-blue-500 to-cyan-400'
                                : 'bg-gradient-to-r from-rose-600 to-red-500'
                          }`}
                          style={{ width: `${trustPct}%` }}
                        />
                      </div>

                      {/* Notable Events Ticker */}
                      {f.notable_events && f.notable_events.length > 0 && (
                        <span className="text-[8.5px] text-muted-foreground italic truncate">
                          📜 {f.notable_events[f.notable_events.length - 1]}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* NPC Dossiers & Memory Network */}
            <div className="bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-3 backdrop-blur-md">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold tracking-wider text-purple-400 uppercase flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5 text-purple-400" /> NPC Intelligence & Dossiers
                </span>
                <span className="text-[9px] text-muted-foreground">Select for Dialogue Interrogation</span>
              </div>

              {/* NPC Selector Grid */}
              <div className="grid grid-cols-2 gap-1.5">
                {Object.values(npcs).map((npc) => {
                  const isSelected = selectedNpcObj?.name === npc.name;
                  const disp = getDisposition(npc.trust_toward_player);

                  return (
                    <button
                      key={npc.name}
                      onClick={() => {
                        setSelectedNpcForDialogue(npc.name);
                        handleInterrogateNpc(npc.name, 'Greetings');
                      }}
                      className={`p-2 rounded-lg border text-left flex flex-col gap-1 transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-purple-500/20 border-purple-500/50 shadow-[0_0_12px_rgba(160,50,255,0.2)]'
                          : 'bg-white/5 border-white/5 hover:bg-white/10'
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-white text-[10px]">{npc.name}</span>
                        <span
                          className={`text-[8px] font-bold px-1 rounded border ${disp.color}`}
                        >
                          {npc.trust_toward_player >= 0
                            ? `+${npc.trust_toward_player}`
                            : npc.trust_toward_player}
                        </span>
                      </div>
                      <span className="text-[8.5px] text-muted-foreground truncate">{npc.role}</span>
                      <div className="flex gap-1 flex-wrap">
                        {npc.personality_traits.map((t) => (
                          <span
                            key={t}
                            className="bg-black/40 text-purple-300 px-1 py-0.2 rounded text-[7.5px]"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Active NPC Detailed Dossier & Dialogue Card */}
              {selectedNpcObj && (
                <div className="bg-black/50 border border-purple-500/30 rounded-xl p-3 flex flex-col gap-2.5 mt-1">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-bold text-purple-300 text-xs flex items-center gap-1.5">
                        <Bot className="w-3.5 h-3.5 text-purple-400" /> {selectedNpcObj.name}
                      </h3>
                      <span className="text-[9px] text-muted-foreground">
                        {selectedNpcObj.role} • {selectedNpcObj.faction} • {selectedNpcObj.location}
                      </span>
                    </div>
                    <span className="text-[9px] bg-white/10 px-2 py-0.5 rounded font-bold text-accent">
                      {selectedNpcObj.species}
                    </span>
                  </div>

                  {/* Inter-NPC Relationships */}
                  {selectedNpcObj.relationships &&
                    Object.keys(selectedNpcObj.relationships).length > 0 && (
                      <div className="flex flex-col gap-1 bg-white/5 p-2 rounded-lg">
                        <span className="text-[8.5px] text-muted-foreground font-bold uppercase">
                          Affinity Web with other NPCs:
                        </span>
                        <div className="flex gap-2 flex-wrap">
                          {Object.entries(selectedNpcObj.relationships).map(([other, aff]) => (
                            <span key={other} className="text-[8.5px] text-slate-300">
                              {other}:{' '}
                              <strong
                                className={aff >= 0 ? 'text-emerald-400' : 'text-rose-400'}
                              >
                                {aff > 0 ? `+${aff}` : aff}
                              </strong>
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                  {/* Episodic Memories */}
                  {selectedNpcObj.memories && selectedNpcObj.memories.length > 0 && (
                    <div className="flex flex-col gap-1 bg-white/5 p-2 rounded-lg">
                      <span className="text-[8.5px] text-muted-foreground font-bold uppercase">
                        Recent Episodic Memories:
                      </span>
                      <div className="flex flex-col gap-1 max-h-24 overflow-y-auto">
                        {selectedNpcObj.memories.slice(-3).map((m) => (
                          <div key={m.id} className="text-[8.5px] flex items-start gap-1">
                            <span className="text-purple-400">❖</span>
                            <span className="text-slate-300 flex-1">{m.description}</span>
                            <span
                              className={`font-bold ${
                                m.impact_on_trust >= 0 ? 'text-emerald-400' : 'text-rose-400'
                              }`}
                            >
                              ({m.impact_on_trust > 0 ? `+${m.impact_on_trust}` : m.impact_on_trust})
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Dynamic Dialogue Response Display */}
                  {lastNpcDialogue && lastNpcDialogue.npc_name === selectedNpcObj.name && (
                    <div className="bg-purple-950/40 border border-purple-500/40 rounded-lg p-2.5 flex flex-col gap-1">
                      <div className="flex justify-between items-center text-[8.5px]">
                        <span className="text-purple-300 font-bold uppercase">
                          🗣️ Spoken Response:
                        </span>
                        <span className="text-muted-foreground">{lastNpcDialogue.disposition}</span>
                      </div>
                      <p className="text-[9.5px] text-white leading-relaxed italic">
                        "{lastNpcDialogue.greeting}"
                      </p>
                    </div>
                  )}

                  {/* Direct NPC Interrogation Input */}
                  <div className="flex gap-2 mt-1">
                    <input
                      type="text"
                      value={interrogationInput}
                      onChange={(e) => setInterrogationInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          handleInterrogateNpc(selectedNpcObj.name, interrogationInput);
                          setInterrogationInput('');
                        }
                      }}
                      placeholder={`Converse with ${selectedNpcObj.name}...`}
                      className="flex-1 bg-white/5 border border-white/10 rounded-lg px-2.5 py-1.5 text-white placeholder:text-muted-foreground text-xs"
                    />
                    <button
                      onClick={() => {
                        handleInterrogateNpc(selectedNpcObj.name, interrogationInput);
                        setInterrogationInput('');
                      }}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-bold transition-all text-xs"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Speak</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Social Event & Gossip Simulator */}
            <div className="bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-2.5 backdrop-blur-md">
              <span className="text-[11px] font-bold tracking-wider text-amber-400 uppercase flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Simulate Social Actions & Gossip
              </span>
              <p className="text-[9.5px] text-muted-foreground">
                Trigger social encounters to propagate rumors and shift faction alignments in real-time.
              </p>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() =>
                    handleSimulateSocialAction(
                      'Gift Rare Crystal',
                      'Geomancer Korvath',
                      15,
                      'The newcomer gifted a resonant crystal shard to the Lithari Circle!'
                    )
                  }
                  className="flex items-center gap-1.5 p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/30 hover:bg-cyan-500/20 text-cyan-300 text-[9.5px] font-bold transition-all active:scale-95 text-left"
                >
                  <Gift className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  <span>Gift Crystal Shard (+15 Lithari)</span>
                </button>

                <button
                  onClick={() =>
                    handleSimulateSocialAction(
                      'Slay Outcast Marauder',
                      'Chieftain Zylar',
                      10,
                      'The commander eradicated a rogue Outcast marauder near the perimeter!'
                    )
                  }
                  className="flex items-center gap-1.5 p-2 rounded-lg bg-red-500/10 border border-red-500/30 hover:bg-red-500/20 text-red-300 text-[9.5px] font-bold transition-all active:scale-95 text-left"
                >
                  <Skull className="w-3.5 h-3.5 text-red-400 shrink-0" />
                  <span>Slay Raider (+10 Council / -20 Outcast)</span>
                </button>

                <button
                  onClick={() =>
                    handleSimulateSocialAction(
                      'Assist Vanguard Scout',
                      'Scout Kael',
                      18,
                      'The explorer charted dangerous planetary caves alongside Scout Kael!'
                    )
                  }
                  className="flex items-center gap-1.5 p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 hover:bg-emerald-500/20 text-emerald-300 text-[9.5px] font-bold transition-all active:scale-95 text-left"
                >
                  <Compass className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Chart Rift (+18 Vanguard)</span>
                </button>

                <button
                  onClick={() =>
                    handleSimulateSocialAction(
                      'Trade Quantum Relic',
                      'Trade-Baron Krynn',
                      22,
                      'A lucrative interstellar trade contract was finalized with the Merchant Guild!'
                    )
                  }
                  className="flex items-center gap-1.5 p-2 rounded-lg bg-amber-500/10 border border-amber-500/30 hover:bg-amber-500/20 text-amber-300 text-[9.5px] font-bold transition-all active:scale-95 text-left"
                >
                  <Package className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>Trade Relic (+22 Guild)</span>
                </button>
              </div>

              {/* Live Gossip Feed */}
              <div className="bg-black/50 border border-white/5 rounded-lg p-2 flex flex-col gap-1.5 mt-1">
                <span className="text-[8.5px] text-muted-foreground uppercase font-bold flex items-center gap-1">
                  <Radio className="w-3 h-3 text-accent" /> Live Gossip Network Ticker:
                </span>
                <div className="flex flex-col gap-1">
                  {gossipFeed.slice(-3).map((g, idx) => (
                    <div key={idx} className="text-[8.5px] text-slate-300 flex items-start gap-1">
                      <span className="text-amber-400">⚡</span>
                      <span className="italic">{g}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* ══════════════════ TAB 3: DYNAMIC STORY ARCS & NARRATIVE ENGINE ══════════════════ */}
        {activeTab === 'narrative' && (
          <motion.div
            key="narrative"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="flex flex-col gap-3.5"
          >
            {/* Active Story Arcs */}
            <div className="bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-3 backdrop-blur-md">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold tracking-wider text-accent uppercase flex items-center gap-1.5">
                  <GitBranch className="w-3.5 h-3.5 text-accent" /> Dynamic Narrative Campaigns
                </span>
                <span className="text-[9px] text-muted-foreground">Procedural Multi-Stage Arcs</span>
              </div>

              <div className="flex flex-col gap-3">
                {storyArcs.map((arc) => (
                  <div
                    key={arc.id}
                    className="bg-white/5 border border-white/10 rounded-xl p-3 flex flex-col gap-2.5"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-bold text-white text-xs">{arc.title}</h3>
                        <p className="text-[9px] text-muted-foreground leading-relaxed mt-0.5">
                          {arc.synopsis}
                        </p>
                      </div>
                      <span className="text-[8.5px] bg-accent/20 text-accent px-2 py-0.5 rounded font-bold border border-accent/30">
                        {arc.sponsoring_faction}
                      </span>
                    </div>

                    {/* Stages Timeline */}
                    <div className="flex flex-col gap-2 mt-1">
                      {arc.stages.map((stg, sIdx) => {
                        const isCurrent = arc.active_stage === sIdx;
                        const isPast = arc.active_stage > sIdx || stg.is_completed;
                        const progressPct =
                          stg.required_count > 0
                            ? Math.min(100, (stg.current_progress / stg.required_count) * 100)
                            : 100;

                        return (
                          <div
                            key={stg.stage_index}
                            className={`p-2.5 rounded-lg border flex flex-col gap-1.5 ${
                              isCurrent
                                ? 'bg-accent/10 border-accent/40 shadow-[0_0_8px_rgba(0,255,200,0.15)]'
                                : isPast
                                  ? 'bg-white/5 border-white/5 opacity-70'
                                  : 'bg-black/30 border-white/5 opacity-40'
                            }`}
                          >
                            <div className="flex justify-between items-center">
                              <span className="font-bold text-[10px] text-white flex items-center gap-1.5">
                                {isPast ? (
                                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                                ) : isCurrent ? (
                                  <span className="w-2 h-2 rounded-full bg-accent animate-ping" />
                                ) : (
                                  <span className="w-2 h-2 rounded-full bg-white/20" />
                                )}
                                Stage {sIdx + 1}: {stg.title}
                              </span>
                              <span className="text-[8.5px] text-muted-foreground">
                                {stg.assigned_npc} • {stg.target_location}
                              </span>
                            </div>

                            <p className="text-[9px] text-slate-300">{stg.objective}</p>

                            {/* Progress Tracker */}
                            {stg.required_count > 1 && (
                              <div className="flex flex-col gap-1 mt-0.5">
                                <div className="flex justify-between text-[8px] text-muted-foreground">
                                  <span>Progress:</span>
                                  <span>
                                    {stg.current_progress} / {stg.required_count}
                                  </span>
                                </div>
                                <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                                  <div
                                    className="h-full bg-accent rounded-full transition-all"
                                    style={{ width: `${progressPct}%` }}
                                  />
                                </div>
                              </div>
                            )}

                            {/* Moral Choice Branching Cards */}
                            {stg.moral_choice && (
                              <div className="bg-black/60 border border-amber-500/40 rounded-lg p-2.5 flex flex-col gap-2 mt-1">
                                <div className="flex items-center gap-1.5 text-amber-300 font-bold text-[9.5px]">
                                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                                  <span>Moral Decision Fork:</span>
                                </div>
                                <p className="text-[9px] text-slate-300 italic">
                                  "{stg.moral_choice.prompt}"
                                </p>

                                <div className="grid grid-cols-2 gap-2 mt-1">
                                  <button
                                    onClick={() =>
                                      handleChooseStoryOption(
                                        arc.id,
                                        stg.stage_index,
                                        stg.moral_choice!.option_a.id
                                      )
                                    }
                                    className="p-2 rounded-lg bg-cyan-500/15 border border-cyan-500/40 hover:bg-cyan-500/25 text-left flex flex-col gap-1 transition-all cursor-pointer active:scale-95"
                                  >
                                    <span className="font-bold text-cyan-300 text-[9px]">
                                      {stg.moral_choice.option_a.label}
                                    </span>
                                    <span className="text-[8px] text-muted-foreground leading-tight">
                                      {stg.moral_choice.option_a.consequence_desc}
                                    </span>
                                    <span className="text-[7.5px] text-emerald-400 font-semibold">
                                      +{stg.moral_choice.option_a.trust_reward} {stg.moral_choice.option_a.favored_faction}
                                    </span>
                                  </button>

                                  <button
                                    onClick={() =>
                                      handleChooseStoryOption(
                                        arc.id,
                                        stg.stage_index,
                                        stg.moral_choice!.option_b.id
                                      )
                                    }
                                    className="p-2 rounded-lg bg-rose-500/15 border border-rose-500/40 hover:bg-rose-500/25 text-left flex flex-col gap-1 transition-all cursor-pointer active:scale-95"
                                  >
                                    <span className="font-bold text-rose-300 text-[9px]">
                                      {stg.moral_choice.option_b.label}
                                    </span>
                                    <span className="text-[8px] text-muted-foreground leading-tight">
                                      {stg.moral_choice.option_b.consequence_desc}
                                    </span>
                                    <span className="text-[7.5px] text-emerald-400 font-semibold">
                                      +{stg.moral_choice.option_b.trust_reward} {stg.moral_choice.option_b.favored_faction}
                                    </span>
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* AI Story Arc Synthesizer */}
            <div className="bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-2.5 backdrop-blur-md">
              <span className="text-[11px] font-bold tracking-wider text-purple-400 uppercase flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-purple-400" /> Synthesize AI Campaign Arc
              </span>
              <p className="text-[9.5px] text-muted-foreground">
                Synthesize custom multi-stage sci-fi storylines with dynamic NPC assignments and moral forks.
              </p>

              {/* Story Preset Buttons */}
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  {
                    label: '🪐 The Rift of Elders',
                    prompt: 'Dimensional anomalies are cracking the temple foundation; recover the 3 void keystones.',
                  },
                  {
                    label: '🕳️ Titan of the Deep',
                    prompt: 'A gargantuan bio-construct awoke in subterranean mines; investigate with Scout Kael.',
                  },
                  {
                    label: '⚡ The Stolen Singularity',
                    prompt: 'Outcast raiders confiscated an accretion crystal; negotiate or assault their lair.',
                  },
                  {
                    label: '💎 Crystalline Metamorphosis',
                    prompt: 'Lithari shamans require planetary resonance attunement during the total eclipse.',
                  },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    onClick={() => handleSynthesizeStoryArc(preset.prompt)}
                    className="p-2 rounded bg-white/5 border border-white/10 hover:bg-white/10 text-[9px] font-bold text-purple-300 text-left transition-all active:scale-95 truncate"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              {/* Custom Arc Input */}
              <div className="flex gap-2 mt-1">
                <input
                  type="text"
                  value={arcPromptInput}
                  onChange={(e) => setArcPromptInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleSynthesizeStoryArc(arcPromptInput);
                    }
                  }}
                  placeholder="Describe your custom story campaign arc..."
                  className="flex-1 bg-white/5 border border-white/10 rounded-lg px-2.5 py-1.5 text-white placeholder:text-muted-foreground text-xs"
                />
                <button
                  onClick={() => handleSynthesizeStoryArc(arcPromptInput)}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 hover:brightness-110 text-white font-bold transition-all text-xs"
                >
                  <Sparkles className="w-3.5 h-3.5 text-white" />
                  <span>Synthesize</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* ══════════════════ TAB: ECONOMY, TRADE & STARSHIP ══════════════════ */}
        {activeTab === 'trade' && (
          <motion.div
            key="trade"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="flex flex-col gap-3.5"
          >
            {/* 1. Starship Repair Stages & Flight Authorization */}
            <div className="bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-3 backdrop-blur-md">
              <span className="text-[11px] font-bold tracking-wider text-cyan-400 uppercase flex items-center gap-1.5">
                <Rocket className="w-3.5 h-3.5 text-cyan-400" /> Starship Restoration & Orbital Flight
              </span>
              <p className="text-[10px] text-muted-foreground">
                Authorize starship hull repairs, conduit installations, and quantum drive synchronization.
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() =>
                    sendWorldSpec({
                      player: {
                        give_items: [
                          { item: 'steel', quantity: 20 },
                          { item: 'platinum', quantity: 15 },
                          { item: 'crystal_shard', quantity: 10 },
                          { item: 'robot_parts', quantity: 10 },
                          { item: 'alien_tech', quantity: 10 },
                        ],
                      },
                    })
                  }
                  className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg bg-white/5 border border-cyan-500/30 text-cyan-300 font-semibold hover:border-cyan-400 hover:bg-cyan-950/30 text-xs transition-all cursor-pointer active:scale-95"
                >
                  <Package className="w-3.5 h-3.5" />
                  <span>Grant All Repair Materials</span>
                </button>
                <button
                  onClick={() =>
                    sendWorldSpec({
                      quest: { set_active: 'StarshipLaunch', set_progress: 5 },
                      player: {
                        give_items: [{ item: 'starship_repaired', quantity: 1 }],
                      },
                    })
                  }
                  className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg bg-gradient-to-r from-cyan-600 to-indigo-600 text-white font-bold hover:brightness-110 text-xs transition-all cursor-pointer active:scale-95 shadow-[0_0_12px_rgba(0,220,255,0.3)]"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>🚀 Authorize Orbital Flight</span>
                </button>
              </div>
            </div>

            {/* 2. Barter Goods & Item Grants */}
            <div className="bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-3 backdrop-blur-md">
              <span className="text-[11px] font-bold tracking-wider text-amber-400 uppercase flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-amber-400" /> Universal Materials & Alien Pelts
              </span>

              <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5 text-[9px]">
                {[
                  { id: 'alien_tech', label: 'Alien Tech', icon: '📡' },
                  { id: 'crystal_shard', label: 'Crystals', icon: '💎' },
                  { id: 'monster_core', label: 'Monster Core', icon: '🔮' },
                  { id: 'fox_pelt', label: 'Fox Pelt', icon: '🦊' },
                  { id: 'alien_pelt', label: 'Alien Pelt', icon: '👽' },
                  { id: 'kangaroo_fur', label: 'Kangaroo Fur', icon: '🦘' },
                  { id: 'alien_feather', label: 'Alien Feather', icon: '🪶' },
                  { id: 'robot_parts', label: 'Robot Parts', icon: '⚙️' },
                  { id: 'gold', label: 'Gold Ore', icon: '🪙' },
                  { id: 'platinum', label: 'Platinum Ore', icon: '✨' },
                  { id: 'silver', label: 'Silver Ore', icon: '🥈' },
                  { id: 'steel', label: 'Refined Steel', icon: '🛡️' },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setSelectedTradeItem(item.id)}
                    className={`p-1.5 rounded border flex flex-col items-center gap-0.5 cursor-pointer transition-all ${
                      selectedTradeItem === item.id
                        ? 'border-accent bg-accent/20 text-accent font-bold shadow-[0_0_8px_rgba(0,255,200,0.3)]'
                        : 'border-white/10 bg-white/5 text-muted-foreground hover:text-white'
                    }`}
                  >
                    <span>{item.icon}</span>
                    <span className="truncate w-full text-center">{item.label}</span>
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-between gap-3 mt-1">
                <div className="flex-1 flex flex-col gap-1 text-[10px]">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Quantity</span>
                    <span className="font-bold text-white">{tradeQuantity} units</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="100"
                    step="5"
                    value={tradeQuantity}
                    onChange={(e) => setTradeQuantity(parseInt(e.target.value))}
                    className="accent-amber-400 cursor-pointer h-1.5 bg-white/10 rounded-lg appearance-none"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() =>
                      sendWorldSpec({
                        player: {
                          give_items: [{ item: selectedTradeItem, quantity: tradeQuantity }],
                        },
                      })
                    }
                    className="py-2 px-3 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-300 font-bold hover:bg-amber-500/30 text-xs cursor-pointer active:scale-95"
                  >
                    🎁 Grant to Pack
                  </button>
                  <button
                    onClick={() =>
                      sendWorldSpec({
                        loot: [
                          {
                            action: 'SpawnCoffer',
                            position: [pos[0], pos[1], pos[2]],
                            contents: [{ item: selectedTradeItem, quantity: tradeQuantity }],
                          },
                        ],
                      })
                    }
                    className="py-2 px-3 rounded-lg bg-white/5 border border-white/20 text-white font-bold hover:bg-white/10 text-xs cursor-pointer active:scale-95"
                  >
                    📦 Drop Coffer
                  </button>
                </div>
              </div>
            </div>

            {/* 3. Barter Rate Modifier */}
            <div className="bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-2.5 backdrop-blur-md">
              <span className="text-[11px] font-bold tracking-wider text-purple-400 uppercase flex items-center gap-1.5">
                <Coins className="w-3.5 h-3.5 text-purple-400" /> Alien Village Trade Ratio Override
              </span>
              <div className="flex flex-col gap-1 text-[10px]">
                <div className="flex justify-between text-muted-foreground">
                  <span>Alien Tech per Unit of Gold/Crystals</span>
                  <span className="font-bold text-white">{tradeRatio.toFixed(1)}:1</span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="10.0"
                  step="0.5"
                  value={tradeRatio}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    setTradeRatio(val);
                    sendWorldSpec({
                      trade: [
                        { material: 'gold', alien_tech_per_unit: val },
                        { material: 'crystal_shard', alien_tech_per_unit: val * 1.5 },
                      ],
                    });
                  }}
                  className="accent-purple-400 cursor-pointer h-1.5 bg-white/10 rounded-lg appearance-none"
                />
              </div>
            </div>
          </motion.div>
        )}

        {/* ══════════════════ TAB 4: TACTICAL SUPPLY DROPS ══════════════════ */}
        {activeTab === 'supply' && (
          <motion.div
            key="supply"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="flex flex-col gap-3.5"
          >
            <div className="bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-3 backdrop-blur-md">
              <span className="text-[11px] font-bold tracking-wider text-amber-400 uppercase flex items-center gap-1.5">
                <Package className="w-3.5 h-3.5 text-amber-400" /> Orbital Supply Drop Launcher
              </span>
              <p className="text-[10px] text-muted-foreground">
                Deploys high-altitude falling supply crates with parachutes, touchdown audio,
                and vertical holographic locator beacon light beams.
              </p>

              {/* Loadout Presets */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    sendWorldSpec({
                      loot: [
                        {
                          action: 'SpawnCoffer',
                          position: [pos[0], pos[1] + 30.0, pos[2]],
                          contents: [
                            { item: 'Rifle Ammo', quantity: 120 },
                            { item: 'Shotgun Shells', quantity: 30 },
                            { item: 'Medkit', quantity: 5 },
                          ],
                        },
                      ],
                    });
                  }}
                  className="flex flex-col gap-1 p-2.5 rounded-lg bg-red-500/10 border border-red-500/30 hover:bg-red-500/20 text-left transition-all active:scale-95 group"
                >
                  <div className="flex items-center gap-1.5 font-bold text-red-300 text-[10px]">
                    <Crosshair className="w-3.5 h-3.5 text-red-400" /> Combat Munitions
                  </div>
                  <span className="text-[8.5px] text-muted-foreground">
                    120 Rifle Ammo, 30 Shotgun, 5 Medkits
                  </span>
                </button>

                <button
                  onClick={() => {
                    sendWorldSpec({
                      loot: [
                        {
                          action: 'SpawnCoffer',
                          position: [pos[0], pos[1] + 30.0, pos[2]],
                          contents: [
                            { item: 'Crystal Shards', quantity: 25 },
                            { item: 'Alien Tech', quantity: 15 },
                            { item: 'Robot Parts', quantity: 10 },
                          ],
                        },
                      ],
                    });
                  }}
                  className="flex flex-col gap-1 p-2.5 rounded-lg bg-cyan-500/10 border border-cyan-500/30 hover:bg-cyan-500/20 text-left transition-all active:scale-95 group"
                >
                  <div className="flex items-center gap-1.5 font-bold text-cyan-300 text-[10px]">
                    <Zap className="w-3.5 h-3.5 text-cyan-400" /> Quantum Tech & Relics
                  </div>
                  <span className="text-[8.5px] text-muted-foreground">
                    25 Crystal Shards, 15 Alien Tech, 10 Robot Parts
                  </span>
                </button>

                <button
                  onClick={() => {
                    sendWorldSpec({
                      loot: [
                        {
                          action: 'SpawnCoffer',
                          position: [pos[0], pos[1] + 30.0, pos[2]],
                          contents: [
                            { item: 'Wood', quantity: 100 },
                            { item: 'Iron', quantity: 50 },
                            { item: 'Copper', quantity: 30 },
                            { item: 'Gold', quantity: 20 },
                          ],
                        },
                      ],
                    });
                  }}
                  className="flex flex-col gap-1 p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 hover:bg-amber-500/20 text-left transition-all active:scale-95 group"
                >
                  <div className="flex items-center gap-1.5 font-bold text-amber-300 text-[10px]">
                    <Boxes className="w-3.5 h-3.5 text-amber-400" /> Architectural Cache
                  </div>
                  <span className="text-[8.5px] text-muted-foreground">
                    100 Wood, 50 Iron, 30 Copper, 20 Gold
                  </span>
                </button>

                <button
                  onClick={() => {
                    sendWorldSpec({
                      loot: [
                        {
                          action: 'SpawnCoffer',
                          position: [pos[0], pos[1] + 30.0, pos[2]],
                          contents: [
                            { item: 'Ancient Key', quantity: 2 },
                            { item: 'Gold', quantity: 75 },
                            { item: 'Crystal Shards', quantity: 30 },
                          ],
                        },
                      ],
                    });
                  }}
                  className="flex flex-col gap-1 p-2.5 rounded-lg bg-purple-500/10 border border-purple-500/30 hover:bg-purple-500/20 text-left transition-all active:scale-95 group"
                >
                  <div className="flex items-center gap-1.5 font-bold text-purple-300 text-[10px]">
                    <Award className="w-3.5 h-3.5 text-purple-400" /> Ancient Vault Relics
                  </div>
                  <span className="text-[8.5px] text-muted-foreground">
                    2 Ancient Keys, 75 Gold, 30 Shards
                  </span>
                </button>
              </div>

              {/* Custom Supply Drop Builder */}
              <div className="bg-white/5 border border-white/5 rounded-lg p-3 flex flex-col gap-2 mt-1">
                <span className="text-[10px] font-bold text-white uppercase flex items-center gap-1">
                  <Sliders className="w-3 h-3 text-accent" /> Custom Crate Payload
                </span>
                <div className="grid grid-cols-2 gap-2 text-[9px]">
                  <div>
                    <label className="text-muted-foreground">Ammo Quantity: {customAmmoQty}</label>
                    <input
                      type="range"
                      min="30"
                      max="300"
                      step="30"
                      value={customAmmoQty}
                      onChange={(e) => setCustomAmmoQty(parseInt(e.target.value))}
                      className="w-full accent-accent h-1 bg-white/10 rounded"
                    />
                  </div>
                  <div>
                    <label className="text-muted-foreground">Medkits: {customMedkitQty}</label>
                    <input
                      type="range"
                      min="1"
                      max="15"
                      step="1"
                      value={customMedkitQty}
                      onChange={(e) => setCustomMedkitQty(parseInt(e.target.value))}
                      className="w-full accent-emerald-400 h-1 bg-white/10 rounded"
                    />
                  </div>
                  <div>
                    <label className="text-muted-foreground">Crystals: {customCrystalQty}</label>
                    <input
                      type="range"
                      min="5"
                      max="50"
                      step="5"
                      value={customCrystalQty}
                      onChange={(e) => setCustomCrystalQty(parseInt(e.target.value))}
                      className="w-full accent-cyan-400 h-1 bg-white/10 rounded"
                    />
                  </div>
                  <div>
                    <label className="text-muted-foreground">Alien Tech: {customTechQty}</label>
                    <input
                      type="range"
                      min="2"
                      max="25"
                      step="1"
                      value={customTechQty}
                      onChange={(e) => setCustomTechQty(parseInt(e.target.value))}
                      className="w-full accent-purple-400 h-1 bg-white/10 rounded"
                    />
                  </div>
                </div>

                <button
                  onClick={() =>
                    sendWorldSpec({
                      loot: [
                        {
                          action: 'SpawnCoffer',
                          position: [pos[0], pos[1] + 35.0, pos[2]],
                          contents: [
                            { item: 'Rifle Ammo', quantity: customAmmoQty },
                            { item: 'Medkit', quantity: customMedkitQty },
                            { item: 'Crystal Shards', quantity: customCrystalQty },
                            { item: 'Alien Tech', quantity: customTechQty },
                          ],
                        },
                      ],
                    })
                  }
                  className="mt-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-gradient-to-r from-amber-600 to-yellow-500 text-black font-bold hover:brightness-110 transition-all cursor-pointer active:scale-95 shadow-[0_0_12px_rgba(255,190,0,0.3)] text-xs"
                >
                  <Package className="w-4 h-4 text-black" />
                  <span>Launch Custom Supply Drop</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* ══════════════════ TAB 5: COMBAT DRONES & FOX TAMING ══════════════════ */}
        {activeTab === 'drones' && (
          <motion.div
            key="drones"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="flex flex-col gap-3.5"
          >
            {/* Autonomous Robot Defenders */}
            <div className="bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-3 backdrop-blur-md">
              <span className="text-[11px] font-bold tracking-wider text-indigo-400 uppercase flex items-center gap-1.5">
                <Bot className="w-3.5 h-3.5 text-indigo-400" /> Autonomous Combat Robot Defenders
              </span>
              <p className="text-[10px] text-muted-foreground">
                Deploys cybernetic combat drones with formation escort physics, floating hover bobs,
                and rapid plasma blaster bursts against hostile threats.
              </p>

              <div className="flex items-center justify-between bg-white/5 p-2 rounded-lg text-[10px]">
                <span className="text-muted-foreground">Squadron Size:</span>
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4].map((count) => (
                    <button
                      key={count}
                      onClick={() => setDroneCount(count)}
                      className={`w-7 h-6 rounded flex items-center justify-center font-bold text-xs cursor-pointer ${
                        droneCount === count
                          ? 'bg-indigo-500 text-white'
                          : 'bg-black/40 text-muted-foreground hover:text-white'
                      }`}
                    >
                      {count}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() =>
                    sendWorldSpec({
                      companions: [{ action: 'SpawnDefenders', count: droneCount }],
                    })
                  }
                  className="flex items-center justify-center gap-1.5 p-2.5 rounded-lg bg-indigo-500/20 border border-indigo-500/40 hover:bg-indigo-500/30 text-indigo-200 font-bold transition-all active:scale-95 text-xs"
                >
                  <Bot className="w-4 h-4 text-indigo-400" />
                  <span>Deploy {droneCount} Defenders</span>
                </button>

                <button
                  onClick={() =>
                    sendWorldSpec({
                      companions: [{ action: 'DismissDefenders' }],
                    })
                  }
                  className="flex items-center justify-center gap-1.5 p-2.5 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 text-muted-foreground hover:text-white font-medium transition-all active:scale-95 text-xs"
                >
                  <Trash2 className="w-4 h-4 text-slate-400" />
                  <span>Dismiss Drones</span>
                </button>
              </div>
            </div>

            {/* Companion Fox & Creature Behavior Overrides */}
            <div className="bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-3 backdrop-blur-md">
              <span className="text-[11px] font-bold tracking-wider text-amber-400 uppercase flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Beast Taming & AI Behavioral Directives
              </span>

              <div className="flex flex-col gap-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={foxName}
                    onChange={(e) => setFoxName(e.target.value)}
                    placeholder="Companion Fox Name..."
                    className="flex-1 bg-white/5 border border-white/10 rounded-lg px-2.5 py-1.5 text-white placeholder:text-muted-foreground text-xs"
                  />
                  <button
                    onClick={() =>
                      sendWorldSpec({
                        companions: [
                          { action: 'TameFox', radius: 50.0, name: foxName || 'Tempest Fox' },
                        ],
                      })
                    }
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-500 text-black font-bold hover:brightness-110 transition-all text-xs"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-black" />
                    <span>Tame Fox</span>
                  </button>
                </div>

                {/* Global Creature AI Overrides */}
                <div className="grid grid-cols-3 gap-1.5 mt-1">
                  <button
                    onClick={() =>
                      sendWorldSpec({
                        creatures: [
                          {
                            action: 'GlobalBehavior',
                            creature_type: 'Monster',
                            behavior: 'docile',
                          },
                        ],
                      })
                    }
                    className="flex items-center justify-center gap-1 p-2 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-[9.5px] font-semibold active:scale-95"
                  >
                    <Shield className="w-3 h-3 text-emerald-400" /> Docile Beasts
                  </button>
                  <button
                    onClick={() =>
                      sendWorldSpec({
                        creatures: [
                          {
                            action: 'GlobalBehavior',
                            creature_type: 'Monster',
                            behavior: 'flee',
                          },
                        ],
                      })
                    }
                    className="flex items-center justify-center gap-1 p-2 rounded bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-[9.5px] font-semibold active:scale-95"
                  >
                    <Wind className="w-3 h-3 text-cyan-400" /> Panic & Flee
                  </button>
                  <button
                    onClick={() =>
                      sendWorldSpec({
                        creatures: [
                          {
                            action: 'GlobalBehavior',
                            creature_type: 'Monster',
                            behavior: 'berserk',
                          },
                        ],
                      })
                    }
                    className="flex items-center justify-center gap-1 p-2 rounded bg-red-500/10 border border-red-500/30 text-red-300 text-[9.5px] font-semibold active:scale-95"
                  >
                    <Flame className="w-3 h-3 text-red-400" /> Berserk Swarm
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* ══════════════════ TAB 6: ALIEN ENCOUNTERS & QUEST INJECTION ══════════════════ */}
        {activeTab === 'aliens' && (
          <motion.div
            key="aliens"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="flex flex-col gap-3.5"
          >
            {/* Outpost & Ruin Spawner */}
            <div className="bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-3 backdrop-blur-md">
              <span className="text-[11px] font-bold tracking-wider text-cyan-400 uppercase flex items-center gap-1.5">
                <Castle className="w-3.5 h-3.5 text-cyan-400" /> Procedural Alien Outpost Compounds
              </span>
              <p className="text-[10px] text-muted-foreground">
                Spawns complete research outposts with glowing obelisk beacons, hovering crystal cores,
                cyber metal barrier perimeters, watchtowers, and patrolling alien sentries.
              </p>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() =>
                    sendWorldSpec({
                      structures: [
                        {
                          action: 'Place',
                          structure_type: 'Alien Outpost Alpha',
                          position: [pos[0] + 12.0, pos[1], pos[2] + 12.0],
                          rotation_yaw: 0.0,
                        },
                      ],
                    })
                  }
                  className="flex items-center justify-center gap-1.5 p-2.5 rounded-lg bg-cyan-500/15 border border-cyan-500/40 hover:bg-cyan-500/25 text-cyan-200 font-bold transition-all active:scale-95 text-xs"
                >
                  <Castle className="w-4 h-4 text-cyan-400" />
                  <span>Establish Outpost Alpha</span>
                </button>

                <button
                  onClick={() =>
                    sendWorldSpec({
                      structures: [
                        {
                          action: 'Place',
                          structure_type: 'Ancient Ruin Site',
                          position: [pos[0] - 14.0, pos[1], pos[2] - 14.0],
                          rotation_yaw: 45.0,
                        },
                      ],
                    })
                  }
                  className="flex items-center justify-center gap-1.5 p-2.5 rounded-lg bg-purple-500/15 border border-purple-500/40 hover:bg-purple-500/25 text-purple-200 font-bold transition-all active:scale-95 text-xs"
                >
                  <Mountain className="w-4 h-4 text-purple-400" />
                  <span>Spawn Ruin Site</span>
                </button>
              </div>
            </div>

            {/* Custom NPC Approach & Dialogue Injector */}
            <div className="bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-2.5 backdrop-blur-md">
              <span className="text-[11px] font-bold tracking-wider text-emerald-400 uppercase flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-emerald-400" /> NPC Dialogue & Quest Injector
              </span>
              <p className="text-[10px] text-muted-foreground">
                Commands an Alien NPC to sprint to the player, initiate conversational dialogue,
                and inject a custom directive into the in-game quest HUD.
              </p>

              <div className="flex flex-col gap-2 text-[10px]">
                <div>
                  <label className="text-muted-foreground block mb-0.5">Speaker Name:</label>
                  <input
                    type="text"
                    value={npcSpeaker}
                    onChange={(e) => setNpcSpeaker(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-white text-xs"
                  />
                </div>

                <div>
                  <label className="text-muted-foreground block mb-0.5">Spoken Dialogue Text:</label>
                  <textarea
                    rows={2}
                    value={npcDialogue}
                    onChange={(e) => setNpcDialogue(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-lg p-2 text-white text-xs resize-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-muted-foreground block mb-0.5">Quest Title:</label>
                    <input
                      type="text"
                      value={questTitle}
                      onChange={(e) => setQuestTitle(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-white text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-muted-foreground block mb-0.5">Required Count:</label>
                    <input
                      type="number"
                      min="1"
                      max="20"
                      value={questCount}
                      onChange={(e) => setQuestCount(parseInt(e.target.value) || 1)}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-white text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-muted-foreground block mb-0.5">Quest Objective:</label>
                  <input
                    type="text"
                    value={questDesc}
                    onChange={(e) => setQuestDesc(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-white text-xs"
                  />
                </div>

                <button
                  onClick={() =>
                    sendWorldSpec({
                      creatures: [
                        {
                          action: 'ApproachPlayer',
                          npc_name: npcSpeaker,
                          creature_type: 'Alien',
                          dialogue_text: npcDialogue,
                          custom_quest: {
                            title: questTitle,
                            description: questDesc,
                            objective_count: questCount,
                            npc_name: npcSpeaker,
                          },
                        },
                      ],
                    })
                  }
                  className="mt-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-500 text-white font-bold hover:brightness-110 transition-all cursor-pointer active:scale-95 shadow-[0_0_12px_rgba(0,255,180,0.3)] text-xs"
                >
                  <Bot className="w-4 h-4 text-white" />
                  <span>Dispatch Alien Elder Quest</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* ══════════════════ TAB 7: CELESTIAL & WEATHER ══════════════════ */}
        {activeTab === 'celestial' && (
          <motion.div
            key="celestial"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="flex flex-col gap-3.5"
          >
            {/* Doomed Neptune Planet Consumption */}
            <div className="bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-3 backdrop-blur-md">
              <span className="text-[11px] font-bold tracking-wider text-red-400 uppercase flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-red-400" /> Doomed Planet Consumption Cataclysm
              </span>
              <p className="text-[10px] text-muted-foreground">
                Triggers inward gravitational spiral, tidal spaghettification stretching,
                ring disruption, relativistic plasma jet beams, and relativistic accretion flaring.
              </p>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() =>
                    sendWorldSpec({
                      celestial: { trigger_planet_consumption: true },
                    })
                  }
                  className="flex items-center justify-center gap-1.5 py-2.5 px-2.5 rounded-lg bg-gradient-to-r from-red-950 to-amber-950 border border-red-500/40 text-red-300 font-bold hover:border-red-400 hover:text-white transition-all cursor-pointer active:scale-95 shadow-[0_0_12px_rgba(255,0,0,0.2)] text-xs"
                >
                  <Flame className="w-3.5 h-3.5 text-red-500 animate-bounce" />
                  <span>Trigger Destruction</span>
                </button>
                <button
                  onClick={() =>
                    sendWorldSpec({
                      celestial: { trigger_planet_consumption: false },
                    })
                  }
                  className="flex items-center justify-center gap-1.5 py-2.5 px-2.5 rounded-lg bg-white/5 border border-cyan-500/30 text-cyan-300 font-medium hover:border-cyan-400 hover:text-white transition-all cursor-pointer active:scale-95 text-xs"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Restore Planet</span>
                </button>
              </div>

              {/* Black Hole Gravity Multiplier */}
              <div className="flex flex-col gap-1 text-[10px] mt-1">
                <div className="flex justify-between items-center text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Zap className="w-3 h-3 text-purple-400" /> Singularity Gravitational Pull
                  </span>
                  <span className="font-bold text-white">{bhStrength.toFixed(1)}× Pull</span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="4.0"
                  step="0.1"
                  value={bhStrength}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    setBhStrength(val);
                    sendWorldSpec({ celestial: { black_hole_strength: val } });
                  }}
                  className="accent-purple-400 cursor-pointer h-1.5 bg-white/10 rounded-lg appearance-none"
                />
              </div>
            </div>

            {/* Atmospheric Gravity & Float Controls */}
            <div className="bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-3 backdrop-blur-md">
              <span className="text-[11px] font-bold tracking-wider text-accent uppercase flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-accent" /> Night Super-Jump & Float Physics
              </span>

              {/* Night Jump Multiplier */}
              <div className="flex flex-col gap-1 text-[10px]">
                <div className="flex justify-between items-center text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Moon className="w-3 h-3 text-cyan-400" /> Night Jump Multiplier
                  </span>
                  <span className="font-bold text-white">{jumpMult.toFixed(1)}×</span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="5.0"
                  step="0.1"
                  value={jumpMult}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    setJumpMult(val);
                    sendWorldSpec({ gravity: { night_jump_multiplier: val } });
                  }}
                  className="accent-accent cursor-pointer h-1.5 bg-white/10 rounded-lg appearance-none"
                />
              </div>

              {/* Ascent Float */}
              <div className="flex flex-col gap-1 text-[10px]">
                <div className="flex justify-between items-center text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Zap className="w-3 h-3 text-amber-400" /> Ascent Float Factor
                  </span>
                  <span className="font-bold text-white">{ascentFloat.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min="0.0"
                  max="1.0"
                  step="0.05"
                  value={ascentFloat}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    setAscentFloat(val);
                    sendWorldSpec({ gravity: { ascent_float_factor: val } });
                  }}
                  className="accent-amber-400 cursor-pointer h-1.5 bg-white/10 rounded-lg appearance-none"
                />
              </div>

              {/* Descent Float */}
              <div className="flex flex-col gap-1 text-[10px]">
                <div className="flex justify-between items-center text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <RefreshCw className="w-3 h-3 text-emerald-400" /> Descent Float Factor (Lunar Landing)
                  </span>
                  <span className="font-bold text-white">{descentFloat.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min="0.0"
                  max="1.0"
                  step="0.05"
                  value={descentFloat}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    setDescentFloat(val);
                    sendWorldSpec({ gravity: { descent_float_factor: val } });
                  }}
                  className="accent-emerald-400 cursor-pointer h-1.5 bg-white/10 rounded-lg appearance-none"
                />
              </div>

              {/* Day Speed */}
              <div className="flex flex-col gap-1 text-[10px]">
                <div className="flex justify-between items-center text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Sun className="w-3 h-3 text-yellow-400" /> Day Orbit Speed
                  </span>
                  <span className="font-bold text-white">{(daySpeed * 100).toFixed(1)}%</span>
                </div>
                <input
                  type="range"
                  min="0.005"
                  max="0.1"
                  step="0.005"
                  value={daySpeed}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    setDaySpeed(val);
                    sendWorldSpec({ celestial: { day_speed: val } });
                  }}
                  className="accent-yellow-400 cursor-pointer h-1.5 bg-white/10 rounded-lg appearance-none"
                />
              </div>
            </div>

            {/* Weather Simulation */}
            <div className="bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-3 backdrop-blur-md">
              <span className="text-[11px] font-bold tracking-wider text-cyan-400 uppercase flex items-center gap-1.5">
                <CloudFog className="w-3.5 h-3.5 text-cyan-400" /> Weather & Atmospheric Dynamics
              </span>

              {/* Fog Density Slider */}
              <div className="flex flex-col gap-1 text-[10px]">
                <div className="flex justify-between items-center text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <CloudFog className="w-3 h-3 text-cyan-300" /> Fog Density
                  </span>
                  <span className="font-bold text-white">{(fogDensity * 100).toFixed(0)}%</span>
                </div>
                <input
                  type="range"
                  min="0.0"
                  max="1.0"
                  step="0.05"
                  value={fogDensity}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    setFogDensity(val);
                    sendWorldSpec({ weather: { fog_density: val } });
                  }}
                  className="accent-cyan-400 cursor-pointer h-1.5 bg-white/10 rounded-lg appearance-none"
                />
              </div>

              {/* Storm Intensity Slider */}
              <div className="flex flex-col gap-1 text-[10px]">
                <div className="flex justify-between items-center text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <CloudRain className="w-3 h-3 text-blue-400" /> Storm & Thunder Rumble
                  </span>
                  <span className="font-bold text-white">{(stormIntensity * 100).toFixed(0)}%</span>
                </div>
                <input
                  type="range"
                  min="0.0"
                  max="1.0"
                  step="0.05"
                  value={stormIntensity}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    setStormIntensity(val);
                    sendWorldSpec({ weather: { storm_intensity: val } });
                  }}
                  className="accent-blue-400 cursor-pointer h-1.5 bg-white/10 rounded-lg appearance-none"
                />
              </div>

              {/* Quick Weather Presets */}
              <div className="grid grid-cols-4 gap-1.5 mt-1">
                <button
                  onClick={() => {
                    setFogDensity(0.0);
                    setStormIntensity(0.0);
                    sendWorldSpec({
                      weather: { weather_kind: 'Clear', fog_density: 0.0, storm_intensity: 0.0, wind: [0.0, 0.0, 1.0] },
                    });
                  }}
                  className="flex items-center justify-center gap-1 p-2 rounded bg-white/5 border border-white/10 hover:bg-white/10 text-[9px] font-bold text-amber-300 transition-all active:scale-95"
                >
                  <Sun className="w-3 h-3 text-amber-400" /> Clear
                </button>
                <button
                  onClick={() => {
                    setFogDensity(0.25);
                    setStormIntensity(0.1);
                    sendWorldSpec({
                      weather: { weather_kind: 'Cloudy', fog_density: 0.25, storm_intensity: 0.1, wind: [0.2, 0.0, 4.0] },
                    });
                  }}
                  className="flex items-center justify-center gap-1 p-2 rounded bg-white/5 border border-white/10 hover:bg-white/10 text-[9px] font-bold text-slate-300 transition-all active:scale-95"
                >
                  <CloudFog className="w-3 h-3 text-slate-300" /> Cloudy
                </button>
                <button
                  onClick={() => {
                    setFogDensity(0.35);
                    setStormIntensity(0.5);
                    sendWorldSpec({
                      weather: { weather_kind: 'Rain', fog_density: 0.35, storm_intensity: 0.5, wind: [0.5, 0.2, 8.0] },
                    });
                  }}
                  className="flex items-center justify-center gap-1 p-2 rounded bg-white/5 border border-white/10 hover:bg-white/10 text-[9px] font-bold text-blue-300 transition-all active:scale-95"
                >
                  <CloudRain className="w-3 h-3 text-blue-400" /> Rain
                </button>
                <button
                  onClick={() => {
                    setFogDensity(0.5);
                    setStormIntensity(1.0);
                    sendWorldSpec({
                      weather: { weather_kind: 'Storm', fog_density: 0.5, storm_intensity: 1.0, wind: [1.0, 0.2, 25.0] },
                    });
                  }}
                  className="flex items-center justify-center gap-1 p-2 rounded bg-white/5 border border-white/10 hover:bg-white/10 text-[9px] font-bold text-indigo-300 transition-all active:scale-95"
                >
                  <Zap className="w-3 h-3 text-indigo-400" /> Storm
                </button>
                <button
                  onClick={() => {
                    setFogDensity(0.4);
                    setStormIntensity(0.4);
                    sendWorldSpec({
                      weather: { weather_kind: 'Snow', fog_density: 0.4, storm_intensity: 0.4, wind: [0.4, 0.1, 5.0] },
                    });
                  }}
                  className="flex items-center justify-center gap-1 p-2 rounded bg-white/5 border border-white/10 hover:bg-white/10 text-[9px] font-bold text-cyan-200 transition-all active:scale-95"
                >
                  <Snowflake className="w-3 h-3 text-cyan-300" /> Snow
                </button>
                <button
                  onClick={() => {
                    setFogDensity(0.75);
                    setStormIntensity(0.9);
                    sendWorldSpec({
                      weather: { weather_kind: 'Snow', fog_density: 0.75, storm_intensity: 0.9, wind: [1.2, 0.4, 28.0] },
                    });
                  }}
                  className="flex items-center justify-center gap-1 p-2 rounded bg-white/5 border border-white/10 hover:bg-white/10 text-[9px] font-bold text-cyan-400 transition-all active:scale-95"
                >
                  <Wind className="w-3 h-3 text-cyan-400" /> Blizzard
                </button>
                <button
                  onClick={() => {
                    setFogDensity(0.6);
                    setStormIntensity(0.7);
                    sendWorldSpec({
                      weather: { weather_kind: 'VolcanicAsh', fog_density: 0.6, storm_intensity: 0.7, wind: [0.8, 0.1, 12.0] },
                    });
                  }}
                  className="flex items-center justify-center gap-1 p-2 rounded bg-orange-950/40 border border-orange-500/30 hover:bg-orange-950/60 text-[9px] font-bold text-orange-300 transition-all active:scale-95"
                >
                  <Flame className="w-3 h-3 text-orange-400" /> Volcanic Ash
                </button>
                <button
                  onClick={() => {
                    setFogDensity(0.45);
                    setStormIntensity(0.85);
                    sendWorldSpec({
                      weather: { weather_kind: 'GravityStorm', fog_density: 0.45, storm_intensity: 0.85, wind: [0.5, 1.0, 18.0] },
                    });
                  }}
                  className="flex items-center justify-center gap-1 p-2 rounded bg-purple-950/40 border border-purple-500/30 hover:bg-purple-950/60 text-[9px] font-bold text-purple-300 transition-all active:scale-95"
                >
                  <Sparkles className="w-3 h-3 text-purple-400" /> Gravity Storm
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* ══════════════════ TAB 8: PROCEDURAL ARCHITECT ══════════════════ */}
        {activeTab === 'build' && (
          <motion.div
            key="build"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="flex flex-col gap-3.5"
          >
            <div className="bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-3 backdrop-blur-md">
              <span className="text-[11px] font-bold tracking-wider text-purple-400 uppercase flex items-center gap-1.5">
                <Castle className="w-3.5 h-3.5 text-purple-400" /> Modular Building & Procedural Walls
              </span>

              {/* Modular Piece Spawner */}
              <div className="grid grid-cols-3 gap-1.5 text-[9.5px]">
                {[
                  { name: 'Cyber Metal Wall', type: 'CyberMetalWall' },
                  { name: 'Granite Fortress', type: 'GraniteFortressWall' },
                  { name: 'Palisade Fence', type: 'PalisadeFence' },
                  { name: 'Lookout Tower', type: 'Watchtower' },
                  { name: 'Staircase', type: 'Staircase' },
                  { name: 'Wooden Bridge', type: 'WoodenBridge' },
                ].map((item) => (
                  <button
                    key={item.type}
                    onClick={() =>
                      sendWorldSpec({
                        structures: [
                          {
                            action: 'Place',
                            structure_type: item.type,
                            position: [pos[0] + 3.0, pos[1], pos[2] + 3.0],
                            rotation_yaw: 0.0,
                          },
                        ],
                      })
                    }
                    className="p-2 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 text-white font-medium transition-all active:scale-95 truncate text-center"
                  >
                    + {item.name}
                  </button>
                ))}
              </div>

              {/* Wall Enclosure Around Player */}
              <button
                onClick={() =>
                  sendWorldSpec({
                    structures: [
                      {
                        action: 'BuildWall',
                        style: 'CyberMetal',
                        start: [pos[0] - 12.0, pos[1], pos[2] - 12.0],
                        end: [pos[0] + 12.0, pos[1], pos[2] - 12.0],
                      },
                      {
                        action: 'BuildWall',
                        style: 'CyberMetal',
                        start: [pos[0] + 12.0, pos[1], pos[2] - 12.0],
                        end: [pos[0] + 12.0, pos[1], pos[2] + 12.0],
                      },
                    ],
                  })
                }
                className="flex items-center justify-center gap-1.5 p-2 rounded-lg bg-purple-500/15 border border-purple-500/30 hover:bg-purple-500/25 text-purple-200 font-bold transition-all active:scale-95 text-xs"
              >
                <Castle className="w-3.5 h-3.5 text-purple-400" />
                <span>Build Cyber Perimeter Walls</span>
              </button>

              {/* Demolition Tool */}
              <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-2.5 flex flex-col gap-2 mt-1">
                <div className="flex justify-between items-center text-[10px]">
                  <span className="text-red-300 font-bold flex items-center gap-1">
                    <Trash2 className="w-3 h-3 text-red-400" /> Demolition Radius
                  </span>
                  <span className="text-white font-bold">{demoRadius}m</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="100"
                  step="5"
                  value={demoRadius}
                  onChange={(e) => setDemoRadius(parseFloat(e.target.value))}
                  className="accent-red-500 h-1 bg-white/10 rounded"
                />
                <button
                  onClick={() =>
                    sendWorldSpec({
                      structures: [{ action: 'Demolish', center: pos, radius: demoRadius }],
                    })
                  }
                  className="flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded bg-red-600/30 hover:bg-red-600/50 border border-red-500/40 text-red-200 font-bold text-xs active:scale-95"
                >
                  <Trash2 className="w-3.5 h-3.5 text-red-400" />
                  <span>Demolish Nearby Structures ({demoRadius}m)</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* ══════════════════ TAB 9: TACTICAL COMM LINK & AI CONSOLE ══════════════════ */}
        {activeTab === 'comms' && (
          <motion.div
            key="comms"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="flex flex-col gap-3.5"
          >
            {/* Comm Message Stream */}
            <div className="bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-2.5 backdrop-blur-md">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold tracking-wider text-accent uppercase flex items-center gap-1.5">
                  <Radio className="w-3.5 h-3.5 text-accent" /> In-Game Tactical Comm Terminal
                </span>
                <span className="text-[9px] text-muted-foreground">Syncs with in-game terminal</span>
              </div>

              {/* Message Feed Container */}
              <div className="bg-black/50 border border-white/5 rounded-lg p-2.5 h-44 overflow-y-auto flex flex-col gap-2 text-[10px]">
                {commMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col gap-0.5 p-2 rounded-lg ${
                      msg.sender === 'Player'
                        ? 'bg-cyan-500/10 border border-cyan-500/20 text-cyan-200 self-end max-w-[85%]'
                        : msg.sender === 'TempestAI'
                          ? 'bg-indigo-500/15 border border-indigo-500/30 text-indigo-200 self-start max-w-[90%]'
                          : 'bg-white/5 border border-white/5 text-muted-foreground'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[8px] font-bold">
                      <span
                        className={
                          msg.sender === 'Player'
                            ? 'text-cyan-400'
                            : msg.sender === 'TempestAI'
                              ? 'text-amber-400'
                              : 'text-slate-400'
                        }
                      >
                        {msg.sender === 'Player'
                          ? '🧑 PLAYER'
                          : msg.sender === 'TempestAI'
                            ? '🤖 TEMPEST AI'
                            : '⚙️ SYSTEM'}
                      </span>
                      <span className="text-white/40">{msg.timestamp}</span>
                    </div>
                    <span className="text-[9.5px] leading-relaxed break-words">{msg.text}</span>
                  </div>
                ))}
              </div>

              {/* Send Broadcast Message into Game */}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={commInput}
                  onChange={(e) => setCommInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      sendCommDirective(commInput);
                    }
                  }}
                  placeholder="Send broadcast message to in-game Comm Terminal..."
                  className="flex-1 bg-white/5 border border-white/10 rounded-lg px-2.5 py-1.5 text-white placeholder:text-muted-foreground text-xs"
                />
                <button
                  onClick={() => sendCommDirective(commInput)}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-accent text-accent-foreground font-bold hover:brightness-110 transition-all text-xs"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send</span>
                </button>
              </div>
            </div>

            {/* Autonomous AI Game Master Directive Prompter */}
            <div className="bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-2.5 backdrop-blur-md">
              <span className="text-[11px] font-bold tracking-wider text-purple-400 uppercase flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-purple-400" /> Natural Language AI World Mutator
              </span>
              <p className="text-[10px] text-muted-foreground">
                Prompt Tempest AI to synthesize dynamic multi-stage WorldSpecs using neural reasoning.
              </p>

              <div className="flex flex-col gap-2">
                <textarea
                  rows={2}
                  value={aiPromptInput}
                  onChange={(e) => setAiPromptInput(e.target.value)}
                  placeholder="e.g. 'Spawn an alien research outpost on the hill, trigger a tempest storm, and dispatch 4 robot defenders to escort me on a relic recovery quest.'"
                  className="w-full bg-white/5 border border-white/10 rounded-lg p-2 text-white text-xs resize-none placeholder:text-muted-foreground"
                />
                <button
                  onClick={() => {
                    if (!aiPromptInput.trim()) return;
                    sendPrompt(
                      `[ACT AS GAME MASTER]: ${aiPromptInput.trim()}. Use the game_master_mutate_world tool to execute this dynamic scene.`
                    );
                    setAiPromptInput('');
                  }}
                  className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold hover:brightness-110 transition-all text-xs active:scale-95 shadow-[0_0_12px_rgba(160,50,255,0.3)]"
                >
                  <Sparkles className="w-3.5 h-3.5 text-white" />
                  <span>Generate AI World Scene</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
