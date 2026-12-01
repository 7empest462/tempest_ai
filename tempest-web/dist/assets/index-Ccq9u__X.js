import { a as e, r as t } from "./rolldown-runtime-Cyuzqnbw.js";
import { at as n, ct as r, it as i, nt as a, ot as o, rt as s, st as c, t as l, tt as u } from "./vendor-COyXhJkX.js";
import { n as d, t as f } from "./vendor-xterm-BIbaqHeJ.js";
import { n as p, t as m } from "./vendor-framer-motion-B9jWlAXH.js";
import { $ as h, A as g, B as _, C as v, Ct as y, D as b, E as x, F as S, G as C, H as ee, I as w, J as T, K as E, L as te, M as ne, N as D, O as re, P as ie, Q as O, R as ae, S as oe, St as se, T as k, U as ce, V as le, W as ue, X as de, Y as fe, Z as pe, _ as me, _t as he, a as ge, at as _e, b as ve, bt as ye, c as be, ct as xe, d as Se, dt as Ce, et as we, f as Te, ft as Ee, g as A, gt as De, h as Oe, ht as ke, i as Ae, it as je, j as Me, k as Ne, l as Pe, lt as Fe, m as Ie, mt as Le, n as Re, nt as j, o as ze, ot as Be, p as Ve, pt as He, q as Ue, r as We, rt as Ge, s as Ke, st as qe, t as M, tt as Je, u as Ye, ut as Xe, v as Ze, vt as Qe, w as $e, wt as et, x as tt, xt as nt, y as rt, yt as N, z as it } from "./vendor-lucide-CWeFOSEv.js";
import { ei as at, ni as ot, ti as st, __tla as __tla_0 } from "./vendor-monaco-DdX54sLI.js";
Promise.all([
    (()=>{
        try {
            return __tla_0;
        } catch  {}
    })()
]).then(async ()=>{
    (function() {
        let e = document.createElement(`link`).relList;
        if (e && e.supports && e.supports(`modulepreload`)) return;
        for (let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);
        new MutationObserver((e)=>{
            for (let t of e)if (t.type === `childList`) for (let e of t.addedNodes)e.tagName === `LINK` && e.rel === `modulepreload` && n(e);
        }).observe(document, {
            childList: !0,
            subtree: !0
        });
        function t(e) {
            let t = {};
            return e.integrity && (t.integrity = e.integrity), e.referrerPolicy && (t.referrerPolicy = e.referrerPolicy), e.crossOrigin === `use-credentials` ? t.credentials = `include` : e.crossOrigin === `anonymous` ? t.credentials = `omit` : t.credentials = `same-origin`, t;
        }
        function n(e) {
            if (e.ep) return;
            e.ep = !0;
            let n = t(e);
            fetch(e.href, n);
        }
    })();
    var P = e(r(), 1), ct = e(c(), 1), F = a()(u((e)=>({
            isConnected: !1,
            engineStatus: `Initializing...`,
            plannerModel: `--`,
            executorModel: `--`,
            verifierModel: `--`,
            setConnected: (t)=>e({
                    isConnected: t
                }),
            setEngineStatus: (t)=>e({
                    engineStatus: t
                }),
            setBackendInfo: (t, n, r, i)=>e({
                    engineStatus: t,
                    plannerModel: n,
                    executorModel: r,
                    verifierModel: i
                }),
            cpu: 0,
            gpu: 0,
            ram: `--`,
            tps: `idle`,
            ctxUsed: 0,
            ctxTotal: 32768,
            kvCacheHitPct: null,
            planningDurationMs: null,
            executingDurationMs: null,
            verifyingDurationMs: null,
            setMetrics: (t, n, r)=>e({
                    cpu: t,
                    gpu: n,
                    ram: r
                }),
            setTps: (t)=>e({
                    tps: t
                }),
            setCtxUsed: (t)=>e({
                    ctxUsed: t
                }),
            setCtxTotal: (t)=>e({
                    ctxTotal: t
                }),
            setKvCacheHitPct: (t)=>e((e)=>({
                        kvCacheHitPct: t ?? e.kvCacheHitPct
                    })),
            setPhaseDurations: (t, n, r)=>e((e)=>({
                        planningDurationMs: t ?? e.planningDurationMs,
                        executingDurationMs: n ?? e.executingDurationMs,
                        verifyingDurationMs: r ?? e.verifyingDurationMs
                    })),
            agentPhase: `Idle`,
            currentTask: `--`,
            activeTools: [],
            setAgentPhase: (t)=>e({
                    agentPhase: t
                }),
            setCurrentTask: (t)=>e({
                    currentTask: t
                }),
            setActiveTools: (t)=>e({
                    activeTools: t
                }),
            messages: [
                {
                    id: `init`,
                    role: `system`,
                    content: `🌪️ [SYSTEM]: Neural link established. Environment grounded.`
                }
            ],
            isStreaming: !1,
            streamAccumulator: ``,
            safeModeRequest: null,
            askUserRequest: null,
            addMessage: (t)=>e((e)=>({
                        messages: [
                            ...e.messages,
                            t
                        ]
                    })),
            setMessages: (t)=>e({
                    messages: t
                }),
            updateLastMessage: (t)=>e((e)=>{
                    let n = [
                        ...e.messages
                    ];
                    return n.length > 0 && (n[n.length - 1].content = t), {
                        messages: n
                    };
                }),
            setStreaming: (t)=>e((e)=>({
                        isStreaming: t,
                        kvCacheHitPct: e.kvCacheHitPct,
                        planningDurationMs: e.planningDurationMs,
                        executingDurationMs: e.executingDurationMs,
                        verifyingDurationMs: e.verifyingDurationMs
                    })),
            appendStreamContent: (t)=>e((e)=>({
                        streamAccumulator: e.streamAccumulator + t
                    })),
            commitStream: ()=>e((e)=>!e.streamAccumulator && !e.reasoningAccumulator && e.currentToolResults.length === 0 ? {
                        isStreaming: !1
                    } : {
                        messages: [
                            ...e.messages,
                            {
                                id: Date.now().toString(),
                                role: `ai`,
                                content: e.streamAccumulator,
                                reasoning: e.reasoningAccumulator,
                                tools: e.currentToolResults
                            }
                        ],
                        streamAccumulator: ``,
                        reasoningAccumulator: ``,
                        currentToolResults: [],
                        isStreaming: !1
                    }),
            setSafeModeRequest: (t)=>e({
                    safeModeRequest: t
                }),
            setAskUserRequest: (t)=>e({
                    askUserRequest: t
                }),
            monacoSettings: {
                fontSize: 10,
                fontFamily: `"JetBrains Mono", monospace`,
                minimap: !0,
                wordWrap: !0,
                lineNumbers: !0,
                theme: `vs-dark`
            },
            updateMonacoSettings: (t)=>e((e)=>({
                        ...e,
                        monacoSettings: {
                            ...e.monacoSettings,
                            ...t
                        }
                    })),
            memories: [],
            setMemories: (t)=>e({
                    memories: t
                }),
            isModelBuilderOpen: !1,
            isBlastRadiusOpen: !1,
            targetBlastSymbol: ``,
            setModelBuilderOpen: (t)=>e({
                    isModelBuilderOpen: t
                }),
            setBlastRadiusOpen: (t, n)=>e((e)=>({
                        isBlastRadiusOpen: t,
                        targetBlastSymbol: n === void 0 ? e.targetBlastSymbol : n
                    })),
            activeToolExecutions: [],
            addActiveToolExecution: (t, n)=>e((e)=>{
                    let r = {
                        id: `${t}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                        name: t,
                        args: n,
                        status: `running`,
                        progress: 15
                    };
                    return {
                        activeToolExecutions: [
                            ...e.activeToolExecutions,
                            r
                        ]
                    };
                }),
            updateActiveToolExecution: (t, n, r, i)=>e((e)=>{
                    let a = [
                        ...e.activeToolExecutions
                    ], o = -1;
                    return n && (o = a.findIndex((e)=>e.name === t && e.status === `running` && e.args === n)), o === -1 && (o = a.findIndex((e)=>e.name === t && e.status === `running`)), o === -1 && (o = a.findIndex((e)=>e.name === t)), o === -1 ? a.push({
                        id: `${t}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                        name: t,
                        args: n,
                        status: r,
                        output: i,
                        progress: 100
                    }) : a[o] = {
                        ...a[o],
                        status: r,
                        output: i,
                        progress: 100
                    }, {
                        activeToolExecutions: a
                    };
                }),
            clearActiveToolExecutions: ()=>e({
                    activeToolExecutions: []
                }),
            turnReviewRequest: null,
            setTurnReviewRequest: (t)=>e({
                    turnReviewRequest: t
                }),
            currentPath: `/`,
            fileItems: [],
            setExplorer: (t, n)=>e({
                    currentPath: t,
                    fileItems: n
                }),
            activeFile: null,
            setActiveFile: (t)=>e({
                    activeFile: t,
                    isFileEditable: !1
                }),
            updateActiveFileContent: (t)=>e((e)=>({
                        activeFile: e.activeFile ? {
                            ...e.activeFile,
                            content: t
                        } : null
                    })),
            isFileEditable: !1,
            setFileEditable: (t)=>e({
                    isFileEditable: t
                }),
            isEditorFocused: !1,
            setEditorFocused: (t)=>e({
                    isEditorFocused: t
                }),
            isTerminalOpen: !1,
            setTerminalOpen: (t)=>e({
                    isTerminalOpen: t
                }),
            backgroundIntensity: `subtle`,
            setBackgroundIntensity: (t)=>e({
                    backgroundIntensity: t
                }),
            sliderAggressiveCareful: .3,
            sliderCreativePrecise: .4,
            sliderFastThorough: .3,
            activeRole: `pair-programmer`,
            contextLimit: 32768,
            muteSounds: !1,
            setSliderAggressiveCareful: (t)=>e({
                    sliderAggressiveCareful: t
                }),
            setSliderCreativePrecise: (t)=>e({
                    sliderCreativePrecise: t
                }),
            setSliderFastThorough: (t)=>e({
                    sliderFastThorough: t
                }),
            setActiveRole: (t)=>e({
                    activeRole: t
                }),
            setContextLimit: (t)=>e({
                    contextLimit: t
                }),
            setMuteSounds: (t)=>e({
                    muteSounds: t
                }),
            gameTelemetry: null,
            gameConnected: !1,
            commMessages: [
                {
                    id: `system-init`,
                    sender: `System`,
                    text: `📡 [TACTICAL COMM LINK] Quantum Neural Mesh connected to Tempest Rising.`,
                    timestamp: `ONLINE`
                }
            ],
            setGameTelemetry: (t)=>e({
                    gameTelemetry: t
                }),
            setGameConnected: (t)=>e({
                    gameConnected: t
                }),
            addCommMessage: (t)=>e((e)=>({
                        commMessages: [
                            ...e.commMessages.slice(-99),
                            t
                        ]
                    })),
            clearCommMessages: ()=>e({
                    commMessages: []
                }),
            socialGraph: null,
            selectedNpcForDialogue: null,
            lastNpcDialogue: null,
            setSocialGraph: (t)=>e({
                    socialGraph: t
                }),
            setSelectedNpcForDialogue: (t)=>e({
                    selectedNpcForDialogue: t
                }),
            setLastNpcDialogue: (t)=>e({
                    lastNpcDialogue: t
                }),
            activeTab: `files`,
            setActiveTab: (t)=>e({
                    activeTab: t
                }),
            chatViewMode: `timeline`,
            setChatViewMode: (t)=>e({
                    chatViewMode: t
                }),
            reasoningAccumulator: ``,
            appendReasoningContent: (t)=>e((e)=>({
                        reasoningAccumulator: e.reasoningAccumulator + t
                    })),
            clearReasoning: ()=>e({
                    reasoningAccumulator: ``
                }),
            currentToolResults: [],
            addToolResult: (t)=>e((e)=>({
                        currentToolResults: [
                            ...e.currentToolResults,
                            t
                        ]
                    })),
            clearToolResults: ()=>e({
                    currentToolResults: []
                }),
            searchResults: [],
            isSearching: !1,
            setSearchResults: (t)=>e({
                    searchResults: t
                }),
            setSearching: (t)=>e({
                    isSearching: t
                })
        }), {
        name: `tempest-settings`,
        partialize: (e)=>({
                isTerminalOpen: e.isTerminalOpen,
                backgroundIntensity: e.backgroundIntensity,
                sliderAggressiveCareful: e.sliderAggressiveCareful,
                sliderCreativePrecise: e.sliderCreativePrecise,
                sliderFastThorough: e.sliderFastThorough,
                activeRole: e.activeRole,
                contextLimit: e.contextLimit,
                muteSounds: e.muteSounds
            })
    })), I = (e)=>{
        let t = e.trim();
        if (!t) return;
        let n = F.getState();
        if (!n.isStreaming) {
            if (!n.isConnected) {
                n.addMessage({
                    id: Date.now().toString(),
                    role: `system`,
                    content: `❌ [SYSTEM ERROR]: Disconnected from Tempest AI backend. Retrying connection...`
                });
                return;
            }
            if (n.addMessage({
                id: Date.now().toString(),
                role: `user`,
                content: t
            }), n.clearActiveToolExecutions(), n.setStreaming(!0), n.setActiveTab(`agent`), window.sendNexus) {
                let e, { activeFile: r } = n;
                if (r && r.name) {
                    let t = r.content || ``;
                    e = `${r.name}\n\nFile Contents:\n\`\`\`${r.ext || `txt`}\n${t}\n\`\`\``;
                }
                let i = Math.max(.01, n.sliderCreativePrecise * 1 + n.sliderAggressiveCareful * .6 + n.sliderFastThorough * .4);
                window.sendNexus(`Chat`, {
                    message: t,
                    editor_context: e,
                    temperature: i,
                    context_limit: n.contextLimit,
                    role: n.activeRole
                }) || (n.addMessage({
                    id: Date.now().toString(),
                    role: `system`,
                    content: `❌ [SYSTEM ERROR]: Failed to deliver message to Tempest AI server.`
                }), n.setStreaming(!1));
            } else n.addMessage({
                id: Date.now().toString(),
                role: `system`,
                content: `❌ [SYSTEM ERROR]: Nexus socket interface uninitialized.`
            }), n.setStreaming(!1);
        }
    }, L = o();
    function lt() {
        let e = (0, P.useRef)(null), t = (0, P.useRef)(null), n = (0, P.useRef)(new f);
        return (0, P.useEffect)(()=>{
            if (!e.current || t.current) return;
            t.current = new d({
                theme: {
                    background: `transparent`,
                    foreground: `#a0a0c0`,
                    cursor: `#00f2ff`,
                    cursorAccent: `#000000`,
                    selectionBackground: `rgba(0, 242, 255, 0.3)`
                },
                fontFamily: `"JetBrains Mono", monospace`,
                fontSize: 13,
                cursorBlink: !0,
                scrollback: 5e3,
                convertEol: !0
            }), t.current.loadAddon(n.current), t.current.open(e.current), n.current.fit(), t.current.writeln(`\x1B[1;36m🌪️ Terminal Subsystem Online.\x1B[0m`), window.sendNexus && window.sendNexus(`TerminalSpawn`, {});
            let r = t.current.onData((e)=>{
                window.sendNexus && window.sendNexus(`TerminalInput`, {
                    data: e
                });
            }), i = t.current.onResize(({ cols: e, rows: t })=>{
                window.sendNexus && window.sendNexus(`TerminalResize`, {
                    cols: e,
                    rows: t
                });
            }), a = (e)=>{
                let n = e;
                t.current?.write(n.detail);
            };
            window.addEventListener(`terminal-output`, a);
            let o = new ResizeObserver(()=>{
                requestAnimationFrame(()=>{
                    try {
                        n.current.fit();
                    } catch  {}
                });
            });
            return o.observe(e.current), ()=>{
                r.dispose(), i.dispose(), window.removeEventListener(`terminal-output`, a), o.disconnect(), t.current?.dispose(), t.current = null;
            };
        }, []), (0, L.jsx)(`div`, {
            ref: e,
            className: `h-full w-full p-2`
        });
    }
    var ut = null, R = ()=>(ut ||= new (window.AudioContext || window.webkitAudioContext), ut.state === `suspended` && ut.resume(), ut), z = .15, B = ()=>!F.getState().muteSounds, dt = ()=>{
        if (!B()) return;
        let e = R(), t = e.currentTime, n = e.createOscillator(), r = e.createGain();
        n.type = `triangle`, n.frequency.setValueAtTime(800, t), n.frequency.exponentialRampToValueAtTime(1200, t + .1), r.gain.setValueAtTime(0, t), r.gain.linearRampToValueAtTime(z, t + .02), r.gain.exponentialRampToValueAtTime(.01, t + .15), n.connect(r), r.connect(e.destination), n.start(t), n.stop(t + .2);
    }, ft = ()=>{
        if (!B()) return;
        let e = R(), t = e.currentTime, n = e.createOscillator(), r = e.createOscillator(), i = e.createGain();
        n.type = `sine`, r.type = `sine`, n.frequency.setValueAtTime(880, t), r.frequency.setValueAtTime(1760, t), i.gain.setValueAtTime(0, t), i.gain.linearRampToValueAtTime(z * .8, t + .05), i.gain.exponentialRampToValueAtTime(.01, t + .6), n.connect(i), r.connect(i), i.connect(e.destination), n.start(t), r.start(t), n.stop(t + .7), r.stop(t + .7);
    }, pt = ()=>{
        if (!B()) return;
        let e = R(), t = e.currentTime, n = e.createOscillator(), r = e.createGain();
        n.type = `sawtooth`, n.frequency.setValueAtTime(150, t), n.frequency.exponentialRampToValueAtTime(80, t + .3), r.gain.setValueAtTime(0, t), r.gain.linearRampToValueAtTime(z, t + .02), r.gain.setValueAtTime(z, t + .1), r.gain.setValueAtTime(0, t + .11), r.gain.setValueAtTime(z * .8, t + .15), r.gain.exponentialRampToValueAtTime(.01, t + .4), n.connect(r), r.connect(e.destination), n.start(t), n.stop(t + .5);
    }, mt = ()=>{
        if (!B()) return;
        let e = R(), t = e.currentTime, n = e.createOscillator(), r = e.createGain();
        n.type = `sine`, n.frequency.setValueAtTime(1200, t), n.frequency.exponentialRampToValueAtTime(2e3, t + .3), r.gain.setValueAtTime(0, t), r.gain.linearRampToValueAtTime(z * .5, t + .1), r.gain.exponentialRampToValueAtTime(.01, t + .6), n.connect(r), r.connect(e.destination), n.start(t), n.stop(t + .7);
    }, ht = ()=>{
        if (!B()) return;
        let e = R(), t = e.currentTime, n = e.createOscillator(), r = e.createGain();
        n.type = `square`, n.frequency.setValueAtTime(150, t), n.frequency.exponentialRampToValueAtTime(40, t + .1), r.gain.setValueAtTime(0, t), r.gain.linearRampToValueAtTime(z * .8, t + .01), r.gain.exponentialRampToValueAtTime(.01, t + .15);
        let i = e.createBiquadFilter();
        i.type = `lowpass`, i.frequency.value = 400, n.connect(i), i.connect(r), r.connect(e.destination), n.start(t), n.stop(t + .2);
    }, gt = 0, _t = ()=>{
        if (!B()) return;
        let e = Date.now();
        if (e - gt < 40) return;
        gt = e;
        let t = R(), n = t.currentTime, r = t.createOscillator(), i = t.createGain();
        r.type = `square`, r.frequency.value = 2e3 + Math.random() * 2e3, i.gain.setValueAtTime(z * .1, n), i.gain.exponentialRampToValueAtTime(.01, n + .05), r.connect(i), i.connect(t.destination), r.start(n), r.stop(n + .06);
    }, vt = ()=>{
        if (!B()) return;
        let e = R(), t = e.currentTime, n = e.createOscillator(), r = e.createGain();
        n.type = `sine`, n.frequency.setValueAtTime(1e3, t), n.frequency.exponentialRampToValueAtTime(600, t + .05), r.gain.setValueAtTime(0, t), r.gain.linearRampToValueAtTime(z * .4, t + .01), r.gain.exponentialRampToValueAtTime(.01, t + .05), n.connect(r), r.connect(e.destination), n.start(t), n.stop(t + .06);
    }, yt = 0, bt = ()=>{
        if (!B()) return;
        let e = Date.now();
        if (e - yt < 100) return;
        yt = e;
        let t = R(), n = t.currentTime, r = t.createOscillator(), i = t.createGain();
        r.type = `triangle`, r.frequency.value = 100 + Math.random() * 50, i.gain.setValueAtTime(0, n), i.gain.linearRampToValueAtTime(z * .2, n + .02), i.gain.exponentialRampToValueAtTime(.01, n + .1), r.connect(i), i.connect(t.destination), r.start(n), r.stop(n + .12);
    };
    function xt() {
        let { currentPath: e, fileItems: t, setBlastRadiusOpen: n } = F(), [r, i] = (0, P.useState)(null), [a, o] = (0, P.useState)(null), [s, c] = (0, P.useState)(null), [l, u] = (0, P.useState)(``), d = (t)=>{
            if (vt(), a || s || r) {
                b();
                return;
            }
            if (window.sendNexus) if (t.name === `..`) {
                let t = e.split(`/`);
                t.pop();
                let n = t.join(`/`) || `.`;
                window.sendNexus(`ListFiles`, {
                    path: n
                });
            } else {
                let n = e === `.` ? t.name : `${e}/${t.name}`;
                t.is_dir ? window.sendNexus(`ListFiles`, {
                    path: n
                }) : window.sendNexus(`ReadFile`, {
                    path: n
                });
            }
        }, f = ()=>{
            if (vt(), b(), window.sendNexus && e !== `.` && e !== `/`) {
                let t = e.split(`/`);
                t.pop();
                let n = t.join(`/`) || `.`;
                window.sendNexus(`ListFiles`, {
                    path: n
                });
            }
        }, h = ()=>{
            setTimeout(()=>{
                window.sendNexus && window.sendNexus(`ListFiles`, {
                    path: e
                });
            }, 200);
        }, g = ()=>{
            i(`createFile`), u(``), o(null), c(null);
        }, _ = ()=>{
            i(`createFolder`), u(``), o(null), c(null);
        }, v = (e, t)=>{
            e.stopPropagation(), t.name !== `..` && (o(t), u(t.name), i(null), c(null));
        }, y = (e, t)=>{
            e.stopPropagation(), t.name !== `..` && (c(t), i(null), o(null), u(``));
        }, b = ()=>{
            i(null), o(null), c(null), u(``);
        }, x = ()=>{
            if (!l || !l.trim()) return;
            let t = l.trim(), n = e === `.` ? t : `${e}/${t}`;
            window.sendNexus && (r === `createFile` ? window.sendNexus(`CreateFile`, {
                path: n
            }) : r === `createFolder` && window.sendNexus(`CreateFolder`, {
                path: n
            })), h(), b();
        }, S = ()=>{
            if (!a || !l || !l.trim() || l.trim() === a.name) return;
            let t = l.trim(), n = e === `.` ? a.name : `${e}/${a.name}`, r = e === `.` ? t : `${e}/${t}`;
            window.sendNexus && window.sendNexus(`RenameItem`, {
                old_path: n,
                new_path: r
            }), h(), b();
        }, C = ()=>{
            if (!s) return;
            let t = e === `.` ? s.name : `${e}/${s.name}`;
            window.sendNexus && window.sendNexus(`DeleteItem`, {
                path: t
            }), h(), b();
        };
        return (0, L.jsxs)(`div`, {
            className: `flex flex-col h-full select-none`,
            children: [
                (0, L.jsxs)(`div`, {
                    className: `flex items-center justify-between p-2 mb-2 bg-white/5 rounded-md text-xs font-mono`,
                    children: [
                        (0, L.jsxs)(`div`, {
                            className: `flex items-center gap-2 truncate text-muted-foreground`,
                            children: [
                                (0, L.jsx)(`button`, {
                                    onClick: f,
                                    className: `hover:text-white transition-colors`,
                                    children: `< BACK`
                                }),
                                (0, L.jsx)(`span`, {
                                    className: `truncate`,
                                    children: e
                                })
                            ]
                        }),
                        (0, L.jsxs)(`div`, {
                            className: `flex items-center gap-1`,
                            children: [
                                (0, L.jsx)(`button`, {
                                    onClick: g,
                                    className: `p-1 hover:bg-white/10 rounded transition-colors`,
                                    title: `New File`,
                                    children: (0, L.jsx)(pe, {
                                        size: 14
                                    })
                                }),
                                (0, L.jsx)(`button`, {
                                    onClick: _,
                                    className: `p-1 hover:bg-white/10 rounded transition-colors`,
                                    title: `New Folder`,
                                    children: (0, L.jsx)(Ue, {
                                        size: 14
                                    })
                                })
                            ]
                        })
                    ]
                }),
                (0, L.jsx)(p, {
                    children: r && (0, L.jsxs)(m.div, {
                        initial: {
                            opacity: 0,
                            y: -10
                        },
                        animate: {
                            opacity: 1,
                            y: 0
                        },
                        exit: {
                            opacity: 0,
                            y: -10
                        },
                        className: `p-2 mb-2 bg-white/5 border border-accent/25 rounded-md flex flex-col gap-2`,
                        children: [
                            (0, L.jsxs)(`div`, {
                                className: `flex items-center gap-2`,
                                children: [
                                    r === `createFile` ? (0, L.jsx)(pe, {
                                        size: 14,
                                        className: `text-accent`
                                    }) : (0, L.jsx)(Ue, {
                                        size: 14,
                                        className: `text-accent`
                                    }),
                                    (0, L.jsx)(`span`, {
                                        className: `text-xs font-semibold uppercase text-muted-foreground`,
                                        children: r === `createFile` ? `New File` : `New Folder`
                                    })
                                ]
                            }),
                            (0, L.jsx)(`div`, {
                                className: `flex gap-2`,
                                children: (0, L.jsx)(`input`, {
                                    type: `text`,
                                    value: l,
                                    onChange: (e)=>u(e.target.value),
                                    onKeyDown: (e)=>{
                                        e.key === `Enter` && x(), e.key === `Escape` && b();
                                    },
                                    placeholder: r === `createFile` ? `filename.txt` : `folder-name`,
                                    className: `bg-black/20 border border-white/10 rounded px-2 py-1 text-sm text-white flex-1 font-mono focus:outline-none focus:border-accent/50`,
                                    autoFocus: !0
                                })
                            }),
                            (0, L.jsxs)(`div`, {
                                className: `flex justify-end gap-1.5 text-[10px] font-mono`,
                                children: [
                                    (0, L.jsx)(`button`, {
                                        onClick: x,
                                        className: `px-2 py-1 rounded bg-accent/20 text-accent hover:bg-accent/30 hover:text-white transition-all cursor-pointer font-bold`,
                                        children: `CREATE`
                                    }),
                                    (0, L.jsx)(`button`, {
                                        onClick: b,
                                        className: `px-2 py-1 rounded bg-white/5 text-muted-foreground hover:bg-white/10 hover:text-white transition-all cursor-pointer`,
                                        children: `CANCEL`
                                    })
                                ]
                            })
                        ]
                    })
                }),
                (0, L.jsx)(`div`, {
                    className: `flex-1 overflow-y-auto`,
                    children: (0, L.jsx)(p, {
                        children: t.length === 0 ? (0, L.jsx)(m.p, {
                            initial: {
                                opacity: 0
                            },
                            animate: {
                                opacity: 1
                            },
                            className: `text-muted-foreground text-sm p-2 text-center italic`,
                            children: `Empty directory`
                        }) : t.map((t, r)=>{
                            let i = a && a.name === t.name, o = s && s.name === t.name;
                            return i ? (0, L.jsxs)(m.div, {
                                className: `flex items-center gap-2 p-1 bg-white/5 border border-accent/20 rounded-md my-1`,
                                onClick: (e)=>e.stopPropagation(),
                                children: [
                                    t.is_dir ? (0, L.jsx)(E, {
                                        size: 14,
                                        className: `text-accent/70 shrink-0`
                                    }) : (0, L.jsx)(fe, {
                                        size: 14,
                                        className: `shrink-0`
                                    }),
                                    (0, L.jsx)(`input`, {
                                        type: `text`,
                                        value: l,
                                        onChange: (e)=>u(e.target.value),
                                        onKeyDown: (e)=>{
                                            e.key === `Enter` && S(), e.key === `Escape` && b();
                                        },
                                        className: `bg-black/30 border border-white/10 rounded px-1.5 py-0.5 text-xs text-white flex-1 font-mono focus:outline-none focus:border-accent/40`,
                                        autoFocus: !0
                                    }),
                                    (0, L.jsx)(`button`, {
                                        onClick: S,
                                        className: `text-[9px] font-mono font-bold bg-accent/20 text-accent px-1.5 py-0.5 rounded hover:bg-accent/30 cursor-pointer`,
                                        children: `SAVE`
                                    }),
                                    (0, L.jsx)(`button`, {
                                        onClick: b,
                                        className: `text-[9px] font-mono bg-white/5 text-muted-foreground px-1.5 py-0.5 rounded hover:bg-white/10 cursor-pointer`,
                                        children: `X`
                                    })
                                ]
                            }, t.name) : o ? (0, L.jsxs)(m.div, {
                                className: `flex items-center justify-between gap-2 p-1.5 bg-red-950/20 border border-red-500/30 rounded-md my-1 text-xs`,
                                onClick: (e)=>e.stopPropagation(),
                                children: [
                                    (0, L.jsxs)(`span`, {
                                        className: `text-red-400 font-medium truncate flex-1`,
                                        children: [
                                            `Delete `,
                                            t.name,
                                            `?`
                                        ]
                                    }),
                                    (0, L.jsxs)(`div`, {
                                        className: `flex gap-1 shrink-0`,
                                        children: [
                                            (0, L.jsx)(`button`, {
                                                onClick: C,
                                                className: `text-[9px] font-mono font-bold bg-red-500/20 text-red-300 px-2 py-0.5 rounded hover:bg-red-500/30 cursor-pointer`,
                                                children: `YES`
                                            }),
                                            (0, L.jsx)(`button`, {
                                                onClick: b,
                                                className: `text-[9px] font-mono bg-white/5 text-muted-foreground px-2 py-0.5 rounded hover:bg-white/10 cursor-pointer`,
                                                children: `NO`
                                            })
                                        ]
                                    })
                                ]
                            }, t.name) : (0, L.jsxs)(m.div, {
                                onClick: ()=>d(t),
                                initial: {
                                    opacity: 0,
                                    x: -10
                                },
                                animate: {
                                    opacity: 1,
                                    x: 0
                                },
                                transition: {
                                    delay: r * .05
                                },
                                className: `flex items-center gap-2 p-2 hover:bg-accent/10 rounded-md cursor-pointer group text-sm text-muted-foreground hover:text-white transition-colors`,
                                children: [
                                    t.is_dir ? (0, L.jsx)(Le, {
                                        size: 14,
                                        className: `group-hover:text-accent transition-colors shrink-0`
                                    }) : (0, L.jsx)(`span`, {
                                        className: `w-3.5 shrink-0`
                                    }),
                                    t.is_dir ? (0, L.jsx)(E, {
                                        size: 14,
                                        className: `text-accent/70 shrink-0`
                                    }) : (0, L.jsx)(fe, {
                                        size: 14,
                                        className: `shrink-0`
                                    }),
                                    (0, L.jsx)(`span`, {
                                        className: `truncate flex-1`,
                                        children: t.name
                                    }),
                                    t.name !== `..` && (0, L.jsxs)(`div`, {
                                        className: `opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-opacity`,
                                        children: [
                                            (0, L.jsx)(`button`, {
                                                onClick: (r)=>{
                                                    r.stopPropagation(), n(!0, e === `.` ? t.name : `${e}/${t.name}`);
                                                },
                                                className: `p-1 hover:bg-amber-500/20 rounded text-amber-400 hover:text-amber-300 transition-colors`,
                                                title: `Analyze AST Blast Radius`,
                                                children: (0, L.jsx)(M, {
                                                    size: 13
                                                })
                                            }),
                                            (0, L.jsx)(`button`, {
                                                onClick: (e)=>v(e, t),
                                                className: `p-1 hover:bg-white/10 rounded text-muted-foreground hover:text-white transition-colors`,
                                                title: `Rename`,
                                                children: (0, L.jsx)(ne, {
                                                    size: 13
                                                })
                                            }),
                                            (0, L.jsx)(`button`, {
                                                onClick: (e)=>y(e, t),
                                                className: `p-1 hover:bg-red-500/20 rounded text-red-400 hover:text-red-300 transition-colors`,
                                                title: `Delete`,
                                                children: (0, L.jsx)(Ye, {
                                                    size: 13
                                                })
                                            })
                                        ]
                                    })
                                ]
                            }, t.name);
                        })
                    })
                })
            ]
        });
    }
    var St = [
        {
            cmd: `/blast-radius`,
            desc: `Analyze AST structural dependencies & risk score`,
            icon: `💥`
        },
        {
            cmd: `/create-model`,
            desc: `Spawn custom Ollama model with LoRA & RAG`,
            icon: `🎛️`
        },
        {
            cmd: `/safemode`,
            desc: `Toggle explicit approval diff previews`,
            icon: `🛡️`
        },
        {
            cmd: `/undo`,
            desc: `Revert modified files to pre-turn checkpoint`,
            icon: `↩️`
        },
        {
            cmd: `/compact`,
            desc: `Summarize context history to free memory`,
            icon: `🧹`
        },
        {
            cmd: `/switch`,
            desc: `Switch active backend model`,
            icon: `⚡`
        }
    ];
    function Ct() {
        let { messages: e, isStreaming: t, streamAccumulator: n, reasoningAccumulator: r, currentToolResults: i, agentPhase: a, setModelBuilderOpen: o, setBlastRadiusOpen: s } = F(), [c, l] = (0, P.useState)(``), [u, d] = (0, P.useState)(!1), f = (0, P.useRef)(null);
        (0, P.useEffect)(()=>{
            f.current && (f.current.scrollTop = f.current.scrollHeight);
        }, [
            e,
            t,
            n,
            r,
            i,
            a
        ]);
        let h = (e)=>{
            l(e), d(e.startsWith(`/`));
        }, g = ()=>{
            !c.trim() || t || (I(c), l(``), d(!1));
        }, _ = ()=>{
            window.sendNexus && window.sendNexus(`StopStream`, {}), F.getState().commitStream();
        }, v = (e)=>{
            l(`${e} `), d(!1);
        };
        return (0, L.jsxs)(`div`, {
            className: `flex flex-col h-full w-full relative`,
            children: [
                (0, L.jsxs)(`div`, {
                    ref: f,
                    className: `flex-1 overflow-y-auto p-4 flex flex-col gap-4`,
                    children: [
                        (0, L.jsx)(p, {
                            children: e.map((e)=>(0, L.jsxs)(m.div, {
                                    initial: {
                                        opacity: 0,
                                        y: 10
                                    },
                                    animate: {
                                        opacity: 1,
                                        y: 0
                                    },
                                    className: `max-w-[85%] p-4 rounded-xl text-sm leading-relaxed ${e.role === `system` ? `bg-accent/10 border border-accent/20 font-mono self-start` : e.role === `ai` ? `bg-white/5 border border-white/10 self-start` : `bg-[rgba(112,0,255,0.2)] border border-[rgba(112,0,255,0.4)] self-end`}`,
                                    children: [
                                        e.role === `system` && (0, L.jsx)(`span`, {
                                            className: `mr-2`,
                                            children: `⚡`
                                        }),
                                        e.reasoning && (0, L.jsxs)(`details`, {
                                            className: `text-xs text-muted-foreground border-l-2 border-accent/50 pl-2 mb-2`,
                                            children: [
                                                (0, L.jsx)(`summary`, {
                                                    className: `cursor-pointer font-semibold select-none hover:text-white transition-colors`,
                                                    children: `Thought Process`
                                                }),
                                                (0, L.jsx)(`div`, {
                                                    className: `mt-1 font-mono whitespace-pre-wrap opacity-70`,
                                                    children: e.reasoning
                                                })
                                            ]
                                        }),
                                        e.tools && e.tools.length > 0 && (0, L.jsx)(`div`, {
                                            className: `flex flex-col gap-2 mb-2`,
                                            children: e.tools.map((e, t)=>(0, L.jsxs)(`details`, {
                                                    className: `bg-black/20 border border-white/5 rounded block`,
                                                    children: [
                                                        (0, L.jsxs)(`summary`, {
                                                            className: `text-xs cursor-pointer select-none py-1 px-2 text-purple-400 font-semibold hover:bg-white/5 transition-colors`,
                                                            children: [
                                                                `🔧 Tool: `,
                                                                e.name,
                                                                ` `,
                                                                e.success ? `✅` : `❌`
                                                            ]
                                                        }),
                                                        (0, L.jsxs)(`div`, {
                                                            className: `p-2 border-t border-white/5 text-[10px] font-mono`,
                                                            children: [
                                                                e.args && (0, L.jsxs)(`div`, {
                                                                    className: `mb-1`,
                                                                    children: [
                                                                        (0, L.jsx)(`strong`, {
                                                                            className: `text-muted-foreground`,
                                                                            children: `Input:`
                                                                        }),
                                                                        (0, L.jsx)(`pre`, {
                                                                            className: `whitespace-pre-wrap text-white/70 overflow-x-auto`,
                                                                            children: e.args
                                                                        })
                                                                    ]
                                                                }),
                                                                e.output && (0, L.jsxs)(`div`, {
                                                                    children: [
                                                                        (0, L.jsx)(`strong`, {
                                                                            className: `text-muted-foreground`,
                                                                            children: `Output:`
                                                                        }),
                                                                        (0, L.jsx)(`pre`, {
                                                                            className: `whitespace-pre-wrap text-white/70 overflow-x-auto max-h-40`,
                                                                            children: e.output
                                                                        })
                                                                    ]
                                                                })
                                                            ]
                                                        })
                                                    ]
                                                }, t))
                                        }),
                                        e.content && (0, L.jsx)(`div`, {
                                            className: `whitespace-pre-wrap`,
                                            children: e.content
                                        })
                                    ]
                                }, e.id))
                        }),
                        t && (r || n || i.length > 0) && (0, L.jsxs)(`div`, {
                            className: `max-w-[85%] p-4 rounded-xl text-sm leading-relaxed bg-white/5 border border-white/10 self-start flex flex-col gap-2`,
                            children: [
                                r && (0, L.jsxs)(`details`, {
                                    open: !0,
                                    className: `text-xs text-muted-foreground border-l-2 border-accent/50 pl-2 mb-1`,
                                    children: [
                                        (0, L.jsx)(`summary`, {
                                            className: `cursor-pointer font-semibold select-none hover:text-white transition-colors`,
                                            children: `Thinking Process`
                                        }),
                                        (0, L.jsx)(`div`, {
                                            className: `mt-1 font-mono whitespace-pre-wrap opacity-70`,
                                            children: r
                                        })
                                    ]
                                }),
                                i.length > 0 && (0, L.jsx)(`div`, {
                                    className: `flex flex-col gap-2 mb-1`,
                                    children: i.map((e, t)=>(0, L.jsxs)(`details`, {
                                            open: !0,
                                            className: `bg-black/20 border border-white/5 rounded block`,
                                            children: [
                                                (0, L.jsxs)(`summary`, {
                                                    className: `text-xs cursor-pointer select-none py-1 px-2 text-purple-400 font-semibold hover:bg-white/5 transition-colors`,
                                                    children: [
                                                        `🔧 Tool: `,
                                                        e.name,
                                                        ` `,
                                                        e.success ? `✅` : `❌`
                                                    ]
                                                }),
                                                (0, L.jsxs)(`div`, {
                                                    className: `p-2 border-t border-white/5 text-[10px] font-mono`,
                                                    children: [
                                                        e.args && (0, L.jsxs)(`div`, {
                                                            className: `mb-1`,
                                                            children: [
                                                                (0, L.jsx)(`strong`, {
                                                                    className: `text-muted-foreground`,
                                                                    children: `Input:`
                                                                }),
                                                                (0, L.jsx)(`pre`, {
                                                                    className: `whitespace-pre-wrap text-white/70 overflow-x-auto`,
                                                                    children: e.args
                                                                })
                                                            ]
                                                        }),
                                                        e.output && (0, L.jsxs)(`div`, {
                                                            children: [
                                                                (0, L.jsx)(`strong`, {
                                                                    className: `text-muted-foreground`,
                                                                    children: `Output:`
                                                                }),
                                                                (0, L.jsx)(`pre`, {
                                                                    className: `whitespace-pre-wrap text-white/70 overflow-x-auto max-h-40`,
                                                                    children: e.output
                                                                })
                                                            ]
                                                        })
                                                    ]
                                                })
                                            ]
                                        }, t))
                                }),
                                n && (0, L.jsx)(`div`, {
                                    className: `whitespace-pre-wrap`,
                                    children: n
                                })
                            ]
                        }),
                        a === `Compacting` && (0, L.jsxs)(`div`, {
                            className: `max-w-[85%] p-4 rounded-xl text-sm leading-relaxed bg-white/5 border border-white/10 self-start flex items-center gap-3`,
                            children: [
                                (0, L.jsx)(`span`, {
                                    className: `animate-spin text-base`,
                                    children: `🌪️`
                                }),
                                (0, L.jsx)(`span`, {
                                    className: `text-purple-400 font-mono font-bold animate-pulse`,
                                    children: `agent is compacting history. Please wait one moment.`
                                })
                            ]
                        })
                    ]
                }),
                (0, L.jsx)(p, {
                    children: u && (0, L.jsxs)(m.div, {
                        initial: {
                            opacity: 0,
                            y: 10
                        },
                        animate: {
                            opacity: 1,
                            y: 0
                        },
                        exit: {
                            opacity: 0,
                            y: 10
                        },
                        className: `absolute bottom-24 left-4 right-4 z-50 glass-panel border border-accent/40 rounded-xl p-2 shadow-2xl bg-black/80 backdrop-blur-md max-h-56 overflow-y-auto`,
                        children: [
                            (0, L.jsxs)(`div`, {
                                className: `text-[10px] font-mono uppercase text-muted-foreground px-2 py-1 flex items-center gap-1.5 border-b border-white/10 mb-1`,
                                children: [
                                    (0, L.jsx)(Se, {
                                        className: `w-3 h-3 text-accent`
                                    }),
                                    `Slash Commands`
                                ]
                            }),
                            St.filter((e)=>e.cmd.startsWith(c.trim())).map((e)=>(0, L.jsxs)(`button`, {
                                    onClick: ()=>v(e.cmd),
                                    className: `w-full text-left px-3 py-2 rounded-lg hover:bg-accent/20 flex items-center justify-between text-xs transition-colors group`,
                                    children: [
                                        (0, L.jsxs)(`div`, {
                                            className: `flex items-center gap-2 font-mono text-white group-hover:text-accent`,
                                            children: [
                                                (0, L.jsx)(`span`, {
                                                    children: e.icon
                                                }),
                                                (0, L.jsx)(`span`, {
                                                    className: `font-bold`,
                                                    children: e.cmd
                                                })
                                            ]
                                        }),
                                        (0, L.jsx)(`span`, {
                                            className: `text-[11px] text-muted-foreground`,
                                            children: e.desc
                                        })
                                    ]
                                }, e.cmd))
                        ]
                    })
                }),
                (0, L.jsxs)(`div`, {
                    className: `p-4 bg-black/20 border-t border-border/50 flex flex-col gap-2.5`,
                    children: [
                        (0, L.jsxs)(`div`, {
                            className: `flex items-center gap-2 overflow-x-auto pb-1 text-xs no-scrollbar`,
                            children: [
                                (0, L.jsxs)(`button`, {
                                    onClick: ()=>s(!0),
                                    className: `px-2.5 py-1 bg-amber-500/10 border border-amber-500/30 rounded-lg text-amber-300 hover:bg-amber-500/20 transition-all flex items-center gap-1.5 font-medium shrink-0 cursor-pointer`,
                                    title: `Analyze AST structural blast radius`,
                                    children: [
                                        (0, L.jsx)(M, {
                                            className: `w-3.5 h-3.5`
                                        }),
                                        `💥 Blast Radius`
                                    ]
                                }),
                                (0, L.jsxs)(`button`, {
                                    onClick: ()=>o(!0),
                                    className: `px-2.5 py-1 bg-purple-500/10 border border-purple-500/30 rounded-lg text-purple-300 hover:bg-purple-500/20 transition-all flex items-center gap-1.5 font-medium shrink-0 cursor-pointer`,
                                    title: `Open Model Studio`,
                                    children: [
                                        (0, L.jsx)(j, {
                                            className: `w-3.5 h-3.5`
                                        }),
                                        `🎛️ Model Studio`
                                    ]
                                }),
                                (0, L.jsxs)(`button`, {
                                    onClick: ()=>I(`/safemode`),
                                    className: `px-2.5 py-1 bg-accent/10 border border-accent/30 rounded-lg text-accent-light hover:bg-accent/20 transition-all flex items-center gap-1.5 font-medium shrink-0 cursor-pointer`,
                                    title: `Toggle Safe Mode Approval`,
                                    children: [
                                        (0, L.jsx)(tt, {
                                            className: `w-3.5 h-3.5`
                                        }),
                                        `🛡️ Safe Mode`
                                    ]
                                }),
                                (0, L.jsxs)(`button`, {
                                    onClick: ()=>I(`/undo`),
                                    className: `px-2.5 py-1 bg-blue-500/10 border border-blue-500/30 rounded-lg text-blue-300 hover:bg-blue-500/20 transition-all flex items-center gap-1.5 font-medium shrink-0 cursor-pointer`,
                                    title: `Revert modified files to pre-turn checkpoint`,
                                    children: [
                                        (0, L.jsx)(x, {
                                            className: `w-3.5 h-3.5 text-blue-400`
                                        }),
                                        `↩️ Undo`
                                    ]
                                }),
                                (0, L.jsxs)(`button`, {
                                    onClick: ()=>I(`/compact`),
                                    className: `px-2.5 py-1 bg-emerald-500/10 border border-emerald-500/30 rounded-lg text-emerald-300 hover:bg-emerald-500/20 transition-all flex items-center gap-1.5 font-medium shrink-0 cursor-pointer`,
                                    title: `Compact history to reduce token pressure`,
                                    children: [
                                        (0, L.jsx)(A, {
                                            className: `w-3.5 h-3.5 text-emerald-400`
                                        }),
                                        `🧹 Compact`
                                    ]
                                }),
                                (0, L.jsxs)(`button`, {
                                    onClick: ()=>I(`Run cargo check to verify current project compilation`),
                                    className: `px-2.5 py-1 bg-rose-500/10 border border-rose-500/30 rounded-lg text-rose-300 hover:bg-rose-500/20 transition-all flex items-center gap-1.5 font-medium shrink-0 cursor-pointer`,
                                    title: `Run cargo check build verification`,
                                    children: [
                                        (0, L.jsx)(We, {
                                            className: `w-3.5 h-3.5 text-rose-400`
                                        }),
                                        `⚡ Build Check`
                                    ]
                                })
                            ]
                        }),
                        (0, L.jsxs)(`div`, {
                            className: `flex gap-3`,
                            children: [
                                (0, L.jsx)(`input`, {
                                    value: c,
                                    onChange: (e)=>h(e.target.value),
                                    onKeyDown: (e)=>e.key === `Enter` && g(),
                                    className: `flex-1 bg-white/5 border border-border/50 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-accent transition-colors shadow-inner text-white placeholder-muted-foreground font-sans`,
                                    placeholder: `Enter objective or type '/' for commands...`,
                                    disabled: t
                                }),
                                (0, L.jsx)(`button`, {
                                    onClick: t ? _ : g,
                                    disabled: !t && !c,
                                    className: `font-bold px-6 py-3 rounded-lg flex items-center justify-center transition-all shadow-lg hover:-translate-y-0.5 active:translate-y-0 ${t ? `bg-destructive hover:bg-destructive/90 text-white` : `bg-accent hover:bg-accent/90 text-background`}`,
                                    children: t ? (0, L.jsx)(Ie, {
                                        size: 18,
                                        className: `fill-current`
                                    }) : (0, L.jsx)($e, {
                                        size: 18
                                    })
                                })
                            ]
                        })
                    ]
                })
            ]
        });
    }
    var wt = [
        {
            id: `Thinking`,
            icon: N,
            label: `Thinking`
        },
        {
            id: `Planning`,
            icon: Xe,
            label: `Planning`
        },
        {
            id: `Executing`,
            icon: We,
            label: `Executing`
        }
    ];
    function Tt(e) {
        let t = {
            tool_routing_stocks: `Rule: Stock Pricing`,
            tool_routing_http: `Rule: HTTP Fetching`,
            tool_routing_network: `Rule: Network Operations`,
            tool_routing_memory_search: `Rule: Memory Searches`,
            tool_routing_hallucination: `Rule: Tool Verification`,
            task_completion: `Rule: Task Completion`,
            tempest_identity: `Agent Persona`,
            code_quality_guideline: `Rule: Code Quality`,
            context_management: `Rule: Context Management`,
            file_modification_safety: `Rule: Change Safety`
        };
        if (t[e]) return t[e];
        if (e.toLowerCase().startsWith(`file `) && e.toLowerCase().includes(`indexed successfully`)) {
            let t = e.match(/`([^`]+)`/);
            if (t) return `Index: ${t[1]}`;
        }
        if (e.startsWith(`Skill: `) || e.startsWith(`Rust Project: `)) return e;
        if (e.length > 40) {
            let t = e.search(/[:,.]/);
            return t > 5 && t < 35 ? e.substring(0, t).trim() : e.substring(0, 37).trim() + `...`;
        }
        return e;
    }
    function Et({ mem: e }) {
        let [t, n] = (0, P.useState)(!1), [r, i] = (0, P.useState)(!1), a = (t)=>{
            t.stopPropagation(), navigator.clipboard.writeText(e.content), i(!0), setTimeout(()=>i(!1), 1500);
        }, o = Tt(e.topic), s = ((e)=>{
            let t = e;
            return t = t.replace(/^CORE INSTRUCTION \([^)]+\):\s*/i, ``), t = t.replace(/^CORE INSTRUCTION:\s*/i, ``), t.length > 95 ? t.substring(0, 92) + `...` : t;
        })(e.content);
        return (0, L.jsxs)(`div`, {
            className: `shrink-0 bg-white/[0.02] border border-white/5 rounded-xl overflow-hidden hover:bg-white/[0.04] transition-all duration-200 border-l-2 ${t ? `border-l-accent bg-white/[0.04] shadow-[0_0_15px_rgba(0,242,255,0.05)]` : `border-l-purple-500/30`}`,
            children: [
                (0, L.jsxs)(`div`, {
                    onClick: ()=>n(!t),
                    className: `p-3.5 flex items-start gap-3 cursor-pointer justify-between select-none min-h-[52px]`,
                    children: [
                        (0, L.jsxs)(`div`, {
                            className: `flex-1 min-w-0 flex flex-col gap-1.5`,
                            children: [
                                (0, L.jsxs)(`div`, {
                                    className: `flex items-center justify-between gap-2`,
                                    children: [
                                        (0, L.jsx)(`span`, {
                                            className: `font-bold text-[12px] text-white/95 tracking-wide font-mono truncate`,
                                            children: o
                                        }),
                                        (0, L.jsx)(`span`, {
                                            className: `text-[8px] text-muted-foreground font-mono shrink-0`,
                                            children: new Date(e.updated_at).toLocaleDateString()
                                        })
                                    ]
                                }),
                                !t && (0, L.jsx)(`p`, {
                                    className: `text-[10px] text-muted-foreground/85 leading-normal break-words font-sans`,
                                    children: s
                                }),
                                e.tags && (0, L.jsx)(`div`, {
                                    className: `flex flex-wrap gap-1 mt-0.5`,
                                    children: e.tags.split(`,`).map((e)=>(0, L.jsxs)(`span`, {
                                            className: `text-[8px] font-mono bg-purple-500/10 text-purple-400 border border-purple-500/20 px-1.5 py-0.5 rounded-full flex items-center gap-0.5`,
                                            children: [
                                                (0, L.jsx)(Te, {
                                                    size: 8
                                                }),
                                                ` `,
                                                e.trim()
                                            ]
                                        }, e))
                                })
                            ]
                        }),
                        (0, L.jsx)(m.div, {
                            animate: {
                                rotate: t ? 180 : 0
                            },
                            transition: {
                                duration: .15
                            },
                            className: `text-muted-foreground mt-0.5 shrink-0`,
                            children: (0, L.jsx)(ke, {
                                size: 14
                            })
                        })
                    ]
                }),
                (0, L.jsx)(`div`, {
                    className: `grid transition-all duration-200 ease-in-out ${t ? `grid-rows-[1fr] opacity-100` : `grid-rows-[0fr] opacity-0 pointer-events-none`}`,
                    children: (0, L.jsx)(`div`, {
                        className: `overflow-hidden`,
                        children: (0, L.jsxs)(`div`, {
                            className: `px-3.5 pb-3.5 border-t border-white/5 bg-black/25 flex flex-col gap-3 text-xs font-mono select-text`,
                            children: [
                                (0, L.jsx)(`div`, {
                                    className: `text-white/80 whitespace-pre-wrap leading-relaxed break-words py-2.5 px-3 bg-black/35 rounded-lg border border-white/5 text-[11px] mt-2`,
                                    children: e.content
                                }),
                                (0, L.jsxs)(`div`, {
                                    className: `flex items-center justify-between text-[8px] text-muted-foreground/60 select-none pt-1`,
                                    children: [
                                        (0, L.jsxs)(`span`, {
                                            className: `flex items-center gap-1 font-sans`,
                                            children: [
                                                (0, L.jsx)(Qe, {
                                                    size: 8
                                                }),
                                                ` Updated: `,
                                                new Date(e.updated_at).toLocaleString()
                                            ]
                                        }),
                                        (0, L.jsx)(`button`, {
                                            onClick: a,
                                            className: `flex items-center gap-1.5 hover:text-white transition-all py-1 px-2 rounded bg-white/5 border border-white/5 hover:border-white/10 cursor-pointer font-bold font-sans`,
                                            title: `Copy memory content`,
                                            children: r ? (0, L.jsxs)(L.Fragment, {
                                                children: [
                                                    (0, L.jsx)(De, {
                                                        size: 8,
                                                        className: `text-green-400`
                                                    }),
                                                    (0, L.jsx)(`span`, {
                                                        className: `text-green-400 font-sans`,
                                                        children: `COPIED`
                                                    })
                                                ]
                                            }) : (0, L.jsxs)(L.Fragment, {
                                                children: [
                                                    (0, L.jsx)(Ge, {
                                                        size: 8
                                                    }),
                                                    (0, L.jsx)(`span`, {
                                                        className: `font-sans`,
                                                        children: `COPY`
                                                    })
                                                ]
                                            })
                                        })
                                    ]
                                })
                            ]
                        })
                    })
                })
            ]
        });
    }
    function Dt() {
        let { agentPhase: e, currentTask: t, activeTools: n, memories: r } = F(), [i, a] = (0, P.useState)(``), o = (t)=>t === `Planning` && e === `PendingTools` || t === `Executing` && e === `ExecutingTools` ? !0 : e === t, s = ()=>{
            window.sendNexus && window.sendNexus(`GetMemories`, {});
        }, c = r.filter((e)=>e.topic.toLowerCase().includes(i.toLowerCase()) || e.content.toLowerCase().includes(i.toLowerCase()) || e.tags && e.tags.toLowerCase().includes(i.toLowerCase()));
        return (0, L.jsxs)(`div`, {
            className: `flex flex-col gap-5 select-text h-full max-h-full overflow-hidden`,
            children: [
                (0, L.jsxs)(`div`, {
                    className: `flex justify-between items-center px-2 relative flex-none`,
                    children: [
                        (0, L.jsx)(`div`, {
                            className: `absolute top-5 left-8 right-8 h-0.5 bg-border -z-10`
                        }),
                        wt.map((e)=>{
                            let t = o(e.id);
                            return (0, L.jsxs)(`div`, {
                                className: `flex flex-col items-center gap-2 bg-transparent`,
                                children: [
                                    (0, L.jsx)(m.div, {
                                        animate: {
                                            scale: t ? 1.15 : 1,
                                            boxShadow: t ? `0 0 15px rgba(0,242,255,0.4)` : `none`
                                        },
                                        className: `w-10 h-10 rounded-full flex items-center justify-center transition-colors ${t ? `bg-accent text-background` : `glass-panel border border-border text-muted-foreground`}`,
                                        children: (0, L.jsx)(e.icon, {
                                            size: 18
                                        })
                                    }),
                                    (0, L.jsx)(`span`, {
                                        className: `text-[10px] uppercase font-bold tracking-wider ${t ? `text-accent` : `text-muted-foreground`}`,
                                        children: e.label
                                    })
                                ]
                            }, e.id);
                        })
                    ]
                }),
                t !== `--` && (0, L.jsxs)(`div`, {
                    className: `bg-white/5 border border-white/10 p-3 rounded-lg flex-none`,
                    children: [
                        (0, L.jsx)(`h4`, {
                            className: `text-[10px] uppercase font-bold tracking-wider text-muted-foreground mb-1`,
                            children: `Current Task`
                        }),
                        (0, L.jsx)(`p`, {
                            className: `text-xs font-mono text-white leading-normal`,
                            children: t
                        })
                    ]
                }),
                (0, L.jsxs)(`div`, {
                    className: `flex-none`,
                    children: [
                        (0, L.jsx)(`h4`, {
                            className: `text-[10px] uppercase font-bold tracking-wider text-muted-foreground mb-2`,
                            children: `Active Tools`
                        }),
                        (0, L.jsx)(`div`, {
                            className: `flex flex-col gap-2`,
                            children: n.length === 0 ? (0, L.jsx)(`span`, {
                                className: `text-xs italic text-muted-foreground border border-transparent p-1`,
                                children: `No tools running`
                            }) : n.map((e, t)=>(0, L.jsxs)(m.div, {
                                    initial: {
                                        opacity: 0,
                                        x: -10
                                    },
                                    animate: {
                                        opacity: 1,
                                        x: 0
                                    },
                                    className: `bg-accent/10 border border-accent/30 px-3 py-2 rounded-md flex items-center gap-2 text-xs font-mono text-accent`,
                                    children: [
                                        (0, L.jsx)(`span`, {
                                            className: `animate-spin text-[10px]`,
                                            children: `⚙️`
                                        }),
                                        ` `,
                                        e
                                    ]
                                }, t))
                        })
                    ]
                }),
                (0, L.jsx)(`div`, {
                    className: `border-t border-border/40 flex-none`
                }),
                (0, L.jsxs)(`div`, {
                    className: `flex-1 min-h-0 flex flex-col gap-3 overflow-hidden`,
                    children: [
                        (0, L.jsxs)(`div`, {
                            className: `flex items-center justify-between flex-none`,
                            children: [
                                (0, L.jsxs)(`div`, {
                                    className: `flex items-center gap-2`,
                                    children: [
                                        (0, L.jsx)(N, {
                                            size: 14,
                                            className: `text-accent`
                                        }),
                                        (0, L.jsx)(`h4`, {
                                            className: `text-[10px] uppercase font-bold tracking-wider text-white`,
                                            children: `THE BRAIN`
                                        })
                                    ]
                                }),
                                (0, L.jsx)(`button`, {
                                    onClick: s,
                                    className: `p-1 hover:bg-white/5 border border-transparent hover:border-white/10 rounded transition-all cursor-pointer text-muted-foreground hover:text-white`,
                                    title: `Refresh memory store`,
                                    children: (0, L.jsx)(re, {
                                        size: 12
                                    })
                                })
                            ]
                        }),
                        (0, L.jsxs)(`div`, {
                            className: `relative flex-none`,
                            children: [
                                (0, L.jsx)(k, {
                                    size: 12,
                                    className: `absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground`
                                }),
                                (0, L.jsx)(`input`, {
                                    value: i,
                                    onChange: (e)=>a(e.target.value),
                                    placeholder: `Search agent memories...`,
                                    className: `w-full bg-white/5 border border-border/50 rounded-lg pl-8 pr-4 py-2 text-xs focus:outline-none focus:border-accent transition-colors text-white placeholder-muted-foreground`
                                })
                            ]
                        }),
                        (0, L.jsx)(`div`, {
                            className: `flex-1 overflow-y-auto pr-1 flex flex-col gap-2 min-h-0 scroll-smooth`,
                            children: c.length === 0 ? (0, L.jsx)(`div`, {
                                className: `text-center py-6 text-xs text-muted-foreground italic border border-white/5 rounded-xl bg-white/[0.01]`,
                                children: `No memories found matching filter.`
                            }) : c.map((e)=>(0, L.jsx)(Et, {
                                    mem: e
                                }, e.topic))
                        })
                    ]
                })
            ]
        });
    }
    function V({ filePath: e, content: t, onJumpToLine: n }) {
        let [r, i] = (0, P.useState)(!1), [a, o] = (0, P.useState)(null), [s, c] = (0, P.useState)({}), l = (0, P.useRef)(null), u = (0, P.useRef)(null), d = (0, P.useMemo)(()=>e.split(`/`).filter(Boolean), [
            e
        ]), f = (0, P.useMemo)(()=>d[d.length - 1] || e, [
            d,
            e
        ]), h = (0, P.useCallback)((t)=>{
            let n = t.replace(/^\.\//, ``).replace(/\/$/, ``);
            return e.startsWith(`/`) && !n.startsWith(`/`) && (n = `/` + n), n;
        }, [
            e
        ]);
        (0, P.useEffect)(()=>{
            let e = (e)=>{
                let t = e.detail;
                if (t && t.path != null && t.items) {
                    let e = h(t.path);
                    c((n)=>({
                            ...n,
                            [e]: {
                                items: t.items,
                                loaded: !0
                            }
                        }));
                }
            };
            return window.addEventListener(`folder-items`, e), ()=>window.removeEventListener(`folder-items`, e);
        }, [
            h
        ]);
        let g = (0, P.useMemo)(()=>{
            if (!t) return [];
            let e = t.split(`
`), n = [];
            return e.forEach((e, t)=>{
                let r = t + 1, i = e.match(/(?:pub\s+)?(?:async\s+)?fn\s+([a-zA-Z0-9_]+)/), a = e.match(/(?:pub\s+)?struct\s+([a-zA-Z0-9_]+)/), o = e.match(/impl(?:<[^>]+>)?\s+([a-zA-Z0-9_]+)/), s = e.match(/(?:pub\s+)?enum\s+([a-zA-Z0-9_]+)/), c = e.match(/(?:export\s+)?(?:async\s+)?function\s+([a-zA-Z0-9_]+)/), l = e.match(/(?:export\s+)?class\s+([a-zA-Z0-9_]+)/), u = e.match(/(?:export\s+)?const\s+([a-zA-Z0-9_]+)\s*=\s*(?:\([^)]*\)|[a-zA-Z0-9_]+)\s*=>/), d = e.match(/def\s+([a-zA-Z0-9_]+)\s*\(/), f = e.match(/class\s+([a-zA-Z0-9_]+)/);
                i ? n.push({
                    name: i[1],
                    kind: `function`,
                    line: r
                }) : a ? n.push({
                    name: a[1],
                    kind: `struct`,
                    line: r
                }) : o ? n.push({
                    name: `impl ${o[1]}`,
                    kind: `impl`,
                    line: r
                }) : s ? n.push({
                    name: s[1],
                    kind: `struct`,
                    line: r
                }) : c ? n.push({
                    name: c[1],
                    kind: `function`,
                    line: r
                }) : l ? n.push({
                    name: l[1],
                    kind: `class`,
                    line: r
                }) : u ? n.push({
                    name: u[1],
                    kind: `function`,
                    line: r
                }) : d ? n.push({
                    name: d[1],
                    kind: `function`,
                    line: r
                }) : f && n.push({
                    name: f[1],
                    kind: `class`,
                    line: r
                });
            }), n;
        }, [
            t
        ]);
        (0, P.useEffect)(()=>{
            let e = (e)=>{
                u.current && !u.current.contains(e.target) && (i(!1), o(null));
            };
            return document.addEventListener(`mousedown`, e), ()=>document.removeEventListener(`mousedown`, e);
        }, []);
        let v = (e)=>{
            switch(e){
                case `function`:
                    return (0, L.jsx)(M, {
                        size: 11,
                        className: `text-amber-400`
                    });
                case `struct`:
                case `class`:
                    return (0, L.jsx)(nt, {
                        size: 11,
                        className: `text-accent`
                    });
                case `impl`:
                    return (0, L.jsx)(_, {
                        size: 11,
                        className: `text-purple-400`
                    });
                default:
                    return (0, L.jsx)(Be, {
                        size: 11,
                        className: `text-emerald-400`
                    });
            }
        }, y = (e)=>{
            let t = h(e);
            if (a === t) o(null);
            else {
                o(t), i(!1);
                let e = F.getState();
                h(e.currentPath) === t && e.fileItems.length > 0 && c((n)=>({
                        ...n,
                        [t]: {
                            items: e.fileItems,
                            loaded: !0
                        }
                    })), window.sendNexus && window.sendNexus(`ListFolderItems`, {
                    path: t
                });
            }
        }, b = (e)=>{
            window.sendNexus && window.sendNexus(`ReadFile`, {
                path: e
            }), o(null);
        };
        return (0, L.jsxs)(`div`, {
            ref: u,
            className: `relative flex items-center gap-1.5 px-3 py-1.5 bg-black/40 border-b border-white/5 text-[11px] font-mono text-muted-foreground select-none z-30 overflow-visible`,
            children: [
                d.map((e, t)=>{
                    let n = h(d.slice(0, t + 1).join(`/`)), r = a === n, i = s[n] || {
                        items: [],
                        loaded: !1
                    }, o = i.items;
                    return (0, L.jsxs)(`div`, {
                        className: `relative flex items-center gap-1 shrink-0`,
                        children: [
                            (0, L.jsxs)(`button`, {
                                onClick: ()=>y(n),
                                className: `flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-white/10 hover:text-white transition-all cursor-pointer ${r ? `bg-accent/20 text-accent font-bold` : ``}`,
                                title: `View contents of ${n}`,
                                children: [
                                    (0, L.jsx)(E, {
                                        size: 12,
                                        className: `text-accent/70`
                                    }),
                                    (0, L.jsx)(`span`, {
                                        children: e
                                    })
                                ]
                            }),
                            (0, L.jsx)(`button`, {
                                onClick: ()=>y(n),
                                className: `hover:text-accent p-0.5 rounded hover:bg-white/10 transition-all cursor-pointer`,
                                title: `Show sister files in ${n}`,
                                children: (0, L.jsx)(Le, {
                                    size: 11,
                                    className: `transition-transform duration-200 ${r ? `rotate-90 text-accent` : `opacity-40`}`
                                })
                            }),
                            (0, L.jsx)(p, {
                                children: r && (0, L.jsxs)(m.div, {
                                    initial: {
                                        opacity: 0,
                                        y: 5
                                    },
                                    animate: {
                                        opacity: 1,
                                        y: 0
                                    },
                                    exit: {
                                        opacity: 0,
                                        y: 5
                                    },
                                    className: `absolute left-0 top-full mt-1.5 w-64 glass-panel border border-accent/50 rounded-xl p-2 shadow-[0_10px_30px_rgba(0,0,0,0.9)] bg-slate-950/98 backdrop-blur-md max-h-72 overflow-y-auto z-[1000]`,
                                    children: [
                                        (0, L.jsxs)(`div`, {
                                            className: `text-[9px] uppercase font-bold text-muted-foreground px-2 py-1 border-b border-white/10 mb-1 flex justify-between items-center`,
                                            children: [
                                                (0, L.jsxs)(`span`, {
                                                    children: [
                                                        `Directory: `,
                                                        e
                                                    ]
                                                }),
                                                (0, L.jsxs)(`span`, {
                                                    className: `text-accent font-mono`,
                                                    children: [
                                                        o.length,
                                                        ` items`
                                                    ]
                                                })
                                            ]
                                        }),
                                        i.loaded ? o.length === 0 ? (0, L.jsx)(`div`, {
                                            className: `p-3 text-center text-xs text-muted-foreground`,
                                            children: `No files in directory`
                                        }) : o.map((e, t)=>{
                                            let r = `${n}/${e.name}`;
                                            return (0, L.jsxs)(`button`, {
                                                onClick: ()=>{
                                                    e.is_dir ? y(r) : b(r);
                                                },
                                                className: `w-full text-left px-2 py-1.5 rounded hover:bg-accent/20 flex items-center gap-2 text-xs transition-colors group cursor-pointer`,
                                                children: [
                                                    e.is_dir ? (0, L.jsx)(E, {
                                                        size: 12,
                                                        className: `text-accent shrink-0`
                                                    }) : (0, L.jsx)(fe, {
                                                        size: 12,
                                                        className: `text-muted-foreground group-hover:text-white shrink-0`
                                                    }),
                                                    (0, L.jsx)(`span`, {
                                                        className: `truncate ${e.name === f ? `text-accent font-bold` : `text-white/80 group-hover:text-white`}`,
                                                        children: e.name
                                                    })
                                                ]
                                            }, t);
                                        }) : (0, L.jsx)(`div`, {
                                            className: `p-3 text-center text-xs text-muted-foreground animate-pulse`,
                                            children: `Loading files...`
                                        })
                                    ]
                                })
                            })
                        ]
                    }, t);
                }),
                (0, L.jsxs)(`div`, {
                    className: `flex items-center gap-1.5 font-bold text-white shrink-0 ml-0.5`,
                    children: [
                        (0, L.jsx)(O, {
                            size: 12,
                            className: `text-accent`
                        }),
                        (0, L.jsx)(`span`, {
                            children: f
                        })
                    ]
                }),
                g.length > 0 && (0, L.jsxs)(`div`, {
                    className: `relative shrink-0 ml-1`,
                    ref: l,
                    children: [
                        (0, L.jsxs)(`button`, {
                            onClick: ()=>{
                                i(!r), o(null);
                            },
                            className: `flex items-center gap-1.5 px-2 py-0.5 rounded bg-white/5 border border-white/10 hover:border-accent hover:text-accent transition-all text-[10px] cursor-pointer`,
                            title: `Click to view symbol outline & jump to functions`,
                            children: [
                                v(g[0].kind),
                                (0, L.jsx)(`span`, {
                                    className: `font-semibold text-white/90`,
                                    children: g[0].name
                                }),
                                (0, L.jsxs)(`span`, {
                                    className: `text-[9px] text-muted-foreground`,
                                    children: [
                                        `(`,
                                        g.length,
                                        `)`
                                    ]
                                }),
                                (0, L.jsx)(ke, {
                                    size: 10,
                                    className: `text-muted-foreground ml-0.5`
                                })
                            ]
                        }),
                        (0, L.jsx)(p, {
                            children: r && (0, L.jsxs)(m.div, {
                                initial: {
                                    opacity: 0,
                                    y: 5
                                },
                                animate: {
                                    opacity: 1,
                                    y: 0
                                },
                                exit: {
                                    opacity: 0,
                                    y: 5
                                },
                                className: `absolute left-0 top-full mt-1.5 w-64 glass-panel border border-accent/40 rounded-xl p-1.5 shadow-2xl bg-slate-950/90 backdrop-blur-md max-h-64 overflow-y-auto z-50`,
                                children: [
                                    (0, L.jsxs)(`div`, {
                                        className: `text-[9px] uppercase font-bold text-muted-foreground px-2 py-1 border-b border-white/10 mb-1 flex justify-between items-center`,
                                        children: [
                                            (0, L.jsx)(`span`, {
                                                children: `Symbol Outline`
                                            }),
                                            (0, L.jsxs)(`span`, {
                                                className: `text-accent font-mono`,
                                                children: [
                                                    g.length,
                                                    ` symbols`
                                                ]
                                            })
                                        ]
                                    }),
                                    g.map((e, t)=>(0, L.jsxs)(`button`, {
                                            onClick: ()=>{
                                                n?.(e.line), i(!1);
                                            },
                                            className: `w-full text-left px-2 py-1.5 rounded hover:bg-accent/20 flex items-center justify-between text-xs transition-colors group cursor-pointer`,
                                            children: [
                                                (0, L.jsxs)(`div`, {
                                                    className: `flex items-center gap-2 font-mono text-white/90 group-hover:text-accent truncate max-w-[80%]`,
                                                    children: [
                                                        v(e.kind),
                                                        (0, L.jsx)(`span`, {
                                                            className: `truncate`,
                                                            children: e.name
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsxs)(`span`, {
                                                    className: `text-[10px] font-mono text-muted-foreground`,
                                                    children: [
                                                        `L`,
                                                        e.line
                                                    ]
                                                })
                                            ]
                                        }, t))
                                ]
                            })
                        })
                    ]
                })
            ]
        });
    }
    ot.config({
        paths: {
            vs: `/monaco-editor/min/vs`
        }
    });
    function Ot() {
        let { activeFile: e, setEditorFocused: t, isFileEditable: n, monacoSettings: r } = F(), i = (0, P.useRef)(null);
        if (!e) return (0, L.jsx)(`div`, {
            className: `flex-1 flex items-center justify-center bg-black/40 text-muted-foreground text-sm font-mono p-4`,
            children: (0, L.jsxs)(`div`, {
                className: `text-center`,
                children: [
                    (0, L.jsx)(`p`, {
                        className: `mb-2`,
                        children: `No active file`
                    }),
                    (0, L.jsx)(`p`, {
                        className: `opacity-50`,
                        children: `Select a file from the explorer to view it here.`
                    })
                ]
            })
        });
        let a = {
            rs: `rust`,
            zig: `zig`,
            ts: `typescript`,
            tsx: `typescript`,
            js: `javascript`,
            jsx: `javascript`,
            sh: `shell`,
            bash: `shell`,
            zsh: `shell`,
            fish: `shell`,
            nix: `nix`,
            toml: `toml`,
            lock: `toml`,
            md: `markdown`,
            markdown: `markdown`,
            json: `json`,
            html: `html`,
            css: `css`,
            py: `python`,
            yml: `yaml`,
            yaml: `yaml`,
            c: `c`,
            cpp: `cpp`,
            h: `cpp`,
            cmake: `cmake`,
            sshconfig: `ini`,
            "ssh-config": `ini`,
            ssh: `ini`,
            asm: `assembly`,
            s: `assembly`,
            txt: `plaintext`
        }, o = {
            readOnly: !n,
            minimap: {
                enabled: r.minimap
            },
            fontSize: r.fontSize,
            fontFamily: r.fontFamily,
            wordWrap: r.wordWrap ? `on` : `off`,
            lineNumbers: r.lineNumbers ? `on` : `off`,
            scrollBeyondLastLine: !1,
            smoothScrolling: !0,
            cursorBlinking: `smooth`,
            theme: r.theme,
            automaticLayout: !0
        }, s = a[e.ext.toLowerCase()] || `plaintext`;
        return (0, L.jsxs)(`div`, {
            className: `flex-1 w-full h-full flex flex-col overflow-visible relative`,
            onFocus: ()=>t(!0),
            onBlur: ()=>t(!1),
            children: [
                (0, L.jsx)(V, {
                    filePath: e.name,
                    content: e.content,
                    onJumpToLine: (e)=>{
                        i.current && (i.current.revealLineInCenter(e), i.current.setPosition({
                            lineNumber: e,
                            column: 1
                        }), i.current.focus());
                    }
                }),
                (0, L.jsx)(`div`, {
                    className: `flex-1 w-full min-h-0`,
                    children: (0, L.jsx)(at, {
                        height: `100%`,
                        language: s,
                        theme: r.theme || `vs-dark`,
                        value: e.content,
                        onChange: (e)=>F.getState().updateActiveFileContent(e || ``),
                        onMount: (e)=>{
                            i.current = e;
                        },
                        beforeMount: (e)=>{
                            e.languages.getLanguages().some((e)=>e.id === `toml`) || (e.languages.register({
                                id: `toml`
                            }), e.languages.setMonarchTokensProvider(`toml`, {
                                defaultToken: ``,
                                tokenPostfix: `.toml`,
                                keywords: [
                                    `true`,
                                    `false`
                                ],
                                tokenizer: {
                                    root: [
                                        [
                                            /\[[^\]]+\]/,
                                            `metatag`
                                        ],
                                        [
                                            /[a-zA-Z0-9_-]+(?=\s*=)/,
                                            `attribute.name`
                                        ],
                                        [
                                            /(=)/,
                                            `operator`
                                        ],
                                        [
                                            /[a-zA-Z_]\w*/,
                                            {
                                                cases: {
                                                    "@keywords": `keyword`,
                                                    "@default": `identifier`
                                                }
                                            }
                                        ],
                                        [
                                            /#.*$/,
                                            `comment`
                                        ],
                                        [
                                            /\d+(\.\d+)?/,
                                            `number`
                                        ],
                                        [
                                            /"([^"\\]|\\.)*"/,
                                            `string`
                                        ],
                                        [
                                            /'([^'\\]|\\.)*'/,
                                            `string`
                                        ]
                                    ]
                                }
                            }));
                        },
                        options: o,
                        loading: (0, L.jsx)(`div`, {
                            className: `text-accent animate-pulse font-mono text-sm p-4`,
                            children: `Loading editor...`
                        })
                    })
                })
            ]
        });
    }
    function kt() {
        let [e, t] = (0, P.useState)(!1), { setBackgroundIntensity: n, backgroundIntensity: r } = F();
        return (0, P.useEffect)(()=>{
            let e = (e)=>{
                e.key === `k` && (e.metaKey || e.ctrlKey) && (e.preventDefault(), t((e)=>!e));
            };
            return document.addEventListener(`keydown`, e), ()=>document.removeEventListener(`keydown`, e);
        }, []), e ? (0, L.jsx)(`div`, {
            className: `fixed inset-0 z-[100] flex items-start justify-center pt-[15vh] bg-black/40 backdrop-blur-sm`,
            onClick: ()=>t(!1),
            children: (0, L.jsx)(`div`, {
                className: `w-[600px] max-w-full glass-panel border border-border/70 rounded-xl shadow-[0_0_40px_rgba(0,0,0,0.6)] overflow-hidden`,
                onClick: (e)=>e.stopPropagation(),
                children: (0, L.jsxs)(l, {
                    label: `Global Command Menu`,
                    className: `w-full text-foreground bg-transparent`,
                    shouldFilter: !0,
                    children: [
                        (0, L.jsx)(l.Input, {
                            autoFocus: !0,
                            className: `w-full bg-transparent px-4 py-4 border-b border-border/50 focus:outline-none placeholder:text-muted-foreground text-[15px]`,
                            placeholder: `Type a command or search... (e.g. 'background')`
                        }),
                        (0, L.jsxs)(l.List, {
                            className: `p-2 max-h-[400px] overflow-y-auto`,
                            children: [
                                (0, L.jsx)(l.Empty, {
                                    className: `p-6 text-center text-muted-foreground text-sm`,
                                    children: `No results found.`
                                }),
                                (0, L.jsxs)(l.Group, {
                                    heading: `Settings: Appearance`,
                                    className: `text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1 px-3 pt-3`,
                                    children: [
                                        (0, L.jsxs)(l.Item, {
                                            onSelect: ()=>{
                                                n(`subtle`), t(!1);
                                            },
                                            className: `flex items-center px-3 py-3 mt-1 rounded-lg cursor-pointer hover:bg-accent/20 aria-selected:bg-accent/20 text-foreground text-sm transition-colors`,
                                            children: [
                                                `Set Background Intensity: Subtle`,
                                                ` `,
                                                r === `subtle` && (0, L.jsx)(`span`, {
                                                    className: `ml-2 text-accent`,
                                                    children: `✓`
                                                })
                                            ]
                                        }),
                                        (0, L.jsxs)(l.Item, {
                                            onSelect: ()=>{
                                                n(`medium`), t(!1);
                                            },
                                            className: `flex items-center px-3 py-3 mt-1 rounded-lg cursor-pointer hover:bg-accent/20 aria-selected:bg-accent/20 text-foreground text-sm transition-colors`,
                                            children: [
                                                `Set Background Intensity: Medium`,
                                                ` `,
                                                r === `medium` && (0, L.jsx)(`span`, {
                                                    className: `ml-2 text-accent`,
                                                    children: `✓`
                                                })
                                            ]
                                        }),
                                        (0, L.jsxs)(l.Item, {
                                            onSelect: ()=>{
                                                n(`full`), t(!1);
                                            },
                                            className: `flex items-center px-3 py-3 mt-1 rounded-lg cursor-pointer hover:bg-accent/20 aria-selected:bg-accent/20 text-foreground text-sm transition-colors`,
                                            children: [
                                                `Set Background Intensity: Full`,
                                                ` `,
                                                r === `full` && (0, L.jsx)(`span`, {
                                                    className: `ml-2 text-accent`,
                                                    children: `✓`
                                                })
                                            ]
                                        })
                                    ]
                                }),
                                (0, L.jsxs)(l.Group, {
                                    heading: `Studio & AI Engine Tools`,
                                    className: `text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1 px-3 pt-4`,
                                    children: [
                                        (0, L.jsx)(l.Item, {
                                            onSelect: ()=>{
                                                F.getState().setModelBuilderOpen(!0), t(!1);
                                            },
                                            className: `flex items-center px-3 py-3 mt-1 rounded-lg cursor-pointer hover:bg-accent/20 aria-selected:bg-accent/20 text-foreground text-sm transition-colors`,
                                            children: `🎛️ Build Custom Ollama Model (LoRA & RAG Studio)`
                                        }),
                                        (0, L.jsx)(l.Item, {
                                            onSelect: ()=>{
                                                F.getState().setBlastRadiusOpen(!0), t(!1);
                                            },
                                            className: `flex items-center px-3 py-3 mt-1 rounded-lg cursor-pointer hover:bg-accent/20 aria-selected:bg-accent/20 text-foreground text-sm transition-colors`,
                                            children: `💥 Analyze AST Blast Radius Impact`
                                        })
                                    ]
                                }),
                                (0, L.jsxs)(l.Group, {
                                    heading: `Workspace`,
                                    className: `text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1 px-3 pt-4`,
                                    children: [
                                        (0, L.jsx)(l.Item, {
                                            onSelect: ()=>{
                                                F.getState().setTerminalOpen(!F.getState().isTerminalOpen), t(!1);
                                            },
                                            className: `flex items-center px-3 py-3 mt-1 rounded-lg cursor-pointer hover:bg-accent/20 aria-selected:bg-accent/20 text-foreground text-sm transition-colors`,
                                            children: `Toggle Terminal Panel`
                                        }),
                                        (0, L.jsx)(l.Item, {
                                            onSelect: ()=>{
                                                window.sendNexus && window.sendNexus(`ClearChat`, {}), t(!1);
                                            },
                                            className: `flex items-center px-3 py-3 mt-1 rounded-lg cursor-pointer hover:bg-accent/20 aria-selected:bg-accent/20 text-foreground text-sm transition-colors`,
                                            children: `Clear Chat History`
                                        })
                                    ]
                                })
                            ]
                        })
                    ]
                })
            })
        }) : null;
    }
    function At() {
        let [e, t] = (0, P.useState)(``), [n, r] = (0, P.useState)(!0), { searchResults: i, isSearching: a, setSearching: o, setSearchResults: s, engineStatus: c, plannerModel: l, executorModel: u, verifierModel: d, kvCacheHitPct: f, planningDurationMs: h, executingDurationMs: g, verifyingDurationMs: _ } = F(), v = ()=>{
            !e.trim() || a || (o(!0), s([]), window.sendNexus && window.sendNexus(`SearchFiles`, {
                query: e,
                path: `.`
            }));
        }, y = (e)=>{
            window.sendNexus && window.sendNexus(`ReadFile`, {
                path: e
            });
        };
        return (0, L.jsxs)(`div`, {
            className: `flex flex-col h-full gap-4`,
            children: [
                (0, L.jsxs)(`div`, {
                    className: `bg-white/[0.01] border border-white/5 rounded-xl flex flex-col flex-none hover:border-white/10 transition-colors overflow-hidden`,
                    children: [
                        (0, L.jsxs)(`div`, {
                            onClick: ()=>r(!n),
                            className: `p-3 flex items-center justify-between cursor-pointer select-none`,
                            children: [
                                (0, L.jsxs)(`h4`, {
                                    className: `text-[10px] uppercase font-bold tracking-wider text-muted-foreground flex items-center gap-1.5`,
                                    children: [
                                        (0, L.jsx)(j, {
                                            size: 12,
                                            className: `text-accent`
                                        }),
                                        ` Active Models & Engine`
                                    ]
                                }),
                                (0, L.jsx)(m.div, {
                                    animate: {
                                        rotate: n ? 180 : 0
                                    },
                                    transition: {
                                        duration: .15
                                    },
                                    className: `text-muted-foreground`,
                                    children: (0, L.jsx)(ke, {
                                        size: 14
                                    })
                                })
                            ]
                        }),
                        (0, L.jsx)(`div`, {
                            className: `grid transition-all duration-200 ease-in-out ${n ? `grid-rows-[1fr] opacity-100` : `grid-rows-[0fr] opacity-0`}`,
                            children: (0, L.jsx)(`div`, {
                                className: `overflow-hidden`,
                                children: (0, L.jsxs)(`div`, {
                                    className: `px-3 pb-3`,
                                    children: [
                                        l === u && u === d && l !== `--` ? (0, L.jsxs)(`div`, {
                                            className: `flex flex-col gap-2 text-[10px] font-mono`,
                                            children: [
                                                (0, L.jsxs)(`div`, {
                                                    className: `bg-black/35 border border-white/5 px-3 py-2.5 rounded-lg flex flex-col gap-1.5 select-text hover:bg-black/45 transition-colors`,
                                                    children: [
                                                        (0, L.jsxs)(`div`, {
                                                            className: `flex items-center justify-between`,
                                                            children: [
                                                                (0, L.jsx)(`span`, {
                                                                    className: `text-muted-foreground/60 uppercase text-[8px] tracking-wider font-semibold`,
                                                                    children: `Engine`
                                                                }),
                                                                (0, L.jsx)(`span`, {
                                                                    className: `text-[7px] font-bold uppercase tracking-widest bg-accent/15 text-accent border border-accent/25 px-2 py-0.5 rounded-full`,
                                                                    children: `VRAM Sharing`
                                                                })
                                                            ]
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            className: `text-accent truncate font-bold text-[11px]`,
                                                            title: c,
                                                            children: c.replace(` (VRAM Sharing)`, ``)
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsxs)(`div`, {
                                                    className: `bg-black/35 border border-white/5 px-3 py-2.5 rounded-lg flex flex-col gap-1.5 select-text hover:bg-black/45 transition-colors`,
                                                    children: [
                                                        (0, L.jsxs)(`span`, {
                                                            className: `text-muted-foreground/60 uppercase text-[8px] tracking-wider font-semibold flex items-center gap-1`,
                                                            children: [
                                                                (0, L.jsx)(N, {
                                                                    size: 8,
                                                                    className: `text-purple-400`
                                                                }),
                                                                ` Unified Model`
                                                            ]
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            className: `text-purple-400 truncate font-bold text-[11px]`,
                                                            title: l,
                                                            children: l
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            className: `text-[8px] text-muted-foreground/50 leading-tight`,
                                                            children: `Planner · Executor · Verifier — single model, dynamic system prompt switching`
                                                        })
                                                    ]
                                                })
                                            ]
                                        }) : (0, L.jsxs)(`div`, {
                                            className: `grid grid-cols-2 gap-2 text-[10px] font-mono`,
                                            children: [
                                                (0, L.jsxs)(`div`, {
                                                    className: `bg-black/35 border border-white/5 px-2.5 py-1.5 rounded-lg flex flex-col gap-0.5 select-text hover:bg-black/45 transition-colors`,
                                                    children: [
                                                        (0, L.jsx)(`span`, {
                                                            className: `text-muted-foreground/60 uppercase text-[8px] tracking-wider font-semibold`,
                                                            children: `Engine`
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            className: `text-accent truncate font-bold`,
                                                            title: c,
                                                            children: c
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsxs)(`div`, {
                                                    className: `bg-black/35 border border-white/5 px-2.5 py-1.5 rounded-lg flex flex-col gap-0.5 select-text hover:bg-black/45 transition-colors`,
                                                    children: [
                                                        (0, L.jsxs)(`span`, {
                                                            className: `text-muted-foreground/60 uppercase text-[8px] tracking-wider font-semibold flex items-center gap-1`,
                                                            children: [
                                                                (0, L.jsx)(N, {
                                                                    size: 8,
                                                                    className: `text-purple-400`
                                                                }),
                                                                ` Planner`
                                                            ]
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            className: `text-purple-400 truncate font-bold`,
                                                            title: l,
                                                            children: l
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsxs)(`div`, {
                                                    className: `bg-black/35 border border-white/5 px-2.5 py-1.5 rounded-lg flex flex-col gap-0.5 select-text hover:bg-black/45 transition-colors`,
                                                    children: [
                                                        (0, L.jsxs)(`span`, {
                                                            className: `text-muted-foreground/60 uppercase text-[8px] tracking-wider font-semibold flex items-center gap-1`,
                                                            children: [
                                                                (0, L.jsx)(We, {
                                                                    size: 8,
                                                                    className: `text-pink-400`
                                                                }),
                                                                ` Executor`
                                                            ]
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            className: `text-pink-400 truncate font-bold`,
                                                            title: u,
                                                            children: u
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsxs)(`div`, {
                                                    className: `bg-black/35 border border-white/5 px-2.5 py-1.5 rounded-lg flex flex-col gap-0.5 select-text hover:bg-black/45 transition-colors`,
                                                    children: [
                                                        (0, L.jsxs)(`span`, {
                                                            className: `text-muted-foreground/60 uppercase text-[8px] tracking-wider font-semibold flex items-center gap-1`,
                                                            children: [
                                                                (0, L.jsx)(tt, {
                                                                    size: 8,
                                                                    className: `text-emerald-400`
                                                                }),
                                                                ` Verifier`
                                                            ]
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            className: `text-emerald-400 truncate font-bold`,
                                                            title: d,
                                                            children: d
                                                        })
                                                    ]
                                                })
                                            ]
                                        }),
                                        f !== null && (0, L.jsxs)(`div`, {
                                            className: `mt-3 pt-3 border-t border-white/5 flex flex-col gap-2 font-mono text-[10px]`,
                                            children: [
                                                (0, L.jsxs)(`div`, {
                                                    className: `flex items-center justify-between`,
                                                    children: [
                                                        (0, L.jsxs)(`span`, {
                                                            className: `text-muted-foreground/60 uppercase text-[8px] tracking-wider font-semibold flex items-center gap-1.5`,
                                                            children: [
                                                                (0, L.jsx)(we, {
                                                                    size: 10,
                                                                    className: `text-[#00f2ff]`
                                                                }),
                                                                ` KV Cache Hit Rate`
                                                            ]
                                                        }),
                                                        (0, L.jsxs)(`span`, {
                                                            className: `text-[#00f2ff] font-bold font-mono`,
                                                            children: [
                                                                f.toFixed(1),
                                                                `%`
                                                            ]
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsx)(`div`, {
                                                    className: `w-full bg-black/40 border border-white/5 h-2 rounded-full overflow-hidden relative`,
                                                    children: (0, L.jsx)(m.div, {
                                                        initial: {
                                                            width: 0
                                                        },
                                                        animate: {
                                                            width: `${f}%`
                                                        },
                                                        transition: {
                                                            duration: .8,
                                                            ease: `easeOut`
                                                        },
                                                        className: `bg-gradient-to-r from-purple-500 to-[#00f2ff] h-full rounded-full`
                                                    })
                                                })
                                            ]
                                        }),
                                        (h !== null || g !== null || _ !== null) && (0, L.jsxs)(`div`, {
                                            className: `mt-3 pt-3 border-t border-white/5 flex flex-col gap-2 font-mono text-[10px]`,
                                            children: [
                                                (0, L.jsxs)(`span`, {
                                                    className: `text-muted-foreground/60 uppercase text-[8px] tracking-wider font-semibold flex items-center gap-1.5 mb-1`,
                                                    children: [
                                                        (0, L.jsx)(Fe, {
                                                            size: 10,
                                                            className: `text-cyan-400`
                                                        }),
                                                        ` Turn Phase Durations`
                                                    ]
                                                }),
                                                h !== null && (0, L.jsxs)(`div`, {
                                                    className: `flex flex-col gap-1`,
                                                    children: [
                                                        (0, L.jsxs)(`div`, {
                                                            className: `flex items-center justify-between text-[9px]`,
                                                            children: [
                                                                (0, L.jsx)(`span`, {
                                                                    className: `text-purple-400 font-semibold`,
                                                                    children: `Planning`
                                                                }),
                                                                (0, L.jsxs)(`span`, {
                                                                    className: `text-purple-300 font-bold`,
                                                                    children: [
                                                                        h,
                                                                        ` ms`
                                                                    ]
                                                                })
                                                            ]
                                                        }),
                                                        (0, L.jsx)(`div`, {
                                                            className: `w-full bg-black/40 h-1.5 rounded-full overflow-hidden relative border border-white/5`,
                                                            children: (0, L.jsx)(m.div, {
                                                                initial: {
                                                                    width: 0
                                                                },
                                                                animate: {
                                                                    width: `${Math.min(100, h / 1e4 * 100)}%`
                                                                },
                                                                transition: {
                                                                    duration: .8,
                                                                    ease: `easeOut`
                                                                },
                                                                className: `bg-purple-500 h-full rounded-full`
                                                            })
                                                        })
                                                    ]
                                                }),
                                                g !== null && (0, L.jsxs)(`div`, {
                                                    className: `flex flex-col gap-1`,
                                                    children: [
                                                        (0, L.jsxs)(`div`, {
                                                            className: `flex items-center justify-between text-[9px]`,
                                                            children: [
                                                                (0, L.jsx)(`span`, {
                                                                    className: `text-pink-400 font-semibold`,
                                                                    children: `Execution (Tool Use)`
                                                                }),
                                                                (0, L.jsxs)(`span`, {
                                                                    className: `text-pink-300 font-bold`,
                                                                    children: [
                                                                        g,
                                                                        ` ms`
                                                                    ]
                                                                })
                                                            ]
                                                        }),
                                                        (0, L.jsx)(`div`, {
                                                            className: `w-full bg-black/40 h-1.5 rounded-full overflow-hidden relative border border-white/5`,
                                                            children: (0, L.jsx)(m.div, {
                                                                initial: {
                                                                    width: 0
                                                                },
                                                                animate: {
                                                                    width: `${Math.min(100, g / 15e3 * 100)}%`
                                                                },
                                                                transition: {
                                                                    duration: .8,
                                                                    ease: `easeOut`
                                                                },
                                                                className: `bg-pink-500 h-full rounded-full`
                                                            })
                                                        })
                                                    ]
                                                }),
                                                _ !== null && (0, L.jsxs)(`div`, {
                                                    className: `flex flex-col gap-1`,
                                                    children: [
                                                        (0, L.jsxs)(`div`, {
                                                            className: `flex items-center justify-between text-[9px]`,
                                                            children: [
                                                                (0, L.jsx)(`span`, {
                                                                    className: `text-emerald-400 font-semibold`,
                                                                    children: `Verification`
                                                                }),
                                                                (0, L.jsxs)(`span`, {
                                                                    className: `text-emerald-300 font-bold`,
                                                                    children: [
                                                                        _,
                                                                        ` ms`
                                                                    ]
                                                                })
                                                            ]
                                                        }),
                                                        (0, L.jsx)(`div`, {
                                                            className: `w-full bg-black/40 h-1.5 rounded-full overflow-hidden relative border border-white/5`,
                                                            children: (0, L.jsx)(m.div, {
                                                                initial: {
                                                                    width: 0
                                                                },
                                                                animate: {
                                                                    width: `${Math.min(100, _ / 1e4 * 100)}%`
                                                                },
                                                                transition: {
                                                                    duration: .8,
                                                                    ease: `easeOut`
                                                                },
                                                                className: `bg-emerald-500 h-full rounded-full`
                                                            })
                                                        })
                                                    ]
                                                })
                                            ]
                                        })
                                    ]
                                })
                            })
                        })
                    ]
                }),
                (0, L.jsxs)(`div`, {
                    className: `bg-white/[0.01] border border-white/5 rounded-xl flex flex-col flex-none hover:border-white/10 transition-colors p-3 mb-1`,
                    children: [
                        (0, L.jsxs)(`h4`, {
                            className: `text-[10px] uppercase font-bold tracking-wider text-muted-foreground flex items-center gap-1.5 mb-2`,
                            children: [
                                (0, L.jsx)(N, {
                                    size: 12,
                                    className: `text-accent`
                                }),
                                ` Quick Actions`
                            ]
                        }),
                        (0, L.jsx)(`div`, {
                            className: `grid grid-cols-2 gap-2`,
                            children: [
                                {
                                    label: `Generate tests for current file`,
                                    query: `Generate tests for the current file.`
                                },
                                {
                                    label: `Optimize function speed`,
                                    query: `Optimize the current function or file for maximum performance and speed.`
                                },
                                {
                                    label: `Add error handling`,
                                    query: `Add robust error handling everywhere in the current file.`
                                },
                                {
                                    label: `Explain like I'm 10`,
                                    query: `Explain this codebase to me like I am 10 years old.`
                                },
                                {
                                    label: `Audit for security issues`,
                                    query: `Audit the current file for potential security vulnerabilities and edge cases.`
                                },
                                {
                                    label: `Refactor for readability`,
                                    query: `Refactor the code to improve readability, variable naming, and maintainability.`
                                },
                                {
                                    label: `Generate documentation`,
                                    query: `Generate comprehensive docstrings and comments for all public functions and types.`
                                },
                                {
                                    label: `Find hidden bugs & leaks`,
                                    query: `Analyze the current file for memory leaks, resource exhaustion, and subtle hidden bugs.`
                                }
                            ].map((e, t)=>(0, L.jsx)(`button`, {
                                    onClick: ()=>{
                                        vt(), I(e.query);
                                    },
                                    className: `text-[10px] font-semibold text-left p-2 rounded bg-white/5 hover:bg-accent/20 hover:text-accent border border-white/5 hover:border-accent/30 transition-all text-muted-foreground cursor-pointer`,
                                    children: e.label
                                }, t))
                        })
                    ]
                }),
                (0, L.jsxs)(`div`, {
                    className: `flex gap-2 p-2 mb-3 bg-white/5 rounded-lg border border-white/10`,
                    children: [
                        (0, L.jsx)(`input`, {
                            type: `text`,
                            value: e,
                            onChange: (e)=>t(e.target.value),
                            onKeyDown: (e)=>e.key === `Enter` && v(),
                            className: `flex-1 bg-transparent px-2 py-1 text-sm focus:outline-none text-white placeholder-muted-foreground`,
                            placeholder: `Search regex / string...`,
                            disabled: a
                        }),
                        (0, L.jsx)(`button`, {
                            onClick: v,
                            disabled: a || !e.trim(),
                            className: `p-2 bg-accent text-background rounded hover:bg-accent/90 transition-colors disabled:opacity-50 flex items-center justify-center`,
                            children: a ? (0, L.jsx)(it, {
                                size: 14,
                                className: `animate-spin`
                            }) : (0, L.jsx)(k, {
                                size: 14
                            })
                        })
                    ]
                }),
                (0, L.jsxs)(`div`, {
                    className: `flex-1 overflow-y-auto`,
                    children: [
                        a && (0, L.jsxs)(`div`, {
                            className: `flex flex-col items-center justify-center p-6 text-muted-foreground text-sm font-mono gap-2`,
                            children: [
                                (0, L.jsx)(it, {
                                    className: `animate-spin text-accent`,
                                    size: 20
                                }),
                                (0, L.jsx)(`span`, {
                                    children: `Scanning project tree...`
                                })
                            ]
                        }),
                        !a && i.length === 0 && e && (0, L.jsx)(`p`, {
                            className: `text-muted-foreground text-sm p-4 text-center italic`,
                            children: `No matches found`
                        }),
                        (0, L.jsx)(`div`, {
                            className: `flex flex-col gap-3`,
                            children: (0, L.jsx)(p, {
                                children: !a && i.map((e, t)=>(0, L.jsxs)(m.div, {
                                        onClick: ()=>y(e.file),
                                        initial: {
                                            opacity: 0,
                                            y: 5
                                        },
                                        animate: {
                                            opacity: 1,
                                            y: 0
                                        },
                                        transition: {
                                            delay: Math.min(t * .02, .3)
                                        },
                                        className: `p-3 bg-white/5 border border-white/5 hover:border-accent/40 rounded-lg cursor-pointer transition-all hover:bg-accent/5`,
                                        children: [
                                            (0, L.jsxs)(`div`, {
                                                className: `flex items-center gap-2 mb-1 text-xs font-mono text-accent truncate`,
                                                children: [
                                                    (0, L.jsx)(O, {
                                                        size: 12
                                                    }),
                                                    (0, L.jsx)(`span`, {
                                                        className: `truncate`,
                                                        children: e.file
                                                    }),
                                                    (0, L.jsxs)(`span`, {
                                                        className: `text-muted-foreground ml-auto`,
                                                        children: [
                                                            `Line `,
                                                            e.line
                                                        ]
                                                    })
                                                ]
                                            }),
                                            (0, L.jsx)(`pre`, {
                                                className: `text-xs font-mono text-muted-foreground truncate bg-black/30 p-1.5 rounded border border-white/5`,
                                                children: e.content
                                            })
                                        ]
                                    }, `${e.file}-${e.line}-${t}`))
                            })
                        })
                    ]
                })
            ]
        });
    }
    function jt() {
        let e = F((e)=>e.monacoSettings), t = F((e)=>e.updateMonacoSettings);
        return (0, L.jsxs)(`div`, {
            className: `flex flex-col gap-2 mt-4`,
            children: [
                (0, L.jsxs)(`h4`, {
                    className: `text-[10px] uppercase font-bold tracking-wider text-muted-foreground flex items-center gap-1.5`,
                    children: [
                        (0, L.jsx)(Oe, {
                            size: 12
                        }),
                        ` Editor Settings`
                    ]
                }),
                (0, L.jsxs)(`div`, {
                    className: `bg-white/5 p-4 rounded-lg border border-white/5 flex flex-col gap-4`,
                    children: [
                        (0, L.jsxs)(`div`, {
                            children: [
                                (0, L.jsxs)(`div`, {
                                    className: `flex justify-between items-center text-xs font-mono mb-1 text-muted-foreground`,
                                    children: [
                                        (0, L.jsx)(`span`, {
                                            children: `Font Size`
                                        }),
                                        (0, L.jsxs)(`span`, {
                                            className: `text-white/80 text-[10px]`,
                                            children: [
                                                e.fontSize,
                                                `px`
                                            ]
                                        })
                                    ]
                                }),
                                (0, L.jsx)(`input`, {
                                    type: `range`,
                                    min: `10`,
                                    max: `24`,
                                    step: `1`,
                                    value: e.fontSize,
                                    onChange: (e)=>t({
                                            fontSize: parseInt(e.target.value)
                                        }),
                                    className: `w-full accent-accent h-1 bg-white/10 rounded-lg appearance-none cursor-pointer`
                                })
                            ]
                        }),
                        (0, L.jsxs)(`div`, {
                            children: [
                                (0, L.jsx)(`div`, {
                                    className: `text-xs font-mono mb-2 text-muted-foreground`,
                                    children: `Font Family`
                                }),
                                (0, L.jsxs)(`select`, {
                                    value: e.fontFamily,
                                    onChange: (e)=>t({
                                            fontFamily: e.target.value
                                        }),
                                    className: `w-full bg-black/40 border border-white/10 rounded text-xs font-mono px-3 py-2 text-white outline-none focus:border-accent`,
                                    children: [
                                        (0, L.jsx)(`option`, {
                                            value: `"JetBrains Mono", monospace`,
                                            children: `JetBrains Mono`
                                        }),
                                        (0, L.jsx)(`option`, {
                                            value: `"Fira Code", monospace`,
                                            children: `Fira Code`
                                        }),
                                        (0, L.jsx)(`option`, {
                                            value: `Consolas, monospace`,
                                            children: `Consolas`
                                        })
                                    ]
                                })
                            ]
                        }),
                        (0, L.jsxs)(`div`, {
                            children: [
                                (0, L.jsx)(`div`, {
                                    className: `text-xs font-mono mb-2 text-muted-foreground`,
                                    children: `Theme`
                                }),
                                (0, L.jsxs)(`select`, {
                                    value: e.theme,
                                    onChange: (e)=>t({
                                            theme: e.target.value
                                        }),
                                    className: `w-full bg-black/40 border border-white/10 rounded text-xs font-mono px-3 py-2 text-white outline-none focus:border-accent`,
                                    children: [
                                        (0, L.jsx)(`option`, {
                                            value: `vs-dark`,
                                            children: `VS Dark`
                                        }),
                                        (0, L.jsx)(`option`, {
                                            value: `light`,
                                            children: `Light`
                                        }),
                                        (0, L.jsx)(`option`, {
                                            value: `hc-black`,
                                            children: `High Contrast`
                                        })
                                    ]
                                })
                            ]
                        }),
                        (0, L.jsxs)(`div`, {
                            className: `flex flex-col gap-2 border-t border-white/5 pt-3`,
                            children: [
                                (0, L.jsxs)(`label`, {
                                    className: `flex justify-between items-center cursor-pointer group`,
                                    children: [
                                        (0, L.jsx)(`span`, {
                                            className: `text-xs font-mono text-muted-foreground group-hover:text-white transition-colors`,
                                            children: `Show Minimap`
                                        }),
                                        (0, L.jsx)(`input`, {
                                            type: `checkbox`,
                                            checked: e.minimap,
                                            onChange: (e)=>t({
                                                    minimap: e.target.checked
                                                }),
                                            className: `accent-accent w-3.5 h-3.5 cursor-pointer`
                                        })
                                    ]
                                }),
                                (0, L.jsxs)(`label`, {
                                    className: `flex justify-between items-center cursor-pointer group`,
                                    children: [
                                        (0, L.jsx)(`span`, {
                                            className: `text-xs font-mono text-muted-foreground group-hover:text-white transition-colors`,
                                            children: `Word Wrap`
                                        }),
                                        (0, L.jsx)(`input`, {
                                            type: `checkbox`,
                                            checked: e.wordWrap,
                                            onChange: (e)=>t({
                                                    wordWrap: e.target.checked
                                                }),
                                            className: `accent-accent w-3.5 h-3.5 cursor-pointer`
                                        })
                                    ]
                                }),
                                (0, L.jsxs)(`label`, {
                                    className: `flex justify-between items-center cursor-pointer group`,
                                    children: [
                                        (0, L.jsx)(`span`, {
                                            className: `text-xs font-mono text-muted-foreground group-hover:text-white transition-colors`,
                                            children: `Line Numbers`
                                        }),
                                        (0, L.jsx)(`input`, {
                                            type: `checkbox`,
                                            checked: e.lineNumbers,
                                            onChange: (e)=>t({
                                                    lineNumbers: e.target.checked
                                                }),
                                            className: `accent-accent w-3.5 h-3.5 cursor-pointer`
                                        })
                                    ]
                                })
                            ]
                        })
                    ]
                })
            ]
        });
    }
    function Mt() {
        let { backgroundIntensity: e, setBackgroundIntensity: t, sliderAggressiveCareful: n, sliderCreativePrecise: r, sliderFastThorough: i, activeRole: a, contextLimit: o, muteSounds: s, setSliderAggressiveCareful: c, setSliderCreativePrecise: l, setSliderFastThorough: u, setActiveRole: d, setContextLimit: f, setMuteSounds: p } = F(), m = [
            {
                id: `subtle`,
                label: `Subtle`
            },
            {
                id: `medium`,
                label: `Medium`
            },
            {
                id: `full`,
                label: `Full`
            }
        ], g = [
            {
                id: `pair-programmer`,
                label: `Pair Programmer`,
                desc: `Collaborative development assistant. Focused on step-by-step logic, clear designs, and code-review cooperation.`,
                icon: (0, L.jsx)(Se, {
                    size: 14,
                    className: `text-blue-400`
                })
            },
            {
                id: `senior-editor`,
                label: `Senior Editor`,
                desc: `Focused on codebase styling, structure, clean architecture, readability, and ensuring code quality rules are followed.`,
                icon: (0, L.jsx)(Ze, {
                    size: 14,
                    className: `text-yellow-400`
                })
            },
            {
                id: `security-auditor`,
                label: `Security Auditor`,
                desc: `Focused on vetting inputs, checks sanitization, and hunting for injection, race conditions, or execution vulnerability vectors.`,
                icon: (0, L.jsx)(oe, {
                    size: 14,
                    className: `text-red-400`
                })
            },
            {
                id: `code-poet`,
                label: `Code Poet`,
                desc: `Focused on highly elegant, expressive, and self-documenting code with beautifully styled comments.`,
                icon: (0, L.jsx)(A, {
                    size: 14,
                    className: `text-purple-400`
                })
            },
            {
                id: `refactor-ninja`,
                label: `Refactor Ninja`,
                desc: `Focused on cleaning up duplicates, simplifying cognitive load, optimizing speed, and refactoring with surgical changes.`,
                icon: (0, L.jsx)(M, {
                    size: 14,
                    className: `text-green-400`
                })
            }
        ], _ = Math.max(.01, r * 1 + n * .6 + i * .4);
        return (0, L.jsxs)(`div`, {
            className: `flex flex-col gap-6 text-sm h-full overflow-y-auto pr-1`,
            children: [
                (0, L.jsxs)(`div`, {
                    className: `flex flex-col gap-2`,
                    children: [
                        (0, L.jsxs)(`h4`, {
                            className: `text-[10px] uppercase font-bold tracking-wider text-muted-foreground flex items-center gap-1.5`,
                            children: [
                                (0, L.jsx)(h, {
                                    size: 12
                                }),
                                ` Visual Effects`
                            ]
                        }),
                        (0, L.jsx)(`p`, {
                            className: `text-xs text-muted-foreground mb-1`,
                            children: `Set background Vortex canvas visibility.`
                        }),
                        (0, L.jsx)(`div`, {
                            className: `grid grid-cols-3 gap-2`,
                            children: m.map((n)=>(0, L.jsx)(`button`, {
                                    onClick: ()=>t(n.id),
                                    className: `py-2 px-3 text-xs font-semibold rounded-md border transition-all cursor-pointer ${e === n.id ? `bg-accent border-accent text-background shadow-md font-bold` : `bg-white/5 border-border hover:bg-white/10 text-muted-foreground`}`,
                                    children: n.label
                                }, n.id))
                        })
                    ]
                }),
                (0, L.jsxs)(`div`, {
                    className: `flex flex-col gap-2`,
                    children: [
                        (0, L.jsxs)(`h4`, {
                            className: `text-[10px] uppercase font-bold tracking-wider text-muted-foreground flex items-center gap-1.5`,
                            children: [
                                (0, L.jsx)(ze, {
                                    size: 12
                                }),
                                ` Audio Effects`
                            ]
                        }),
                        (0, L.jsxs)(`div`, {
                            className: `flex items-center justify-between bg-white/5 p-3 rounded-lg border border-white/5`,
                            children: [
                                (0, L.jsxs)(`div`, {
                                    className: `flex flex-col`,
                                    children: [
                                        (0, L.jsx)(`span`, {
                                            className: `text-xs font-bold text-white`,
                                            children: `System Sounds`
                                        }),
                                        (0, L.jsx)(`span`, {
                                            className: `text-[10px] text-muted-foreground`,
                                            children: `Synthesized audio cues for UI interactions`
                                        })
                                    ]
                                }),
                                (0, L.jsxs)(`button`, {
                                    onClick: ()=>p(!s),
                                    className: `px-3 py-1.5 text-xs font-semibold rounded-md border transition-all cursor-pointer flex items-center gap-2 ${s ? `bg-white/5 border-border hover:bg-white/10 text-muted-foreground` : `bg-accent/10 border-accent text-accent shadow-[0_0_10px_rgba(0,242,255,0.15)]`}`,
                                    children: [
                                        s ? (0, L.jsx)(ge, {
                                            size: 14
                                        }) : (0, L.jsx)(ze, {
                                            size: 14
                                        }),
                                        s ? `MUTED` : `ENABLED`
                                    ]
                                })
                            ]
                        })
                    ]
                }),
                (0, L.jsxs)(`div`, {
                    className: `flex flex-col gap-2`,
                    children: [
                        (0, L.jsxs)(`h4`, {
                            className: `text-[10px] uppercase font-bold tracking-wider text-muted-foreground flex items-center gap-1.5`,
                            children: [
                                (0, L.jsx)(be, {
                                    size: 12
                                }),
                                ` Preset Agent Personas`
                            ]
                        }),
                        (0, L.jsx)(`p`, {
                            className: `text-xs text-muted-foreground mb-1`,
                            children: `Select the operational role guidelines for the agent.`
                        }),
                        (0, L.jsx)(`div`, {
                            className: `flex flex-col gap-2`,
                            children: g.map((e)=>(0, L.jsxs)(`button`, {
                                    onClick: ()=>d(e.id),
                                    className: `p-3 rounded-lg border text-left transition-all duration-300 flex flex-col gap-1 cursor-pointer relative overflow-hidden group ${a === e.id ? `bg-accent/10 border-accent text-white shadow-[0_0_15px_rgba(0,242,255,0.08)]` : `bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/10 text-muted-foreground`}`,
                                    children: [
                                        a === e.id && (0, L.jsx)(`span`, {
                                            className: `absolute top-0 left-0 w-1 h-full bg-accent`
                                        }),
                                        (0, L.jsxs)(`div`, {
                                            className: `flex items-center gap-2 font-bold text-xs text-white`,
                                            children: [
                                                e.icon,
                                                (0, L.jsx)(`span`, {
                                                    className: `group-hover:text-accent transition-colors`,
                                                    children: e.label
                                                })
                                            ]
                                        }),
                                        (0, L.jsx)(`span`, {
                                            className: `text-[11px] opacity-70 leading-normal font-sans`,
                                            children: e.desc
                                        })
                                    ]
                                }, e.id))
                        })
                    ]
                }),
                (0, L.jsxs)(`div`, {
                    className: `flex flex-col gap-2`,
                    children: [
                        (0, L.jsxs)(`h4`, {
                            className: `text-[10px] uppercase font-bold tracking-wider text-muted-foreground flex items-center gap-1.5`,
                            children: [
                                (0, L.jsx)(Ze, {
                                    size: 12
                                }),
                                ` Inference Settings`
                            ]
                        }),
                        (0, L.jsxs)(`div`, {
                            className: `bg-white/5 p-4 rounded-lg border border-white/5 flex flex-col gap-4`,
                            children: [
                                (0, L.jsxs)(`div`, {
                                    className: `flex justify-between items-center bg-accent/10 border border-accent/20 rounded-md p-2.5 font-mono`,
                                    children: [
                                        (0, L.jsx)(`span`, {
                                            className: `text-xs text-white font-semibold`,
                                            children: `Calculated Temperature:`
                                        }),
                                        (0, L.jsx)(`span`, {
                                            className: `text-accent text-sm font-bold shadow-neon`,
                                            children: _.toFixed(2)
                                        })
                                    ]
                                }),
                                (0, L.jsxs)(`div`, {
                                    children: [
                                        (0, L.jsxs)(`div`, {
                                            className: `flex justify-between items-center text-xs font-mono mb-1 text-muted-foreground`,
                                            children: [
                                                (0, L.jsx)(`span`, {
                                                    children: `Creative vs Precise`
                                                }),
                                                (0, L.jsxs)(`span`, {
                                                    className: `text-white/80 text-[10px]`,
                                                    children: [
                                                        (r * 100).toFixed(0),
                                                        `%`
                                                    ]
                                                })
                                            ]
                                        }),
                                        (0, L.jsxs)(`div`, {
                                            className: `flex items-center gap-2 text-[10px] text-muted-foreground mb-1`,
                                            children: [
                                                (0, L.jsx)(`span`, {
                                                    children: `Precise`
                                                }),
                                                (0, L.jsx)(`input`, {
                                                    type: `range`,
                                                    min: `0.0`,
                                                    max: `1.0`,
                                                    step: `0.05`,
                                                    value: r,
                                                    onChange: (e)=>l(parseFloat(e.target.value)),
                                                    className: `flex-1 accent-accent h-1 bg-white/10 rounded-lg appearance-none cursor-pointer`
                                                }),
                                                (0, L.jsx)(`span`, {
                                                    children: `Creative`
                                                })
                                            ]
                                        })
                                    ]
                                }),
                                (0, L.jsxs)(`div`, {
                                    children: [
                                        (0, L.jsxs)(`div`, {
                                            className: `flex justify-between items-center text-xs font-mono mb-1 text-muted-foreground`,
                                            children: [
                                                (0, L.jsx)(`span`, {
                                                    children: `Aggressive vs Careful`
                                                }),
                                                (0, L.jsxs)(`span`, {
                                                    className: `text-white/80 text-[10px]`,
                                                    children: [
                                                        (n * 100).toFixed(0),
                                                        `%`
                                                    ]
                                                })
                                            ]
                                        }),
                                        (0, L.jsxs)(`div`, {
                                            className: `flex items-center gap-2 text-[10px] text-muted-foreground mb-1`,
                                            children: [
                                                (0, L.jsx)(`span`, {
                                                    children: `Careful`
                                                }),
                                                (0, L.jsx)(`input`, {
                                                    type: `range`,
                                                    min: `0.0`,
                                                    max: `1.0`,
                                                    step: `0.05`,
                                                    value: n,
                                                    onChange: (e)=>c(parseFloat(e.target.value)),
                                                    className: `flex-1 accent-accent h-1 bg-white/10 rounded-lg appearance-none cursor-pointer`
                                                }),
                                                (0, L.jsx)(`span`, {
                                                    children: `Aggressive`
                                                })
                                            ]
                                        })
                                    ]
                                }),
                                (0, L.jsxs)(`div`, {
                                    children: [
                                        (0, L.jsxs)(`div`, {
                                            className: `flex justify-between items-center text-xs font-mono mb-1 text-muted-foreground`,
                                            children: [
                                                (0, L.jsx)(`span`, {
                                                    children: `Fast vs Thorough`
                                                }),
                                                (0, L.jsxs)(`span`, {
                                                    className: `text-white/80 text-[10px]`,
                                                    children: [
                                                        (i * 100).toFixed(0),
                                                        `%`
                                                    ]
                                                })
                                            ]
                                        }),
                                        (0, L.jsxs)(`div`, {
                                            className: `flex items-center gap-2 text-[10px] text-muted-foreground mb-1`,
                                            children: [
                                                (0, L.jsx)(`span`, {
                                                    children: `Thorough`
                                                }),
                                                (0, L.jsx)(`input`, {
                                                    type: `range`,
                                                    min: `0.0`,
                                                    max: `1.0`,
                                                    step: `0.05`,
                                                    value: i,
                                                    onChange: (e)=>u(parseFloat(e.target.value)),
                                                    className: `flex-1 accent-accent h-1 bg-white/10 rounded-lg appearance-none cursor-pointer`
                                                }),
                                                (0, L.jsx)(`span`, {
                                                    children: `Fast`
                                                })
                                            ]
                                        })
                                    ]
                                }),
                                (0, L.jsxs)(`div`, {
                                    className: `border-t border-white/5 pt-3 mt-1`,
                                    children: [
                                        (0, L.jsxs)(`div`, {
                                            className: `flex justify-between items-center text-xs font-mono mb-1 text-muted-foreground`,
                                            children: [
                                                (0, L.jsx)(`span`, {
                                                    children: `Context Limit`
                                                }),
                                                (0, L.jsxs)(`span`, {
                                                    className: `text-accent`,
                                                    children: [
                                                        o,
                                                        ` tokens`
                                                    ]
                                                })
                                            ]
                                        }),
                                        (0, L.jsx)(`input`, {
                                            type: `range`,
                                            min: `2048`,
                                            max: `32768`,
                                            step: `1024`,
                                            value: o,
                                            onChange: (e)=>f(parseInt(e.target.value)),
                                            className: `w-full accent-accent h-1 bg-white/10 rounded-lg appearance-none cursor-pointer`
                                        })
                                    ]
                                })
                            ]
                        })
                    ]
                }),
                (0, L.jsx)(jt, {}),
                (0, L.jsxs)(`div`, {
                    className: `p-3 bg-accent/5 rounded-lg border border-accent/15 flex flex-col gap-2 text-xs text-muted-foreground font-mono mb-4`,
                    children: [
                        (0, L.jsxs)(`div`, {
                            className: `flex items-center gap-2 text-accent font-semibold`,
                            children: [
                                (0, L.jsx)(v, {
                                    size: 12
                                }),
                                ` System Diagnostics`
                            ]
                        }),
                        (0, L.jsx)(`div`, {
                            children: `Config: local/config.toml`
                        }),
                        (0, L.jsx)(`div`, {
                            children: `UI Frame: React 19.2 + Vite`
                        }),
                        (0, L.jsxs)(`div`, {
                            children: [
                                `Persona: `,
                                a
                            ]
                        })
                    ]
                })
            ]
        });
    }
    function H() {
        let { gameTelemetry: e, gameConnected: t, commMessages: n, addCommMessage: r, socialGraph: i, selectedNpcForDialogue: a, setSelectedNpcForDialogue: o, lastNpcDialogue: s } = F(), [c, l] = (0, P.useState)(`telemetry`), [u, d] = (0, P.useState)(2), [f, h] = (0, P.useState)(.45), [g, _] = (0, P.useState)(.82), [v, ee] = (0, P.useState)(.0168), [E, te] = (0, P.useState)(1), [ne, O] = (0, P.useState)(.2), [oe, k] = (0, P.useState)(0), [de, fe] = (0, P.useState)(`Temperate`), [pe, ge] = (0, P.useState)(`AlpineRidges`), [be, Se] = (0, P.useState)(35), [Ce, we] = (0, P.useState)(2.2), [Te, De] = (0, P.useState)(.7), [Oe, ke] = (0, P.useState)(1.4), [Me, Fe] = (0, P.useState)(0), [Ie, Le] = (0, P.useState)(20), [Re, j] = (0, P.useState)(2), [ze, Be] = (0, P.useState)(`alien_tech`), [He, Ue] = (0, P.useState)(10), [We, Ge] = (0, P.useState)(2.5), [Xe, Qe] = (0, P.useState)(120), [tt, nt] = (0, P.useState)(5), [N, it] = (0, P.useState)(20), [at, ot] = (0, P.useState)(10), [st, ct] = (0, P.useState)(3), [lt, ut] = (0, P.useState)(`Blaze`), [R, z] = (0, P.useState)(`Chieftain Zylar`), [B, dt] = (0, P.useState)(`Greetings, Commander! The black hole tidal anomalies are destabilizing our power grid. Bring 3 Crystal Shards to our sacred temple platform to stabilize our realm.`), [ft, pt] = (0, P.useState)(`Sacred Crystal Ritual`), [mt, ht] = (0, P.useState)(`Deliver 3 Crystal Shards to Chieftain Zylar near the temple platform.`), [gt, _t] = (0, P.useState)(3), [vt, yt] = (0, P.useState)(``), [bt, xt] = (0, P.useState)(``), [St, Ct] = (0, P.useState)(``), [wt, Tt] = (0, P.useState)(``), [Et, Dt] = (0, P.useState)(25), V = (e)=>{
            window.sendNexus && window.sendNexus(`GameMasterCommand`, {
                spec: e
            });
        }, Ot = (e)=>{
            if (!e.trim()) return;
            let t = e.trim();
            window.sendNexus && window.sendNexus(`SendCommMessage`, {
                sender: `TempestAI`,
                text: t
            }), r({
                id: Date.now().toString(),
                sender: `TempestAI`,
                text: t,
                timestamp: new Date().toLocaleTimeString()
            }), yt(``);
        }, kt = (e, t, n, r)=>{
            window.sendNexus && window.sendNexus(`SimulateSocialEvent`, {
                action_name: e,
                npc_target: t,
                delta_trust: n,
                gossip: r
            });
        }, At = (e, t)=>{
            window.sendNexus && window.sendNexus(`GetNpcDialogue`, {
                npc_name: e,
                player_query: t || void 0
            });
        }, jt = (e, t, n)=>{
            window.sendNexus && window.sendNexus(`ChooseStoryBranch`, {
                arc_id: e,
                stage_index: t,
                option_id: n
            });
        }, Mt = (e)=>{
            e.trim() && (window.sendNexus && window.sendNexus(`GenerateStoryArc`, {
                prompt: e.trim()
            }), Ct(``));
        }, H = e?.position || [
            0,
            0,
            0
        ], Nt = e?.health ?? 100, Pt = e?.max_health ?? 100, Ft = Math.min(100, Math.max(0, Nt / Pt * 100)), It = e?.is_night ?? !1, Lt = e?.gravity_boost ?? 0, Rt = e?.active_quest || `None`, zt = e?.is_underground ?? !1, Bt = e?.is_flying ?? !1, Vt = e?.inventory || {}, Ht = e?.level ?? 1, Ut = e?.xp ?? 0, Wt = e?.skill_points ?? 0, Gt = e?.unlocked_perks ?? [], Kt = e?.equipped_weapon || `None`, qt = e?.equipped_armor || `None`, Jt = e?.equipped_axe || `Woodsman`, Yt = e?.has_flight_suit ?? !1, Xt = e?.ammo_pistol ?? 0, Zt = e?.ammo_revolver ?? 0, Qt = e?.ammo_rifle ?? 0, $t = e?.ammo_sniper ?? 0, en = e?.health_packs ?? 0, tn = e?.tamed_foxes ?? 0, nn = e?.custom_crosshair_enabled ?? !1, rn = i?.npcs || {
            "Chieftain Zylar": {
                id: `npc_zylar`,
                name: `Chieftain Zylar`,
                role: `High Elder & Spire Overseer`,
                species: `Zolyrian`,
                faction: `Zolyrian Council`,
                location: `Spire Temple Platform`,
                personality_traits: [
                    `Stoic`,
                    `Ancient`,
                    `Honor-bound`
                ],
                trust_toward_player: 30,
                relationships: {
                    "Scout Kael": 60,
                    "Geomancer Korvath": 45,
                    "Trade-Baron Krynn": -10
                },
                memories: [
                    {
                        id: `mem_1`,
                        timestamp: `RECENT`,
                        event_type: `FirstContact`,
                        description: `Observed the newcomer arriving via dimensional vortex.`,
                        impact_on_trust: 10,
                        involves_player: !0,
                        is_gossip: !1
                    }
                ],
                known_gossip: [
                    `The High Spire is resonant with dimensional energy.`
                ]
            },
            "Scout Kael": {
                id: `npc_kael`,
                name: `Scout Kael`,
                role: `Vanguard Pathfinder`,
                species: `Astronavi`,
                faction: `Scout Vanguard`,
                location: `Northern Lookout Plateau`,
                personality_traits: [
                    `Inquisitive`,
                    `Agile`,
                    `Perceptive`
                ],
                trust_toward_player: 45,
                relationships: {
                    "Chieftain Zylar": 55,
                    "Trade-Baron Krynn": 20
                },
                memories: [
                    {
                        id: `mem_2`,
                        timestamp: `RECENT`,
                        event_type: `Assistance`,
                        description: `Provided coordinates for the cavern ore veins.`,
                        impact_on_trust: 15,
                        involves_player: !0,
                        is_gossip: !1
                    }
                ],
                known_gossip: [
                    `Triangaroos leap three times higher when the moon ascends.`
                ]
            },
            "Geomancer Korvath": {
                id: `npc_korvath`,
                name: `Geomancer Korvath`,
                role: `Crystal Harmonizer`,
                species: `Lithari`,
                faction: `Lithari Circle`,
                location: `Crystalline Cavern Core`,
                personality_traits: [
                    `Mystical`,
                    `Methodical`,
                    `Pragmatic`
                ],
                trust_toward_player: 20,
                relationships: {
                    "Chieftain Zylar": 40,
                    "Priestess Vaelith": 70
                },
                memories: [
                    {
                        id: `mem_3`,
                        timestamp: `RECENT`,
                        event_type: `Ritual`,
                        description: `Attuned the resonance harmonics of the blue crystal veins.`,
                        impact_on_trust: 5,
                        involves_player: !1,
                        is_gossip: !1
                    }
                ],
                known_gossip: [
                    `Underground tremor frequencies align with the doomed planet consumption.`
                ]
            },
            "Trade-Baron Krynn": {
                id: `npc_krynn`,
                name: `Trade-Baron Krynn`,
                role: `Guild Quartermaster`,
                species: `Astronavi`,
                faction: `Merchant Guild`,
                location: `Central Bazaar Hub`,
                personality_traits: [
                    `Astute`,
                    `Materialistic`,
                    `Opportunistic`
                ],
                trust_toward_player: 15,
                relationships: {
                    "Chieftain Zylar": -15,
                    "Scout Kael": 25
                },
                memories: [],
                known_gossip: [
                    `High profit margins on recovered ancient tech relics.`
                ]
            },
            "Priestess Vaelith": {
                id: `npc_vaelith`,
                name: `Priestess Vaelith`,
                role: `Resonance Oracle`,
                species: `Lithari`,
                faction: `Lithari Circle`,
                location: `Sanctuary of the Moon`,
                personality_traits: [
                    `Cryptic`,
                    `Devout`,
                    `Compassionate`
                ],
                trust_toward_player: 35,
                relationships: {
                    "Geomancer Korvath": 75,
                    "Chieftain Zylar": 50
                },
                memories: [],
                known_gossip: [
                    `The gravitational wave tides are opening celestial rifts.`
                ]
            }
        }, an = i?.factions || {
            ZolyrianCouncil: {
                faction: `Zolyrian Council`,
                trust_score: 25,
                notable_events: [
                    `Granted audience at the High Spire`
                ]
            },
            ScoutVanguard: {
                faction: `Scout Vanguard`,
                trust_score: 40,
                notable_events: [
                    `Shared perimeter scout maps`
                ]
            },
            LithariCircle: {
                faction: `Lithari Circle`,
                trust_score: 20,
                notable_events: [
                    `Observed crystal attunement ritual`
                ]
            },
            MerchantGuild: {
                faction: `Merchant Guild`,
                trust_score: 15,
                notable_events: [
                    `Completed initial supply trade`
                ]
            },
            SubterraneanOutcasts: {
                faction: `Subterranean Outcasts`,
                trust_score: -35,
                notable_events: [
                    `Skirmish near subterranean mines`
                ]
            }
        }, on = i?.active_story_arcs || [
            {
                id: `arc_spire_awakening`,
                title: `⚡ The Spire Awakening`,
                synopsis: `Ancient planetary capacitors are destabilizing. Restore the resonance nodes before orbital decay occurs.`,
                sponsoring_faction: `Zolyrian Council`,
                target_species: [
                    `Zolyrian`,
                    `Lithari`
                ],
                active_stage: 0,
                is_completed: !1,
                reputation_reward: 50,
                stages: [
                    {
                        stage_index: 0,
                        title: `Harvest Resonant Shards`,
                        objective: `Gather 3 Crystal Shards and deliver them to Geomancer Korvath.`,
                        target_location: `Crystalline Caverns`,
                        assigned_npc: `Geomancer Korvath`,
                        required_item: `crystal_shard`,
                        required_count: 3,
                        current_progress: 1,
                        is_completed: !1
                    },
                    {
                        stage_index: 1,
                        title: `Harmonize the High Spire`,
                        objective: `Calibrate the frequency array atop the central temple platform.`,
                        target_location: `Temple Platform`,
                        assigned_npc: `Chieftain Zylar`,
                        required_count: 1,
                        current_progress: 0,
                        is_completed: !1
                    },
                    {
                        stage_index: 2,
                        title: `Pivotal Core Allocation`,
                        objective: `Choose the energy distribution pathway for the Spire matrix.`,
                        target_location: `Sanctuary of the Moon`,
                        assigned_npc: `Priestess Vaelith`,
                        required_count: 1,
                        current_progress: 0,
                        is_completed: !1,
                        moral_choice: {
                            prompt: `Where should the Spire Core distribute the newly harvested planetary energy?`,
                            option_a: {
                                id: `spire_overcharge`,
                                label: `Power the High Spire Shield Array`,
                                consequence_desc: `Protects the surface temple from orbital debris. Favors Council.`,
                                favored_faction: `Zolyrian Council`,
                                opposed_faction: `Subterranean Outcasts`,
                                trust_reward: 35,
                                trust_penalty: 25
                            },
                            option_b: {
                                id: `subterranean_divert`,
                                label: `Divert Energy to Subterranean Habitats`,
                                consequence_desc: `Powers geothermal heat for the outcasts in deep caves.`,
                                favored_faction: `Subterranean Outcasts`,
                                opposed_faction: `Zolyrian Council`,
                                trust_reward: 45,
                                trust_penalty: 20
                            }
                        }
                    }
                ]
            }
        ], sn = i?.recent_gossip_feed || [
            `Chieftain Zylar praised the newcomer for restoring the High Spire beacon.`,
            `Scout Kael observed unusual tidal spikes near the northern rift.`,
            `Geomancer Korvath detected pure acoustic resonance in the deep crystal beds.`
        ], U = a && rn[a] || Object.values(rn)[0], cn = (e)=>e >= 70 ? {
                label: `Revered`,
                color: `text-cyan-300 border-cyan-400 bg-cyan-500/20`
            } : e >= 30 ? {
                label: `Trusted Ally`,
                color: `text-emerald-300 border-emerald-400 bg-emerald-500/20`
            } : e >= 0 ? {
                label: `Neutral`,
                color: `text-slate-300 border-slate-400 bg-slate-500/20`
            } : e >= -40 ? {
                label: `Unfriendly`,
                color: `text-amber-300 border-amber-400 bg-amber-500/20`
            } : {
                label: `Sworn Nemesis`,
                color: `text-rose-400 border-rose-500 bg-rose-500/20 animate-pulse`
            };
        return (0, L.jsxs)(`div`, {
            className: `flex flex-col gap-4 p-1 text-white font-mono text-xs select-none`,
            children: [
                (0, L.jsxs)(`div`, {
                    className: `flex items-center justify-between pb-3 border-b border-border/50`,
                    children: [
                        (0, L.jsxs)(`div`, {
                            className: `flex items-center gap-2`,
                            children: [
                                (0, L.jsx)(C, {
                                    className: `w-5 h-5 text-accent animate-pulse`
                                }),
                                (0, L.jsxs)(`div`, {
                                    children: [
                                        (0, L.jsx)(`h2`, {
                                            className: `text-sm font-bold tracking-wider uppercase text-white leading-none`,
                                            children: `Game Master Studio`
                                        }),
                                        (0, L.jsx)(`span`, {
                                            className: `text-[9px] text-muted-foreground`,
                                            children: `Tactical Bevy ECS & Alien Society Hub`
                                        })
                                    ]
                                })
                            ]
                        }),
                        (0, L.jsxs)(`div`, {
                            className: `flex items-center gap-2 bg-black/40 px-2.5 py-1 rounded-full border border-white/5`,
                            children: [
                                (0, L.jsx)(`span`, {
                                    className: `w-2 h-2 rounded-full ${t ? `bg-emerald-500 shadow-[0_0_8px_#00ff88]` : `bg-amber-500 shadow-[0_0_8px_#ffbb00] animate-ping`}`
                                }),
                                (0, L.jsx)(`span`, {
                                    className: `text-[10px] text-muted-foreground uppercase font-semibold`,
                                    children: t ? `LIVE ENGINE LINK` : `STANDBY`
                                })
                            ]
                        })
                    ]
                }),
                (0, L.jsx)(`div`, {
                    className: `grid grid-cols-3 sm:grid-cols-4 gap-1 bg-black/40 p-1 rounded-xl border border-white/5`,
                    children: [
                        {
                            id: `telemetry`,
                            label: `Telemetry`,
                            icon: et
                        },
                        {
                            id: `caverns`,
                            label: `Caves & Boss`,
                            icon: rt
                        },
                        {
                            id: `arsenal`,
                            label: `Arsenal & Perks`,
                            icon: Je
                        },
                        {
                            id: `terrain`,
                            label: `Biomes & Topo`,
                            icon: ie
                        },
                        {
                            id: `trade`,
                            label: `Trade & Ship`,
                            icon: y
                        },
                        {
                            id: `social`,
                            label: `Alien Society`,
                            icon: Ke
                        },
                        {
                            id: `narrative`,
                            label: `Story Arcs`,
                            icon: ce
                        },
                        {
                            id: `supply`,
                            label: `Supply Drops`,
                            icon: D
                        },
                        {
                            id: `drones`,
                            label: `Drones & Beasts`,
                            icon: se
                        },
                        {
                            id: `aliens`,
                            label: `Alien Quests`,
                            icon: je
                        },
                        {
                            id: `celestial`,
                            label: `Weather & Stars`,
                            icon: T
                        },
                        {
                            id: `build`,
                            label: `Architect`,
                            icon: he
                        },
                        {
                            id: `comms`,
                            label: `Comm Link`,
                            icon: Ne
                        }
                    ].map((e)=>{
                        let t = e.icon;
                        return (0, L.jsxs)(`button`, {
                            onClick: ()=>l(e.id),
                            className: `flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${c === e.id ? `bg-accent text-accent-foreground shadow-[0_0_12px_rgba(0,255,200,0.3)]` : `text-muted-foreground hover:text-white hover:bg-white/5`}`,
                            children: [
                                (0, L.jsx)(t, {
                                    className: `w-3.5 h-3.5`
                                }),
                                (0, L.jsx)(`span`, {
                                    className: `truncate`,
                                    children: e.label
                                })
                            ]
                        }, e.id);
                    })
                }),
                (0, L.jsxs)(p, {
                    mode: `wait`,
                    children: [
                        c === `telemetry` && (0, L.jsxs)(m.div, {
                            initial: {
                                opacity: 0,
                                y: 4
                            },
                            animate: {
                                opacity: 1,
                                y: 0
                            },
                            exit: {
                                opacity: 0,
                                y: -4
                            },
                            className: `flex flex-col gap-3.5`,
                            children: [
                                (0, L.jsxs)(`div`, {
                                    className: `bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-3 backdrop-blur-md shadow-lg`,
                                    children: [
                                        (0, L.jsxs)(`div`, {
                                            className: `flex items-center justify-between`,
                                            children: [
                                                (0, L.jsxs)(`span`, {
                                                    className: `text-[11px] font-bold tracking-wider text-accent uppercase flex items-center gap-1.5`,
                                                    children: [
                                                        (0, L.jsx)(et, {
                                                            className: `w-3.5 h-3.5 text-accent`
                                                        }),
                                                        ` Planetary Telemetry`
                                                    ]
                                                }),
                                                (0, L.jsx)(`span`, {
                                                    className: `text-[10px] text-muted-foreground font-semibold`,
                                                    children: It ? `🌙 NIGHT ORBIT` : `☀️ DAY PHASE`
                                                })
                                            ]
                                        }),
                                        (0, L.jsxs)(`div`, {
                                            className: `flex flex-col gap-1`,
                                            children: [
                                                (0, L.jsxs)(`div`, {
                                                    className: `flex justify-between items-center text-[10px]`,
                                                    children: [
                                                        (0, L.jsxs)(`span`, {
                                                            className: `flex items-center gap-1 text-red-400 font-semibold`,
                                                            children: [
                                                                (0, L.jsx)(le, {
                                                                    className: `w-3 h-3 fill-red-400 text-red-400`
                                                                }),
                                                                ` Player Vitals`
                                                            ]
                                                        }),
                                                        (0, L.jsxs)(`span`, {
                                                            className: `font-bold text-white`,
                                                            children: [
                                                                Nt.toFixed(0),
                                                                ` / 100 HP`
                                                            ]
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsx)(`div`, {
                                                    className: `w-full bg-white/10 h-2 rounded-full overflow-hidden p-0.5 border border-white/5`,
                                                    children: (0, L.jsx)(m.div, {
                                                        className: `h-full rounded-full transition-all ${Ft > 60 ? `bg-gradient-to-r from-emerald-500 to-green-400 shadow-[0_0_8px_#00ff88]` : Ft > 25 ? `bg-gradient-to-r from-amber-500 to-yellow-400` : `bg-gradient-to-r from-red-600 to-rose-500 animate-pulse`}`,
                                                        initial: {
                                                            width: `0%`
                                                        },
                                                        animate: {
                                                            width: `${Ft}%`
                                                        }
                                                    })
                                                })
                                            ]
                                        }),
                                        (0, L.jsxs)(`div`, {
                                            className: `grid grid-cols-2 gap-2 text-[10px]`,
                                            children: [
                                                (0, L.jsxs)(`div`, {
                                                    className: `bg-white/5 border border-white/5 rounded-lg p-2 flex flex-col gap-0.5`,
                                                    children: [
                                                        (0, L.jsxs)(`span`, {
                                                            className: `text-muted-foreground flex items-center gap-1`,
                                                            children: [
                                                                (0, L.jsx)(ae, {
                                                                    className: `w-3 h-3 text-cyan-400`
                                                                }),
                                                                ` Coordinates (X, Y, Z)`
                                                            ]
                                                        }),
                                                        (0, L.jsxs)(`span`, {
                                                            className: `font-bold text-white tracking-wide truncate`,
                                                            children: [
                                                                `[`,
                                                                H[0]?.toFixed(1),
                                                                `, `,
                                                                H[1]?.toFixed(1),
                                                                `, `,
                                                                H[2]?.toFixed(1),
                                                                `]`
                                                            ]
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsxs)(`div`, {
                                                    className: `bg-white/5 border border-white/5 rounded-lg p-2 flex flex-col gap-0.5`,
                                                    children: [
                                                        (0, L.jsxs)(`span`, {
                                                            className: `text-muted-foreground flex items-center gap-1`,
                                                            children: [
                                                                (0, L.jsx)(M, {
                                                                    className: `w-3 h-3 text-amber-400`
                                                                }),
                                                                ` Gravity Boost`
                                                            ]
                                                        }),
                                                        (0, L.jsxs)(`span`, {
                                                            className: `font-bold text-amber-400 tracking-wide`,
                                                            children: [
                                                                (Lt * 100).toFixed(0),
                                                                `% Tidal Lift`
                                                            ]
                                                        })
                                                    ]
                                                })
                                            ]
                                        }),
                                        (0, L.jsxs)(`div`, {
                                            className: `bg-white/5 border border-white/5 rounded-lg p-2.5 flex flex-col gap-2`,
                                            children: [
                                                (0, L.jsxs)(`div`, {
                                                    className: `flex justify-between items-center text-[10px]`,
                                                    children: [
                                                        (0, L.jsxs)(`span`, {
                                                            className: `text-amber-400 font-bold flex items-center gap-1.5`,
                                                            children: [
                                                                (0, L.jsx)(A, {
                                                                    className: `w-3.5 h-3.5 text-amber-400`
                                                                }),
                                                                ` Hero Level `,
                                                                Ht
                                                            ]
                                                        }),
                                                        (0, L.jsxs)(`span`, {
                                                            className: `text-[9px] bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded-full font-semibold`,
                                                            children: [
                                                                Wt,
                                                                ` Skill Points Available`
                                                            ]
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsxs)(`div`, {
                                                    className: `flex flex-col gap-0.5`,
                                                    children: [
                                                        (0, L.jsxs)(`div`, {
                                                            className: `flex justify-between text-[8.5px] text-muted-foreground`,
                                                            children: [
                                                                (0, L.jsx)(`span`, {
                                                                    children: `XP Progress`
                                                                }),
                                                                (0, L.jsxs)(`span`, {
                                                                    children: [
                                                                        Ut % 1e3,
                                                                        ` / 1000 XP`
                                                                    ]
                                                                })
                                                            ]
                                                        }),
                                                        (0, L.jsx)(`div`, {
                                                            className: `w-full bg-white/10 h-1.5 rounded-full overflow-hidden border border-white/5`,
                                                            children: (0, L.jsx)(`div`, {
                                                                className: `h-full bg-gradient-to-r from-amber-500 to-yellow-300 rounded-full transition-all duration-300`,
                                                                style: {
                                                                    width: `${Math.min(100, Ut % 1e3 / 1e3 * 100)}%`
                                                                }
                                                            })
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsx)(`div`, {
                                                    className: `flex flex-wrap gap-1 mt-0.5`,
                                                    children: Gt.length > 0 ? Gt.map((e)=>(0, L.jsxs)(`span`, {
                                                            className: `text-[8.5px] bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-1.5 py-0.5 rounded font-mono font-bold`,
                                                            children: [
                                                                `⚡ `,
                                                                e
                                                            ]
                                                        }, e)) : (0, L.jsx)(`span`, {
                                                        className: `text-[8.5px] text-muted-foreground italic`,
                                                        children: `No skill perks unlocked yet`
                                                    })
                                                })
                                            ]
                                        }),
                                        (0, L.jsxs)(`div`, {
                                            className: `bg-white/5 border border-white/5 rounded-lg p-2.5 flex flex-col gap-2`,
                                            children: [
                                                (0, L.jsxs)(`div`, {
                                                    className: `flex justify-between items-center text-[10px]`,
                                                    children: [
                                                        (0, L.jsxs)(`span`, {
                                                            className: `text-cyan-400 font-bold flex items-center gap-1.5`,
                                                            children: [
                                                                (0, L.jsx)(Je, {
                                                                    className: `w-3.5 h-3.5 text-cyan-400`
                                                                }),
                                                                ` Active Weapon:`
                                                            ]
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            className: `text-white font-mono font-bold bg-cyan-500/20 border border-cyan-500/30 px-2 py-0.5 rounded text-[10px]`,
                                                            children: Kt
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsxs)(`div`, {
                                                    className: `grid grid-cols-5 gap-1 text-[8.5px] text-center`,
                                                    children: [
                                                        (0, L.jsxs)(`div`, {
                                                            className: `bg-black/40 border border-white/5 rounded p-1`,
                                                            children: [
                                                                (0, L.jsx)(`span`, {
                                                                    className: `text-muted-foreground block text-[7px] uppercase`,
                                                                    children: `Pistol`
                                                                }),
                                                                (0, L.jsx)(`span`, {
                                                                    className: `font-bold text-cyan-300`,
                                                                    children: Xt
                                                                })
                                                            ]
                                                        }),
                                                        (0, L.jsxs)(`div`, {
                                                            className: `bg-black/40 border border-white/5 rounded p-1`,
                                                            children: [
                                                                (0, L.jsx)(`span`, {
                                                                    className: `text-muted-foreground block text-[7px] uppercase`,
                                                                    children: `Revolver`
                                                                }),
                                                                (0, L.jsx)(`span`, {
                                                                    className: `font-bold text-amber-300`,
                                                                    children: Zt
                                                                })
                                                            ]
                                                        }),
                                                        (0, L.jsxs)(`div`, {
                                                            className: `bg-black/40 border border-white/5 rounded p-1`,
                                                            children: [
                                                                (0, L.jsx)(`span`, {
                                                                    className: `text-muted-foreground block text-[7px] uppercase`,
                                                                    children: `Rifle`
                                                                }),
                                                                (0, L.jsx)(`span`, {
                                                                    className: `font-bold text-emerald-300`,
                                                                    children: Qt
                                                                })
                                                            ]
                                                        }),
                                                        (0, L.jsxs)(`div`, {
                                                            className: `bg-black/40 border border-white/5 rounded p-1`,
                                                            children: [
                                                                (0, L.jsx)(`span`, {
                                                                    className: `text-muted-foreground block text-[7px] uppercase`,
                                                                    children: `Sniper`
                                                                }),
                                                                (0, L.jsx)(`span`, {
                                                                    className: `font-bold text-purple-300`,
                                                                    children: $t
                                                                })
                                                            ]
                                                        }),
                                                        (0, L.jsxs)(`div`, {
                                                            className: `bg-black/40 border border-white/5 rounded p-1`,
                                                            children: [
                                                                (0, L.jsx)(`span`, {
                                                                    className: `text-muted-foreground block text-[7px] uppercase`,
                                                                    children: `Medkits`
                                                                }),
                                                                (0, L.jsx)(`span`, {
                                                                    className: `font-bold text-rose-300`,
                                                                    children: en
                                                                })
                                                            ]
                                                        })
                                                    ]
                                                })
                                            ]
                                        }),
                                        (0, L.jsxs)(`div`, {
                                            className: `grid grid-cols-3 gap-1.5 text-[8.5px]`,
                                            children: [
                                                (0, L.jsxs)(`div`, {
                                                    className: `bg-white/5 border border-white/5 rounded-lg p-2 flex flex-col gap-1`,
                                                    children: [
                                                        (0, L.jsxs)(`span`, {
                                                            className: `text-muted-foreground flex items-center gap-1 text-[8px]`,
                                                            children: [
                                                                (0, L.jsx)(ve, {
                                                                    className: `w-3 h-3 text-emerald-400`
                                                                }),
                                                                ` Armor Tier`
                                                            ]
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            className: `font-bold text-emerald-300 truncate`,
                                                            children: qt
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsxs)(`div`, {
                                                    className: `bg-white/5 border border-white/5 rounded-lg p-2 flex flex-col gap-1`,
                                                    children: [
                                                        (0, L.jsxs)(`span`, {
                                                            className: `text-muted-foreground flex items-center gap-1 text-[8px]`,
                                                            children: [
                                                                (0, L.jsx)(y, {
                                                                    className: `w-3 h-3 text-purple-400`
                                                                }),
                                                                ` Axe Tier`
                                                            ]
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            className: `font-bold text-purple-300 truncate`,
                                                            children: Jt
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsxs)(`div`, {
                                                    className: `bg-white/5 border border-white/5 rounded-lg p-2 flex flex-col gap-1`,
                                                    children: [
                                                        (0, L.jsxs)(`span`, {
                                                            className: `text-muted-foreground flex items-center gap-1 text-[8px]`,
                                                            children: [
                                                                (0, L.jsx)(b, {
                                                                    className: `w-3 h-3 text-cyan-400`
                                                                }),
                                                                ` Flight Suit`
                                                            ]
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            className: `font-bold truncate ${Yt ? `text-cyan-300` : `text-muted-foreground`}`,
                                                            children: Yt ? `⚡ Active` : `❌ Offline`
                                                        })
                                                    ]
                                                })
                                            ]
                                        }),
                                        (0, L.jsxs)(`div`, {
                                            className: `bg-white/5 border border-white/5 rounded-lg p-2.5 flex flex-col gap-1.5`,
                                            children: [
                                                (0, L.jsxs)(`div`, {
                                                    className: `flex justify-between items-center`,
                                                    children: [
                                                        (0, L.jsxs)(`span`, {
                                                            className: `text-muted-foreground flex items-center gap-1 text-[10px]`,
                                                            children: [
                                                                (0, L.jsx)(y, {
                                                                    className: `w-3 h-3 text-purple-400`
                                                                }),
                                                                ` Active Directive`
                                                            ]
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            className: `text-purple-300 font-bold text-[10px] truncate max-w-[170px]`,
                                                            children: Rt
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsxs)(`div`, {
                                                    className: `flex gap-1.5 flex-wrap text-[9px]`,
                                                    children: [
                                                        zt && (0, L.jsxs)(`span`, {
                                                            className: `bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded font-semibold`,
                                                            children: [
                                                                `🕳️ Subterranean Cavern (Depth: `,
                                                                H[1]?.toFixed(0),
                                                                `m)`
                                                            ]
                                                        }),
                                                        Bt && (0, L.jsx)(`span`, {
                                                            className: `bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 px-2 py-0.5 rounded font-semibold`,
                                                            children: `🚀 Starship Flight`
                                                        }),
                                                        nn && (0, L.jsx)(`span`, {
                                                            className: `bg-purple-500/20 text-purple-300 border border-purple-500/30 px-2 py-0.5 rounded font-semibold`,
                                                            children: `🎯 Custom HUD Reticle`
                                                        }),
                                                        tn > 0 && (0, L.jsxs)(`span`, {
                                                            className: `bg-orange-500/20 text-orange-300 border border-orange-500/30 px-2 py-0.5 rounded font-semibold`,
                                                            children: [
                                                                `🦊 `,
                                                                tn,
                                                                ` Tamed Fox`
                                                            ]
                                                        }),
                                                        !zt && !Bt && (0, L.jsx)(`span`, {
                                                            className: `bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded font-semibold`,
                                                            children: `🌲 Surface Biome`
                                                        })
                                                    ]
                                                })
                                            ]
                                        }),
                                        (0, L.jsxs)(`div`, {
                                            className: `flex flex-col gap-1.5`,
                                            children: [
                                                (0, L.jsxs)(`span`, {
                                                    className: `text-[10px] text-muted-foreground flex items-center gap-1`,
                                                    children: [
                                                        (0, L.jsx)(D, {
                                                            className: `w-3 h-3 text-indigo-400`
                                                        }),
                                                        ` Material & Tech Inventory`
                                                    ]
                                                }),
                                                (0, L.jsx)(`div`, {
                                                    className: `grid grid-cols-4 gap-1.5 text-[9px]`,
                                                    children: Object.keys(Vt).length > 0 ? Object.entries(Vt).map(([e, t])=>(0, L.jsxs)(`div`, {
                                                            className: `bg-black/40 border border-white/5 rounded px-2 py-1 flex flex-col items-center truncate`,
                                                            children: [
                                                                (0, L.jsx)(`span`, {
                                                                    className: `text-muted-foreground uppercase block text-[7.5px] truncate w-full text-center`,
                                                                    children: e.replace(`_`, ` `)
                                                                }),
                                                                (0, L.jsx)(`span`, {
                                                                    className: `font-bold text-accent`,
                                                                    children: String(t)
                                                                })
                                                            ]
                                                        }, e)) : (0, L.jsx)(`div`, {
                                                        className: `col-span-4 text-center text-muted-foreground py-2 italic text-[9px]`,
                                                        children: `No items gathered yet`
                                                    })
                                                })
                                            ]
                                        })
                                    ]
                                }),
                                (0, L.jsxs)(`div`, {
                                    className: `bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-2 backdrop-blur-md`,
                                    children: [
                                        (0, L.jsxs)(`span`, {
                                            className: `text-[11px] font-bold tracking-wider text-accent uppercase flex items-center gap-1.5`,
                                            children: [
                                                (0, L.jsx)(A, {
                                                    className: `w-3.5 h-3.5 text-accent`
                                                }),
                                                ` Player Tactical Interventions`
                                            ]
                                        }),
                                        (0, L.jsxs)(`div`, {
                                            className: `grid grid-cols-2 gap-2`,
                                            children: [
                                                (0, L.jsxs)(`button`, {
                                                    onClick: ()=>V({
                                                            player: {
                                                                heal: 100
                                                            }
                                                        }),
                                                    className: `flex items-center gap-2 p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 hover:bg-emerald-500/20 text-emerald-300 font-semibold transition-all cursor-pointer active:scale-95 text-[10px]`,
                                                    children: [
                                                        (0, L.jsx)(le, {
                                                            className: `w-3.5 h-3.5 text-emerald-400`
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            children: `Full Health Restore`
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsxs)(`button`, {
                                                    onClick: ()=>V({
                                                            player: {
                                                                teleport: [
                                                                    0,
                                                                    10,
                                                                    0
                                                                ]
                                                            }
                                                        }),
                                                    className: `flex items-center gap-2 p-2.5 rounded-lg bg-cyan-500/10 border border-cyan-500/30 hover:bg-cyan-500/20 text-cyan-300 font-semibold transition-all cursor-pointer active:scale-95 text-[10px]`,
                                                    children: [
                                                        (0, L.jsx)(ae, {
                                                            className: `w-3.5 h-3.5 text-cyan-400`
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            children: `Teleport to Base`
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsxs)(`button`, {
                                                    onClick: ()=>V({
                                                            player: {
                                                                teleport: [
                                                                    100,
                                                                    8,
                                                                    120
                                                                ]
                                                            }
                                                        }),
                                                    className: `flex items-center gap-2 p-2.5 rounded-lg bg-purple-500/10 border border-purple-500/30 hover:bg-purple-500/20 text-purple-300 font-semibold transition-all cursor-pointer active:scale-95 text-[10px]`,
                                                    children: [
                                                        (0, L.jsx)(he, {
                                                            className: `w-3.5 h-3.5 text-purple-400`
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            children: `Teleport to Temple`
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsxs)(`button`, {
                                                    onClick: ()=>V({
                                                            player: {
                                                                give_items: [
                                                                    {
                                                                        item: `ammo_rifle`,
                                                                        quantity: 120
                                                                    },
                                                                    {
                                                                        item: `ammo_pistol`,
                                                                        quantity: 100
                                                                    },
                                                                    {
                                                                        item: `health_pack`,
                                                                        quantity: 5
                                                                    },
                                                                    {
                                                                        item: `crystal_shard`,
                                                                        quantity: 10
                                                                    },
                                                                    {
                                                                        item: `titan_core`,
                                                                        quantity: 1
                                                                    }
                                                                ]
                                                            }
                                                        }),
                                                    className: `flex items-center gap-2 p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 hover:bg-amber-500/20 text-amber-300 font-semibold transition-all cursor-pointer active:scale-95 text-[10px]`,
                                                    children: [
                                                        (0, L.jsx)(D, {
                                                            className: `w-3.5 h-3.5 text-amber-400`
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            children: `Refill Ammo & Cores`
                                                        })
                                                    ]
                                                })
                                            ]
                                        })
                                    ]
                                })
                            ]
                        }, `telemetry`),
                        c === `caverns` && (0, L.jsxs)(m.div, {
                            initial: {
                                opacity: 0,
                                y: 4
                            },
                            animate: {
                                opacity: 1,
                                y: 0
                            },
                            exit: {
                                opacity: 0,
                                y: -4
                            },
                            className: `flex flex-col gap-3.5`,
                            children: [
                                (0, L.jsxs)(`div`, {
                                    className: `bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-3 backdrop-blur-md`,
                                    children: [
                                        (0, L.jsxs)(`span`, {
                                            className: `text-[11px] font-bold tracking-wider text-amber-400 uppercase flex items-center gap-1.5`,
                                            children: [
                                                (0, L.jsx)(rt, {
                                                    className: `w-3.5 h-3.5 text-amber-400`
                                                }),
                                                ` Subterranean Caverns Transit`
                                            ]
                                        }),
                                        (0, L.jsx)(`p`, {
                                            className: `text-[10px] text-muted-foreground`,
                                            children: `Descend into the deep obsidian caverns (Y = -145m) with magma rivers, stalactite pillars, and ancient Lithari crystal geodes.`
                                        }),
                                        (0, L.jsxs)(`div`, {
                                            className: `grid grid-cols-2 gap-2`,
                                            children: [
                                                (0, L.jsxs)(`button`, {
                                                    onClick: ()=>V({
                                                            cave: {
                                                                teleport_to_cave: !0
                                                            }
                                                        }),
                                                    className: `flex items-center gap-2 p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 hover:bg-amber-500/20 text-amber-300 font-bold transition-all cursor-pointer active:scale-95 text-[10px]`,
                                                    children: [
                                                        (0, L.jsx)(`span`, {
                                                            className: `text-base`,
                                                            children: `🕳️`
                                                        }),
                                                        (0, L.jsxs)(`div`, {
                                                            className: `flex flex-col text-left`,
                                                            children: [
                                                                (0, L.jsx)(`span`, {
                                                                    children: `Descent to Caverns`
                                                                }),
                                                                (0, L.jsx)(`span`, {
                                                                    className: `text-[8px] text-amber-400/70 font-normal`,
                                                                    children: `Teleport to Y = -145m`
                                                                })
                                                            ]
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsxs)(`button`, {
                                                    onClick: ()=>V({
                                                            cave: {
                                                                teleport_to_surface: !0
                                                            }
                                                        }),
                                                    className: `flex items-center gap-2 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 hover:bg-emerald-500/20 text-emerald-300 font-bold transition-all cursor-pointer active:scale-95 text-[10px]`,
                                                    children: [
                                                        (0, L.jsx)(`span`, {
                                                            className: `text-base`,
                                                            children: `🌍`
                                                        }),
                                                        (0, L.jsxs)(`div`, {
                                                            className: `flex flex-col text-left`,
                                                            children: [
                                                                (0, L.jsx)(`span`, {
                                                                    children: `Ascend to Surface`
                                                                }),
                                                                (0, L.jsx)(`span`, {
                                                                    className: `text-[8px] text-emerald-400/70 font-normal`,
                                                                    children: `Return to Y = 5m`
                                                                })
                                                            ]
                                                        })
                                                    ]
                                                })
                                            ]
                                        })
                                    ]
                                }),
                                (0, L.jsxs)(`div`, {
                                    className: `bg-black/30 border border-rose-500/20 rounded-xl p-3.5 flex flex-col gap-3 backdrop-blur-md`,
                                    children: [
                                        (0, L.jsxs)(`span`, {
                                            className: `text-[11px] font-bold tracking-wider text-rose-400 uppercase flex items-center gap-1.5`,
                                            children: [
                                                (0, L.jsx)(T, {
                                                    className: `w-3.5 h-3.5 text-rose-400 animate-pulse`
                                                }),
                                                ` Cave Leviathan Boss Encounter`
                                            ]
                                        }),
                                        (0, L.jsx)(`p`, {
                                            className: `text-[10px] text-muted-foreground`,
                                            children: `Summon or direct the ancient Subterranean Cave Leviathan. Enrage it into Primordial Fury or discharge an orbital beam strike.`
                                        }),
                                        (0, L.jsxs)(`div`, {
                                            className: `grid grid-cols-1 sm:grid-cols-3 gap-2`,
                                            children: [
                                                (0, L.jsxs)(`button`, {
                                                    onClick: ()=>V({
                                                            cave: {
                                                                spawn_leviathan: !0,
                                                                enrage_leviathan: !0
                                                            },
                                                            creatures: [
                                                                {
                                                                    action: `Spawn`,
                                                                    creature_type: `Monster`,
                                                                    position: [
                                                                        0,
                                                                        -145,
                                                                        0
                                                                    ],
                                                                    count: 1
                                                                }
                                                            ]
                                                        }),
                                                    className: `flex flex-col items-center justify-center p-3 rounded-lg bg-rose-500/15 border border-rose-500/40 hover:bg-rose-500/25 text-rose-300 font-bold transition-all cursor-pointer active:scale-95 text-[10px] text-center gap-1`,
                                                    children: [
                                                        (0, L.jsx)(`span`, {
                                                            className: `text-lg`,
                                                            children: `🐉`
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            children: `Awaken Leviathan`
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            className: `text-[8px] text-rose-400/80 font-normal`,
                                                            children: `Spawn Boss in Arena`
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsxs)(`button`, {
                                                    onClick: ()=>V({
                                                            cave: {
                                                                enrage_leviathan: !0
                                                            }
                                                        }),
                                                    className: `flex flex-col items-center justify-center p-3 rounded-lg bg-amber-500/15 border border-amber-500/40 hover:bg-amber-500/25 text-amber-300 font-bold transition-all cursor-pointer active:scale-95 text-[10px] text-center gap-1`,
                                                    children: [
                                                        (0, L.jsx)(`span`, {
                                                            className: `text-lg`,
                                                            children: `🔥`
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            children: `Primordial Fury`
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            className: `text-[8px] text-amber-400/80 font-normal`,
                                                            children: `Enrage Boss (Speed + Dmg)`
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsxs)(`button`, {
                                                    onClick: ()=>V({
                                                            cave: {
                                                                defeat_leviathan: !0
                                                            }
                                                        }),
                                                    className: `flex flex-col items-center justify-center p-3 rounded-lg bg-cyan-500/15 border border-cyan-500/40 hover:bg-cyan-500/25 text-cyan-300 font-bold transition-all cursor-pointer active:scale-95 text-[10px] text-center gap-1`,
                                                    children: [
                                                        (0, L.jsx)(`span`, {
                                                            className: `text-lg`,
                                                            children: `⚡`
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            children: `Orbital Strike`
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            className: `text-[8px] text-cyan-400/80 font-normal`,
                                                            children: `Defeat Active Boss`
                                                        })
                                                    ]
                                                })
                                            ]
                                        })
                                    ]
                                }),
                                (0, L.jsxs)(`div`, {
                                    className: `bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-2.5 backdrop-blur-md`,
                                    children: [
                                        (0, L.jsxs)(`span`, {
                                            className: `text-[11px] font-bold tracking-wider text-accent uppercase flex items-center gap-1.5`,
                                            children: [
                                                (0, L.jsx)(A, {
                                                    className: `w-3.5 h-3.5 text-accent`
                                                }),
                                                ` Cavern Geodes & Lore Directives`
                                            ]
                                        }),
                                        (0, L.jsxs)(`div`, {
                                            className: `grid grid-cols-2 gap-2`,
                                            children: [
                                                (0, L.jsxs)(`button`, {
                                                    onClick: ()=>V({
                                                            loot: [
                                                                {
                                                                    action: `SpawnCoffer`,
                                                                    position: [
                                                                        H[0],
                                                                        -145,
                                                                        H[2]
                                                                    ],
                                                                    contents: [
                                                                        {
                                                                            item: `crystal_shard`,
                                                                            quantity: 8
                                                                        },
                                                                        {
                                                                            item: `platinum`,
                                                                            quantity: 3
                                                                        },
                                                                        {
                                                                            item: `titan_core`,
                                                                            quantity: 1
                                                                        }
                                                                    ]
                                                                }
                                                            ]
                                                        }),
                                                    className: `flex items-center gap-2 p-2.5 rounded-lg bg-purple-500/10 border border-purple-500/30 hover:bg-purple-500/20 text-purple-300 font-semibold transition-all cursor-pointer active:scale-95 text-[10px]`,
                                                    children: [
                                                        (0, L.jsx)(D, {
                                                            className: `w-3.5 h-3.5 text-purple-400`
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            children: `Spawn Crystal Geode`
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsxs)(`button`, {
                                                    onClick: ()=>V({
                                                            dialogue: {
                                                                speaker: `Geomancer Korvath`,
                                                                text: `The Primordial Leviathan stirs in the subterranean core. Equip your heaviest firearms and void armor before entering the arena!`
                                                            }
                                                        }),
                                                    className: `flex items-center gap-2 p-2.5 rounded-lg bg-cyan-500/10 border border-cyan-500/30 hover:bg-cyan-500/20 text-cyan-300 font-semibold transition-all cursor-pointer active:scale-95 text-[10px]`,
                                                    children: [
                                                        (0, L.jsx)(w, {
                                                            className: `w-3.5 h-3.5 text-cyan-400`
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            children: `Broadcast Lithari Lore`
                                                        })
                                                    ]
                                                })
                                            ]
                                        })
                                    ]
                                })
                            ]
                        }, `caverns`),
                        c === `arsenal` && (0, L.jsxs)(m.div, {
                            initial: {
                                opacity: 0,
                                y: 4
                            },
                            animate: {
                                opacity: 1,
                                y: 0
                            },
                            exit: {
                                opacity: 0,
                                y: -4
                            },
                            className: `flex flex-col gap-3.5`,
                            children: [
                                (0, L.jsxs)(`div`, {
                                    className: `bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-3 backdrop-blur-md`,
                                    children: [
                                        (0, L.jsxs)(`div`, {
                                            className: `flex justify-between items-center`,
                                            children: [
                                                (0, L.jsxs)(`span`, {
                                                    className: `text-[11px] font-bold tracking-wider text-cyan-400 uppercase flex items-center gap-1.5`,
                                                    children: [
                                                        (0, L.jsx)(Je, {
                                                            className: `w-3.5 h-3.5 text-cyan-400`
                                                        }),
                                                        ` Weapon Loadout Selector`
                                                    ]
                                                }),
                                                (0, L.jsxs)(`span`, {
                                                    className: `text-[10px] text-muted-foreground font-semibold`,
                                                    children: [
                                                        `Equipped: `,
                                                        (0, L.jsx)(`strong`, {
                                                            className: `text-cyan-300`,
                                                            children: Kt
                                                        })
                                                    ]
                                                })
                                            ]
                                        }),
                                        (0, L.jsx)(`div`, {
                                            className: `grid grid-cols-3 sm:grid-cols-5 gap-1.5`,
                                            children: [
                                                {
                                                    id: `Pistol`,
                                                    label: `Blaster Pistol`,
                                                    icon: `🔫`
                                                },
                                                {
                                                    id: `Revolver`,
                                                    label: `Magnum Revolver`,
                                                    icon: `💥`
                                                },
                                                {
                                                    id: `Rifle`,
                                                    label: `Assault Rifle`,
                                                    icon: `🎯`
                                                },
                                                {
                                                    id: `Sniper`,
                                                    label: `Heavy Sniper`,
                                                    icon: `🔭`
                                                },
                                                {
                                                    id: `Melee`,
                                                    label: `Broadsword`,
                                                    icon: `⚔️`
                                                }
                                            ].map((e)=>(0, L.jsxs)(`button`, {
                                                    onClick: ()=>V({
                                                            player: {
                                                                equip_weapon: e.id
                                                            }
                                                        }),
                                                    className: `flex flex-col items-center justify-center p-2 rounded-lg border transition-all cursor-pointer active:scale-95 text-[9.5px] gap-1 ${Kt === e.id ? `bg-cyan-500/20 border-cyan-400 text-cyan-200 shadow-[0_0_10px_rgba(0,255,255,0.25)]` : `bg-black/40 border-white/5 hover:border-cyan-500/30 text-muted-foreground hover:text-white`}`,
                                                    children: [
                                                        (0, L.jsx)(`span`, {
                                                            className: `text-base`,
                                                            children: e.icon
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            className: `font-bold`,
                                                            children: e.id
                                                        })
                                                    ]
                                                }, e.id))
                                        })
                                    ]
                                }),
                                (0, L.jsxs)(`div`, {
                                    className: `bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-3 backdrop-blur-md`,
                                    children: [
                                        (0, L.jsxs)(`span`, {
                                            className: `text-[11px] font-bold tracking-wider text-amber-400 uppercase flex items-center gap-1.5`,
                                            children: [
                                                (0, L.jsx)(D, {
                                                    className: `w-3.5 h-3.5 text-amber-400`
                                                }),
                                                ` Tactical Munitions Drops`
                                            ]
                                        }),
                                        (0, L.jsxs)(`div`, {
                                            className: `grid grid-cols-2 sm:grid-cols-3 gap-2`,
                                            children: [
                                                (0, L.jsxs)(`button`, {
                                                    onClick: ()=>V({
                                                            player: {
                                                                give_items: [
                                                                    {
                                                                        item: `ammo_pistol`,
                                                                        quantity: 100
                                                                    },
                                                                    {
                                                                        item: `ammo_revolver`,
                                                                        quantity: 60
                                                                    },
                                                                    {
                                                                        item: `ammo_rifle`,
                                                                        quantity: 120
                                                                    },
                                                                    {
                                                                        item: `ammo_sniper`,
                                                                        quantity: 30
                                                                    },
                                                                    {
                                                                        item: `health_pack`,
                                                                        quantity: 5
                                                                    }
                                                                ]
                                                            }
                                                        }),
                                                    className: `col-span-2 sm:col-span-3 flex items-center justify-center gap-2 p-2.5 rounded-lg bg-amber-500/15 border border-amber-500/30 hover:bg-amber-500/25 text-amber-300 font-bold transition-all cursor-pointer active:scale-95 text-[10px]`,
                                                    children: [
                                                        (0, L.jsx)(D, {
                                                            className: `w-3.5 h-3.5 text-amber-400`
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            children: `📦 Full Munitions & Medkit Crate (+All Ammo Types & 5 Medkits)`
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsxs)(`button`, {
                                                    onClick: ()=>V({
                                                            player: {
                                                                give_items: [
                                                                    {
                                                                        item: `ammo_pistol`,
                                                                        quantity: 100
                                                                    }
                                                                ]
                                                            }
                                                        }),
                                                    className: `flex items-center gap-1.5 p-2 rounded-lg bg-black/40 border border-white/5 hover:border-white/20 text-white font-semibold text-[9.5px] cursor-pointer active:scale-95`,
                                                    children: [
                                                        (0, L.jsx)(`span`, {
                                                            children: `🔫`
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            children: `+100 Pistol Ammo`
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsxs)(`button`, {
                                                    onClick: ()=>V({
                                                            player: {
                                                                give_items: [
                                                                    {
                                                                        item: `ammo_revolver`,
                                                                        quantity: 60
                                                                    }
                                                                ]
                                                            }
                                                        }),
                                                    className: `flex items-center gap-1.5 p-2 rounded-lg bg-black/40 border border-white/5 hover:border-white/20 text-white font-semibold text-[9.5px] cursor-pointer active:scale-95`,
                                                    children: [
                                                        (0, L.jsx)(`span`, {
                                                            children: `💥`
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            children: `+60 Revolver Ammo`
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsxs)(`button`, {
                                                    onClick: ()=>V({
                                                            player: {
                                                                give_items: [
                                                                    {
                                                                        item: `ammo_rifle`,
                                                                        quantity: 120
                                                                    }
                                                                ]
                                                            }
                                                        }),
                                                    className: `flex items-center gap-1.5 p-2 rounded-lg bg-black/40 border border-white/5 hover:border-white/20 text-white font-semibold text-[9.5px] cursor-pointer active:scale-95`,
                                                    children: [
                                                        (0, L.jsx)(`span`, {
                                                            children: `🎯`
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            children: `+120 Rifle Ammo`
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsxs)(`button`, {
                                                    onClick: ()=>V({
                                                            player: {
                                                                give_items: [
                                                                    {
                                                                        item: `ammo_sniper`,
                                                                        quantity: 30
                                                                    }
                                                                ]
                                                            }
                                                        }),
                                                    className: `flex items-center gap-1.5 p-2 rounded-lg bg-black/40 border border-white/5 hover:border-white/20 text-white font-semibold text-[9.5px] cursor-pointer active:scale-95`,
                                                    children: [
                                                        (0, L.jsx)(`span`, {
                                                            children: `🔭`
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            children: `+30 Sniper Ammo`
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsxs)(`button`, {
                                                    onClick: ()=>V({
                                                            player: {
                                                                give_items: [
                                                                    {
                                                                        item: `health_pack`,
                                                                        quantity: 5
                                                                    }
                                                                ]
                                                            }
                                                        }),
                                                    className: `flex items-center gap-1.5 p-2 rounded-lg bg-rose-500/10 border border-rose-500/30 hover:bg-rose-500/20 text-rose-300 font-semibold text-[9.5px] cursor-pointer active:scale-95`,
                                                    children: [
                                                        (0, L.jsx)(`span`, {
                                                            children: `💉`
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            children: `+5 Nanite Medkits`
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsxs)(`button`, {
                                                    onClick: ()=>V({
                                                            player: {
                                                                give_items: [
                                                                    {
                                                                        item: `titan_core`,
                                                                        quantity: 2
                                                                    }
                                                                ]
                                                            }
                                                        }),
                                                    className: `flex items-center gap-1.5 p-2 rounded-lg bg-indigo-500/10 border border-indigo-500/30 hover:bg-indigo-500/20 text-indigo-300 font-semibold text-[9.5px] cursor-pointer active:scale-95`,
                                                    children: [
                                                        (0, L.jsx)(`span`, {
                                                            children: `🔮`
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            children: `+2 Titan Void Cores`
                                                        })
                                                    ]
                                                })
                                            ]
                                        })
                                    ]
                                }),
                                (0, L.jsxs)(`div`, {
                                    className: `bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-3 backdrop-blur-md`,
                                    children: [
                                        (0, L.jsxs)(`span`, {
                                            className: `text-[11px] font-bold tracking-wider text-purple-400 uppercase flex items-center gap-1.5`,
                                            children: [
                                                (0, L.jsx)(A, {
                                                    className: `w-3.5 h-3.5 text-purple-400`
                                                }),
                                                ` Hero Progression & Skill Perks`
                                            ]
                                        }),
                                        (0, L.jsxs)(`div`, {
                                            className: `grid grid-cols-3 gap-2`,
                                            children: [
                                                (0, L.jsx)(`button`, {
                                                    onClick: ()=>V({
                                                            player: {
                                                                add_xp: 500
                                                            }
                                                        }),
                                                    className: `flex items-center justify-center gap-1.5 p-2 rounded-lg bg-purple-500/10 border border-purple-500/30 hover:bg-purple-500/20 text-purple-300 font-bold text-[9.5px] cursor-pointer active:scale-95`,
                                                    children: (0, L.jsx)(`span`, {
                                                        children: `⭐ +500 XP`
                                                    })
                                                }),
                                                (0, L.jsx)(`button`, {
                                                    onClick: ()=>V({
                                                            player: {
                                                                add_xp: 1e3
                                                            }
                                                        }),
                                                    className: `flex items-center justify-center gap-1.5 p-2 rounded-lg bg-purple-500/10 border border-purple-500/30 hover:bg-purple-500/20 text-purple-300 font-bold text-[9.5px] cursor-pointer active:scale-95`,
                                                    children: (0, L.jsx)(`span`, {
                                                        children: `🌟 +1000 XP (Level Up)`
                                                    })
                                                }),
                                                (0, L.jsx)(`button`, {
                                                    onClick: ()=>V({
                                                            player: {
                                                                add_skill_points: 3
                                                            }
                                                        }),
                                                    className: `flex items-center justify-center gap-1.5 p-2 rounded-lg bg-amber-500/10 border border-amber-500/30 hover:bg-amber-500/20 text-amber-300 font-bold text-[9.5px] cursor-pointer active:scale-95`,
                                                    children: (0, L.jsx)(`span`, {
                                                        children: `✨ +3 Skill Points`
                                                    })
                                                })
                                            ]
                                        }),
                                        (0, L.jsx)(`div`, {
                                            className: `grid grid-cols-2 sm:grid-cols-3 gap-2`,
                                            children: [
                                                {
                                                    id: `TitanVigor`,
                                                    label: `Titan Vigor`,
                                                    desc: `+50 Max Health`,
                                                    icon: `🛡️`
                                                },
                                                {
                                                    id: `Overcharge`,
                                                    label: `Overcharge`,
                                                    desc: `2x Blaster Damage`,
                                                    icon: `⚡`
                                                },
                                                {
                                                    id: `VoidSight`,
                                                    label: `Void Sight`,
                                                    desc: `Thermal Target HUD`,
                                                    icon: `👁️`
                                                },
                                                {
                                                    id: `Marksman`,
                                                    label: `Marksman`,
                                                    desc: `2x Sniper Zoom`,
                                                    icon: `🎯`
                                                },
                                                {
                                                    id: `Quickdraw`,
                                                    label: `Quickdraw`,
                                                    desc: `Instant Weapon Swap`,
                                                    icon: `💨`
                                                },
                                                {
                                                    id: `Agility`,
                                                    label: `Agility Leap`,
                                                    desc: `+50% Jump Boost`,
                                                    icon: `🦘`
                                                }
                                            ].map((e)=>{
                                                let t = Gt.includes(e.id);
                                                return (0, L.jsxs)(`button`, {
                                                    onClick: ()=>V({
                                                            player: {
                                                                unlock_perks: [
                                                                    e.id
                                                                ]
                                                            }
                                                        }),
                                                    className: `flex flex-col text-left p-2.5 rounded-lg border transition-all cursor-pointer active:scale-95 ${t ? `bg-emerald-500/15 border-emerald-500/40 text-emerald-200 shadow-[0_0_8px_rgba(0,255,136,0.2)]` : `bg-black/40 border-white/5 hover:border-purple-500/30 text-muted-foreground hover:text-white`}`,
                                                    children: [
                                                        (0, L.jsxs)(`div`, {
                                                            className: `flex items-center justify-between`,
                                                            children: [
                                                                (0, L.jsxs)(`span`, {
                                                                    className: `text-[10px] font-bold flex items-center gap-1`,
                                                                    children: [
                                                                        (0, L.jsx)(`span`, {
                                                                            children: e.icon
                                                                        }),
                                                                        ` `,
                                                                        e.label
                                                                    ]
                                                                }),
                                                                t && (0, L.jsx)(`span`, {
                                                                    className: `text-[8px] text-emerald-400 font-mono`,
                                                                    children: `UNLOCKED`
                                                                })
                                                            ]
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            className: `text-[8px] text-muted-foreground mt-0.5`,
                                                            children: e.desc
                                                        })
                                                    ]
                                                }, e.id);
                                            })
                                        })
                                    ]
                                }),
                                (0, L.jsxs)(`div`, {
                                    className: `bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-3 backdrop-blur-md`,
                                    children: [
                                        (0, L.jsxs)(`span`, {
                                            className: `text-[11px] font-bold tracking-wider text-emerald-400 uppercase flex items-center gap-1.5`,
                                            children: [
                                                (0, L.jsx)(b, {
                                                    className: `w-3.5 h-3.5 text-emerald-400`
                                                }),
                                                ` Legendary Gear & Mobility Clearance`
                                            ]
                                        }),
                                        (0, L.jsxs)(`div`, {
                                            className: `grid grid-cols-2 gap-2`,
                                            children: [
                                                (0, L.jsxs)(`button`, {
                                                    onClick: ()=>V({
                                                            player: {
                                                                give_items: [
                                                                    {
                                                                        item: `flight_suit`,
                                                                        quantity: 1
                                                                    }
                                                                ]
                                                            }
                                                        }),
                                                    className: `flex items-center gap-2 p-2.5 rounded-lg bg-cyan-500/10 border border-cyan-500/30 hover:bg-cyan-500/20 text-cyan-300 font-bold transition-all cursor-pointer active:scale-95 text-[10px]`,
                                                    children: [
                                                        (0, L.jsx)(b, {
                                                            className: `w-3.5 h-3.5 text-cyan-400`
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            children: `Grant Cyber Flight Suit`
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsxs)(`button`, {
                                                    onClick: ()=>V({
                                                            player: {
                                                                give_items: [
                                                                    {
                                                                        item: `platinum_axe`,
                                                                        quantity: 1
                                                                    }
                                                                ]
                                                            }
                                                        }),
                                                    className: `flex items-center gap-2 p-2.5 rounded-lg bg-purple-500/10 border border-purple-500/30 hover:bg-purple-500/20 text-purple-300 font-bold transition-all cursor-pointer active:scale-95 text-[10px]`,
                                                    children: [
                                                        (0, L.jsx)(y, {
                                                            className: `w-3.5 h-3.5 text-purple-400`
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            children: `Grant Platinum Excalibur Axe`
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsxs)(`button`, {
                                                    onClick: ()=>V({
                                                            player: {
                                                                give_items: [
                                                                    {
                                                                        item: `titan_armor`,
                                                                        quantity: 1
                                                                    }
                                                                ]
                                                            }
                                                        }),
                                                    className: `flex items-center gap-2 p-2.5 rounded-lg bg-indigo-500/10 border border-indigo-500/30 hover:bg-indigo-500/20 text-indigo-300 font-bold transition-all cursor-pointer active:scale-95 text-[10px]`,
                                                    children: [
                                                        (0, L.jsx)(ve, {
                                                            className: `w-3.5 h-3.5 text-indigo-400`
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            children: `Grant Titan Void Battle Armor`
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsxs)(`button`, {
                                                    onClick: ()=>V({
                                                            player: {
                                                                give_items: [
                                                                    {
                                                                        item: `titan_core`,
                                                                        quantity: 3
                                                                    }
                                                                ]
                                                            }
                                                        }),
                                                    className: `flex items-center gap-2 p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 hover:bg-amber-500/20 text-amber-300 font-bold transition-all cursor-pointer active:scale-95 text-[10px]`,
                                                    children: [
                                                        (0, L.jsx)(A, {
                                                            className: `w-3.5 h-3.5 text-amber-400`
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            children: `Grant 3x Titan Void Cores`
                                                        })
                                                    ]
                                                })
                                            ]
                                        })
                                    ]
                                }),
                                (0, L.jsxs)(`div`, {
                                    className: `bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-3 backdrop-blur-md`,
                                    children: [
                                        (0, L.jsxs)(`div`, {
                                            className: `flex justify-between items-center`,
                                            children: [
                                                (0, L.jsxs)(`span`, {
                                                    className: `text-[11px] font-bold tracking-wider text-purple-400 uppercase flex items-center gap-1.5`,
                                                    children: [
                                                        (0, L.jsx)(Je, {
                                                            className: `w-3.5 h-3.5 text-purple-400`
                                                        }),
                                                        ` Live HUD Reticle Calibrator`
                                                    ]
                                                }),
                                                (0, L.jsxs)(`span`, {
                                                    className: `text-[10px] text-muted-foreground font-semibold`,
                                                    children: [
                                                        `Status: `,
                                                        (0, L.jsx)(`strong`, {
                                                            className: nn ? `text-emerald-400` : `text-muted-foreground`,
                                                            children: nn ? `Custom Reticle Active` : `Default HUD`
                                                        })
                                                    ]
                                                })
                                            ]
                                        }),
                                        (0, L.jsxs)(`div`, {
                                            className: `grid grid-cols-2 sm:grid-cols-4 gap-2`,
                                            children: [
                                                (0, L.jsxs)(`button`, {
                                                    onClick: ()=>V({
                                                            crosshair: {
                                                                enabled: !0,
                                                                preset: `Tactical Cross`
                                                            }
                                                        }),
                                                    className: `flex flex-col items-center justify-center p-2.5 rounded-lg bg-black/40 border border-white/10 hover:border-purple-500/40 text-purple-300 font-bold transition-all cursor-pointer active:scale-95 text-[9.5px] gap-1`,
                                                    children: [
                                                        (0, L.jsx)(`span`, {
                                                            className: `text-lg`,
                                                            children: `🎯`
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            children: `Tactical Cross`
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            className: `text-[7.5px] text-muted-foreground font-normal`,
                                                            children: `Precision Mil-Dot`
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsxs)(`button`, {
                                                    onClick: ()=>V({
                                                            crosshair: {
                                                                enabled: !0,
                                                                preset: `Cyber Ring`
                                                            }
                                                        }),
                                                    className: `flex flex-col items-center justify-center p-2.5 rounded-lg bg-black/40 border border-white/10 hover:border-cyan-500/40 text-cyan-300 font-bold transition-all cursor-pointer active:scale-95 text-[9.5px] gap-1`,
                                                    children: [
                                                        (0, L.jsx)(`span`, {
                                                            className: `text-lg`,
                                                            children: `⭕`
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            children: `Cyber Ring`
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            className: `text-[7.5px] text-muted-foreground font-normal`,
                                                            children: `Holo Arc Sight`
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsxs)(`button`, {
                                                    onClick: ()=>V({
                                                            crosshair: {
                                                                enabled: !0,
                                                                preset: `Sniper Scope`
                                                            }
                                                        }),
                                                    className: `flex flex-col items-center justify-center p-2.5 rounded-lg bg-black/40 border border-white/10 hover:border-amber-500/40 text-amber-300 font-bold transition-all cursor-pointer active:scale-95 text-[9.5px] gap-1`,
                                                    children: [
                                                        (0, L.jsx)(`span`, {
                                                            className: `text-lg`,
                                                            children: `🔭`
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            children: `Sniper Scope`
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            className: `text-[7.5px] text-muted-foreground font-normal`,
                                                            children: `Long-Range Rangefinder`
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsxs)(`button`, {
                                                    onClick: ()=>V({
                                                            crosshair: {
                                                                enabled: !1,
                                                                preset: `Default`
                                                            }
                                                        }),
                                                    className: `flex flex-col items-center justify-center p-2.5 rounded-lg bg-black/40 border border-white/10 hover:border-white/20 text-muted-foreground hover:text-white font-bold transition-all cursor-pointer active:scale-95 text-[9.5px] gap-1`,
                                                    children: [
                                                        (0, L.jsx)(`span`, {
                                                            className: `text-lg`,
                                                            children: `🖥️`
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            children: `Default HUD`
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            className: `text-[7.5px] text-muted-foreground font-normal`,
                                                            children: `Classic Reticle`
                                                        })
                                                    ]
                                                })
                                            ]
                                        })
                                    ]
                                })
                            ]
                        }, `arsenal`),
                        c === `terrain` && (0, L.jsxs)(m.div, {
                            initial: {
                                opacity: 0,
                                y: 4
                            },
                            animate: {
                                opacity: 1,
                                y: 0
                            },
                            exit: {
                                opacity: 0,
                                y: -4
                            },
                            className: `flex flex-col gap-3.5`,
                            children: [
                                (0, L.jsxs)(`div`, {
                                    className: `bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-3 backdrop-blur-md`,
                                    children: [
                                        (0, L.jsxs)(`span`, {
                                            className: `text-[11px] font-bold tracking-wider text-emerald-400 uppercase flex items-center gap-1.5`,
                                            children: [
                                                (0, L.jsx)(ie, {
                                                    className: `w-3.5 h-3.5 text-emerald-400`
                                                }),
                                                ` Planetary Biomes & Splatmaps`
                                            ]
                                        }),
                                        (0, L.jsx)(`p`, {
                                            className: `text-[10px] text-muted-foreground`,
                                            children: `Select a biome to mutate the ecosystem, shader splatmaps, and vegetation rules.`
                                        }),
                                        (0, L.jsx)(`div`, {
                                            className: `grid grid-cols-2 sm:grid-cols-3 gap-1.5`,
                                            children: [
                                                {
                                                    id: `Temperate`,
                                                    name: `Temperate (Lush)`,
                                                    color: `border-emerald-500/40 text-emerald-300 bg-emerald-950/20`
                                                },
                                                {
                                                    id: `Arid`,
                                                    name: `Arid (Desert / Clay)`,
                                                    color: `border-amber-500/40 text-amber-300 bg-amber-950/20`
                                                },
                                                {
                                                    id: `Tundra`,
                                                    name: `Tundra (Moss / Charcoal)`,
                                                    color: `border-teal-500/40 text-teal-300 bg-teal-950/20`
                                                },
                                                {
                                                    id: `Arctic`,
                                                    name: `Arctic (Glacial Snow)`,
                                                    color: `border-cyan-500/40 text-cyan-300 bg-cyan-950/20`
                                                },
                                                {
                                                    id: `Volcanic`,
                                                    name: `🌋 Volcanic (Ash / Obsidian)`,
                                                    color: `border-orange-500/40 text-orange-300 bg-orange-950/20`
                                                },
                                                {
                                                    id: `SkyIsland`,
                                                    name: `🪐 Sky Island (Crystal Flora)`,
                                                    color: `border-purple-500/40 text-purple-300 bg-purple-950/20`
                                                },
                                                {
                                                    id: `DeepCavern`,
                                                    name: `💎 Deep Cavern (Glow Fungi)`,
                                                    color: `border-indigo-500/40 text-indigo-300 bg-indigo-950/20`
                                                }
                                            ].map((e)=>(0, L.jsx)(`button`, {
                                                    onClick: ()=>{
                                                        fe(e.id);
                                                        let t = Math.round(H[0] + 600), n = Math.round(H[2] + 600);
                                                        V({
                                                            terrain: {
                                                                set_biomes: [
                                                                    {
                                                                        x: Math.max(0, t),
                                                                        z: Math.max(0, n),
                                                                        biome: e.id
                                                                    }
                                                                ]
                                                            }
                                                        });
                                                    },
                                                    className: `p-2 rounded-lg border text-left text-[10px] font-bold transition-all cursor-pointer ${de === e.id ? `border-accent bg-accent/20 text-accent shadow-[0_0_10px_rgba(0,255,200,0.3)]` : `${e.color} hover:brightness-125`}`,
                                                    children: e.name
                                                }, e.id))
                                        })
                                    ]
                                }),
                                (0, L.jsxs)(`div`, {
                                    className: `bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-3 backdrop-blur-md`,
                                    children: [
                                        (0, L.jsxs)(`span`, {
                                            className: `text-[11px] font-bold tracking-wider text-accent uppercase flex items-center gap-1.5`,
                                            children: [
                                                (0, L.jsx)(Ze, {
                                                    className: `w-3.5 h-3.5 text-accent`
                                                }),
                                                ` Topography Presets & Multifractals`
                                            ]
                                        }),
                                        (0, L.jsx)(`div`, {
                                            className: `grid grid-cols-2 gap-1.5`,
                                            children: [
                                                {
                                                    id: `AlpineRidges`,
                                                    name: `🏔️ Alpine Ranges & Razor Ridges`,
                                                    scale: 35,
                                                    sharp: 2.2,
                                                    flat: .7,
                                                    warp: 1.4,
                                                    step: 0
                                                },
                                                {
                                                    id: `CanyonMesas`,
                                                    name: `🏜️ Canyonlands & Terraced Mesas`,
                                                    scale: 24,
                                                    sharp: .8,
                                                    flat: .85,
                                                    warp: .6,
                                                    step: 6
                                                },
                                                {
                                                    id: `RollingPlains`,
                                                    name: `🌲 Rolling Foothills & Plains`,
                                                    scale: 10,
                                                    sharp: .3,
                                                    flat: .9,
                                                    warp: .4,
                                                    step: 0
                                                },
                                                {
                                                    id: `VolcanicCalderas`,
                                                    name: `🌋 Volcanic Calderas & Crags`,
                                                    scale: 40,
                                                    sharp: 2.8,
                                                    flat: .4,
                                                    warp: 1.8,
                                                    step: 2
                                                },
                                                {
                                                    id: `SkySpirePlateaus`,
                                                    name: `🪐 Sky Spire Archipelagos`,
                                                    scale: 48,
                                                    sharp: 2.6,
                                                    flat: .5,
                                                    warp: 2.2,
                                                    step: 4
                                                }
                                            ].map((e)=>(0, L.jsx)(`button`, {
                                                    onClick: ()=>{
                                                        ge(e.id), Se(e.scale), we(e.sharp), De(e.flat), ke(e.warp), Fe(e.step), V({
                                                            terrain: {
                                                                topography_preset: e.id,
                                                                mountain_scale: e.scale,
                                                                ridge_sharpness: e.sharp,
                                                                valley_flatness: e.flat,
                                                                domain_warp: e.warp,
                                                                terrace_steps: e.step
                                                            }
                                                        });
                                                    },
                                                    className: `p-2 rounded-lg border text-left text-[9.5px] font-semibold transition-all cursor-pointer ${pe === e.id ? `border-accent bg-accent/20 text-accent shadow-[0_0_8px_rgba(0,255,200,0.3)]` : `border-white/10 bg-white/5 text-white/80 hover:bg-white/10`}`,
                                                    children: e.name
                                                }, e.id))
                                        }),
                                        (0, L.jsxs)(`div`, {
                                            className: `flex flex-col gap-2.5 mt-1 text-[10px]`,
                                            children: [
                                                (0, L.jsxs)(`div`, {
                                                    className: `flex flex-col gap-1`,
                                                    children: [
                                                        (0, L.jsxs)(`div`, {
                                                            className: `flex justify-between items-center text-muted-foreground`,
                                                            children: [
                                                                (0, L.jsx)(`span`, {
                                                                    children: `🏔️ Mountain Elevation Scale`
                                                                }),
                                                                (0, L.jsxs)(`span`, {
                                                                    className: `font-bold text-white`,
                                                                    children: [
                                                                        be.toFixed(0),
                                                                        `m`
                                                                    ]
                                                                })
                                                            ]
                                                        }),
                                                        (0, L.jsx)(`input`, {
                                                            type: `range`,
                                                            min: `0`,
                                                            max: `60`,
                                                            step: `1`,
                                                            value: be,
                                                            onChange: (e)=>Se(parseFloat(e.target.value)),
                                                            className: `accent-accent cursor-pointer h-1.5 bg-white/10 rounded-lg appearance-none`
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsxs)(`div`, {
                                                    className: `flex flex-col gap-1`,
                                                    children: [
                                                        (0, L.jsxs)(`div`, {
                                                            className: `flex justify-between items-center text-muted-foreground`,
                                                            children: [
                                                                (0, L.jsx)(`span`, {
                                                                    children: `🔪 Ridge Sharpness (Razor Spines)`
                                                                }),
                                                                (0, L.jsx)(`span`, {
                                                                    className: `font-bold text-white`,
                                                                    children: Ce.toFixed(1)
                                                                })
                                                            ]
                                                        }),
                                                        (0, L.jsx)(`input`, {
                                                            type: `range`,
                                                            min: `0.1`,
                                                            max: `3.5`,
                                                            step: `0.1`,
                                                            value: Ce,
                                                            onChange: (e)=>we(parseFloat(e.target.value)),
                                                            className: `accent-cyan-400 cursor-pointer h-1.5 bg-white/10 rounded-lg appearance-none`
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsxs)(`div`, {
                                                    className: `flex flex-col gap-1`,
                                                    children: [
                                                        (0, L.jsxs)(`div`, {
                                                            className: `flex justify-between items-center text-muted-foreground`,
                                                            children: [
                                                                (0, L.jsx)(`span`, {
                                                                    children: `🏡 Valley Flatness (Habitable Plains)`
                                                                }),
                                                                (0, L.jsxs)(`span`, {
                                                                    className: `font-bold text-white`,
                                                                    children: [
                                                                        (Te * 100).toFixed(0),
                                                                        `%`
                                                                    ]
                                                                })
                                                            ]
                                                        }),
                                                        (0, L.jsx)(`input`, {
                                                            type: `range`,
                                                            min: `0.0`,
                                                            max: `1.0`,
                                                            step: `0.05`,
                                                            value: Te,
                                                            onChange: (e)=>De(parseFloat(e.target.value)),
                                                            className: `accent-emerald-400 cursor-pointer h-1.5 bg-white/10 rounded-lg appearance-none`
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsxs)(`div`, {
                                                    className: `flex flex-col gap-1`,
                                                    children: [
                                                        (0, L.jsxs)(`div`, {
                                                            className: `flex justify-between items-center text-muted-foreground`,
                                                            children: [
                                                                (0, L.jsx)(`span`, {
                                                                    children: `Snaking Ridge Curvature (Domain Warp)`
                                                                }),
                                                                (0, L.jsx)(`span`, {
                                                                    className: `font-bold text-white`,
                                                                    children: Oe.toFixed(1)
                                                                })
                                                            ]
                                                        }),
                                                        (0, L.jsx)(`input`, {
                                                            type: `range`,
                                                            min: `0.0`,
                                                            max: `3.0`,
                                                            step: `0.1`,
                                                            value: Oe,
                                                            onChange: (e)=>ke(parseFloat(e.target.value)),
                                                            className: `accent-purple-400 cursor-pointer h-1.5 bg-white/10 rounded-lg appearance-none`
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsxs)(`div`, {
                                                    className: `flex flex-col gap-1`,
                                                    children: [
                                                        (0, L.jsxs)(`div`, {
                                                            className: `flex justify-between items-center text-muted-foreground`,
                                                            children: [
                                                                (0, L.jsx)(`span`, {
                                                                    children: `🏛️ Terrace / Mesa Step Interval`
                                                                }),
                                                                (0, L.jsx)(`span`, {
                                                                    className: `font-bold text-white`,
                                                                    children: Me > .5 ? `${Me.toFixed(1)}m` : `Smooth (Off)`
                                                                })
                                                            ]
                                                        }),
                                                        (0, L.jsx)(`input`, {
                                                            type: `range`,
                                                            min: `0`,
                                                            max: `12`,
                                                            step: `1`,
                                                            value: Me,
                                                            onChange: (e)=>Fe(parseFloat(e.target.value)),
                                                            className: `accent-amber-400 cursor-pointer h-1.5 bg-white/10 rounded-lg appearance-none`
                                                        })
                                                    ]
                                                })
                                            ]
                                        })
                                    ]
                                }),
                                (0, L.jsxs)(`div`, {
                                    className: `bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-2.5 backdrop-blur-md`,
                                    children: [
                                        (0, L.jsxs)(`span`, {
                                            className: `text-[11px] font-bold tracking-wider text-cyan-400 uppercase flex items-center gap-1.5`,
                                            children: [
                                                (0, L.jsx)(ae, {
                                                    className: `w-3.5 h-3.5 text-cyan-400`
                                                }),
                                                ` Ground Leveling & Foundation Excavator`
                                            ]
                                        }),
                                        (0, L.jsxs)(`div`, {
                                            className: `grid grid-cols-2 gap-2 text-[10px]`,
                                            children: [
                                                (0, L.jsxs)(`div`, {
                                                    className: `flex flex-col gap-1`,
                                                    children: [
                                                        (0, L.jsxs)(`span`, {
                                                            className: `text-muted-foreground`,
                                                            children: [
                                                                `Radius: `,
                                                                Ie,
                                                                `m`
                                                            ]
                                                        }),
                                                        (0, L.jsx)(`input`, {
                                                            type: `range`,
                                                            min: `5`,
                                                            max: `60`,
                                                            step: `5`,
                                                            value: Ie,
                                                            onChange: (e)=>Le(parseFloat(e.target.value)),
                                                            className: `accent-cyan-400 cursor-pointer h-1.5 bg-white/10 rounded-lg appearance-none`
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsxs)(`div`, {
                                                    className: `flex flex-col gap-1`,
                                                    children: [
                                                        (0, L.jsxs)(`span`, {
                                                            className: `text-muted-foreground`,
                                                            children: [
                                                                `Target Height: `,
                                                                Re,
                                                                `m`
                                                            ]
                                                        }),
                                                        (0, L.jsx)(`input`, {
                                                            type: `range`,
                                                            min: `-5`,
                                                            max: `30`,
                                                            step: `0.5`,
                                                            value: Re,
                                                            onChange: (e)=>j(parseFloat(e.target.value)),
                                                            className: `accent-cyan-400 cursor-pointer h-1.5 bg-white/10 rounded-lg appearance-none`
                                                        })
                                                    ]
                                                })
                                            ]
                                        }),
                                        (0, L.jsx)(`button`, {
                                            onClick: ()=>V({
                                                    terrain: {
                                                        flatten_area: {
                                                            center: [
                                                                H[0],
                                                                H[2]
                                                            ],
                                                            radius: Ie,
                                                            target_height: Re
                                                        }
                                                    }
                                                }),
                                            className: `flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-gradient-to-r from-cyan-600 to-blue-600 text-white font-bold hover:brightness-110 transition-all text-xs cursor-pointer active:scale-95 shadow-[0_0_10px_rgba(0,200,255,0.2)]`,
                                            children: (0, L.jsx)(`span`, {
                                                children: `🚜 Flatten Ground Under Player`
                                            })
                                        })
                                    ]
                                })
                            ]
                        }, `terrain`),
                        c === `social` && (0, L.jsxs)(m.div, {
                            initial: {
                                opacity: 0,
                                y: 4
                            },
                            animate: {
                                opacity: 1,
                                y: 0
                            },
                            exit: {
                                opacity: 0,
                                y: -4
                            },
                            className: `flex flex-col gap-3.5`,
                            children: [
                                (0, L.jsxs)(`div`, {
                                    className: `bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-3 backdrop-blur-md`,
                                    children: [
                                        (0, L.jsxs)(`div`, {
                                            className: `flex items-center justify-between`,
                                            children: [
                                                (0, L.jsxs)(`span`, {
                                                    className: `text-[11px] font-bold tracking-wider text-cyan-400 uppercase flex items-center gap-1.5`,
                                                    children: [
                                                        (0, L.jsx)(Ke, {
                                                            className: `w-3.5 h-3.5 text-cyan-400`
                                                        }),
                                                        ` Alien Faction Trust Matrix`
                                                    ]
                                                }),
                                                (0, L.jsx)(`span`, {
                                                    className: `text-[9px] text-muted-foreground`,
                                                    children: `Dynamic Reputation Engine`
                                                })
                                            ]
                                        }),
                                        (0, L.jsx)(`div`, {
                                            className: `flex flex-col gap-2`,
                                            children: Object.entries(an).map(([e, t])=>{
                                                let n = t.trust_score, r = cn(n), i = Math.min(100, Math.max(0, (n + 100) / 200 * 100));
                                                return (0, L.jsxs)(`div`, {
                                                    className: `bg-white/5 border border-white/5 rounded-lg p-2.5 flex flex-col gap-1.5`,
                                                    children: [
                                                        (0, L.jsxs)(`div`, {
                                                            className: `flex justify-between items-center`,
                                                            children: [
                                                                (0, L.jsx)(`span`, {
                                                                    className: `font-bold text-white text-[10.5px]`,
                                                                    children: t.faction
                                                                }),
                                                                (0, L.jsxs)(`div`, {
                                                                    className: `flex items-center gap-2`,
                                                                    children: [
                                                                        (0, L.jsx)(`span`, {
                                                                            className: `text-[8.5px] px-1.5 py-0.5 rounded font-bold border ${r.color}`,
                                                                            children: r.label
                                                                        }),
                                                                        (0, L.jsxs)(`span`, {
                                                                            className: `font-bold text-[10px] ${n >= 0 ? `text-emerald-400` : `text-rose-400`}`,
                                                                            children: [
                                                                                n > 0 ? `+${n}` : n,
                                                                                ` Trust`
                                                                            ]
                                                                        })
                                                                    ]
                                                                })
                                                            ]
                                                        }),
                                                        (0, L.jsx)(`div`, {
                                                            className: `w-full bg-white/10 h-1.5 rounded-full overflow-hidden`,
                                                            children: (0, L.jsx)(`div`, {
                                                                className: `h-full rounded-full transition-all ${n >= 30 ? `bg-gradient-to-r from-emerald-500 to-teal-400` : n >= 0 ? `bg-gradient-to-r from-blue-500 to-cyan-400` : `bg-gradient-to-r from-rose-600 to-red-500`}`,
                                                                style: {
                                                                    width: `${i}%`
                                                                }
                                                            })
                                                        }),
                                                        t.notable_events && t.notable_events.length > 0 && (0, L.jsxs)(`span`, {
                                                            className: `text-[8.5px] text-muted-foreground italic truncate`,
                                                            children: [
                                                                `📜 `,
                                                                t.notable_events[t.notable_events.length - 1]
                                                            ]
                                                        })
                                                    ]
                                                }, e);
                                            })
                                        })
                                    ]
                                }),
                                (0, L.jsxs)(`div`, {
                                    className: `bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-3 backdrop-blur-md`,
                                    children: [
                                        (0, L.jsxs)(`div`, {
                                            className: `flex items-center justify-between`,
                                            children: [
                                                (0, L.jsxs)(`span`, {
                                                    className: `text-[11px] font-bold tracking-wider text-purple-400 uppercase flex items-center gap-1.5`,
                                                    children: [
                                                        (0, L.jsx)(je, {
                                                            className: `w-3.5 h-3.5 text-purple-400`
                                                        }),
                                                        ` NPC Intelligence & Dossiers`
                                                    ]
                                                }),
                                                (0, L.jsx)(`span`, {
                                                    className: `text-[9px] text-muted-foreground`,
                                                    children: `Select for Dialogue Interrogation`
                                                })
                                            ]
                                        }),
                                        (0, L.jsx)(`div`, {
                                            className: `grid grid-cols-2 gap-1.5`,
                                            children: Object.values(rn).map((e)=>{
                                                let t = U?.name === e.name, n = cn(e.trust_toward_player);
                                                return (0, L.jsxs)(`button`, {
                                                    onClick: ()=>{
                                                        o(e.name), At(e.name, `Greetings`);
                                                    },
                                                    className: `p-2 rounded-lg border text-left flex flex-col gap-1 transition-all cursor-pointer ${t ? `bg-purple-500/20 border-purple-500/50 shadow-[0_0_12px_rgba(160,50,255,0.2)]` : `bg-white/5 border-white/5 hover:bg-white/10`}`,
                                                    children: [
                                                        (0, L.jsxs)(`div`, {
                                                            className: `flex justify-between items-center`,
                                                            children: [
                                                                (0, L.jsx)(`span`, {
                                                                    className: `font-bold text-white text-[10px]`,
                                                                    children: e.name
                                                                }),
                                                                (0, L.jsx)(`span`, {
                                                                    className: `text-[8px] font-bold px-1 rounded border ${n.color}`,
                                                                    children: e.trust_toward_player >= 0 ? `+${e.trust_toward_player}` : e.trust_toward_player
                                                                })
                                                            ]
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            className: `text-[8.5px] text-muted-foreground truncate`,
                                                            children: e.role
                                                        }),
                                                        (0, L.jsx)(`div`, {
                                                            className: `flex gap-1 flex-wrap`,
                                                            children: e.personality_traits.map((e)=>(0, L.jsx)(`span`, {
                                                                    className: `bg-black/40 text-purple-300 px-1 py-0.2 rounded text-[7.5px]`,
                                                                    children: e
                                                                }, e))
                                                        })
                                                    ]
                                                }, e.name);
                                            })
                                        }),
                                        U && (0, L.jsxs)(`div`, {
                                            className: `bg-black/50 border border-purple-500/30 rounded-xl p-3 flex flex-col gap-2.5 mt-1`,
                                            children: [
                                                (0, L.jsxs)(`div`, {
                                                    className: `flex justify-between items-start`,
                                                    children: [
                                                        (0, L.jsxs)(`div`, {
                                                            children: [
                                                                (0, L.jsxs)(`h3`, {
                                                                    className: `font-bold text-purple-300 text-xs flex items-center gap-1.5`,
                                                                    children: [
                                                                        (0, L.jsx)(se, {
                                                                            className: `w-3.5 h-3.5 text-purple-400`
                                                                        }),
                                                                        ` `,
                                                                        U.name
                                                                    ]
                                                                }),
                                                                (0, L.jsxs)(`span`, {
                                                                    className: `text-[9px] text-muted-foreground`,
                                                                    children: [
                                                                        U.role,
                                                                        ` • `,
                                                                        U.faction,
                                                                        ` • `,
                                                                        U.location
                                                                    ]
                                                                })
                                                            ]
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            className: `text-[9px] bg-white/10 px-2 py-0.5 rounded font-bold text-accent`,
                                                            children: U.species
                                                        })
                                                    ]
                                                }),
                                                U.relationships && Object.keys(U.relationships).length > 0 && (0, L.jsxs)(`div`, {
                                                    className: `flex flex-col gap-1 bg-white/5 p-2 rounded-lg`,
                                                    children: [
                                                        (0, L.jsx)(`span`, {
                                                            className: `text-[8.5px] text-muted-foreground font-bold uppercase`,
                                                            children: `Affinity Web with other NPCs:`
                                                        }),
                                                        (0, L.jsx)(`div`, {
                                                            className: `flex gap-2 flex-wrap`,
                                                            children: Object.entries(U.relationships).map(([e, t])=>(0, L.jsxs)(`span`, {
                                                                    className: `text-[8.5px] text-slate-300`,
                                                                    children: [
                                                                        e,
                                                                        `:`,
                                                                        ` `,
                                                                        (0, L.jsx)(`strong`, {
                                                                            className: t >= 0 ? `text-emerald-400` : `text-rose-400`,
                                                                            children: t > 0 ? `+${t}` : t
                                                                        })
                                                                    ]
                                                                }, e))
                                                        })
                                                    ]
                                                }),
                                                U.memories && U.memories.length > 0 && (0, L.jsxs)(`div`, {
                                                    className: `flex flex-col gap-1 bg-white/5 p-2 rounded-lg`,
                                                    children: [
                                                        (0, L.jsx)(`span`, {
                                                            className: `text-[8.5px] text-muted-foreground font-bold uppercase`,
                                                            children: `Recent Episodic Memories:`
                                                        }),
                                                        (0, L.jsx)(`div`, {
                                                            className: `flex flex-col gap-1 max-h-24 overflow-y-auto`,
                                                            children: U.memories.slice(-3).map((e)=>(0, L.jsxs)(`div`, {
                                                                    className: `text-[8.5px] flex items-start gap-1`,
                                                                    children: [
                                                                        (0, L.jsx)(`span`, {
                                                                            className: `text-purple-400`,
                                                                            children: `❖`
                                                                        }),
                                                                        (0, L.jsx)(`span`, {
                                                                            className: `text-slate-300 flex-1`,
                                                                            children: e.description
                                                                        }),
                                                                        (0, L.jsxs)(`span`, {
                                                                            className: `font-bold ${e.impact_on_trust >= 0 ? `text-emerald-400` : `text-rose-400`}`,
                                                                            children: [
                                                                                `(`,
                                                                                e.impact_on_trust > 0 ? `+${e.impact_on_trust}` : e.impact_on_trust,
                                                                                `)`
                                                                            ]
                                                                        })
                                                                    ]
                                                                }, e.id))
                                                        })
                                                    ]
                                                }),
                                                s && s.npc_name === U.name && (0, L.jsxs)(`div`, {
                                                    className: `bg-purple-950/40 border border-purple-500/40 rounded-lg p-2.5 flex flex-col gap-1`,
                                                    children: [
                                                        (0, L.jsxs)(`div`, {
                                                            className: `flex justify-between items-center text-[8.5px]`,
                                                            children: [
                                                                (0, L.jsx)(`span`, {
                                                                    className: `text-purple-300 font-bold uppercase`,
                                                                    children: `🗣️ Spoken Response:`
                                                                }),
                                                                (0, L.jsx)(`span`, {
                                                                    className: `text-muted-foreground`,
                                                                    children: s.disposition
                                                                })
                                                            ]
                                                        }),
                                                        (0, L.jsxs)(`p`, {
                                                            className: `text-[9.5px] text-white leading-relaxed italic`,
                                                            children: [
                                                                `"`,
                                                                s.greeting,
                                                                `"`
                                                            ]
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsxs)(`div`, {
                                                    className: `flex gap-2 mt-1`,
                                                    children: [
                                                        (0, L.jsx)(`input`, {
                                                            type: `text`,
                                                            value: wt,
                                                            onChange: (e)=>Tt(e.target.value),
                                                            onKeyDown: (e)=>{
                                                                e.key === `Enter` && (At(U.name, wt), Tt(``));
                                                            },
                                                            placeholder: `Converse with ${U.name}...`,
                                                            className: `flex-1 bg-white/5 border border-white/10 rounded-lg px-2.5 py-1.5 text-white placeholder:text-muted-foreground text-xs`
                                                        }),
                                                        (0, L.jsxs)(`button`, {
                                                            onClick: ()=>{
                                                                At(U.name, wt), Tt(``);
                                                            },
                                                            className: `flex items-center gap-1 px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-bold transition-all text-xs`,
                                                            children: [
                                                                (0, L.jsx)(w, {
                                                                    className: `w-3.5 h-3.5`
                                                                }),
                                                                (0, L.jsx)(`span`, {
                                                                    children: `Speak`
                                                                })
                                                            ]
                                                        })
                                                    ]
                                                })
                                            ]
                                        })
                                    ]
                                }),
                                (0, L.jsxs)(`div`, {
                                    className: `bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-2.5 backdrop-blur-md`,
                                    children: [
                                        (0, L.jsxs)(`span`, {
                                            className: `text-[11px] font-bold tracking-wider text-amber-400 uppercase flex items-center gap-1.5`,
                                            children: [
                                                (0, L.jsx)(A, {
                                                    className: `w-3.5 h-3.5 text-amber-400`
                                                }),
                                                ` Simulate Social Actions & Gossip`
                                            ]
                                        }),
                                        (0, L.jsx)(`p`, {
                                            className: `text-[9.5px] text-muted-foreground`,
                                            children: `Trigger social encounters to propagate rumors and shift faction alignments in real-time.`
                                        }),
                                        (0, L.jsxs)(`div`, {
                                            className: `grid grid-cols-2 gap-2`,
                                            children: [
                                                (0, L.jsxs)(`button`, {
                                                    onClick: ()=>kt(`Gift Rare Crystal`, `Geomancer Korvath`, 15, `The newcomer gifted a resonant crystal shard to the Lithari Circle!`),
                                                    className: `flex items-center gap-1.5 p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/30 hover:bg-cyan-500/20 text-cyan-300 text-[9.5px] font-bold transition-all active:scale-95 text-left`,
                                                    children: [
                                                        (0, L.jsx)(ue, {
                                                            className: `w-3.5 h-3.5 text-cyan-400 shrink-0`
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            children: `Gift Crystal Shard (+15 Lithari)`
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsxs)(`button`, {
                                                    onClick: ()=>kt(`Slay Outcast Marauder`, `Chieftain Zylar`, 10, `The commander eradicated a rogue Outcast marauder near the perimeter!`),
                                                    className: `flex items-center gap-1.5 p-2 rounded-lg bg-red-500/10 border border-red-500/30 hover:bg-red-500/20 text-red-300 text-[9.5px] font-bold transition-all active:scale-95 text-left`,
                                                    children: [
                                                        (0, L.jsx)(rt, {
                                                            className: `w-3.5 h-3.5 text-red-400 shrink-0`
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            children: `Slay Raider (+10 Council / -20 Outcast)`
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsxs)(`button`, {
                                                    onClick: ()=>kt(`Assist Vanguard Scout`, `Scout Kael`, 18, `The explorer charted dangerous planetary caves alongside Scout Kael!`),
                                                    className: `flex items-center gap-1.5 p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 hover:bg-emerald-500/20 text-emerald-300 text-[9.5px] font-bold transition-all active:scale-95 text-left`,
                                                    children: [
                                                        (0, L.jsx)(je, {
                                                            className: `w-3.5 h-3.5 text-emerald-400 shrink-0`
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            children: `Chart Rift (+18 Vanguard)`
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsxs)(`button`, {
                                                    onClick: ()=>kt(`Trade Quantum Relic`, `Trade-Baron Krynn`, 22, `A lucrative interstellar trade contract was finalized with the Merchant Guild!`),
                                                    className: `flex items-center gap-1.5 p-2 rounded-lg bg-amber-500/10 border border-amber-500/30 hover:bg-amber-500/20 text-amber-300 text-[9.5px] font-bold transition-all active:scale-95 text-left`,
                                                    children: [
                                                        (0, L.jsx)(D, {
                                                            className: `w-3.5 h-3.5 text-amber-400 shrink-0`
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            children: `Trade Relic (+22 Guild)`
                                                        })
                                                    ]
                                                })
                                            ]
                                        }),
                                        (0, L.jsxs)(`div`, {
                                            className: `bg-black/50 border border-white/5 rounded-lg p-2 flex flex-col gap-1.5 mt-1`,
                                            children: [
                                                (0, L.jsxs)(`span`, {
                                                    className: `text-[8.5px] text-muted-foreground uppercase font-bold flex items-center gap-1`,
                                                    children: [
                                                        (0, L.jsx)(Ne, {
                                                            className: `w-3 h-3 text-accent`
                                                        }),
                                                        ` Live Gossip Network Ticker:`
                                                    ]
                                                }),
                                                (0, L.jsx)(`div`, {
                                                    className: `flex flex-col gap-1`,
                                                    children: sn.slice(-3).map((e, t)=>(0, L.jsxs)(`div`, {
                                                            className: `text-[8.5px] text-slate-300 flex items-start gap-1`,
                                                            children: [
                                                                (0, L.jsx)(`span`, {
                                                                    className: `text-amber-400`,
                                                                    children: `⚡`
                                                                }),
                                                                (0, L.jsx)(`span`, {
                                                                    className: `italic`,
                                                                    children: e
                                                                })
                                                            ]
                                                        }, t))
                                                })
                                            ]
                                        })
                                    ]
                                })
                            ]
                        }, `social`),
                        c === `narrative` && (0, L.jsxs)(m.div, {
                            initial: {
                                opacity: 0,
                                y: 4
                            },
                            animate: {
                                opacity: 1,
                                y: 0
                            },
                            exit: {
                                opacity: 0,
                                y: -4
                            },
                            className: `flex flex-col gap-3.5`,
                            children: [
                                (0, L.jsxs)(`div`, {
                                    className: `bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-3 backdrop-blur-md`,
                                    children: [
                                        (0, L.jsxs)(`div`, {
                                            className: `flex items-center justify-between`,
                                            children: [
                                                (0, L.jsxs)(`span`, {
                                                    className: `text-[11px] font-bold tracking-wider text-accent uppercase flex items-center gap-1.5`,
                                                    children: [
                                                        (0, L.jsx)(ce, {
                                                            className: `w-3.5 h-3.5 text-accent`
                                                        }),
                                                        ` Dynamic Narrative Campaigns`
                                                    ]
                                                }),
                                                (0, L.jsx)(`span`, {
                                                    className: `text-[9px] text-muted-foreground`,
                                                    children: `Procedural Multi-Stage Arcs`
                                                })
                                            ]
                                        }),
                                        (0, L.jsx)(`div`, {
                                            className: `flex flex-col gap-3`,
                                            children: on.map((e)=>(0, L.jsxs)(`div`, {
                                                    className: `bg-white/5 border border-white/10 rounded-xl p-3 flex flex-col gap-2.5`,
                                                    children: [
                                                        (0, L.jsxs)(`div`, {
                                                            className: `flex justify-between items-start`,
                                                            children: [
                                                                (0, L.jsxs)(`div`, {
                                                                    children: [
                                                                        (0, L.jsx)(`h3`, {
                                                                            className: `font-bold text-white text-xs`,
                                                                            children: e.title
                                                                        }),
                                                                        (0, L.jsx)(`p`, {
                                                                            className: `text-[9px] text-muted-foreground leading-relaxed mt-0.5`,
                                                                            children: e.synopsis
                                                                        })
                                                                    ]
                                                                }),
                                                                (0, L.jsx)(`span`, {
                                                                    className: `text-[8.5px] bg-accent/20 text-accent px-2 py-0.5 rounded font-bold border border-accent/30`,
                                                                    children: e.sponsoring_faction
                                                                })
                                                            ]
                                                        }),
                                                        (0, L.jsx)(`div`, {
                                                            className: `flex flex-col gap-2 mt-1`,
                                                            children: e.stages.map((t, n)=>{
                                                                let r = e.active_stage === n, i = e.active_stage > n || t.is_completed, a = t.required_count > 0 ? Math.min(100, t.current_progress / t.required_count * 100) : 100;
                                                                return (0, L.jsxs)(`div`, {
                                                                    className: `p-2.5 rounded-lg border flex flex-col gap-1.5 ${r ? `bg-accent/10 border-accent/40 shadow-[0_0_8px_rgba(0,255,200,0.15)]` : i ? `bg-white/5 border-white/5 opacity-70` : `bg-black/30 border-white/5 opacity-40`}`,
                                                                    children: [
                                                                        (0, L.jsxs)(`div`, {
                                                                            className: `flex justify-between items-center`,
                                                                            children: [
                                                                                (0, L.jsxs)(`span`, {
                                                                                    className: `font-bold text-[10px] text-white flex items-center gap-1.5`,
                                                                                    children: [
                                                                                        i ? (0, L.jsx)(Ee, {
                                                                                            className: `w-3.5 h-3.5 text-emerald-400`
                                                                                        }) : r ? (0, L.jsx)(`span`, {
                                                                                            className: `w-2 h-2 rounded-full bg-accent animate-ping`
                                                                                        }) : (0, L.jsx)(`span`, {
                                                                                            className: `w-2 h-2 rounded-full bg-white/20`
                                                                                        }),
                                                                                        `Stage `,
                                                                                        n + 1,
                                                                                        `: `,
                                                                                        t.title
                                                                                    ]
                                                                                }),
                                                                                (0, L.jsxs)(`span`, {
                                                                                    className: `text-[8.5px] text-muted-foreground`,
                                                                                    children: [
                                                                                        t.assigned_npc,
                                                                                        ` • `,
                                                                                        t.target_location
                                                                                    ]
                                                                                })
                                                                            ]
                                                                        }),
                                                                        (0, L.jsx)(`p`, {
                                                                            className: `text-[9px] text-slate-300`,
                                                                            children: t.objective
                                                                        }),
                                                                        t.required_count > 1 && (0, L.jsxs)(`div`, {
                                                                            className: `flex flex-col gap-1 mt-0.5`,
                                                                            children: [
                                                                                (0, L.jsxs)(`div`, {
                                                                                    className: `flex justify-between text-[8px] text-muted-foreground`,
                                                                                    children: [
                                                                                        (0, L.jsx)(`span`, {
                                                                                            children: `Progress:`
                                                                                        }),
                                                                                        (0, L.jsxs)(`span`, {
                                                                                            children: [
                                                                                                t.current_progress,
                                                                                                ` / `,
                                                                                                t.required_count
                                                                                            ]
                                                                                        })
                                                                                    ]
                                                                                }),
                                                                                (0, L.jsx)(`div`, {
                                                                                    className: `w-full bg-white/10 h-1.5 rounded-full overflow-hidden`,
                                                                                    children: (0, L.jsx)(`div`, {
                                                                                        className: `h-full bg-accent rounded-full transition-all`,
                                                                                        style: {
                                                                                            width: `${a}%`
                                                                                        }
                                                                                    })
                                                                                })
                                                                            ]
                                                                        }),
                                                                        t.moral_choice && (0, L.jsxs)(`div`, {
                                                                            className: `bg-black/60 border border-amber-500/40 rounded-lg p-2.5 flex flex-col gap-2 mt-1`,
                                                                            children: [
                                                                                (0, L.jsxs)(`div`, {
                                                                                    className: `flex items-center gap-1.5 text-amber-300 font-bold text-[9.5px]`,
                                                                                    children: [
                                                                                        (0, L.jsx)(Pe, {
                                                                                            className: `w-3.5 h-3.5 text-amber-400`
                                                                                        }),
                                                                                        (0, L.jsx)(`span`, {
                                                                                            children: `Moral Decision Fork:`
                                                                                        })
                                                                                    ]
                                                                                }),
                                                                                (0, L.jsxs)(`p`, {
                                                                                    className: `text-[9px] text-slate-300 italic`,
                                                                                    children: [
                                                                                        `"`,
                                                                                        t.moral_choice.prompt,
                                                                                        `"`
                                                                                    ]
                                                                                }),
                                                                                (0, L.jsxs)(`div`, {
                                                                                    className: `grid grid-cols-2 gap-2 mt-1`,
                                                                                    children: [
                                                                                        (0, L.jsxs)(`button`, {
                                                                                            onClick: ()=>jt(e.id, t.stage_index, t.moral_choice.option_a.id),
                                                                                            className: `p-2 rounded-lg bg-cyan-500/15 border border-cyan-500/40 hover:bg-cyan-500/25 text-left flex flex-col gap-1 transition-all cursor-pointer active:scale-95`,
                                                                                            children: [
                                                                                                (0, L.jsx)(`span`, {
                                                                                                    className: `font-bold text-cyan-300 text-[9px]`,
                                                                                                    children: t.moral_choice.option_a.label
                                                                                                }),
                                                                                                (0, L.jsx)(`span`, {
                                                                                                    className: `text-[8px] text-muted-foreground leading-tight`,
                                                                                                    children: t.moral_choice.option_a.consequence_desc
                                                                                                }),
                                                                                                (0, L.jsxs)(`span`, {
                                                                                                    className: `text-[7.5px] text-emerald-400 font-semibold`,
                                                                                                    children: [
                                                                                                        `+`,
                                                                                                        t.moral_choice.option_a.trust_reward,
                                                                                                        ` `,
                                                                                                        t.moral_choice.option_a.favored_faction
                                                                                                    ]
                                                                                                })
                                                                                            ]
                                                                                        }),
                                                                                        (0, L.jsxs)(`button`, {
                                                                                            onClick: ()=>jt(e.id, t.stage_index, t.moral_choice.option_b.id),
                                                                                            className: `p-2 rounded-lg bg-rose-500/15 border border-rose-500/40 hover:bg-rose-500/25 text-left flex flex-col gap-1 transition-all cursor-pointer active:scale-95`,
                                                                                            children: [
                                                                                                (0, L.jsx)(`span`, {
                                                                                                    className: `font-bold text-rose-300 text-[9px]`,
                                                                                                    children: t.moral_choice.option_b.label
                                                                                                }),
                                                                                                (0, L.jsx)(`span`, {
                                                                                                    className: `text-[8px] text-muted-foreground leading-tight`,
                                                                                                    children: t.moral_choice.option_b.consequence_desc
                                                                                                }),
                                                                                                (0, L.jsxs)(`span`, {
                                                                                                    className: `text-[7.5px] text-emerald-400 font-semibold`,
                                                                                                    children: [
                                                                                                        `+`,
                                                                                                        t.moral_choice.option_b.trust_reward,
                                                                                                        ` `,
                                                                                                        t.moral_choice.option_b.favored_faction
                                                                                                    ]
                                                                                                })
                                                                                            ]
                                                                                        })
                                                                                    ]
                                                                                })
                                                                            ]
                                                                        })
                                                                    ]
                                                                }, t.stage_index);
                                                            })
                                                        })
                                                    ]
                                                }, e.id))
                                        })
                                    ]
                                }),
                                (0, L.jsxs)(`div`, {
                                    className: `bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-2.5 backdrop-blur-md`,
                                    children: [
                                        (0, L.jsxs)(`span`, {
                                            className: `text-[11px] font-bold tracking-wider text-purple-400 uppercase flex items-center gap-1.5`,
                                            children: [
                                                (0, L.jsx)(A, {
                                                    className: `w-3.5 h-3.5 text-purple-400`
                                                }),
                                                ` Synthesize AI Campaign Arc`
                                            ]
                                        }),
                                        (0, L.jsx)(`p`, {
                                            className: `text-[9.5px] text-muted-foreground`,
                                            children: `Synthesize custom multi-stage sci-fi storylines with dynamic NPC assignments and moral forks.`
                                        }),
                                        (0, L.jsx)(`div`, {
                                            className: `grid grid-cols-2 gap-1.5`,
                                            children: [
                                                {
                                                    label: `🪐 The Rift of Elders`,
                                                    prompt: `Dimensional anomalies are cracking the temple foundation; recover the 3 void keystones.`
                                                },
                                                {
                                                    label: `🕳️ Titan of the Deep`,
                                                    prompt: `A gargantuan bio-construct awoke in subterranean mines; investigate with Scout Kael.`
                                                },
                                                {
                                                    label: `⚡ The Stolen Singularity`,
                                                    prompt: `Outcast raiders confiscated an accretion crystal; negotiate or assault their lair.`
                                                },
                                                {
                                                    label: `💎 Crystalline Metamorphosis`,
                                                    prompt: `Lithari shamans require planetary resonance attunement during the total eclipse.`
                                                }
                                            ].map((e)=>(0, L.jsx)(`button`, {
                                                    onClick: ()=>Mt(e.prompt),
                                                    className: `p-2 rounded bg-white/5 border border-white/10 hover:bg-white/10 text-[9px] font-bold text-purple-300 text-left transition-all active:scale-95 truncate`,
                                                    children: e.label
                                                }, e.label))
                                        }),
                                        (0, L.jsxs)(`div`, {
                                            className: `flex gap-2 mt-1`,
                                            children: [
                                                (0, L.jsx)(`input`, {
                                                    type: `text`,
                                                    value: St,
                                                    onChange: (e)=>Ct(e.target.value),
                                                    onKeyDown: (e)=>{
                                                        e.key === `Enter` && Mt(St);
                                                    },
                                                    placeholder: `Describe your custom story campaign arc...`,
                                                    className: `flex-1 bg-white/5 border border-white/10 rounded-lg px-2.5 py-1.5 text-white placeholder:text-muted-foreground text-xs`
                                                }),
                                                (0, L.jsxs)(`button`, {
                                                    onClick: ()=>Mt(St),
                                                    className: `flex items-center gap-1 px-3 py-1.5 rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 hover:brightness-110 text-white font-bold transition-all text-xs`,
                                                    children: [
                                                        (0, L.jsx)(A, {
                                                            className: `w-3.5 h-3.5 text-white`
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            children: `Synthesize`
                                                        })
                                                    ]
                                                })
                                            ]
                                        })
                                    ]
                                })
                            ]
                        }, `narrative`),
                        c === `trade` && (0, L.jsxs)(m.div, {
                            initial: {
                                opacity: 0,
                                y: 4
                            },
                            animate: {
                                opacity: 1,
                                y: 0
                            },
                            exit: {
                                opacity: 0,
                                y: -4
                            },
                            className: `flex flex-col gap-3.5`,
                            children: [
                                (0, L.jsxs)(`div`, {
                                    className: `bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-3 backdrop-blur-md`,
                                    children: [
                                        (0, L.jsxs)(`span`, {
                                            className: `text-[11px] font-bold tracking-wider text-cyan-400 uppercase flex items-center gap-1.5`,
                                            children: [
                                                (0, L.jsx)(b, {
                                                    className: `w-3.5 h-3.5 text-cyan-400`
                                                }),
                                                ` Starship Restoration & Orbital Flight`
                                            ]
                                        }),
                                        (0, L.jsx)(`p`, {
                                            className: `text-[10px] text-muted-foreground`,
                                            children: `Authorize starship hull repairs, conduit installations, and quantum drive synchronization.`
                                        }),
                                        (0, L.jsxs)(`div`, {
                                            className: `grid grid-cols-2 gap-2`,
                                            children: [
                                                (0, L.jsxs)(`button`, {
                                                    onClick: ()=>V({
                                                            player: {
                                                                give_items: [
                                                                    {
                                                                        item: `steel`,
                                                                        quantity: 20
                                                                    },
                                                                    {
                                                                        item: `platinum`,
                                                                        quantity: 15
                                                                    },
                                                                    {
                                                                        item: `crystal_shard`,
                                                                        quantity: 10
                                                                    },
                                                                    {
                                                                        item: `robot_parts`,
                                                                        quantity: 10
                                                                    },
                                                                    {
                                                                        item: `alien_tech`,
                                                                        quantity: 10
                                                                    }
                                                                ]
                                                            }
                                                        }),
                                                    className: `flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg bg-white/5 border border-cyan-500/30 text-cyan-300 font-semibold hover:border-cyan-400 hover:bg-cyan-950/30 text-xs transition-all cursor-pointer active:scale-95`,
                                                    children: [
                                                        (0, L.jsx)(D, {
                                                            className: `w-3.5 h-3.5`
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            children: `Grant All Repair Materials`
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsxs)(`button`, {
                                                    onClick: ()=>V({
                                                            quest: {
                                                                set_active: `StarshipLaunch`,
                                                                set_progress: 5
                                                            },
                                                            player: {
                                                                give_items: [
                                                                    {
                                                                        item: `starship_repaired`,
                                                                        quantity: 1
                                                                    }
                                                                ]
                                                            }
                                                        }),
                                                    className: `flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg bg-gradient-to-r from-cyan-600 to-indigo-600 text-white font-bold hover:brightness-110 text-xs transition-all cursor-pointer active:scale-95 shadow-[0_0_12px_rgba(0,220,255,0.3)]`,
                                                    children: [
                                                        (0, L.jsx)(A, {
                                                            className: `w-3.5 h-3.5`
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            children: `🚀 Authorize Orbital Flight`
                                                        })
                                                    ]
                                                })
                                            ]
                                        })
                                    ]
                                }),
                                (0, L.jsxs)(`div`, {
                                    className: `bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-3 backdrop-blur-md`,
                                    children: [
                                        (0, L.jsxs)(`span`, {
                                            className: `text-[11px] font-bold tracking-wider text-amber-400 uppercase flex items-center gap-1.5`,
                                            children: [
                                                (0, L.jsx)(y, {
                                                    className: `w-3.5 h-3.5 text-amber-400`
                                                }),
                                                ` Universal Materials & Alien Pelts`
                                            ]
                                        }),
                                        (0, L.jsx)(`div`, {
                                            className: `grid grid-cols-3 sm:grid-cols-4 gap-1.5 text-[9px]`,
                                            children: [
                                                {
                                                    id: `alien_tech`,
                                                    label: `Alien Tech`,
                                                    icon: `📡`
                                                },
                                                {
                                                    id: `crystal_shard`,
                                                    label: `Crystals`,
                                                    icon: `💎`
                                                },
                                                {
                                                    id: `monster_core`,
                                                    label: `Monster Core`,
                                                    icon: `🔮`
                                                },
                                                {
                                                    id: `fox_pelt`,
                                                    label: `Fox Pelt`,
                                                    icon: `🦊`
                                                },
                                                {
                                                    id: `alien_pelt`,
                                                    label: `Alien Pelt`,
                                                    icon: `👽`
                                                },
                                                {
                                                    id: `kangaroo_fur`,
                                                    label: `Kangaroo Fur`,
                                                    icon: `🦘`
                                                },
                                                {
                                                    id: `alien_feather`,
                                                    label: `Alien Feather`,
                                                    icon: `🪶`
                                                },
                                                {
                                                    id: `robot_parts`,
                                                    label: `Robot Parts`,
                                                    icon: `⚙️`
                                                },
                                                {
                                                    id: `gold`,
                                                    label: `Gold Ore`,
                                                    icon: `🪙`
                                                },
                                                {
                                                    id: `platinum`,
                                                    label: `Platinum Ore`,
                                                    icon: `✨`
                                                },
                                                {
                                                    id: `silver`,
                                                    label: `Silver Ore`,
                                                    icon: `🥈`
                                                },
                                                {
                                                    id: `steel`,
                                                    label: `Refined Steel`,
                                                    icon: `🛡️`
                                                }
                                            ].map((e)=>(0, L.jsxs)(`button`, {
                                                    onClick: ()=>Be(e.id),
                                                    className: `p-1.5 rounded border flex flex-col items-center gap-0.5 cursor-pointer transition-all ${ze === e.id ? `border-accent bg-accent/20 text-accent font-bold shadow-[0_0_8px_rgba(0,255,200,0.3)]` : `border-white/10 bg-white/5 text-muted-foreground hover:text-white`}`,
                                                    children: [
                                                        (0, L.jsx)(`span`, {
                                                            children: e.icon
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            className: `truncate w-full text-center`,
                                                            children: e.label
                                                        })
                                                    ]
                                                }, e.id))
                                        }),
                                        (0, L.jsxs)(`div`, {
                                            className: `flex items-center justify-between gap-3 mt-1`,
                                            children: [
                                                (0, L.jsxs)(`div`, {
                                                    className: `flex-1 flex flex-col gap-1 text-[10px]`,
                                                    children: [
                                                        (0, L.jsxs)(`div`, {
                                                            className: `flex justify-between text-muted-foreground`,
                                                            children: [
                                                                (0, L.jsx)(`span`, {
                                                                    children: `Quantity`
                                                                }),
                                                                (0, L.jsxs)(`span`, {
                                                                    className: `font-bold text-white`,
                                                                    children: [
                                                                        He,
                                                                        ` units`
                                                                    ]
                                                                })
                                                            ]
                                                        }),
                                                        (0, L.jsx)(`input`, {
                                                            type: `range`,
                                                            min: `1`,
                                                            max: `100`,
                                                            step: `5`,
                                                            value: He,
                                                            onChange: (e)=>Ue(parseInt(e.target.value)),
                                                            className: `accent-amber-400 cursor-pointer h-1.5 bg-white/10 rounded-lg appearance-none`
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsxs)(`div`, {
                                                    className: `flex gap-2`,
                                                    children: [
                                                        (0, L.jsx)(`button`, {
                                                            onClick: ()=>V({
                                                                    player: {
                                                                        give_items: [
                                                                            {
                                                                                item: ze,
                                                                                quantity: He
                                                                            }
                                                                        ]
                                                                    }
                                                                }),
                                                            className: `py-2 px-3 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-300 font-bold hover:bg-amber-500/30 text-xs cursor-pointer active:scale-95`,
                                                            children: `🎁 Grant to Pack`
                                                        }),
                                                        (0, L.jsx)(`button`, {
                                                            onClick: ()=>V({
                                                                    loot: [
                                                                        {
                                                                            action: `SpawnCoffer`,
                                                                            position: [
                                                                                H[0],
                                                                                H[1],
                                                                                H[2]
                                                                            ],
                                                                            contents: [
                                                                                {
                                                                                    item: ze,
                                                                                    quantity: He
                                                                                }
                                                                            ]
                                                                        }
                                                                    ]
                                                                }),
                                                            className: `py-2 px-3 rounded-lg bg-white/5 border border-white/20 text-white font-bold hover:bg-white/10 text-xs cursor-pointer active:scale-95`,
                                                            children: `📦 Drop Coffer`
                                                        })
                                                    ]
                                                })
                                            ]
                                        })
                                    ]
                                }),
                                (0, L.jsxs)(`div`, {
                                    className: `bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-2.5 backdrop-blur-md`,
                                    children: [
                                        (0, L.jsxs)(`span`, {
                                            className: `text-[11px] font-bold tracking-wider text-purple-400 uppercase flex items-center gap-1.5`,
                                            children: [
                                                (0, L.jsx)(_e, {
                                                    className: `w-3.5 h-3.5 text-purple-400`
                                                }),
                                                ` Alien Village Trade Ratio Override`
                                            ]
                                        }),
                                        (0, L.jsxs)(`div`, {
                                            className: `flex flex-col gap-1 text-[10px]`,
                                            children: [
                                                (0, L.jsxs)(`div`, {
                                                    className: `flex justify-between text-muted-foreground`,
                                                    children: [
                                                        (0, L.jsx)(`span`, {
                                                            children: `Alien Tech per Unit of Gold/Crystals`
                                                        }),
                                                        (0, L.jsxs)(`span`, {
                                                            className: `font-bold text-white`,
                                                            children: [
                                                                We.toFixed(1),
                                                                `:1`
                                                            ]
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsx)(`input`, {
                                                    type: `range`,
                                                    min: `0.5`,
                                                    max: `10.0`,
                                                    step: `0.5`,
                                                    value: We,
                                                    onChange: (e)=>{
                                                        let t = parseFloat(e.target.value);
                                                        Ge(t), V({
                                                            trade: [
                                                                {
                                                                    material: `gold`,
                                                                    alien_tech_per_unit: t
                                                                },
                                                                {
                                                                    material: `crystal_shard`,
                                                                    alien_tech_per_unit: t * 1.5
                                                                }
                                                            ]
                                                        });
                                                    },
                                                    className: `accent-purple-400 cursor-pointer h-1.5 bg-white/10 rounded-lg appearance-none`
                                                })
                                            ]
                                        })
                                    ]
                                })
                            ]
                        }, `trade`),
                        c === `supply` && (0, L.jsx)(m.div, {
                            initial: {
                                opacity: 0,
                                y: 4
                            },
                            animate: {
                                opacity: 1,
                                y: 0
                            },
                            exit: {
                                opacity: 0,
                                y: -4
                            },
                            className: `flex flex-col gap-3.5`,
                            children: (0, L.jsxs)(`div`, {
                                className: `bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-3 backdrop-blur-md`,
                                children: [
                                    (0, L.jsxs)(`span`, {
                                        className: `text-[11px] font-bold tracking-wider text-amber-400 uppercase flex items-center gap-1.5`,
                                        children: [
                                            (0, L.jsx)(D, {
                                                className: `w-3.5 h-3.5 text-amber-400`
                                            }),
                                            ` Orbital Supply Drop Launcher`
                                        ]
                                    }),
                                    (0, L.jsx)(`p`, {
                                        className: `text-[10px] text-muted-foreground`,
                                        children: `Deploys high-altitude falling supply crates with parachutes, touchdown audio, and vertical holographic locator beacon light beams.`
                                    }),
                                    (0, L.jsxs)(`div`, {
                                        className: `grid grid-cols-2 gap-2`,
                                        children: [
                                            (0, L.jsxs)(`button`, {
                                                onClick: ()=>{
                                                    V({
                                                        loot: [
                                                            {
                                                                action: `SpawnCoffer`,
                                                                position: [
                                                                    H[0],
                                                                    H[1] + 30,
                                                                    H[2]
                                                                ],
                                                                contents: [
                                                                    {
                                                                        item: `Rifle Ammo`,
                                                                        quantity: 120
                                                                    },
                                                                    {
                                                                        item: `Shotgun Shells`,
                                                                        quantity: 30
                                                                    },
                                                                    {
                                                                        item: `Medkit`,
                                                                        quantity: 5
                                                                    }
                                                                ]
                                                            }
                                                        ]
                                                    });
                                                },
                                                className: `flex flex-col gap-1 p-2.5 rounded-lg bg-red-500/10 border border-red-500/30 hover:bg-red-500/20 text-left transition-all active:scale-95 group`,
                                                children: [
                                                    (0, L.jsxs)(`div`, {
                                                        className: `flex items-center gap-1.5 font-bold text-red-300 text-[10px]`,
                                                        children: [
                                                            (0, L.jsx)(Je, {
                                                                className: `w-3.5 h-3.5 text-red-400`
                                                            }),
                                                            ` Combat Munitions`
                                                        ]
                                                    }),
                                                    (0, L.jsx)(`span`, {
                                                        className: `text-[8.5px] text-muted-foreground`,
                                                        children: `120 Rifle Ammo, 30 Shotgun, 5 Medkits`
                                                    })
                                                ]
                                            }),
                                            (0, L.jsxs)(`button`, {
                                                onClick: ()=>{
                                                    V({
                                                        loot: [
                                                            {
                                                                action: `SpawnCoffer`,
                                                                position: [
                                                                    H[0],
                                                                    H[1] + 30,
                                                                    H[2]
                                                                ],
                                                                contents: [
                                                                    {
                                                                        item: `Crystal Shards`,
                                                                        quantity: 25
                                                                    },
                                                                    {
                                                                        item: `Alien Tech`,
                                                                        quantity: 15
                                                                    },
                                                                    {
                                                                        item: `Robot Parts`,
                                                                        quantity: 10
                                                                    }
                                                                ]
                                                            }
                                                        ]
                                                    });
                                                },
                                                className: `flex flex-col gap-1 p-2.5 rounded-lg bg-cyan-500/10 border border-cyan-500/30 hover:bg-cyan-500/20 text-left transition-all active:scale-95 group`,
                                                children: [
                                                    (0, L.jsxs)(`div`, {
                                                        className: `flex items-center gap-1.5 font-bold text-cyan-300 text-[10px]`,
                                                        children: [
                                                            (0, L.jsx)(M, {
                                                                className: `w-3.5 h-3.5 text-cyan-400`
                                                            }),
                                                            ` Quantum Tech & Relics`
                                                        ]
                                                    }),
                                                    (0, L.jsx)(`span`, {
                                                        className: `text-[8.5px] text-muted-foreground`,
                                                        children: `25 Crystal Shards, 15 Alien Tech, 10 Robot Parts`
                                                    })
                                                ]
                                            }),
                                            (0, L.jsxs)(`button`, {
                                                onClick: ()=>{
                                                    V({
                                                        loot: [
                                                            {
                                                                action: `SpawnCoffer`,
                                                                position: [
                                                                    H[0],
                                                                    H[1] + 30,
                                                                    H[2]
                                                                ],
                                                                contents: [
                                                                    {
                                                                        item: `Wood`,
                                                                        quantity: 100
                                                                    },
                                                                    {
                                                                        item: `Iron`,
                                                                        quantity: 50
                                                                    },
                                                                    {
                                                                        item: `Copper`,
                                                                        quantity: 30
                                                                    },
                                                                    {
                                                                        item: `Gold`,
                                                                        quantity: 20
                                                                    }
                                                                ]
                                                            }
                                                        ]
                                                    });
                                                },
                                                className: `flex flex-col gap-1 p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 hover:bg-amber-500/20 text-left transition-all active:scale-95 group`,
                                                children: [
                                                    (0, L.jsxs)(`div`, {
                                                        className: `flex items-center gap-1.5 font-bold text-amber-300 text-[10px]`,
                                                        children: [
                                                            (0, L.jsx)(ye, {
                                                                className: `w-3.5 h-3.5 text-amber-400`
                                                            }),
                                                            ` Architectural Cache`
                                                        ]
                                                    }),
                                                    (0, L.jsx)(`span`, {
                                                        className: `text-[8.5px] text-muted-foreground`,
                                                        children: `100 Wood, 50 Iron, 30 Copper, 20 Gold`
                                                    })
                                                ]
                                            }),
                                            (0, L.jsxs)(`button`, {
                                                onClick: ()=>{
                                                    V({
                                                        loot: [
                                                            {
                                                                action: `SpawnCoffer`,
                                                                position: [
                                                                    H[0],
                                                                    H[1] + 30,
                                                                    H[2]
                                                                ],
                                                                contents: [
                                                                    {
                                                                        item: `Ancient Key`,
                                                                        quantity: 2
                                                                    },
                                                                    {
                                                                        item: `Gold`,
                                                                        quantity: 75
                                                                    },
                                                                    {
                                                                        item: `Crystal Shards`,
                                                                        quantity: 30
                                                                    }
                                                                ]
                                                            }
                                                        ]
                                                    });
                                                },
                                                className: `flex flex-col gap-1 p-2.5 rounded-lg bg-purple-500/10 border border-purple-500/30 hover:bg-purple-500/20 text-left transition-all active:scale-95 group`,
                                                children: [
                                                    (0, L.jsxs)(`div`, {
                                                        className: `flex items-center gap-1.5 font-bold text-purple-300 text-[10px]`,
                                                        children: [
                                                            (0, L.jsx)(y, {
                                                                className: `w-3.5 h-3.5 text-purple-400`
                                                            }),
                                                            ` Ancient Vault Relics`
                                                        ]
                                                    }),
                                                    (0, L.jsx)(`span`, {
                                                        className: `text-[8.5px] text-muted-foreground`,
                                                        children: `2 Ancient Keys, 75 Gold, 30 Shards`
                                                    })
                                                ]
                                            })
                                        ]
                                    }),
                                    (0, L.jsxs)(`div`, {
                                        className: `bg-white/5 border border-white/5 rounded-lg p-3 flex flex-col gap-2 mt-1`,
                                        children: [
                                            (0, L.jsxs)(`span`, {
                                                className: `text-[10px] font-bold text-white uppercase flex items-center gap-1`,
                                                children: [
                                                    (0, L.jsx)(Ze, {
                                                        className: `w-3 h-3 text-accent`
                                                    }),
                                                    ` Custom Crate Payload`
                                                ]
                                            }),
                                            (0, L.jsxs)(`div`, {
                                                className: `grid grid-cols-2 gap-2 text-[9px]`,
                                                children: [
                                                    (0, L.jsxs)(`div`, {
                                                        children: [
                                                            (0, L.jsxs)(`label`, {
                                                                className: `text-muted-foreground`,
                                                                children: [
                                                                    `Ammo Quantity: `,
                                                                    Xe
                                                                ]
                                                            }),
                                                            (0, L.jsx)(`input`, {
                                                                type: `range`,
                                                                min: `30`,
                                                                max: `300`,
                                                                step: `30`,
                                                                value: Xe,
                                                                onChange: (e)=>Qe(parseInt(e.target.value)),
                                                                className: `w-full accent-accent h-1 bg-white/10 rounded`
                                                            })
                                                        ]
                                                    }),
                                                    (0, L.jsxs)(`div`, {
                                                        children: [
                                                            (0, L.jsxs)(`label`, {
                                                                className: `text-muted-foreground`,
                                                                children: [
                                                                    `Medkits: `,
                                                                    tt
                                                                ]
                                                            }),
                                                            (0, L.jsx)(`input`, {
                                                                type: `range`,
                                                                min: `1`,
                                                                max: `15`,
                                                                step: `1`,
                                                                value: tt,
                                                                onChange: (e)=>nt(parseInt(e.target.value)),
                                                                className: `w-full accent-emerald-400 h-1 bg-white/10 rounded`
                                                            })
                                                        ]
                                                    }),
                                                    (0, L.jsxs)(`div`, {
                                                        children: [
                                                            (0, L.jsxs)(`label`, {
                                                                className: `text-muted-foreground`,
                                                                children: [
                                                                    `Crystals: `,
                                                                    N
                                                                ]
                                                            }),
                                                            (0, L.jsx)(`input`, {
                                                                type: `range`,
                                                                min: `5`,
                                                                max: `50`,
                                                                step: `5`,
                                                                value: N,
                                                                onChange: (e)=>it(parseInt(e.target.value)),
                                                                className: `w-full accent-cyan-400 h-1 bg-white/10 rounded`
                                                            })
                                                        ]
                                                    }),
                                                    (0, L.jsxs)(`div`, {
                                                        children: [
                                                            (0, L.jsxs)(`label`, {
                                                                className: `text-muted-foreground`,
                                                                children: [
                                                                    `Alien Tech: `,
                                                                    at
                                                                ]
                                                            }),
                                                            (0, L.jsx)(`input`, {
                                                                type: `range`,
                                                                min: `2`,
                                                                max: `25`,
                                                                step: `1`,
                                                                value: at,
                                                                onChange: (e)=>ot(parseInt(e.target.value)),
                                                                className: `w-full accent-purple-400 h-1 bg-white/10 rounded`
                                                            })
                                                        ]
                                                    })
                                                ]
                                            }),
                                            (0, L.jsxs)(`button`, {
                                                onClick: ()=>V({
                                                        loot: [
                                                            {
                                                                action: `SpawnCoffer`,
                                                                position: [
                                                                    H[0],
                                                                    H[1] + 35,
                                                                    H[2]
                                                                ],
                                                                contents: [
                                                                    {
                                                                        item: `Rifle Ammo`,
                                                                        quantity: Xe
                                                                    },
                                                                    {
                                                                        item: `Medkit`,
                                                                        quantity: tt
                                                                    },
                                                                    {
                                                                        item: `Crystal Shards`,
                                                                        quantity: N
                                                                    },
                                                                    {
                                                                        item: `Alien Tech`,
                                                                        quantity: at
                                                                    }
                                                                ]
                                                            }
                                                        ]
                                                    }),
                                                className: `mt-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-gradient-to-r from-amber-600 to-yellow-500 text-black font-bold hover:brightness-110 transition-all cursor-pointer active:scale-95 shadow-[0_0_12px_rgba(255,190,0,0.3)] text-xs`,
                                                children: [
                                                    (0, L.jsx)(D, {
                                                        className: `w-4 h-4 text-black`
                                                    }),
                                                    (0, L.jsx)(`span`, {
                                                        children: `Launch Custom Supply Drop`
                                                    })
                                                ]
                                            })
                                        ]
                                    })
                                ]
                            })
                        }, `supply`),
                        c === `drones` && (0, L.jsxs)(m.div, {
                            initial: {
                                opacity: 0,
                                y: 4
                            },
                            animate: {
                                opacity: 1,
                                y: 0
                            },
                            exit: {
                                opacity: 0,
                                y: -4
                            },
                            className: `flex flex-col gap-3.5`,
                            children: [
                                (0, L.jsxs)(`div`, {
                                    className: `bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-3 backdrop-blur-md`,
                                    children: [
                                        (0, L.jsxs)(`span`, {
                                            className: `text-[11px] font-bold tracking-wider text-indigo-400 uppercase flex items-center gap-1.5`,
                                            children: [
                                                (0, L.jsx)(se, {
                                                    className: `w-3.5 h-3.5 text-indigo-400`
                                                }),
                                                ` Autonomous Combat Robot Defenders`
                                            ]
                                        }),
                                        (0, L.jsx)(`p`, {
                                            className: `text-[10px] text-muted-foreground`,
                                            children: `Deploys cybernetic combat drones with formation escort physics, floating hover bobs, and rapid plasma blaster bursts against hostile threats.`
                                        }),
                                        (0, L.jsxs)(`div`, {
                                            className: `flex items-center justify-between bg-white/5 p-2 rounded-lg text-[10px]`,
                                            children: [
                                                (0, L.jsx)(`span`, {
                                                    className: `text-muted-foreground`,
                                                    children: `Squadron Size:`
                                                }),
                                                (0, L.jsx)(`div`, {
                                                    className: `flex gap-1.5`,
                                                    children: [
                                                        1,
                                                        2,
                                                        3,
                                                        4
                                                    ].map((e)=>(0, L.jsx)(`button`, {
                                                            onClick: ()=>ct(e),
                                                            className: `w-7 h-6 rounded flex items-center justify-center font-bold text-xs cursor-pointer ${st === e ? `bg-indigo-500 text-white` : `bg-black/40 text-muted-foreground hover:text-white`}`,
                                                            children: e
                                                        }, e))
                                                })
                                            ]
                                        }),
                                        (0, L.jsxs)(`div`, {
                                            className: `grid grid-cols-2 gap-2`,
                                            children: [
                                                (0, L.jsxs)(`button`, {
                                                    onClick: ()=>V({
                                                            companions: [
                                                                {
                                                                    action: `SpawnDefenders`,
                                                                    count: st
                                                                }
                                                            ]
                                                        }),
                                                    className: `flex items-center justify-center gap-1.5 p-2.5 rounded-lg bg-indigo-500/20 border border-indigo-500/40 hover:bg-indigo-500/30 text-indigo-200 font-bold transition-all active:scale-95 text-xs`,
                                                    children: [
                                                        (0, L.jsx)(se, {
                                                            className: `w-4 h-4 text-indigo-400`
                                                        }),
                                                        (0, L.jsxs)(`span`, {
                                                            children: [
                                                                `Deploy `,
                                                                st,
                                                                ` Defenders`
                                                            ]
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsxs)(`button`, {
                                                    onClick: ()=>V({
                                                            companions: [
                                                                {
                                                                    action: `DismissDefenders`
                                                                }
                                                            ]
                                                        }),
                                                    className: `flex items-center justify-center gap-1.5 p-2.5 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 text-muted-foreground hover:text-white font-medium transition-all active:scale-95 text-xs`,
                                                    children: [
                                                        (0, L.jsx)(Ye, {
                                                            className: `w-4 h-4 text-slate-400`
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            children: `Dismiss Drones`
                                                        })
                                                    ]
                                                })
                                            ]
                                        })
                                    ]
                                }),
                                (0, L.jsxs)(`div`, {
                                    className: `bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-3 backdrop-blur-md`,
                                    children: [
                                        (0, L.jsxs)(`span`, {
                                            className: `text-[11px] font-bold tracking-wider text-amber-400 uppercase flex items-center gap-1.5`,
                                            children: [
                                                (0, L.jsx)(A, {
                                                    className: `w-3.5 h-3.5 text-amber-400`
                                                }),
                                                ` Beast Taming & AI Behavioral Directives`
                                            ]
                                        }),
                                        (0, L.jsxs)(`div`, {
                                            className: `flex flex-col gap-2`,
                                            children: [
                                                (0, L.jsxs)(`div`, {
                                                    className: `flex gap-2`,
                                                    children: [
                                                        (0, L.jsx)(`input`, {
                                                            type: `text`,
                                                            value: lt,
                                                            onChange: (e)=>ut(e.target.value),
                                                            placeholder: `Companion Fox Name...`,
                                                            className: `flex-1 bg-white/5 border border-white/10 rounded-lg px-2.5 py-1.5 text-white placeholder:text-muted-foreground text-xs`
                                                        }),
                                                        (0, L.jsxs)(`button`, {
                                                            onClick: ()=>V({
                                                                    companions: [
                                                                        {
                                                                            action: `TameFox`,
                                                                            radius: 50,
                                                                            name: lt || `Tempest Fox`
                                                                        }
                                                                    ]
                                                                }),
                                                            className: `flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-500 text-black font-bold hover:brightness-110 transition-all text-xs`,
                                                            children: [
                                                                (0, L.jsx)(A, {
                                                                    className: `w-3.5 h-3.5 text-black`
                                                                }),
                                                                (0, L.jsx)(`span`, {
                                                                    children: `Tame Fox`
                                                                })
                                                            ]
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsxs)(`div`, {
                                                    className: `grid grid-cols-3 gap-1.5 mt-1`,
                                                    children: [
                                                        (0, L.jsxs)(`button`, {
                                                            onClick: ()=>V({
                                                                    creatures: [
                                                                        {
                                                                            action: `GlobalBehavior`,
                                                                            creature_type: `Monster`,
                                                                            behavior: `docile`
                                                                        }
                                                                    ]
                                                                }),
                                                            className: `flex items-center justify-center gap-1 p-2 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-[9.5px] font-semibold active:scale-95`,
                                                            children: [
                                                                (0, L.jsx)(ve, {
                                                                    className: `w-3 h-3 text-emerald-400`
                                                                }),
                                                                ` Docile Beasts`
                                                            ]
                                                        }),
                                                        (0, L.jsxs)(`button`, {
                                                            onClick: ()=>V({
                                                                    creatures: [
                                                                        {
                                                                            action: `GlobalBehavior`,
                                                                            creature_type: `Monster`,
                                                                            behavior: `flee`
                                                                        }
                                                                    ]
                                                                }),
                                                            className: `flex items-center justify-center gap-1 p-2 rounded bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-[9.5px] font-semibold active:scale-95`,
                                                            children: [
                                                                (0, L.jsx)(Ae, {
                                                                    className: `w-3 h-3 text-cyan-400`
                                                                }),
                                                                ` Panic & Flee`
                                                            ]
                                                        }),
                                                        (0, L.jsxs)(`button`, {
                                                            onClick: ()=>V({
                                                                    creatures: [
                                                                        {
                                                                            action: `GlobalBehavior`,
                                                                            creature_type: `Monster`,
                                                                            behavior: `berserk`
                                                                        }
                                                                    ]
                                                                }),
                                                            className: `flex items-center justify-center gap-1 p-2 rounded bg-red-500/10 border border-red-500/30 text-red-300 text-[9.5px] font-semibold active:scale-95`,
                                                            children: [
                                                                (0, L.jsx)(T, {
                                                                    className: `w-3 h-3 text-red-400`
                                                                }),
                                                                ` Berserk Swarm`
                                                            ]
                                                        })
                                                    ]
                                                })
                                            ]
                                        })
                                    ]
                                })
                            ]
                        }, `drones`),
                        c === `aliens` && (0, L.jsxs)(m.div, {
                            initial: {
                                opacity: 0,
                                y: 4
                            },
                            animate: {
                                opacity: 1,
                                y: 0
                            },
                            exit: {
                                opacity: 0,
                                y: -4
                            },
                            className: `flex flex-col gap-3.5`,
                            children: [
                                (0, L.jsxs)(`div`, {
                                    className: `bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-3 backdrop-blur-md`,
                                    children: [
                                        (0, L.jsxs)(`span`, {
                                            className: `text-[11px] font-bold tracking-wider text-cyan-400 uppercase flex items-center gap-1.5`,
                                            children: [
                                                (0, L.jsx)(he, {
                                                    className: `w-3.5 h-3.5 text-cyan-400`
                                                }),
                                                ` Procedural Alien Outpost Compounds`
                                            ]
                                        }),
                                        (0, L.jsx)(`p`, {
                                            className: `text-[10px] text-muted-foreground`,
                                            children: `Spawns complete research outposts with glowing obelisk beacons, hovering crystal cores, cyber metal barrier perimeters, watchtowers, and patrolling alien sentries.`
                                        }),
                                        (0, L.jsxs)(`div`, {
                                            className: `grid grid-cols-2 gap-2`,
                                            children: [
                                                (0, L.jsxs)(`button`, {
                                                    onClick: ()=>V({
                                                            structures: [
                                                                {
                                                                    action: `Place`,
                                                                    structure_type: `Alien Outpost Alpha`,
                                                                    position: [
                                                                        H[0] + 12,
                                                                        H[1],
                                                                        H[2] + 12
                                                                    ],
                                                                    rotation_yaw: 0
                                                                }
                                                            ]
                                                        }),
                                                    className: `flex items-center justify-center gap-1.5 p-2.5 rounded-lg bg-cyan-500/15 border border-cyan-500/40 hover:bg-cyan-500/25 text-cyan-200 font-bold transition-all active:scale-95 text-xs`,
                                                    children: [
                                                        (0, L.jsx)(he, {
                                                            className: `w-4 h-4 text-cyan-400`
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            children: `Establish Outpost Alpha`
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsxs)(`button`, {
                                                    onClick: ()=>V({
                                                            structures: [
                                                                {
                                                                    action: `Place`,
                                                                    structure_type: `Ancient Ruin Site`,
                                                                    position: [
                                                                        H[0] - 14,
                                                                        H[1],
                                                                        H[2] - 14
                                                                    ],
                                                                    rotation_yaw: 45
                                                                }
                                                            ]
                                                        }),
                                                    className: `flex items-center justify-center gap-1.5 p-2.5 rounded-lg bg-purple-500/15 border border-purple-500/40 hover:bg-purple-500/25 text-purple-200 font-bold transition-all active:scale-95 text-xs`,
                                                    children: [
                                                        (0, L.jsx)(ie, {
                                                            className: `w-4 h-4 text-purple-400`
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            children: `Spawn Ruin Site`
                                                        })
                                                    ]
                                                })
                                            ]
                                        })
                                    ]
                                }),
                                (0, L.jsxs)(`div`, {
                                    className: `bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-2.5 backdrop-blur-md`,
                                    children: [
                                        (0, L.jsxs)(`span`, {
                                            className: `text-[11px] font-bold tracking-wider text-emerald-400 uppercase flex items-center gap-1.5`,
                                            children: [
                                                (0, L.jsx)(w, {
                                                    className: `w-3.5 h-3.5 text-emerald-400`
                                                }),
                                                ` NPC Dialogue & Quest Injector`
                                            ]
                                        }),
                                        (0, L.jsx)(`p`, {
                                            className: `text-[10px] text-muted-foreground`,
                                            children: `Commands an Alien NPC to sprint to the player, initiate conversational dialogue, and inject a custom directive into the in-game quest HUD.`
                                        }),
                                        (0, L.jsxs)(`div`, {
                                            className: `flex flex-col gap-2 text-[10px]`,
                                            children: [
                                                (0, L.jsxs)(`div`, {
                                                    children: [
                                                        (0, L.jsx)(`label`, {
                                                            className: `text-muted-foreground block mb-0.5`,
                                                            children: `Speaker Name:`
                                                        }),
                                                        (0, L.jsx)(`input`, {
                                                            type: `text`,
                                                            value: R,
                                                            onChange: (e)=>z(e.target.value),
                                                            className: `w-full bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-white text-xs`
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsxs)(`div`, {
                                                    children: [
                                                        (0, L.jsx)(`label`, {
                                                            className: `text-muted-foreground block mb-0.5`,
                                                            children: `Spoken Dialogue Text:`
                                                        }),
                                                        (0, L.jsx)(`textarea`, {
                                                            rows: 2,
                                                            value: B,
                                                            onChange: (e)=>dt(e.target.value),
                                                            className: `w-full bg-white/5 border border-white/10 rounded-lg p-2 text-white text-xs resize-none`
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsxs)(`div`, {
                                                    className: `grid grid-cols-2 gap-2`,
                                                    children: [
                                                        (0, L.jsxs)(`div`, {
                                                            children: [
                                                                (0, L.jsx)(`label`, {
                                                                    className: `text-muted-foreground block mb-0.5`,
                                                                    children: `Quest Title:`
                                                                }),
                                                                (0, L.jsx)(`input`, {
                                                                    type: `text`,
                                                                    value: ft,
                                                                    onChange: (e)=>pt(e.target.value),
                                                                    className: `w-full bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-white text-xs`
                                                                })
                                                            ]
                                                        }),
                                                        (0, L.jsxs)(`div`, {
                                                            children: [
                                                                (0, L.jsx)(`label`, {
                                                                    className: `text-muted-foreground block mb-0.5`,
                                                                    children: `Required Count:`
                                                                }),
                                                                (0, L.jsx)(`input`, {
                                                                    type: `number`,
                                                                    min: `1`,
                                                                    max: `20`,
                                                                    value: gt,
                                                                    onChange: (e)=>_t(parseInt(e.target.value) || 1),
                                                                    className: `w-full bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-white text-xs`
                                                                })
                                                            ]
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsxs)(`div`, {
                                                    children: [
                                                        (0, L.jsx)(`label`, {
                                                            className: `text-muted-foreground block mb-0.5`,
                                                            children: `Quest Objective:`
                                                        }),
                                                        (0, L.jsx)(`input`, {
                                                            type: `text`,
                                                            value: mt,
                                                            onChange: (e)=>ht(e.target.value),
                                                            className: `w-full bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-white text-xs`
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsxs)(`button`, {
                                                    onClick: ()=>V({
                                                            creatures: [
                                                                {
                                                                    action: `ApproachPlayer`,
                                                                    npc_name: R,
                                                                    creature_type: `Alien`,
                                                                    dialogue_text: B,
                                                                    custom_quest: {
                                                                        title: ft,
                                                                        description: mt,
                                                                        objective_count: gt,
                                                                        npc_name: R
                                                                    }
                                                                }
                                                            ]
                                                        }),
                                                    className: `mt-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-500 text-white font-bold hover:brightness-110 transition-all cursor-pointer active:scale-95 shadow-[0_0_12px_rgba(0,255,180,0.3)] text-xs`,
                                                    children: [
                                                        (0, L.jsx)(se, {
                                                            className: `w-4 h-4 text-white`
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            children: `Dispatch Alien Elder Quest`
                                                        })
                                                    ]
                                                })
                                            ]
                                        })
                                    ]
                                })
                            ]
                        }, `aliens`),
                        c === `celestial` && (0, L.jsxs)(m.div, {
                            initial: {
                                opacity: 0,
                                y: 4
                            },
                            animate: {
                                opacity: 1,
                                y: 0
                            },
                            exit: {
                                opacity: 0,
                                y: -4
                            },
                            className: `flex flex-col gap-3.5`,
                            children: [
                                (0, L.jsxs)(`div`, {
                                    className: `bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-3 backdrop-blur-md`,
                                    children: [
                                        (0, L.jsxs)(`span`, {
                                            className: `text-[11px] font-bold tracking-wider text-red-400 uppercase flex items-center gap-1.5`,
                                            children: [
                                                (0, L.jsx)(T, {
                                                    className: `w-3.5 h-3.5 text-red-400`
                                                }),
                                                ` Doomed Planet Consumption Cataclysm`
                                            ]
                                        }),
                                        (0, L.jsx)(`p`, {
                                            className: `text-[10px] text-muted-foreground`,
                                            children: `Triggers inward gravitational spiral, tidal spaghettification stretching, ring disruption, relativistic plasma jet beams, and relativistic accretion flaring.`
                                        }),
                                        (0, L.jsxs)(`div`, {
                                            className: `grid grid-cols-2 gap-2`,
                                            children: [
                                                (0, L.jsxs)(`button`, {
                                                    onClick: ()=>V({
                                                            celestial: {
                                                                trigger_planet_consumption: !0
                                                            }
                                                        }),
                                                    className: `flex items-center justify-center gap-1.5 py-2.5 px-2.5 rounded-lg bg-gradient-to-r from-red-950 to-amber-950 border border-red-500/40 text-red-300 font-bold hover:border-red-400 hover:text-white transition-all cursor-pointer active:scale-95 shadow-[0_0_12px_rgba(255,0,0,0.2)] text-xs`,
                                                    children: [
                                                        (0, L.jsx)(T, {
                                                            className: `w-3.5 h-3.5 text-red-500 animate-bounce`
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            children: `Trigger Destruction`
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsxs)(`button`, {
                                                    onClick: ()=>V({
                                                            celestial: {
                                                                trigger_planet_consumption: !1
                                                            }
                                                        }),
                                                    className: `flex items-center justify-center gap-1.5 py-2.5 px-2.5 rounded-lg bg-white/5 border border-cyan-500/30 text-cyan-300 font-medium hover:border-cyan-400 hover:text-white transition-all cursor-pointer active:scale-95 text-xs`,
                                                    children: [
                                                        (0, L.jsx)(x, {
                                                            className: `w-3.5 h-3.5 text-cyan-400`
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            children: `Restore Planet`
                                                        })
                                                    ]
                                                })
                                            ]
                                        }),
                                        (0, L.jsxs)(`div`, {
                                            className: `flex flex-col gap-1 text-[10px] mt-1`,
                                            children: [
                                                (0, L.jsxs)(`div`, {
                                                    className: `flex justify-between items-center text-muted-foreground`,
                                                    children: [
                                                        (0, L.jsxs)(`span`, {
                                                            className: `flex items-center gap-1`,
                                                            children: [
                                                                (0, L.jsx)(M, {
                                                                    className: `w-3 h-3 text-purple-400`
                                                                }),
                                                                ` Singularity Gravitational Pull`
                                                            ]
                                                        }),
                                                        (0, L.jsxs)(`span`, {
                                                            className: `font-bold text-white`,
                                                            children: [
                                                                E.toFixed(1),
                                                                `× Pull`
                                                            ]
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsx)(`input`, {
                                                    type: `range`,
                                                    min: `0.5`,
                                                    max: `4.0`,
                                                    step: `0.1`,
                                                    value: E,
                                                    onChange: (e)=>{
                                                        let t = parseFloat(e.target.value);
                                                        te(t), V({
                                                            celestial: {
                                                                black_hole_strength: t
                                                            }
                                                        });
                                                    },
                                                    className: `accent-purple-400 cursor-pointer h-1.5 bg-white/10 rounded-lg appearance-none`
                                                })
                                            ]
                                        })
                                    ]
                                }),
                                (0, L.jsxs)(`div`, {
                                    className: `bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-3 backdrop-blur-md`,
                                    children: [
                                        (0, L.jsxs)(`span`, {
                                            className: `text-[11px] font-bold tracking-wider text-accent uppercase flex items-center gap-1.5`,
                                            children: [
                                                (0, L.jsx)(Ze, {
                                                    className: `w-3.5 h-3.5 text-accent`
                                                }),
                                                ` Night Super-Jump & Float Physics`
                                            ]
                                        }),
                                        (0, L.jsxs)(`div`, {
                                            className: `flex flex-col gap-1 text-[10px]`,
                                            children: [
                                                (0, L.jsxs)(`div`, {
                                                    className: `flex justify-between items-center text-muted-foreground`,
                                                    children: [
                                                        (0, L.jsxs)(`span`, {
                                                            className: `flex items-center gap-1`,
                                                            children: [
                                                                (0, L.jsx)(S, {
                                                                    className: `w-3 h-3 text-cyan-400`
                                                                }),
                                                                ` Night Jump Multiplier`
                                                            ]
                                                        }),
                                                        (0, L.jsxs)(`span`, {
                                                            className: `font-bold text-white`,
                                                            children: [
                                                                u.toFixed(1),
                                                                `×`
                                                            ]
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsx)(`input`, {
                                                    type: `range`,
                                                    min: `0.5`,
                                                    max: `5.0`,
                                                    step: `0.1`,
                                                    value: u,
                                                    onChange: (e)=>{
                                                        let t = parseFloat(e.target.value);
                                                        d(t), V({
                                                            gravity: {
                                                                night_jump_multiplier: t
                                                            }
                                                        });
                                                    },
                                                    className: `accent-accent cursor-pointer h-1.5 bg-white/10 rounded-lg appearance-none`
                                                })
                                            ]
                                        }),
                                        (0, L.jsxs)(`div`, {
                                            className: `flex flex-col gap-1 text-[10px]`,
                                            children: [
                                                (0, L.jsxs)(`div`, {
                                                    className: `flex justify-between items-center text-muted-foreground`,
                                                    children: [
                                                        (0, L.jsxs)(`span`, {
                                                            className: `flex items-center gap-1`,
                                                            children: [
                                                                (0, L.jsx)(M, {
                                                                    className: `w-3 h-3 text-amber-400`
                                                                }),
                                                                ` Ascent Float Factor`
                                                            ]
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            className: `font-bold text-white`,
                                                            children: f.toFixed(2)
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsx)(`input`, {
                                                    type: `range`,
                                                    min: `0.0`,
                                                    max: `1.0`,
                                                    step: `0.05`,
                                                    value: f,
                                                    onChange: (e)=>{
                                                        let t = parseFloat(e.target.value);
                                                        h(t), V({
                                                            gravity: {
                                                                ascent_float_factor: t
                                                            }
                                                        });
                                                    },
                                                    className: `accent-amber-400 cursor-pointer h-1.5 bg-white/10 rounded-lg appearance-none`
                                                })
                                            ]
                                        }),
                                        (0, L.jsxs)(`div`, {
                                            className: `flex flex-col gap-1 text-[10px]`,
                                            children: [
                                                (0, L.jsxs)(`div`, {
                                                    className: `flex justify-between items-center text-muted-foreground`,
                                                    children: [
                                                        (0, L.jsxs)(`span`, {
                                                            className: `flex items-center gap-1`,
                                                            children: [
                                                                (0, L.jsx)(re, {
                                                                    className: `w-3 h-3 text-emerald-400`
                                                                }),
                                                                ` Descent Float Factor (Lunar Landing)`
                                                            ]
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            className: `font-bold text-white`,
                                                            children: g.toFixed(2)
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsx)(`input`, {
                                                    type: `range`,
                                                    min: `0.0`,
                                                    max: `1.0`,
                                                    step: `0.05`,
                                                    value: g,
                                                    onChange: (e)=>{
                                                        let t = parseFloat(e.target.value);
                                                        _(t), V({
                                                            gravity: {
                                                                descent_float_factor: t
                                                            }
                                                        });
                                                    },
                                                    className: `accent-emerald-400 cursor-pointer h-1.5 bg-white/10 rounded-lg appearance-none`
                                                })
                                            ]
                                        }),
                                        (0, L.jsxs)(`div`, {
                                            className: `flex flex-col gap-1 text-[10px]`,
                                            children: [
                                                (0, L.jsxs)(`div`, {
                                                    className: `flex justify-between items-center text-muted-foreground`,
                                                    children: [
                                                        (0, L.jsxs)(`span`, {
                                                            className: `flex items-center gap-1`,
                                                            children: [
                                                                (0, L.jsx)(Ve, {
                                                                    className: `w-3 h-3 text-yellow-400`
                                                                }),
                                                                ` Day Orbit Speed`
                                                            ]
                                                        }),
                                                        (0, L.jsxs)(`span`, {
                                                            className: `font-bold text-white`,
                                                            children: [
                                                                (v * 100).toFixed(1),
                                                                `%`
                                                            ]
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsx)(`input`, {
                                                    type: `range`,
                                                    min: `0.005`,
                                                    max: `0.1`,
                                                    step: `0.005`,
                                                    value: v,
                                                    onChange: (e)=>{
                                                        let t = parseFloat(e.target.value);
                                                        ee(t), V({
                                                            celestial: {
                                                                day_speed: t
                                                            }
                                                        });
                                                    },
                                                    className: `accent-yellow-400 cursor-pointer h-1.5 bg-white/10 rounded-lg appearance-none`
                                                })
                                            ]
                                        })
                                    ]
                                }),
                                (0, L.jsxs)(`div`, {
                                    className: `bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-3 backdrop-blur-md`,
                                    children: [
                                        (0, L.jsxs)(`span`, {
                                            className: `text-[11px] font-bold tracking-wider text-cyan-400 uppercase flex items-center gap-1.5`,
                                            children: [
                                                (0, L.jsx)(xe, {
                                                    className: `w-3.5 h-3.5 text-cyan-400`
                                                }),
                                                ` Weather & Atmospheric Dynamics`
                                            ]
                                        }),
                                        (0, L.jsxs)(`div`, {
                                            className: `flex flex-col gap-1 text-[10px]`,
                                            children: [
                                                (0, L.jsxs)(`div`, {
                                                    className: `flex justify-between items-center text-muted-foreground`,
                                                    children: [
                                                        (0, L.jsxs)(`span`, {
                                                            className: `flex items-center gap-1`,
                                                            children: [
                                                                (0, L.jsx)(xe, {
                                                                    className: `w-3 h-3 text-cyan-300`
                                                                }),
                                                                ` Fog Density`
                                                            ]
                                                        }),
                                                        (0, L.jsxs)(`span`, {
                                                            className: `font-bold text-white`,
                                                            children: [
                                                                (ne * 100).toFixed(0),
                                                                `%`
                                                            ]
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsx)(`input`, {
                                                    type: `range`,
                                                    min: `0.0`,
                                                    max: `1.0`,
                                                    step: `0.05`,
                                                    value: ne,
                                                    onChange: (e)=>{
                                                        let t = parseFloat(e.target.value);
                                                        O(t), V({
                                                            weather: {
                                                                fog_density: t
                                                            }
                                                        });
                                                    },
                                                    className: `accent-cyan-400 cursor-pointer h-1.5 bg-white/10 rounded-lg appearance-none`
                                                })
                                            ]
                                        }),
                                        (0, L.jsxs)(`div`, {
                                            className: `flex flex-col gap-1 text-[10px]`,
                                            children: [
                                                (0, L.jsxs)(`div`, {
                                                    className: `flex justify-between items-center text-muted-foreground`,
                                                    children: [
                                                        (0, L.jsxs)(`span`, {
                                                            className: `flex items-center gap-1`,
                                                            children: [
                                                                (0, L.jsx)(qe, {
                                                                    className: `w-3 h-3 text-blue-400`
                                                                }),
                                                                ` Storm & Thunder Rumble`
                                                            ]
                                                        }),
                                                        (0, L.jsxs)(`span`, {
                                                            className: `font-bold text-white`,
                                                            children: [
                                                                (oe * 100).toFixed(0),
                                                                `%`
                                                            ]
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsx)(`input`, {
                                                    type: `range`,
                                                    min: `0.0`,
                                                    max: `1.0`,
                                                    step: `0.05`,
                                                    value: oe,
                                                    onChange: (e)=>{
                                                        let t = parseFloat(e.target.value);
                                                        k(t), V({
                                                            weather: {
                                                                storm_intensity: t
                                                            }
                                                        });
                                                    },
                                                    className: `accent-blue-400 cursor-pointer h-1.5 bg-white/10 rounded-lg appearance-none`
                                                })
                                            ]
                                        }),
                                        (0, L.jsxs)(`div`, {
                                            className: `grid grid-cols-4 gap-1.5 mt-1`,
                                            children: [
                                                (0, L.jsxs)(`button`, {
                                                    onClick: ()=>{
                                                        O(0), k(0), V({
                                                            weather: {
                                                                weather_kind: `Clear`,
                                                                fog_density: 0,
                                                                storm_intensity: 0,
                                                                wind: [
                                                                    0,
                                                                    0,
                                                                    1
                                                                ]
                                                            }
                                                        });
                                                    },
                                                    className: `flex items-center justify-center gap-1 p-2 rounded bg-white/5 border border-white/10 hover:bg-white/10 text-[9px] font-bold text-amber-300 transition-all active:scale-95`,
                                                    children: [
                                                        (0, L.jsx)(Ve, {
                                                            className: `w-3 h-3 text-amber-400`
                                                        }),
                                                        ` Clear`
                                                    ]
                                                }),
                                                (0, L.jsxs)(`button`, {
                                                    onClick: ()=>{
                                                        O(.25), k(.1), V({
                                                            weather: {
                                                                weather_kind: `Cloudy`,
                                                                fog_density: .25,
                                                                storm_intensity: .1,
                                                                wind: [
                                                                    .2,
                                                                    0,
                                                                    4
                                                                ]
                                                            }
                                                        });
                                                    },
                                                    className: `flex items-center justify-center gap-1 p-2 rounded bg-white/5 border border-white/10 hover:bg-white/10 text-[9px] font-bold text-slate-300 transition-all active:scale-95`,
                                                    children: [
                                                        (0, L.jsx)(xe, {
                                                            className: `w-3 h-3 text-slate-300`
                                                        }),
                                                        ` Cloudy`
                                                    ]
                                                }),
                                                (0, L.jsxs)(`button`, {
                                                    onClick: ()=>{
                                                        O(.35), k(.5), V({
                                                            weather: {
                                                                weather_kind: `Rain`,
                                                                fog_density: .35,
                                                                storm_intensity: .5,
                                                                wind: [
                                                                    .5,
                                                                    .2,
                                                                    8
                                                                ]
                                                            }
                                                        });
                                                    },
                                                    className: `flex items-center justify-center gap-1 p-2 rounded bg-white/5 border border-white/10 hover:bg-white/10 text-[9px] font-bold text-blue-300 transition-all active:scale-95`,
                                                    children: [
                                                        (0, L.jsx)(qe, {
                                                            className: `w-3 h-3 text-blue-400`
                                                        }),
                                                        ` Rain`
                                                    ]
                                                }),
                                                (0, L.jsxs)(`button`, {
                                                    onClick: ()=>{
                                                        O(.5), k(1), V({
                                                            weather: {
                                                                weather_kind: `Storm`,
                                                                fog_density: .5,
                                                                storm_intensity: 1,
                                                                wind: [
                                                                    1,
                                                                    .2,
                                                                    25
                                                                ]
                                                            }
                                                        });
                                                    },
                                                    className: `flex items-center justify-center gap-1 p-2 rounded bg-white/5 border border-white/10 hover:bg-white/10 text-[9px] font-bold text-indigo-300 transition-all active:scale-95`,
                                                    children: [
                                                        (0, L.jsx)(M, {
                                                            className: `w-3 h-3 text-indigo-400`
                                                        }),
                                                        ` Storm`
                                                    ]
                                                }),
                                                (0, L.jsxs)(`button`, {
                                                    onClick: ()=>{
                                                        O(.4), k(.4), V({
                                                            weather: {
                                                                weather_kind: `Snow`,
                                                                fog_density: .4,
                                                                storm_intensity: .4,
                                                                wind: [
                                                                    .4,
                                                                    .1,
                                                                    5
                                                                ]
                                                            }
                                                        });
                                                    },
                                                    className: `flex items-center justify-center gap-1 p-2 rounded bg-white/5 border border-white/10 hover:bg-white/10 text-[9px] font-bold text-cyan-200 transition-all active:scale-95`,
                                                    children: [
                                                        (0, L.jsx)(me, {
                                                            className: `w-3 h-3 text-cyan-300`
                                                        }),
                                                        ` Snow`
                                                    ]
                                                }),
                                                (0, L.jsxs)(`button`, {
                                                    onClick: ()=>{
                                                        O(.75), k(.9), V({
                                                            weather: {
                                                                weather_kind: `Snow`,
                                                                fog_density: .75,
                                                                storm_intensity: .9,
                                                                wind: [
                                                                    1.2,
                                                                    .4,
                                                                    28
                                                                ]
                                                            }
                                                        });
                                                    },
                                                    className: `flex items-center justify-center gap-1 p-2 rounded bg-white/5 border border-white/10 hover:bg-white/10 text-[9px] font-bold text-cyan-400 transition-all active:scale-95`,
                                                    children: [
                                                        (0, L.jsx)(Ae, {
                                                            className: `w-3 h-3 text-cyan-400`
                                                        }),
                                                        ` Blizzard`
                                                    ]
                                                }),
                                                (0, L.jsxs)(`button`, {
                                                    onClick: ()=>{
                                                        O(.6), k(.7), V({
                                                            weather: {
                                                                weather_kind: `VolcanicAsh`,
                                                                fog_density: .6,
                                                                storm_intensity: .7,
                                                                wind: [
                                                                    .8,
                                                                    .1,
                                                                    12
                                                                ]
                                                            }
                                                        });
                                                    },
                                                    className: `flex items-center justify-center gap-1 p-2 rounded bg-orange-950/40 border border-orange-500/30 hover:bg-orange-950/60 text-[9px] font-bold text-orange-300 transition-all active:scale-95`,
                                                    children: [
                                                        (0, L.jsx)(T, {
                                                            className: `w-3 h-3 text-orange-400`
                                                        }),
                                                        ` Volcanic Ash`
                                                    ]
                                                }),
                                                (0, L.jsxs)(`button`, {
                                                    onClick: ()=>{
                                                        O(.45), k(.85), V({
                                                            weather: {
                                                                weather_kind: `GravityStorm`,
                                                                fog_density: .45,
                                                                storm_intensity: .85,
                                                                wind: [
                                                                    .5,
                                                                    1,
                                                                    18
                                                                ]
                                                            }
                                                        });
                                                    },
                                                    className: `flex items-center justify-center gap-1 p-2 rounded bg-purple-950/40 border border-purple-500/30 hover:bg-purple-950/60 text-[9px] font-bold text-purple-300 transition-all active:scale-95`,
                                                    children: [
                                                        (0, L.jsx)(A, {
                                                            className: `w-3 h-3 text-purple-400`
                                                        }),
                                                        ` Gravity Storm`
                                                    ]
                                                })
                                            ]
                                        })
                                    ]
                                })
                            ]
                        }, `celestial`),
                        c === `build` && (0, L.jsx)(m.div, {
                            initial: {
                                opacity: 0,
                                y: 4
                            },
                            animate: {
                                opacity: 1,
                                y: 0
                            },
                            exit: {
                                opacity: 0,
                                y: -4
                            },
                            className: `flex flex-col gap-3.5`,
                            children: (0, L.jsxs)(`div`, {
                                className: `bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-3 backdrop-blur-md`,
                                children: [
                                    (0, L.jsxs)(`span`, {
                                        className: `text-[11px] font-bold tracking-wider text-purple-400 uppercase flex items-center gap-1.5`,
                                        children: [
                                            (0, L.jsx)(he, {
                                                className: `w-3.5 h-3.5 text-purple-400`
                                            }),
                                            ` Modular Building & Procedural Walls`
                                        ]
                                    }),
                                    (0, L.jsx)(`div`, {
                                        className: `grid grid-cols-3 gap-1.5 text-[9.5px]`,
                                        children: [
                                            {
                                                name: `Cyber Metal Wall`,
                                                type: `CyberMetalWall`
                                            },
                                            {
                                                name: `Granite Fortress`,
                                                type: `GraniteFortressWall`
                                            },
                                            {
                                                name: `Palisade Fence`,
                                                type: `PalisadeFence`
                                            },
                                            {
                                                name: `Lookout Tower`,
                                                type: `Watchtower`
                                            },
                                            {
                                                name: `Staircase`,
                                                type: `Staircase`
                                            },
                                            {
                                                name: `Wooden Bridge`,
                                                type: `WoodenBridge`
                                            }
                                        ].map((e)=>(0, L.jsxs)(`button`, {
                                                onClick: ()=>V({
                                                        structures: [
                                                            {
                                                                action: `Place`,
                                                                structure_type: e.type,
                                                                position: [
                                                                    H[0] + 3,
                                                                    H[1],
                                                                    H[2] + 3
                                                                ],
                                                                rotation_yaw: 0
                                                            }
                                                        ]
                                                    }),
                                                className: `p-2 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 text-white font-medium transition-all active:scale-95 truncate text-center`,
                                                children: [
                                                    `+ `,
                                                    e.name
                                                ]
                                            }, e.type))
                                    }),
                                    (0, L.jsxs)(`button`, {
                                        onClick: ()=>V({
                                                structures: [
                                                    {
                                                        action: `BuildWall`,
                                                        style: `CyberMetal`,
                                                        start: [
                                                            H[0] - 12,
                                                            H[1],
                                                            H[2] - 12
                                                        ],
                                                        end: [
                                                            H[0] + 12,
                                                            H[1],
                                                            H[2] - 12
                                                        ]
                                                    },
                                                    {
                                                        action: `BuildWall`,
                                                        style: `CyberMetal`,
                                                        start: [
                                                            H[0] + 12,
                                                            H[1],
                                                            H[2] - 12
                                                        ],
                                                        end: [
                                                            H[0] + 12,
                                                            H[1],
                                                            H[2] + 12
                                                        ]
                                                    }
                                                ]
                                            }),
                                        className: `flex items-center justify-center gap-1.5 p-2 rounded-lg bg-purple-500/15 border border-purple-500/30 hover:bg-purple-500/25 text-purple-200 font-bold transition-all active:scale-95 text-xs`,
                                        children: [
                                            (0, L.jsx)(he, {
                                                className: `w-3.5 h-3.5 text-purple-400`
                                            }),
                                            (0, L.jsx)(`span`, {
                                                children: `Build Cyber Perimeter Walls`
                                            })
                                        ]
                                    }),
                                    (0, L.jsxs)(`div`, {
                                        className: `bg-red-500/10 border border-red-500/20 rounded-lg p-2.5 flex flex-col gap-2 mt-1`,
                                        children: [
                                            (0, L.jsxs)(`div`, {
                                                className: `flex justify-between items-center text-[10px]`,
                                                children: [
                                                    (0, L.jsxs)(`span`, {
                                                        className: `text-red-300 font-bold flex items-center gap-1`,
                                                        children: [
                                                            (0, L.jsx)(Ye, {
                                                                className: `w-3 h-3 text-red-400`
                                                            }),
                                                            ` Demolition Radius`
                                                        ]
                                                    }),
                                                    (0, L.jsxs)(`span`, {
                                                        className: `text-white font-bold`,
                                                        children: [
                                                            Et,
                                                            `m`
                                                        ]
                                                    })
                                                ]
                                            }),
                                            (0, L.jsx)(`input`, {
                                                type: `range`,
                                                min: `10`,
                                                max: `100`,
                                                step: `5`,
                                                value: Et,
                                                onChange: (e)=>Dt(parseFloat(e.target.value)),
                                                className: `accent-red-500 h-1 bg-white/10 rounded`
                                            }),
                                            (0, L.jsxs)(`button`, {
                                                onClick: ()=>V({
                                                        structures: [
                                                            {
                                                                action: `Demolish`,
                                                                center: H,
                                                                radius: Et
                                                            }
                                                        ]
                                                    }),
                                                className: `flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded bg-red-600/30 hover:bg-red-600/50 border border-red-500/40 text-red-200 font-bold text-xs active:scale-95`,
                                                children: [
                                                    (0, L.jsx)(Ye, {
                                                        className: `w-3.5 h-3.5 text-red-400`
                                                    }),
                                                    (0, L.jsxs)(`span`, {
                                                        children: [
                                                            `Demolish Nearby Structures (`,
                                                            Et,
                                                            `m)`
                                                        ]
                                                    })
                                                ]
                                            })
                                        ]
                                    })
                                ]
                            })
                        }, `build`),
                        c === `comms` && (0, L.jsxs)(m.div, {
                            initial: {
                                opacity: 0,
                                y: 4
                            },
                            animate: {
                                opacity: 1,
                                y: 0
                            },
                            exit: {
                                opacity: 0,
                                y: -4
                            },
                            className: `flex flex-col gap-3.5`,
                            children: [
                                (0, L.jsxs)(`div`, {
                                    className: `bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-2.5 backdrop-blur-md`,
                                    children: [
                                        (0, L.jsxs)(`div`, {
                                            className: `flex items-center justify-between`,
                                            children: [
                                                (0, L.jsxs)(`span`, {
                                                    className: `text-[11px] font-bold tracking-wider text-accent uppercase flex items-center gap-1.5`,
                                                    children: [
                                                        (0, L.jsx)(Ne, {
                                                            className: `w-3.5 h-3.5 text-accent`
                                                        }),
                                                        ` In-Game Tactical Comm Terminal`
                                                    ]
                                                }),
                                                (0, L.jsx)(`span`, {
                                                    className: `text-[9px] text-muted-foreground`,
                                                    children: `Syncs with in-game terminal`
                                                })
                                            ]
                                        }),
                                        (0, L.jsx)(`div`, {
                                            className: `bg-black/50 border border-white/5 rounded-lg p-2.5 h-44 overflow-y-auto flex flex-col gap-2 text-[10px]`,
                                            children: n.map((e)=>(0, L.jsxs)(`div`, {
                                                    className: `flex flex-col gap-0.5 p-2 rounded-lg ${e.sender === `Player` ? `bg-cyan-500/10 border border-cyan-500/20 text-cyan-200 self-end max-w-[85%]` : e.sender === `TempestAI` ? `bg-indigo-500/15 border border-indigo-500/30 text-indigo-200 self-start max-w-[90%]` : `bg-white/5 border border-white/5 text-muted-foreground`}`,
                                                    children: [
                                                        (0, L.jsxs)(`div`, {
                                                            className: `flex items-center justify-between gap-2 text-[8px] font-bold`,
                                                            children: [
                                                                (0, L.jsx)(`span`, {
                                                                    className: e.sender === `Player` ? `text-cyan-400` : e.sender === `TempestAI` ? `text-amber-400` : `text-slate-400`,
                                                                    children: e.sender === `Player` ? `🧑 PLAYER` : e.sender === `TempestAI` ? `🤖 TEMPEST AI` : `⚙️ SYSTEM`
                                                                }),
                                                                (0, L.jsx)(`span`, {
                                                                    className: `text-white/40`,
                                                                    children: e.timestamp
                                                                })
                                                            ]
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            className: `text-[9.5px] leading-relaxed break-words`,
                                                            children: e.text
                                                        })
                                                    ]
                                                }, e.id))
                                        }),
                                        (0, L.jsxs)(`div`, {
                                            className: `flex gap-2`,
                                            children: [
                                                (0, L.jsx)(`input`, {
                                                    type: `text`,
                                                    value: vt,
                                                    onChange: (e)=>yt(e.target.value),
                                                    onKeyDown: (e)=>{
                                                        e.key === `Enter` && Ot(vt);
                                                    },
                                                    placeholder: `Send broadcast message to in-game Comm Terminal...`,
                                                    className: `flex-1 bg-white/5 border border-white/10 rounded-lg px-2.5 py-1.5 text-white placeholder:text-muted-foreground text-xs`
                                                }),
                                                (0, L.jsxs)(`button`, {
                                                    onClick: ()=>Ot(vt),
                                                    className: `flex items-center gap-1 px-3 py-1.5 rounded-lg bg-accent text-accent-foreground font-bold hover:brightness-110 transition-all text-xs`,
                                                    children: [
                                                        (0, L.jsx)($e, {
                                                            className: `w-3.5 h-3.5`
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            children: `Send`
                                                        })
                                                    ]
                                                })
                                            ]
                                        })
                                    ]
                                }),
                                (0, L.jsxs)(`div`, {
                                    className: `bg-black/30 border border-white/10 rounded-xl p-3.5 flex flex-col gap-2.5 backdrop-blur-md`,
                                    children: [
                                        (0, L.jsxs)(`span`, {
                                            className: `text-[11px] font-bold tracking-wider text-purple-400 uppercase flex items-center gap-1.5`,
                                            children: [
                                                (0, L.jsx)(A, {
                                                    className: `w-3.5 h-3.5 text-purple-400`
                                                }),
                                                ` Natural Language AI World Mutator`
                                            ]
                                        }),
                                        (0, L.jsx)(`p`, {
                                            className: `text-[10px] text-muted-foreground`,
                                            children: `Prompt Tempest AI to synthesize dynamic multi-stage WorldSpecs using neural reasoning.`
                                        }),
                                        (0, L.jsxs)(`div`, {
                                            className: `flex flex-col gap-2`,
                                            children: [
                                                (0, L.jsx)(`textarea`, {
                                                    rows: 2,
                                                    value: bt,
                                                    onChange: (e)=>xt(e.target.value),
                                                    placeholder: `e.g. 'Spawn an alien research outpost on the hill, trigger a tempest storm, and dispatch 4 robot defenders to escort me on a relic recovery quest.'`,
                                                    className: `w-full bg-white/5 border border-white/10 rounded-lg p-2 text-white text-xs resize-none placeholder:text-muted-foreground`
                                                }),
                                                (0, L.jsxs)(`button`, {
                                                    onClick: ()=>{
                                                        bt.trim() && (I(`[ACT AS GAME MASTER]: ${bt.trim()}. Use the game_master_mutate_world tool to execute this dynamic scene.`), xt(``));
                                                    },
                                                    className: `flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold hover:brightness-110 transition-all text-xs active:scale-95 shadow-[0_0_12px_rgba(160,50,255,0.3)]`,
                                                    children: [
                                                        (0, L.jsx)(A, {
                                                            className: `w-3.5 h-3.5 text-white`
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            children: `Generate AI World Scene`
                                                        })
                                                    ]
                                                })
                                            ]
                                        })
                                    ]
                                })
                            ]
                        }, `comms`)
                    ]
                })
            ]
        });
    }
    function Nt() {
        let { safeModeRequest: e, setSafeModeRequest: t } = F();
        return e ? (0, L.jsx)(`div`, {
            className: `fixed inset-0 z-[150] flex items-center justify-center p-6 bg-black/60 backdrop-blur-md`,
            children: (0, L.jsxs)(m.div, {
                initial: {
                    opacity: 0,
                    scale: .95
                },
                animate: {
                    opacity: 1,
                    scale: 1
                },
                exit: {
                    opacity: 0,
                    scale: .95
                },
                className: `w-[850px] max-w-full glass-panel border border-border/80 rounded-2xl shadow-[0_0_50px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col max-h-[85vh]`,
                children: [
                    (0, L.jsx)(`div`, {
                        className: `flex items-center justify-between px-6 py-4 border-b border-border/50 bg-black/40`,
                        children: (0, L.jsxs)(`div`, {
                            className: `flex items-center gap-3 text-amber-400`,
                            children: [
                                (0, L.jsx)(oe, {
                                    className: `drop-shadow-[0_0_8px_rgba(251,191,36,0.3)]`
                                }),
                                (0, L.jsxs)(`div`, {
                                    children: [
                                        (0, L.jsx)(`h3`, {
                                            className: `font-semibold text-sm tracking-wider`,
                                            children: `APPROVAL REQUIRED`
                                        }),
                                        (0, L.jsx)(`p`, {
                                            className: `text-[10px] text-muted-foreground uppercase font-bold tracking-widest mt-0.5`,
                                            children: `Safe Mode Sentinel Gate`
                                        })
                                    ]
                                })
                            ]
                        })
                    }),
                    (0, L.jsxs)(`div`, {
                        className: `flex-1 p-6 overflow-y-auto flex flex-col gap-4 min-h-0`,
                        children: [
                            (0, L.jsxs)(`div`, {
                                className: `bg-white/5 border border-white/5 p-4 rounded-xl`,
                                children: [
                                    (0, L.jsx)(`h4`, {
                                        className: `text-[10px] uppercase font-bold tracking-wider text-muted-foreground mb-1`,
                                        children: `Proposed Rationale`
                                    }),
                                    (0, L.jsx)(`p`, {
                                        className: `text-sm leading-relaxed text-white`,
                                        children: e.rationale
                                    })
                                ]
                            }),
                            (0, L.jsxs)(`div`, {
                                className: `flex-1 flex flex-col gap-1 min-h-0`,
                                children: [
                                    (0, L.jsx)(`h4`, {
                                        className: `text-[10px] uppercase font-bold tracking-wider text-muted-foreground mb-1`,
                                        children: `Code Diff`
                                    }),
                                    (0, L.jsx)(`div`, {
                                        className: `flex-1 bg-black/40 border border-border/50 rounded-xl overflow-auto p-4 max-h-[45vh] font-mono text-xs select-text leading-relaxed`,
                                        children: e.diff ? e.diff.split(`
`).map((e, t)=>{
                                            let n = `text-muted-foreground/80`;
                                            return e.startsWith(`+`) ? n = `text-green-400 bg-green-500/10 px-1.5 rounded-sm block w-full py-0.5` : e.startsWith(`-`) ? n = `text-red-400 bg-red-500/10 px-1.5 rounded-sm block w-full py-0.5` : e.startsWith(`@@`) && (n = `text-accent/80 font-bold block py-1 border-t border-white/5 mt-1`), (0, L.jsx)(`span`, {
                                                className: n,
                                                children: e
                                            }, t);
                                        }) : (0, L.jsx)(`span`, {
                                            className: `italic text-muted-foreground`,
                                            children: `No diff payload provided (Permission Escalation)`
                                        })
                                    })
                                ]
                            })
                        ]
                    }),
                    (0, L.jsxs)(`div`, {
                        className: `flex justify-end items-center gap-4 px-6 py-4 border-t border-border/50 bg-black/40 flex-none`,
                        children: [
                            (0, L.jsxs)(`button`, {
                                onClick: ()=>{
                                    window.sendNexus && window.sendNexus(`SafeModeReject`, {}), t(null);
                                },
                                className: `flex items-center gap-2 px-5 py-2.5 rounded-lg border border-red-500/30 bg-red-500/10 text-red-400 text-xs font-bold uppercase tracking-wider hover:bg-red-500/20 active:translate-y-px transition-all cursor-pointer`,
                                children: [
                                    (0, L.jsx)(Re, {
                                        size: 14
                                    }),
                                    ` Reject`
                                ]
                            }),
                            (0, L.jsxs)(`button`, {
                                onClick: ()=>{
                                    mt(), window.sendNexus && window.sendNexus(`SafeModeApprove`, {}), t(null);
                                },
                                className: `flex items-center gap-2 px-5 py-2.5 rounded-lg bg-accent text-background text-xs font-bold uppercase tracking-wider hover:bg-accent/90 active:translate-y-px transition-all shadow-[0_0_15px_rgba(0,242,255,0.2)] cursor-pointer`,
                                children: [
                                    (0, L.jsx)(De, {
                                        size: 14
                                    }),
                                    ` Approve`
                                ]
                            })
                        ]
                    })
                ]
            })
        }) : null;
    }
    function Pt() {
        let { askUserRequest: e, setAskUserRequest: t } = F(), [n, r] = (0, P.useState)(``);
        if (!e) return null;
        let i = (e)=>{
            if (e && e.preventDefault(), !n.trim()) return;
            mt();
            let i = F.getState();
            i.addMessage({
                id: Date.now().toString(),
                role: `user`,
                content: n
            }), i.setStreaming(!0), i.setActiveTab(`agent`), window.sendNexus && window.sendNexus(`AskUserResponse`, {
                answer: n
            }), t(null), r(``);
        };
        return (0, L.jsx)(`div`, {
            className: `fixed inset-0 z-[150] flex items-center justify-center p-6 bg-black/60 backdrop-blur-md`,
            children: (0, L.jsxs)(m.div, {
                initial: {
                    opacity: 0,
                    scale: .95
                },
                animate: {
                    opacity: 1,
                    scale: 1
                },
                exit: {
                    opacity: 0,
                    scale: .95
                },
                className: `w-[600px] max-w-full glass-panel border border-border/80 rounded-2xl shadow-[0_0_50px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col max-h-[85vh]`,
                children: [
                    (0, L.jsx)(`div`, {
                        className: `flex items-center justify-between px-6 py-4 border-b border-border/50 bg-black/40`,
                        children: (0, L.jsxs)(`div`, {
                            className: `flex items-center gap-3 text-accent`,
                            children: [
                                (0, L.jsx)(te, {
                                    className: `drop-shadow-[0_0_8px_rgba(0,242,255,0.3)]`
                                }),
                                (0, L.jsxs)(`div`, {
                                    children: [
                                        (0, L.jsx)(`h3`, {
                                            className: `font-semibold text-sm tracking-wider`,
                                            children: `AGENT QUESTION`
                                        }),
                                        (0, L.jsx)(`p`, {
                                            className: `text-[10px] text-muted-foreground uppercase font-bold tracking-widest mt-0.5`,
                                            children: `Clarification Required`
                                        })
                                    ]
                                })
                            ]
                        })
                    }),
                    (0, L.jsxs)(`div`, {
                        className: `flex-1 p-6 flex flex-col gap-4`,
                        children: [
                            (0, L.jsx)(`div`, {
                                className: `bg-white/5 border border-white/5 p-4 rounded-xl`,
                                children: (0, L.jsx)(`p`, {
                                    className: `text-sm leading-relaxed text-white whitespace-pre-wrap`,
                                    children: e.question
                                })
                            }),
                            (0, L.jsxs)(`form`, {
                                onSubmit: i,
                                className: `mt-2 relative`,
                                children: [
                                    (0, L.jsx)(`textarea`, {
                                        autoFocus: !0,
                                        value: n,
                                        onChange: (e)=>r(e.target.value),
                                        onKeyDown: (e)=>{
                                            e.key === `Enter` && !e.shiftKey && (e.preventDefault(), i());
                                        },
                                        placeholder: `Type your response here...`,
                                        className: `w-full h-[120px] bg-black/40 border border-border/50 rounded-xl p-4 text-sm resize-none focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/50 text-foreground placeholder:text-muted-foreground transition-all`
                                    }),
                                    (0, L.jsx)(`div`, {
                                        className: `absolute bottom-3 right-3 text-[10px] text-muted-foreground/60 select-none pointer-events-none`,
                                        children: `Press Enter to send, Shift+Enter for newline`
                                    })
                                ]
                            })
                        ]
                    }),
                    (0, L.jsx)(`div`, {
                        className: `flex justify-end items-center px-6 py-4 border-t border-border/50 bg-black/40 flex-none`,
                        children: (0, L.jsxs)(`button`, {
                            onClick: ()=>i(),
                            disabled: !n.trim(),
                            className: `flex items-center gap-2 px-5 py-2.5 rounded-lg bg-accent text-background text-xs font-bold uppercase tracking-wider hover:bg-accent/90 active:translate-y-px transition-all shadow-[0_0_15px_rgba(0,242,255,0.2)] disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none disabled:active:translate-y-0 cursor-pointer`,
                            children: [
                                (0, L.jsx)($e, {
                                    size: 14
                                }),
                                ` Send Response`
                            ]
                        })
                    })
                ]
            })
        });
    }
    function Ft({ reasoning: e, title: t = `Thought Process`, defaultOpen: n = !1 }) {
        let [r, i] = (0, P.useState)(n);
        return (0, L.jsxs)(`div`, {
            className: `text-xs text-muted-foreground border-l-2 border-accent/50 pl-3 py-1`,
            children: [
                (0, L.jsxs)(`div`, {
                    onClick: ()=>i(!r),
                    className: `cursor-pointer font-semibold select-none hover:text-white transition-colors flex items-center gap-2 w-max`,
                    children: [
                        (0, L.jsx)(ee, {
                            size: 14,
                            className: `text-accent`
                        }),
                        (0, L.jsx)(`span`, {
                            children: t
                        }),
                        (0, L.jsx)(m.span, {
                            animate: {
                                rotate: r ? 90 : 0
                            },
                            transition: {
                                duration: .15
                            },
                            className: `text-[10px] opacity-60 inline-block`,
                            children: `▶`
                        })
                    ]
                }),
                (0, L.jsx)(p, {
                    initial: !1,
                    children: r && (0, L.jsx)(m.div, {
                        initial: {
                            height: 0,
                            opacity: 0,
                            marginTop: 0
                        },
                        animate: {
                            height: `auto`,
                            opacity: 1,
                            marginTop: 8
                        },
                        exit: {
                            height: 0,
                            opacity: 0,
                            marginTop: 0
                        },
                        transition: {
                            duration: .2,
                            ease: `easeInOut`
                        },
                        className: `overflow-hidden`,
                        children: (0, L.jsx)(`div`, {
                            className: `font-mono whitespace-pre-wrap opacity-70 bg-black/20 p-3 rounded`,
                            children: e
                        })
                    })
                })
            ]
        });
    }
    function It({ tool: e, defaultOpen: t = !1 }) {
        let [n, r] = (0, P.useState)(t);
        return (0, L.jsxs)(`div`, {
            className: `bg-black/20 border border-white/5 rounded block overflow-hidden animate-in fade-in duration-300`,
            children: [
                (0, L.jsxs)(`div`, {
                    onClick: ()=>r(!n),
                    className: `text-xs cursor-pointer select-none py-2 px-3 text-purple-400 font-semibold hover:bg-white/5 transition-colors flex items-center gap-2`,
                    children: [
                        (0, L.jsx)(Oe, {
                            size: 14
                        }),
                        (0, L.jsxs)(`span`, {
                            children: [
                                `Executed: `,
                                e.name
                            ]
                        }),
                        (0, L.jsx)(m.span, {
                            animate: {
                                rotate: n ? 90 : 0
                            },
                            transition: {
                                duration: .15
                            },
                            className: `text-[10px] opacity-60 inline-block`,
                            children: `▶`
                        }),
                        e.success ? (0, L.jsx)(Ee, {
                            size: 12,
                            className: `text-green-500 ml-auto`
                        }) : (0, L.jsx)(He, {
                            size: 12,
                            className: `text-red-500 ml-auto`
                        })
                    ]
                }),
                (0, L.jsx)(p, {
                    initial: !1,
                    children: n && (0, L.jsx)(m.div, {
                        initial: {
                            height: 0,
                            opacity: 0
                        },
                        animate: {
                            height: `auto`,
                            opacity: 1
                        },
                        exit: {
                            height: 0,
                            opacity: 0
                        },
                        transition: {
                            duration: .2,
                            ease: `easeInOut`
                        },
                        className: `overflow-hidden`,
                        children: (0, L.jsxs)(`div`, {
                            className: `p-3 border-t border-white/5 text-[11px] font-mono`,
                            children: [
                                e.args && (0, L.jsxs)(`div`, {
                                    className: `mb-2`,
                                    children: [
                                        (0, L.jsx)(`strong`, {
                                            className: `text-muted-foreground`,
                                            children: `Input:`
                                        }),
                                        (0, L.jsx)(`pre`, {
                                            className: `whitespace-pre-wrap text-white/70 overflow-x-auto bg-black/40 p-2 mt-1 rounded`,
                                            children: e.args
                                        })
                                    ]
                                }),
                                e.output && (0, L.jsxs)(`div`, {
                                    children: [
                                        (0, L.jsx)(`strong`, {
                                            className: `text-muted-foreground`,
                                            children: `Output:`
                                        }),
                                        (0, L.jsx)(`pre`, {
                                            className: `whitespace-pre-wrap text-white/70 overflow-x-auto max-h-60 bg-black/40 p-2 mt-1 rounded`,
                                            children: e.output
                                        })
                                    ]
                                })
                            ]
                        })
                    })
                })
            ]
        });
    }
    function Lt() {
        let { activeToolExecutions: e } = F();
        return !e || e.length === 0 ? null : (0, L.jsxs)(`div`, {
            className: `flex flex-col gap-3 my-4 p-4 rounded-xl border border-white/5 bg-white/[0.02] backdrop-blur-sm animate-in fade-in slide-in-from-bottom-2 duration-300`,
            children: [
                (0, L.jsxs)(`div`, {
                    className: `flex items-center justify-between`,
                    children: [
                        (0, L.jsxs)(`h4`, {
                            className: `text-xs font-bold text-accent uppercase tracking-wider flex items-center gap-2`,
                            children: [
                                (0, L.jsx)(`span`, {
                                    className: `w-1.5 h-1.5 rounded-full bg-accent animate-ping`
                                }),
                                `Parallel Execution Streams (`,
                                e.filter((e)=>e.status === `running`).length,
                                ` Active)`
                            ]
                        }),
                        (0, L.jsx)(`div`, {
                            className: `text-[10px] text-muted-foreground font-mono`,
                            children: `Sync: Concurrent Threading`
                        })
                    ]
                }),
                (0, L.jsx)(`div`, {
                    className: `grid grid-cols-1 md:grid-cols-2 gap-4`,
                    children: e.map((e)=>(0, L.jsxs)(m.div, {
                            layout: !0,
                            initial: {
                                opacity: 0,
                                scale: .95
                            },
                            animate: {
                                opacity: 1,
                                scale: 1
                            },
                            exit: {
                                opacity: 0,
                                scale: .95
                            },
                            transition: {
                                duration: .3
                            },
                            className: `relative flex flex-col gap-2 p-4 rounded-xl border backdrop-blur-md transition-all duration-300 shadow-xl ${e.status === `running` ? `bg-blue-500/5 border-blue-500/20 shadow-blue-500/5` : e.status === `success` ? `bg-green-500/5 border-green-500/20 shadow-green-500/5` : `bg-red-500/5 border-red-500/20 shadow-red-500/5`}`,
                            children: [
                                (0, L.jsx)(`div`, {
                                    className: `absolute top-0 right-0 w-24 h-24 rounded-full filter blur-[40px] opacity-10 pointer-events-none -mr-8 -mt-8 ${e.status === `running` ? `bg-blue-500` : e.status === `success` ? `bg-green-500` : `bg-red-500`}`
                                }),
                                (0, L.jsxs)(`div`, {
                                    className: `flex items-start justify-between`,
                                    children: [
                                        (0, L.jsxs)(`div`, {
                                            className: `flex flex-col min-w-0`,
                                            children: [
                                                (0, L.jsxs)(`span`, {
                                                    className: `text-xs font-bold text-white font-mono flex items-center gap-1.5 truncate`,
                                                    children: [
                                                        `⚙️ `,
                                                        e.name
                                                    ]
                                                }),
                                                e.args && (0, L.jsx)(`span`, {
                                                    className: `text-[9px] text-muted-foreground font-mono truncate max-w-[180px] mt-0.5`,
                                                    title: e.args,
                                                    children: e.args
                                                })
                                            ]
                                        }),
                                        (0, L.jsx)(`span`, {
                                            className: `text-[9px] px-2 py-0.5 rounded-full font-bold uppercase shrink-0 ${e.status === `running` ? `bg-blue-500/25 text-blue-400 animate-pulse` : e.status === `success` ? `bg-green-500/25 text-green-400` : `bg-red-500/25 text-red-400`}`,
                                            children: e.status
                                        })
                                    ]
                                }),
                                e.status === `running` ? (0, L.jsxs)(`div`, {
                                    className: `mt-2 flex flex-col gap-1`,
                                    children: [
                                        (0, L.jsx)(`div`, {
                                            className: `h-1 w-full bg-white/5 rounded-full overflow-hidden`,
                                            children: (0, L.jsx)(m.div, {
                                                className: `h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full`,
                                                initial: {
                                                    width: `15%`
                                                },
                                                animate: {
                                                    width: `90%`
                                                },
                                                transition: {
                                                    duration: 12,
                                                    ease: `easeOut`
                                                }
                                            })
                                        }),
                                        (0, L.jsx)(`span`, {
                                            className: `text-[8px] text-blue-400/80 font-mono animate-pulse`,
                                            children: `Streaming execution thread...`
                                        })
                                    ]
                                }) : (0, L.jsx)(`div`, {
                                    className: `mt-2 flex flex-col gap-1.5`,
                                    children: (0, L.jsxs)(`details`, {
                                        className: `text-[9px] text-muted-foreground font-mono bg-black/40 rounded border border-white/5 overflow-hidden`,
                                        children: [
                                            (0, L.jsx)(`summary`, {
                                                className: `cursor-pointer py-1 px-2 select-none hover:bg-white/5 font-semibold text-[8px] text-white/60`,
                                                children: `Show Log Output`
                                            }),
                                            (0, L.jsx)(`div`, {
                                                className: `p-2 border-t border-white/5 max-h-32 overflow-y-auto whitespace-pre-wrap text-[9px] text-white/80 leading-normal select-text`,
                                                children: e.output || `No output log.`
                                            })
                                        ]
                                    })
                                })
                            ]
                        }, e.id))
                })
            ]
        });
    }
    function Rt() {
        let { messages: e, isStreaming: t, streamAccumulator: n, reasoningAccumulator: r, currentToolResults: i } = F(), [a, o] = (0, P.useState)(``), [s, c] = (0, P.useState)(null), l = (0, P.useRef)(null);
        (0, P.useEffect)(()=>{
            l.current && (l.current.scrollTop = l.current.scrollHeight);
        }, [
            e,
            t,
            n,
            r,
            i
        ]);
        let u = ()=>{
            !a.trim() || t || (I(a), o(``));
        }, d = ()=>{
            window.sendNexus && window.sendNexus(`StopStream`, {}), F.getState().commitStream();
        }, f = (t)=>{
            let n = e.filter((e)=>e.role === `user`).findIndex((e)=>e.id === t.id);
            if (n !== -1) {
                let r = e.findIndex((e)=>e.id === t.id);
                if (r !== -1) {
                    let t = e.slice(0, r + 1);
                    F.getState().setMessages(t);
                }
                window.sendNexus && window.sendNexus(`RollbackHistory`, {
                    user_message_index: n
                });
            }
            c(null);
        };
        return (0, L.jsxs)(`div`, {
            className: `flex flex-col h-full w-full bg-background relative`,
            children: [
                (0, L.jsxs)(`div`, {
                    ref: l,
                    className: `flex-1 overflow-y-auto p-6 flex flex-col relative`,
                    children: [
                        (0, L.jsx)(`div`, {
                            className: `absolute left-10 top-6 bottom-6 w-0.5 bg-white/10 z-0`
                        }),
                        (0, L.jsxs)(`div`, {
                            className: `flex flex-col gap-6 z-10 relative`,
                            children: [
                                (0, L.jsx)(p, {
                                    children: e.map((e)=>(0, L.jsxs)(m.div, {
                                            initial: {
                                                opacity: 0,
                                                x: -20
                                            },
                                            animate: {
                                                opacity: 1,
                                                x: 0
                                            },
                                            className: `flex gap-4 relative group`,
                                            children: [
                                                (0, L.jsx)(`div`, {
                                                    className: `flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center bg-background border-2 shadow-sm z-10 
                  ${e.role === `user` ? `border-blue-500 text-blue-500` : e.role === `system` ? `border-accent text-accent` : `border-green-500 text-green-500`}
                `,
                                                    children: e.role === `user` ? (0, L.jsx)(Ce, {
                                                        size: 16
                                                    }) : e.role === `system` ? (0, L.jsx)(j, {
                                                        size: 16
                                                    }) : (0, L.jsx)(Ee, {
                                                        size: 16
                                                    })
                                                }),
                                                (0, L.jsxs)(`div`, {
                                                    className: `flex-1 flex flex-col gap-2 relative ${e.role === `user` ? `pt-1` : ``}`,
                                                    children: [
                                                        e.role === `user` && e.id !== `init` && (0, L.jsx)(`div`, {
                                                            className: `absolute top-1 right-2 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-20`,
                                                            children: (0, L.jsxs)(`button`, {
                                                                onClick: ()=>c(e.id),
                                                                className: `flex items-center gap-1.5 px-2 py-1 bg-accent/20 hover:bg-accent/40 border border-accent/30 rounded text-[10px] text-accent font-bold cursor-pointer transition-colors shadow-sm`,
                                                                title: `Rewind conversation to here`,
                                                                children: [
                                                                    (0, L.jsx)(x, {
                                                                        size: 10
                                                                    }),
                                                                    ` REWIND`
                                                                ]
                                                            })
                                                        }),
                                                        s === e.id && (0, L.jsxs)(`div`, {
                                                            className: `absolute inset-0 bg-background/90 backdrop-blur-md rounded-xl flex items-center justify-between px-6 z-30 border border-accent/30 animate-in fade-in duration-200`,
                                                            children: [
                                                                (0, L.jsxs)(`div`, {
                                                                    className: `flex items-center gap-2 text-xs font-mono text-white/90`,
                                                                    children: [
                                                                        (0, L.jsx)(x, {
                                                                            size: 14,
                                                                            className: `text-accent animate-pulse`
                                                                        }),
                                                                        (0, L.jsx)(`span`, {
                                                                            children: `Rewind session to this prompt? (LLM context will be reset).`
                                                                        })
                                                                    ]
                                                                }),
                                                                (0, L.jsxs)(`div`, {
                                                                    className: `flex gap-2`,
                                                                    children: [
                                                                        (0, L.jsx)(`button`, {
                                                                            onClick: ()=>f(e),
                                                                            className: `bg-accent hover:bg-accent/90 text-background px-3 py-1 rounded text-xs font-bold transition-all cursor-pointer shadow-md`,
                                                                            children: `CONFIRM`
                                                                        }),
                                                                        (0, L.jsx)(`button`, {
                                                                            onClick: ()=>c(null),
                                                                            className: `bg-white/10 hover:bg-white/20 text-white px-3 py-1 rounded text-xs font-bold transition-all cursor-pointer border border-white/10`,
                                                                            children: `CANCEL`
                                                                        })
                                                                    ]
                                                                })
                                                            ]
                                                        }),
                                                        e.role === `user` && (0, L.jsx)(`div`, {
                                                            className: `text-sm font-semibold text-white/90`,
                                                            children: `User`
                                                        }),
                                                        e.role === `ai` && (0, L.jsx)(`div`, {
                                                            className: `text-sm font-semibold text-green-400`,
                                                            children: `Tempest Agent`
                                                        }),
                                                        e.role === `system` && (0, L.jsx)(`div`, {
                                                            className: `text-sm font-semibold text-accent`,
                                                            children: `System`
                                                        }),
                                                        e.reasoning && (0, L.jsx)(Ft, {
                                                            reasoning: e.reasoning
                                                        }),
                                                        e.tools && e.tools.length > 0 && (0, L.jsx)(`div`, {
                                                            className: `flex flex-col gap-2 border-l-2 border-purple-500/50 pl-3 py-1`,
                                                            children: e.tools.map((e, t)=>(0, L.jsx)(It, {
                                                                    tool: e
                                                                }, t))
                                                        }),
                                                        e.content && (0, L.jsx)(`div`, {
                                                            className: `text-sm leading-relaxed whitespace-pre-wrap p-4 rounded-xl border ${e.role === `user` ? `bg-blue-500/10 border-blue-500/20 text-white/90` : e.role === `system` ? `bg-accent/10 border-accent/20 font-mono text-accent` : `bg-green-500/10 border-green-500/20 text-white/90`}`,
                                                            children: e.content
                                                        })
                                                    ]
                                                })
                                            ]
                                        }, e.id))
                                }),
                                t && (0, L.jsxs)(m.div, {
                                    initial: {
                                        opacity: 0,
                                        x: -20
                                    },
                                    animate: {
                                        opacity: 1,
                                        x: 0
                                    },
                                    className: `flex gap-4 relative`,
                                    children: [
                                        (0, L.jsx)(`div`, {
                                            className: `flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center bg-background border-2 shadow-sm z-10 border-accent text-accent animate-pulse`,
                                            children: (0, L.jsx)(j, {
                                                size: 16
                                            })
                                        }),
                                        (0, L.jsxs)(`div`, {
                                            className: `flex-1 flex flex-col gap-2`,
                                            children: [
                                                (0, L.jsx)(`div`, {
                                                    className: `text-sm font-semibold text-accent animate-pulse`,
                                                    children: `Tempest Agent (Active)`
                                                }),
                                                r && (0, L.jsx)(Ft, {
                                                    reasoning: r,
                                                    title: `Thinking...`,
                                                    defaultOpen: !0
                                                }),
                                                (0, L.jsx)(Lt, {}),
                                                i.length > 0 && (0, L.jsx)(`div`, {
                                                    className: `flex flex-col gap-2 border-l-2 border-purple-500/50 pl-3 py-1`,
                                                    children: i.map((e, t)=>(0, L.jsx)(It, {
                                                            tool: e,
                                                            defaultOpen: !0
                                                        }, t))
                                                }),
                                                n && (0, L.jsx)(`div`, {
                                                    className: `text-sm leading-relaxed whitespace-pre-wrap p-4 rounded-xl border bg-accent/10 border-accent/20 text-white/90 animate-pulse`,
                                                    children: n
                                                })
                                            ]
                                        })
                                    ]
                                })
                            ]
                        })
                    ]
                }),
                (0, L.jsx)(`div`, {
                    className: `p-4 bg-black/20 border-t border-border/50 relative z-20`,
                    children: (0, L.jsxs)(`div`, {
                        className: `flex gap-3`,
                        children: [
                            (0, L.jsx)(`input`, {
                                value: a,
                                onChange: (e)=>o(e.target.value),
                                onKeyDown: (e)=>e.key === `Enter` && u(),
                                className: `flex-1 bg-white/5 border border-border/50 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-accent transition-colors shadow-inner text-white placeholder-muted-foreground`,
                                placeholder: `Enter objective...`,
                                disabled: t
                            }),
                            (0, L.jsx)(`button`, {
                                onClick: t ? d : u,
                                disabled: !t && !a,
                                className: `font-bold px-6 py-3 rounded-lg flex items-center justify-center transition-all shadow-lg hover:-translate-y-0.5 active:translate-y-0 ${t ? `bg-destructive hover:bg-destructive/90 text-white` : `bg-accent hover:bg-accent/90 text-background`}`,
                                children: t ? (0, L.jsx)(Ie, {
                                    size: 18,
                                    className: `fill-current`
                                }) : (0, L.jsx)($e, {
                                    size: 18
                                })
                            })
                        ]
                    })
                })
            ]
        });
    }
    var zt = (e)=>({
            rs: `rust`,
            zig: `zig`,
            ts: `typescript`,
            tsx: `typescript`,
            js: `javascript`,
            jsx: `javascript`,
            sh: `shell`,
            bash: `shell`,
            nix: `nix`,
            toml: `toml`,
            lock: `toml`,
            md: `markdown`,
            json: `json`,
            html: `html`,
            css: `css`,
            py: `python`,
            yml: `yaml`,
            yaml: `yaml`,
            c: `c`,
            cpp: `cpp`,
            h: `cpp`,
            txt: `plaintext`,
            cmake: `cmake`,
            sshconfig: `properties`,
            "ssh-config": `properties`,
            ssh: `properties`,
            asm: `x86asm`,
            s: `x86asm`
        })[e.split(`.`).pop()?.toLowerCase() || ``] || `plaintext`;
    function Bt() {
        let { turnReviewRequest: e, setTurnReviewRequest: t } = F(), [n, r] = (0, P.useState)(0);
        if (!e || e.files.length === 0) return null;
        let i = e.files[n] || e.files[0];
        return (0, L.jsx)(`div`, {
            className: `fixed inset-0 z-[150] flex items-center justify-center p-6 bg-black/70 backdrop-blur-md`,
            children: (0, L.jsxs)(m.div, {
                initial: {
                    opacity: 0,
                    scale: .97
                },
                animate: {
                    opacity: 1,
                    scale: 1
                },
                exit: {
                    opacity: 0,
                    scale: .97
                },
                className: `w-[1250px] max-w-full h-[85vh] glass-panel border border-border/80 rounded-2xl shadow-[0_0_60px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col`,
                children: [
                    (0, L.jsxs)(`div`, {
                        className: `flex items-center justify-between px-6 py-4 border-b border-border/50 bg-black/40 flex-none`,
                        children: [
                            (0, L.jsxs)(`div`, {
                                className: `flex items-center gap-3`,
                                children: [
                                    (0, L.jsx)(`div`, {
                                        className: `w-10 h-10 rounded-lg bg-accent/10 border border-accent/30 flex items-center justify-center text-accent`,
                                        children: (0, L.jsx)(Be, {
                                            size: 20,
                                            className: `drop-shadow-[0_0_6px_rgba(0,242,255,0.4)]`
                                        })
                                    }),
                                    (0, L.jsxs)(`div`, {
                                        children: [
                                            (0, L.jsx)(`h3`, {
                                                className: `font-semibold text-sm tracking-wider text-white`,
                                                children: `TURN COMPLETION REVIEW`
                                            }),
                                            (0, L.jsx)(`p`, {
                                                className: `text-[10px] text-muted-foreground uppercase font-bold tracking-widest mt-0.5`,
                                                children: `Verify and commit code changes from the agent's turn`
                                            })
                                        ]
                                    })
                                ]
                            }),
                            (0, L.jsxs)(`div`, {
                                className: `flex items-center gap-2 bg-amber-500/10 border border-amber-500/20 px-3 py-1.5 rounded-lg text-amber-400 font-mono text-[10px] uppercase`,
                                children: [
                                    (0, L.jsx)(Pe, {
                                        size: 12
                                    }),
                                    (0, L.jsx)(`span`, {
                                        children: `Workspace Changes Pending Approval`
                                    })
                                ]
                            })
                        ]
                    }),
                    (0, L.jsxs)(`div`, {
                        className: `flex-1 min-h-0 flex flex-row`,
                        children: [
                            (0, L.jsxs)(`div`, {
                                className: `w-[320px] flex-shrink-0 border-r border-border/50 bg-black/25 flex flex-col`,
                                children: [
                                    (0, L.jsx)(`div`, {
                                        className: `p-4 border-b border-border/30 bg-white/[0.01]`,
                                        children: (0, L.jsxs)(`span`, {
                                            className: `text-[10px] font-bold text-muted-foreground uppercase tracking-widest`,
                                            children: [
                                                `Modified Files (`,
                                                e.files.length,
                                                `)`
                                            ]
                                        })
                                    }),
                                    (0, L.jsx)(`div`, {
                                        className: `flex-1 overflow-y-auto p-2 flex flex-col gap-1`,
                                        children: e.files.map((e, t)=>{
                                            let i = e.path.split(`/`).pop() || e.path, a = e.path.split(`/`).slice(0, -1).join(`/`), o = n === t;
                                            return (0, L.jsxs)(`button`, {
                                                onClick: ()=>r(t),
                                                className: `w-full text-left p-3 rounded-xl border transition-all duration-200 flex items-start gap-3 cursor-pointer ${o ? `bg-accent/10 border-accent/40 text-white` : `bg-transparent border-transparent hover:bg-white/5 text-muted-foreground hover:text-white`}`,
                                                children: [
                                                    (0, L.jsx)(de, {
                                                        size: 16,
                                                        className: `mt-0.5 ${o ? `text-accent` : `text-muted-foreground/60`}`
                                                    }),
                                                    (0, L.jsxs)(`div`, {
                                                        className: `flex-1 min-w-0 flex flex-col gap-0.5`,
                                                        children: [
                                                            (0, L.jsx)(`span`, {
                                                                className: `text-xs font-bold font-mono truncate`,
                                                                children: i
                                                            }),
                                                            a && (0, L.jsx)(`span`, {
                                                                className: `text-[9px] font-mono opacity-50 truncate`,
                                                                children: a
                                                            })
                                                        ]
                                                    }),
                                                    (0, L.jsx)(Le, {
                                                        size: 14,
                                                        className: `mt-1 transition-transform ${o ? `text-accent translate-x-0.5` : `opacity-0`}`
                                                    })
                                                ]
                                            }, t);
                                        })
                                    })
                                ]
                            }),
                            (0, L.jsxs)(`div`, {
                                className: `flex-1 min-w-0 flex flex-col bg-black/10`,
                                children: [
                                    (0, L.jsxs)(`div`, {
                                        className: `px-6 py-3 border-b border-border/30 bg-white/[0.01] flex items-center justify-between`,
                                        children: [
                                            (0, L.jsxs)(`span`, {
                                                className: `text-[10px] font-bold font-mono text-muted-foreground`,
                                                children: [
                                                    `PATH: `,
                                                    (0, L.jsx)(`span`, {
                                                        className: `text-white`,
                                                        children: i?.path
                                                    })
                                                ]
                                            }),
                                            (0, L.jsx)(`span`, {
                                                className: `text-[9px] font-mono bg-purple-500/10 text-purple-400 border border-purple-500/20 px-2 py-0.5 rounded uppercase`,
                                                children: zt(i?.path || ``)
                                            })
                                        ]
                                    }),
                                    (0, L.jsx)(`div`, {
                                        className: `flex-1 min-h-0 select-text`,
                                        children: i ? (0, L.jsx)(st, {
                                            height: `100%`,
                                            language: zt(i.path),
                                            theme: `vs-dark`,
                                            original: i.original,
                                            modified: i.modified,
                                            options: {
                                                readOnly: !0,
                                                minimap: {
                                                    enabled: !1
                                                },
                                                fontSize: 12,
                                                fontFamily: `"JetBrains Mono", monospace`,
                                                scrollBeyondLastLine: !1,
                                                renderSideBySide: !0,
                                                smoothScrolling: !0
                                            },
                                            loading: (0, L.jsx)(`div`, {
                                                className: `flex items-center justify-center h-full text-accent font-mono text-xs animate-pulse`,
                                                children: `Generating side-by-side comparison...`
                                            })
                                        }) : (0, L.jsx)(`div`, {
                                            className: `flex items-center justify-center h-full text-muted-foreground text-xs font-mono`,
                                            children: `Select a file from the sidebar to inspect diff details.`
                                        })
                                    })
                                ]
                            })
                        ]
                    }),
                    (0, L.jsxs)(`div`, {
                        className: `px-6 py-4 border-t border-border/50 bg-black/40 flex items-center justify-between flex-none`,
                        children: [
                            (0, L.jsx)(`span`, {
                                className: `text-[10px] text-muted-foreground/60 font-mono`,
                                children: `Pro Tip: Click 'Tweak' to close review and make manual edits in the main panel.`
                            }),
                            (0, L.jsxs)(`div`, {
                                className: `flex items-center gap-3`,
                                children: [
                                    (0, L.jsxs)(`button`, {
                                        onClick: ()=>{
                                            i && (window.sendNexus && (window.sendNexus(`ReadFile`, {
                                                path: i.path
                                            }), F.getState().setFileEditable(!0), F.getState().setEditorFocused(!0)), t(null));
                                        },
                                        className: `flex items-center gap-2 px-4 py-2.5 rounded-lg border border-white/10 hover:border-white/20 bg-white/5 text-white text-xs font-bold uppercase tracking-wider hover:bg-white/10 active:translate-y-px transition-all cursor-pointer`,
                                        children: [
                                            (0, L.jsx)(Be, {
                                                size: 14
                                            }),
                                            ` Tweak Code`
                                        ]
                                    }),
                                    (0, L.jsxs)(`button`, {
                                        onClick: ()=>{
                                            window.sendNexus && window.sendNexus(`ReviewReject`, {}), t(null);
                                        },
                                        className: `flex items-center gap-2 px-4 py-2.5 rounded-lg border border-red-500/30 bg-red-500/10 text-red-400 text-xs font-bold uppercase tracking-wider hover:bg-red-500/20 active:translate-y-px transition-all cursor-pointer`,
                                        children: [
                                            (0, L.jsx)(Re, {
                                                size: 14
                                            }),
                                            ` Reject All`
                                        ]
                                    }),
                                    (0, L.jsxs)(`button`, {
                                        onClick: ()=>{
                                            window.sendNexus && window.sendNexus(`ReviewApprove`, {}), t(null);
                                        },
                                        className: `flex items-center gap-2 px-5 py-2.5 rounded-lg bg-accent text-background text-xs font-bold uppercase tracking-wider hover:bg-accent/90 active:translate-y-px transition-all shadow-[0_0_15px_rgba(0,242,255,0.2)] cursor-pointer`,
                                        children: [
                                            (0, L.jsx)(De, {
                                                size: 14
                                            }),
                                            ` Accept & Commit`
                                        ]
                                    })
                                ]
                            })
                        ]
                    })
                ]
            })
        });
    }
    function Vt() {
        let { isModelBuilderOpen: e, setModelBuilderOpen: t, fileItems: n, activeFile: r } = F(), [i, a] = (0, P.useState)(`tempest-rust-expert:8b`), [o, s] = (0, P.useState)(`lfm2.5:8b`), [c, l] = (0, P.useState)(`You are a specialized Rust systems engineer. Write robust, memory-safe code.`), [u, d] = (0, P.useState)(``), [f, h] = (0, P.useState)(!1), [_, v] = (0, P.useState)(``), [y, b] = (0, P.useState)([
            `AGENTS.md`
        ]), [x, S] = (0, P.useState)(!1), [C, ee] = (0, P.useState)(32768), [w, T] = (0, P.useState)(.1);
        if (!e) return null;
        let E = [
            `/Volumes/Corsair_Lab/Home/.lmstudio/leliuga/all-MiniLM-L12-v2-GGUF/all-MiniLM-L12-v2.F16.gguf`,
            `/Volumes/Corsair_Lab/Home/.lmstudio/lmstudio-community/gemma-4-12B-it-QAT-GGUF/gemma-4-12B-it-QAT-Q4_0.gguf`,
            `/Volumes/Corsair_Lab/Home/.lmstudio/lmstudio-community/Qwen3.5-9B-GGUF/Qwen3.5-9B-Q6_K.gguf`,
            `./adapters/security_auditor.gguf`,
            `./adapters/coder_lora.gguf`,
            `./adapters/rust_expert.gguf`
        ].filter((e)=>e.toLowerCase().includes(u.trim().toLowerCase())), te = Array.from(new Set([
            `AGENTS.md`,
            `MANUAL.md`,
            `config.toml`,
            `Cargo.toml`,
            `src/main.rs`,
            `src/agent.rs`,
            `src/tools/create_model.rs`,
            `src/tools/blast_radius.rs`,
            ...r?.name ? [
                r.name
            ] : [],
            ...n ? n.filter((e)=>!e.is_dir).map((e)=>e.name) : []
        ])).filter((e)=>!y.includes(e)).filter((e)=>e.toLowerCase().includes(_.trim().toLowerCase())), ne = (e)=>{
            let t = (e || _).trim();
            t ? (y.includes(t) || b([
                ...y,
                t
            ]), v(``), S(!1)) : S(!x);
        }, D = (e)=>{
            b(y.filter((t)=>t !== e));
        };
        return (0, L.jsx)(p, {
            children: (0, L.jsx)(`div`, {
                className: `fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md`,
                onClick: ()=>t(!1),
                children: (0, L.jsxs)(m.div, {
                    initial: {
                        opacity: 0,
                        scale: .95,
                        y: 15
                    },
                    animate: {
                        opacity: 1,
                        scale: 1,
                        y: 0
                    },
                    exit: {
                        opacity: 0,
                        scale: .95,
                        y: 15
                    },
                    onClick: (e)=>e.stopPropagation(),
                    className: `w-full max-w-2xl glass-panel border border-accent/40 rounded-2xl shadow-[0_0_50px_rgba(112,0,255,0.3)] overflow-hidden flex flex-col max-h-[90vh]`,
                    children: [
                        (0, L.jsxs)(`div`, {
                            className: `flex items-center justify-between px-6 py-4 border-b border-white/10 bg-white/5`,
                            children: [
                                (0, L.jsxs)(`div`, {
                                    className: `flex items-center gap-3`,
                                    children: [
                                        (0, L.jsx)(`div`, {
                                            className: `p-2 rounded-xl bg-accent/20 text-accent border border-accent/40`,
                                            children: (0, L.jsx)(j, {
                                                className: `w-5 h-5`
                                            })
                                        }),
                                        (0, L.jsxs)(`div`, {
                                            children: [
                                                (0, L.jsxs)(`h2`, {
                                                    className: `text-lg font-bold tracking-tight text-white flex items-center gap-2`,
                                                    children: [
                                                        `Custom Ollama Model Studio`,
                                                        (0, L.jsx)(`span`, {
                                                            className: `text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-accent/30 text-accent-light border border-accent/40`,
                                                            children: `Pro`
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsx)(`p`, {
                                                    className: `text-xs text-muted-foreground`,
                                                    children: `Build fine-tuned local LLMs with LoRA adapters, pre-baked RAG, and custom params`
                                                })
                                            ]
                                        })
                                    ]
                                }),
                                (0, L.jsx)(`button`, {
                                    onClick: ()=>t(!1),
                                    className: `p-1.5 rounded-lg text-muted-foreground hover:text-white hover:bg-white/10 transition-colors`,
                                    children: (0, L.jsx)(Re, {
                                        className: `w-5 h-5`
                                    })
                                })
                            ]
                        }),
                        (0, L.jsxs)(`div`, {
                            className: `p-6 overflow-y-auto flex flex-col gap-5 text-sm`,
                            children: [
                                (0, L.jsxs)(`div`, {
                                    className: `grid grid-cols-1 md:grid-cols-2 gap-4`,
                                    children: [
                                        (0, L.jsxs)(`div`, {
                                            children: [
                                                (0, L.jsx)(`label`, {
                                                    className: `block text-xs font-medium text-white/80 mb-1.5`,
                                                    children: `New Model Tag / Name`
                                                }),
                                                (0, L.jsx)(`input`, {
                                                    type: `text`,
                                                    value: i,
                                                    onChange: (e)=>a(e.target.value),
                                                    placeholder: `e.g. tempest-rust-expert:8b`,
                                                    className: `w-full bg-black/40 border border-white/10 rounded-xl px-3.5 py-2.5 text-white placeholder:text-white/30 focus:outline-none focus:border-accent/60 font-mono text-xs`
                                                })
                                            ]
                                        }),
                                        (0, L.jsxs)(`div`, {
                                            children: [
                                                (0, L.jsx)(`label`, {
                                                    className: `block text-xs font-medium text-white/80 mb-1.5`,
                                                    children: `Base Model Inheritance`
                                                }),
                                                (0, L.jsxs)(`select`, {
                                                    value: o,
                                                    onChange: (e)=>s(e.target.value),
                                                    className: `w-full bg-black/40 border border-white/10 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-accent/60 font-mono text-xs`,
                                                    children: [
                                                        (0, L.jsx)(`option`, {
                                                            value: `lfm2.5:8b`,
                                                            children: `lfm2.5:8b (Liquid AI - High tool call accuracy)`
                                                        }),
                                                        (0, L.jsx)(`option`, {
                                                            value: `qwen2.5-coder:7b`,
                                                            children: `qwen2.5-coder:7b (Coding specialist)`
                                                        }),
                                                        (0, L.jsx)(`option`, {
                                                            value: `deepseek-r1:8b`,
                                                            children: `deepseek-r1:8b (Reasoning model)`
                                                        }),
                                                        (0, L.jsx)(`option`, {
                                                            value: `llama3.2:1b`,
                                                            children: `llama3.2:1b (Fast, lightweight)`
                                                        }),
                                                        (0, L.jsx)(`option`, {
                                                            value: `mistral:7b`,
                                                            children: `mistral:7b (General purpose)`
                                                        }),
                                                        (0, L.jsx)(`option`, {
                                                            value: `codellama:7b`,
                                                            children: `codellama:7b (Code completion)`
                                                        })
                                                    ]
                                                })
                                            ]
                                        })
                                    ]
                                }),
                                (0, L.jsxs)(`div`, {
                                    children: [
                                        (0, L.jsx)(`label`, {
                                            className: `block text-xs font-medium text-white/80 mb-1.5`,
                                            children: `System Prompt Persona & Rules`
                                        }),
                                        (0, L.jsx)(`textarea`, {
                                            rows: 3,
                                            value: c,
                                            onChange: (e)=>l(e.target.value),
                                            placeholder: `Define persona, domain rules, syntax constraints...`,
                                            className: `w-full bg-black/40 border border-white/10 rounded-xl p-3 text-white placeholder:text-white/30 focus:outline-none focus:border-accent/60 font-mono text-xs leading-relaxed`
                                        })
                                    ]
                                }),
                                (0, L.jsxs)(`div`, {
                                    className: `relative`,
                                    children: [
                                        (0, L.jsxs)(`label`, {
                                            className: `block text-xs font-medium text-white/80 mb-1.5 flex items-center justify-between`,
                                            children: [
                                                (0, L.jsxs)(`span`, {
                                                    className: `flex items-center gap-1.5`,
                                                    children: [
                                                        (0, L.jsx)(j, {
                                                            className: `w-3.5 h-3.5 text-accent`
                                                        }),
                                                        `LoRA Adapter (.gguf path)`
                                                    ]
                                                }),
                                                (0, L.jsx)(`span`, {
                                                    className: `text-[10px] text-muted-foreground`,
                                                    children: `Optional GGUF Delta Weights`
                                                })
                                            ]
                                        }),
                                        (0, L.jsxs)(`div`, {
                                            className: `flex gap-2`,
                                            children: [
                                                (0, L.jsx)(`input`, {
                                                    type: `text`,
                                                    value: u,
                                                    onChange: (e)=>{
                                                        d(e.target.value), f || h(!0);
                                                    },
                                                    onFocus: ()=>h(!0),
                                                    placeholder: `./adapters/security_auditor.gguf or click Browse...`,
                                                    className: `flex-1 bg-black/40 border border-white/10 rounded-xl px-3.5 py-2.5 text-white placeholder:text-white/30 focus:outline-none focus:border-accent/60 font-mono text-xs`
                                                }),
                                                (0, L.jsxs)(`button`, {
                                                    type: `button`,
                                                    onClick: ()=>h(!f),
                                                    className: `px-3.5 py-2 bg-accent/20 border border-accent/40 rounded-xl text-accent hover:bg-accent/30 text-xs font-semibold flex items-center gap-1.5 transition-all shadow-md shadow-accent/10`,
                                                    children: [
                                                        (0, L.jsx)(g, {
                                                            className: `w-3.5 h-3.5`
                                                        }),
                                                        `Browse Adapters`
                                                    ]
                                                })
                                            ]
                                        }),
                                        (0, L.jsx)(p, {
                                            children: f && E.length > 0 && (0, L.jsxs)(m.div, {
                                                initial: {
                                                    opacity: 0,
                                                    y: -5
                                                },
                                                animate: {
                                                    opacity: 1,
                                                    y: 0
                                                },
                                                exit: {
                                                    opacity: 0,
                                                    y: -5
                                                },
                                                className: `absolute left-0 right-0 z-50 mt-1 bg-zinc-950/95 border border-accent/40 rounded-xl shadow-2xl backdrop-blur-xl max-h-48 overflow-y-auto p-1.5 flex flex-col gap-1`,
                                                children: [
                                                    (0, L.jsxs)(`div`, {
                                                        className: `px-2 py-1 text-[10px] uppercase font-mono text-muted-foreground border-b border-white/10 flex justify-between items-center`,
                                                        children: [
                                                            (0, L.jsx)(`span`, {
                                                                children: `Available GGUF Adapters & Models`
                                                            }),
                                                            (0, L.jsx)(`button`, {
                                                                type: `button`,
                                                                onClick: ()=>h(!1),
                                                                className: `text-white/40 hover:text-white`,
                                                                children: `✕`
                                                            })
                                                        ]
                                                    }),
                                                    E.map((e)=>(0, L.jsxs)(`button`, {
                                                            type: `button`,
                                                            onClick: ()=>{
                                                                d(e), h(!1);
                                                            },
                                                            className: `w-full text-left px-3 py-2 rounded-lg text-xs font-mono text-white/90 hover:bg-accent/20 hover:text-white flex items-center justify-between transition-colors group`,
                                                            children: [
                                                                (0, L.jsxs)(`span`, {
                                                                    className: `truncate flex items-center gap-2 max-w-[85%]`,
                                                                    children: [
                                                                        `🧠 `,
                                                                        e
                                                                    ]
                                                                }),
                                                                (0, L.jsx)(`span`, {
                                                                    className: `text-[10px] text-accent opacity-0 group-hover:opacity-100 transition-opacity font-semibold`,
                                                                    children: `Select`
                                                                })
                                                            ]
                                                        }, e))
                                                ]
                                            })
                                        })
                                    ]
                                }),
                                (0, L.jsxs)(`div`, {
                                    className: `relative`,
                                    children: [
                                        (0, L.jsxs)(`label`, {
                                            className: `block text-xs font-medium text-white/80 mb-1.5 flex items-center justify-between`,
                                            children: [
                                                (0, L.jsxs)(`span`, {
                                                    className: `flex items-center gap-1.5`,
                                                    children: [
                                                        (0, L.jsx)(de, {
                                                            className: `w-3.5 h-3.5 text-accent`
                                                        }),
                                                        `Pre-baked RAG Knowledge Base Files`
                                                    ]
                                                }),
                                                (0, L.jsx)(`span`, {
                                                    className: `text-[10px] text-muted-foreground`,
                                                    children: `Baked into system prompt`
                                                })
                                            ]
                                        }),
                                        (0, L.jsxs)(`div`, {
                                            className: `flex gap-2 mb-2`,
                                            children: [
                                                (0, L.jsx)(`input`, {
                                                    type: `text`,
                                                    value: _,
                                                    onChange: (e)=>{
                                                        v(e.target.value), x || S(!0);
                                                    },
                                                    onFocus: ()=>S(!0),
                                                    onKeyDown: (e)=>{
                                                        e.key === `Enter` && (e.preventDefault(), ne());
                                                    },
                                                    placeholder: `Type file path (e.g. AGENTS.md, src/schema.rs) or click Browse...`,
                                                    className: `flex-1 bg-black/40 border border-white/10 rounded-xl px-3.5 py-2 text-white placeholder:text-white/30 focus:outline-none focus:border-accent/60 font-mono text-xs`
                                                }),
                                                (0, L.jsxs)(`button`, {
                                                    type: `button`,
                                                    onClick: ()=>ne(),
                                                    className: `px-3.5 py-2 bg-accent/20 border border-accent/40 rounded-xl text-accent hover:bg-accent/30 text-xs font-semibold flex items-center gap-1.5 transition-all shadow-md shadow-accent/10`,
                                                    children: [
                                                        (0, L.jsx)(g, {
                                                            className: `w-3.5 h-3.5`
                                                        }),
                                                        _.trim() ? `Add File` : `Browse Files`
                                                    ]
                                                })
                                            ]
                                        }),
                                        (0, L.jsx)(p, {
                                            children: x && te.length > 0 && (0, L.jsxs)(m.div, {
                                                initial: {
                                                    opacity: 0,
                                                    y: -5
                                                },
                                                animate: {
                                                    opacity: 1,
                                                    y: 0
                                                },
                                                exit: {
                                                    opacity: 0,
                                                    y: -5
                                                },
                                                className: `absolute left-0 right-0 z-50 mt-1 bg-zinc-950/95 border border-accent/40 rounded-xl shadow-2xl backdrop-blur-xl max-h-48 overflow-y-auto p-1.5 flex flex-col gap-1`,
                                                children: [
                                                    (0, L.jsxs)(`div`, {
                                                        className: `px-2 py-1 text-[10px] uppercase font-mono text-muted-foreground border-b border-white/10 flex justify-between items-center`,
                                                        children: [
                                                            (0, L.jsx)(`span`, {
                                                                children: `Project File Suggestions`
                                                            }),
                                                            (0, L.jsx)(`button`, {
                                                                onClick: ()=>S(!1),
                                                                className: `text-white/40 hover:text-white`,
                                                                children: `✕`
                                                            })
                                                        ]
                                                    }),
                                                    te.map((e)=>(0, L.jsxs)(`button`, {
                                                            type: `button`,
                                                            onClick: ()=>ne(e),
                                                            className: `w-full text-left px-3 py-2 rounded-lg text-xs font-mono text-white/90 hover:bg-accent/20 hover:text-white flex items-center justify-between transition-colors group`,
                                                            children: [
                                                                (0, L.jsxs)(`span`, {
                                                                    className: `flex items-center gap-2`,
                                                                    children: [
                                                                        `📄 `,
                                                                        e
                                                                    ]
                                                                }),
                                                                (0, L.jsx)(`span`, {
                                                                    className: `text-[10px] text-accent opacity-0 group-hover:opacity-100 transition-opacity font-semibold`,
                                                                    children: `+ Add`
                                                                })
                                                            ]
                                                        }, e))
                                                ]
                                            })
                                        }),
                                        y.length > 0 && (0, L.jsx)(`div`, {
                                            className: `flex flex-wrap gap-2 pt-1`,
                                            children: y.map((e)=>(0, L.jsxs)(`span`, {
                                                    className: `px-2.5 py-1 bg-white/5 border border-white/10 rounded-lg text-xs font-mono flex items-center gap-2 text-white/90`,
                                                    children: [
                                                        `📄 `,
                                                        e,
                                                        (0, L.jsx)(`button`, {
                                                            type: `button`,
                                                            onClick: ()=>D(e),
                                                            className: `text-white/40 hover:text-red-400 transition-colors`,
                                                            children: (0, L.jsx)(Ye, {
                                                                className: `w-3 h-3`
                                                            })
                                                        })
                                                    ]
                                                }, e))
                                        })
                                    ]
                                }),
                                (0, L.jsxs)(`div`, {
                                    className: `bg-black/30 border border-white/10 rounded-xl p-4 flex flex-col gap-4`,
                                    children: [
                                        (0, L.jsxs)(`div`, {
                                            className: `flex items-center gap-2 text-xs font-semibold text-white/90`,
                                            children: [
                                                (0, L.jsx)(Ze, {
                                                    className: `w-4 h-4 text-accent`
                                                }),
                                                `Hyperparameter Fine-Tuning`
                                            ]
                                        }),
                                        (0, L.jsxs)(`div`, {
                                            className: `grid grid-cols-1 md:grid-cols-2 gap-4 text-xs`,
                                            children: [
                                                (0, L.jsxs)(`div`, {
                                                    children: [
                                                        (0, L.jsxs)(`div`, {
                                                            className: `flex justify-between mb-1`,
                                                            children: [
                                                                (0, L.jsx)(`span`, {
                                                                    className: `text-muted-foreground`,
                                                                    children: `Context Window (num_ctx)`
                                                                }),
                                                                (0, L.jsxs)(`span`, {
                                                                    className: `font-mono text-accent`,
                                                                    children: [
                                                                        C.toLocaleString(),
                                                                        ` tokens`
                                                                    ]
                                                                })
                                                            ]
                                                        }),
                                                        (0, L.jsx)(`input`, {
                                                            type: `range`,
                                                            min: 4096,
                                                            max: 65536,
                                                            step: 4096,
                                                            value: C,
                                                            onChange: (e)=>ee(Number(e.target.value)),
                                                            className: `w-full accent-accent cursor-pointer`
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsxs)(`div`, {
                                                    children: [
                                                        (0, L.jsxs)(`div`, {
                                                            className: `flex justify-between mb-1`,
                                                            children: [
                                                                (0, L.jsx)(`span`, {
                                                                    className: `text-muted-foreground`,
                                                                    children: `Temperature`
                                                                }),
                                                                (0, L.jsx)(`span`, {
                                                                    className: `font-mono text-accent`,
                                                                    children: w
                                                                })
                                                            ]
                                                        }),
                                                        (0, L.jsx)(`input`, {
                                                            type: `range`,
                                                            min: 0,
                                                            max: 1,
                                                            step: .05,
                                                            value: w,
                                                            onChange: (e)=>T(Number(e.target.value)),
                                                            className: `w-full accent-accent cursor-pointer`
                                                        })
                                                    ]
                                                })
                                            ]
                                        })
                                    ]
                                })
                            ]
                        }),
                        (0, L.jsxs)(`div`, {
                            className: `flex items-center justify-end gap-3 px-6 py-4 border-t border-white/10 bg-white/5`,
                            children: [
                                (0, L.jsx)(`button`, {
                                    onClick: ()=>t(!1),
                                    className: `px-4 py-2 rounded-xl text-xs font-semibold text-muted-foreground hover:text-white transition-colors`,
                                    children: `Cancel`
                                }),
                                (0, L.jsxs)(`button`, {
                                    onClick: ()=>{
                                        if (!i.trim() || !o.trim()) return;
                                        let e = `/create-model ${i.trim()} ${o.trim()} "${c.replace(/"/g, `\\"`)}"`;
                                        u.trim() && (e += ` --adapter ${u.trim()}`), y.forEach((t)=>{
                                            e += ` --rag ${t}`;
                                        }), C !== 32768 && (e += ` --num_ctx ${C}`), w !== .1 && (e += ` --temp ${w}`), I(e), t(!1);
                                    },
                                    className: `px-5 py-2.5 bg-gradient-to-r from-accent to-purple-600 rounded-xl text-xs font-semibold text-white shadow-lg shadow-accent/30 hover:opacity-90 transition-all flex items-center gap-2`,
                                    children: [
                                        (0, L.jsx)(A, {
                                            className: `w-4 h-4`
                                        }),
                                        `Spawn Custom Model`
                                    ]
                                })
                            ]
                        })
                    ]
                })
            })
        });
    }
    function Ht() {
        let { isBlastRadiusOpen: e, targetBlastSymbol: t, setBlastRadiusOpen: n } = F(), [r, i] = (0, P.useState)(t || ``), [a, o] = (0, P.useState)(t);
        if (t !== a && (o(t), i(t || ``)), !e) return null;
        let s = (e)=>{
            let t = e || r;
            t.trim() && (I(`/blast-radius ${t.trim()}`), n(!1));
        };
        return (0, L.jsx)(p, {
            children: (0, L.jsx)(`div`, {
                className: `fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md`,
                onClick: ()=>n(!1),
                children: (0, L.jsxs)(m.div, {
                    initial: {
                        opacity: 0,
                        scale: .95,
                        y: 15
                    },
                    animate: {
                        opacity: 1,
                        scale: 1,
                        y: 0
                    },
                    exit: {
                        opacity: 0,
                        scale: .95,
                        y: 15
                    },
                    onClick: (e)=>e.stopPropagation(),
                    className: `w-full max-w-xl glass-panel border border-amber-500/40 rounded-2xl shadow-[0_0_50px_rgba(245,158,11,0.2)] overflow-hidden flex flex-col`,
                    children: [
                        (0, L.jsxs)(`div`, {
                            className: `flex items-center justify-between px-6 py-4 border-b border-white/10 bg-white/5`,
                            children: [
                                (0, L.jsxs)(`div`, {
                                    className: `flex items-center gap-3`,
                                    children: [
                                        (0, L.jsx)(`div`, {
                                            className: `p-2 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/40`,
                                            children: (0, L.jsx)(M, {
                                                className: `w-5 h-5`
                                            })
                                        }),
                                        (0, L.jsxs)(`div`, {
                                            children: [
                                                (0, L.jsx)(`h2`, {
                                                    className: `text-lg font-bold tracking-tight text-white flex items-center gap-2`,
                                                    children: `AST Blast-Radius Impact Inspector`
                                                }),
                                                (0, L.jsx)(`p`, {
                                                    className: `text-xs text-muted-foreground`,
                                                    children: `Compute structural dependencies, direct callers, and risk score`
                                                })
                                            ]
                                        })
                                    ]
                                }),
                                (0, L.jsx)(`button`, {
                                    onClick: ()=>n(!1),
                                    className: `p-1.5 rounded-lg text-muted-foreground hover:text-white hover:bg-white/10 transition-colors`,
                                    children: (0, L.jsx)(Re, {
                                        className: `w-5 h-5`
                                    })
                                })
                            ]
                        }),
                        (0, L.jsxs)(`div`, {
                            className: `p-6 flex flex-col gap-5 text-sm`,
                            children: [
                                (0, L.jsxs)(`div`, {
                                    children: [
                                        (0, L.jsx)(`label`, {
                                            className: `block text-xs font-medium text-white/80 mb-2`,
                                            children: `Target Function / Struct / Trait Symbol`
                                        }),
                                        (0, L.jsxs)(`div`, {
                                            className: `flex gap-2`,
                                            children: [
                                                (0, L.jsxs)(`div`, {
                                                    className: `relative flex-1`,
                                                    children: [
                                                        (0, L.jsx)(k, {
                                                            className: `w-4 h-4 text-muted-foreground absolute left-3.5 top-3`
                                                        }),
                                                        (0, L.jsx)(`input`, {
                                                            type: `text`,
                                                            value: r,
                                                            onChange: (e)=>i(e.target.value),
                                                            onKeyDown: (e)=>e.key === `Enter` && s(),
                                                            placeholder: `e.g. CreateModelTool, House::update, compact_history`,
                                                            className: `w-full bg-black/40 border border-white/10 rounded-xl pl-10 pr-3.5 py-2.5 text-white placeholder:text-white/30 focus:outline-none focus:border-amber-500/60 font-mono text-xs`,
                                                            autoFocus: !0
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsx)(`button`, {
                                                    onClick: ()=>s(),
                                                    className: `px-4 py-2.5 bg-amber-500/20 border border-amber-500/40 text-amber-300 rounded-xl text-xs font-semibold hover:bg-amber-500/30 transition-colors`,
                                                    children: `Analyze`
                                                })
                                            ]
                                        })
                                    ]
                                }),
                                (0, L.jsxs)(`div`, {
                                    children: [
                                        (0, L.jsx)(`label`, {
                                            className: `block text-[11px] font-medium text-muted-foreground mb-1.5`,
                                            children: `Suggested Workspace Symbols`
                                        }),
                                        (0, L.jsx)(`div`, {
                                            className: `flex flex-wrap gap-2`,
                                            children: [
                                                `CreateModelTool`,
                                                `BlastRadiusTool`,
                                                `Agent::new`,
                                                `compact_history`
                                            ].map((e)=>(0, L.jsx)(`button`, {
                                                    onClick: ()=>{
                                                        i(e), s(e);
                                                    },
                                                    className: `px-2.5 py-1 bg-white/5 border border-white/10 rounded-lg text-xs font-mono text-white/70 hover:text-white hover:bg-white/10 transition-colors`,
                                                    children: e
                                                }, e))
                                        })
                                    ]
                                }),
                                (0, L.jsxs)(`div`, {
                                    className: `bg-black/30 border border-white/10 rounded-xl p-4 flex items-start gap-3 text-xs text-white/70`,
                                    children: [
                                        (0, L.jsx)(oe, {
                                            className: `w-5 h-5 text-amber-400 shrink-0 mt-0.5`
                                        }),
                                        (0, L.jsxs)(`div`, {
                                            children: [
                                                (0, L.jsx)(`p`, {
                                                    className: `font-semibold text-white mb-1`,
                                                    children: `How Blast-Radius Analysis Works`
                                                }),
                                                (0, L.jsx)(`p`, {
                                                    className: `leading-relaxed`,
                                                    children: `Tempest AI performs tree-sitter AST parsing across all workspace files to calculate reference counts, identify caller call-sites, assign a risk score, and generate recommended verification commands.`
                                                })
                                            ]
                                        })
                                    ]
                                })
                            ]
                        }),
                        (0, L.jsxs)(`div`, {
                            className: `flex items-center justify-between px-6 py-4 border-t border-white/10 bg-white/5`,
                            children: [
                                (0, L.jsxs)(`button`, {
                                    onClick: ()=>{
                                        r.trim() && (I(`cargo test ${r.trim()}`), n(!1));
                                    },
                                    className: `px-3.5 py-2 bg-white/5 border border-white/10 rounded-xl text-xs font-semibold text-white/80 hover:text-white hover:bg-white/10 transition-colors flex items-center gap-1.5`,
                                    children: [
                                        (0, L.jsx)(Me, {
                                            className: `w-3.5 h-3.5 text-accent`
                                        }),
                                        `Run Targeted Tests`
                                    ]
                                }),
                                (0, L.jsxs)(`div`, {
                                    className: `flex gap-2`,
                                    children: [
                                        (0, L.jsx)(`button`, {
                                            onClick: ()=>n(!1),
                                            className: `px-4 py-2 rounded-xl text-xs font-semibold text-muted-foreground hover:text-white transition-colors`,
                                            children: `Cancel`
                                        }),
                                        (0, L.jsx)(`button`, {
                                            onClick: ()=>s(),
                                            className: `px-5 py-2 bg-gradient-to-r from-amber-500 to-orange-600 rounded-xl text-xs font-semibold text-black shadow-lg shadow-amber-500/20 hover:opacity-90 transition-all font-semibold`,
                                            children: `Inspect Blast Radius`
                                        })
                                    ]
                                })
                            ]
                        })
                    ]
                })
            })
        });
    }
    function Ut() {
        let e = (0, P.useRef)(null), t = (t, n)=>{
            if (e.current && e.current.readyState === WebSocket.OPEN) try {
                return e.current.send(JSON.stringify({
                    type: t,
                    payload: n
                })), !0;
            } catch (e) {
                return console.error(`❌ [NEXUS]: Send error:`, e), !1;
            }
            return !1;
        };
        return (0, P.useEffect)(()=>{
            window.sendNexus = t;
            let n, r = ()=>{
                let a = new WebSocket(`ws://localhost:8080/ws`);
                e.current = a, a.onopen = ()=>{
                    console.log(`📡 [NEXUS]: Connection established.`), F.getState().setConnected(!0), t(`ListFiles`, {
                        path: `.`
                    }), t(`GetHistory`, {}), t(`GetMemories`, {}), t(`GetSocialGraph`, {});
                }, a.onerror = (e)=>{
                    console.error(`❌ [NEXUS]: Socket error occurred:`, e), F.getState().setConnected(!1);
                }, a.onclose = ()=>{
                    console.log(`❌ [NEXUS]: Connection lost. Retrying...`);
                    let e = F.getState();
                    e.setConnected(!1), e.setStreaming(!1), n = setTimeout(r, 2e3);
                }, a.onmessage = (e)=>{
                    try {
                        i(JSON.parse(e.data));
                    } catch (e) {
                        console.error(`❌ [NEXUS]: Failed to parse WS message:`, e);
                    }
                };
            }, i = (e)=>{
                let n = F.getState();
                switch(e.type){
                    case `History`:
                        n.setMessages(e.payload.messages || []);
                        break;
                    case `StreamToken`:
                        n.appendStreamContent(e.payload.token);
                        break;
                    case `ReasoningToken`:
                        n.appendReasoningContent(e.payload.token);
                        break;
                    case `Done`:
                        n.commitStream();
                        break;
                    case `Telemetry`:
                        n.setMetrics(e.payload.cpu, e.payload.gpu, `${e.payload.ram}`);
                        break;
                    case `PlayerTelemetry`:
                        n.setGameTelemetry(e.payload), n.setGameConnected(!0);
                        break;
                    case `CommMessage`:
                        n.addCommMessage({
                            id: Date.now().toString() + Math.random().toString(36).substring(2, 7),
                            sender: e.payload.sender,
                            text: e.payload.text,
                            timestamp: e.payload.timestamp || new Date().toLocaleTimeString()
                        });
                        break;
                    case `InferenceMetrics`:
                        e.payload.tps != null && n.setTps(`${e.payload.tps} t/s`), e.payload.ctx_used != null && n.setCtxUsed(e.payload.ctx_used), e.payload.ctx_total != null && n.setCtxTotal(e.payload.ctx_total), e.payload.kv_cache_hit_pct != null && n.setKvCacheHitPct(e.payload.kv_cache_hit_pct), (e.payload.planning_duration_ms != null || e.payload.executing_duration_ms != null || e.payload.verifying_duration_ms != null) && n.setPhaseDurations(e.payload.planning_duration_ms ?? null, e.payload.executing_duration_ms ?? null, e.payload.verifying_duration_ms ?? null);
                        break;
                    case `FileTree`:
                        n.setExplorer(e.payload.current_path, e.payload.items);
                        break;
                    case `FolderItems`:
                        window.dispatchEvent(new CustomEvent(`folder-items`, {
                            detail: e.payload
                        }));
                        break;
                    case `FileContent`:
                        {
                            let t = e.payload.path || `unknown`, r = t.split(`.`).pop() || ``;
                            n.setActiveFile({
                                name: t,
                                content: e.payload.content,
                                ext: r
                            });
                            break;
                        }
                    case `TerminalOutput`:
                        _t(), window.dispatchEvent(new CustomEvent(`terminal-output`, {
                            detail: e.payload.data
                        }));
                        break;
                    case `BackendInfo`:
                        n.setBackendInfo(e.payload.backend, e.payload.planner, e.payload.executor, e.payload.verifier);
                        break;
                    case `AgentStateChange`:
                        n.setAgentPhase(e.payload.state), e.payload.state === `Done` && (n.setActiveTools([]), n.setStreaming(!1));
                        break;
                    case `ActiveTools`:
                        n.setActiveTools(e.payload.tools);
                        break;
                    case `ToolStart`:
                        e.payload.name === `run_command` ? ht() : dt(), n.addActiveToolExecution(e.payload.name, e.payload.args);
                        break;
                    case `ToolResult`:
                        e.payload.success ? ft() : pt(), n.addToolResult({
                            name: e.payload.name,
                            args: e.payload.args,
                            output: e.payload.output,
                            success: e.payload.success
                        }), n.updateActiveToolExecution(e.payload.name, e.payload.args, e.payload.success ? `success` : `error`, e.payload.output), e.payload.name === `store_memory` && e.payload.success && t(`GetMemories`, {});
                        break;
                    case `SafeModeRequest`:
                        console.log(`🔒 [NEXUS]: SafeModeRequest received`, e.payload), n.setSafeModeRequest({
                            rationale: e.payload.rationale,
                            diff: e.payload.diff
                        });
                        break;
                    case `AskUserRequest`:
                        console.log(`❓ [NEXUS]: AskUserRequest received`, e.payload), n.setAskUserRequest({
                            question: e.payload.question
                        });
                        break;
                    case `Memories`:
                        n.setMemories(e.payload.memories || []);
                        break;
                    case `TurnReviewRequest`:
                        console.log(`🔍 [NEXUS]: TurnReviewRequest received`, e.payload), n.setTurnReviewRequest({
                            diff: e.payload.diff,
                            files: e.payload.files || []
                        });
                        break;
                    case `SearchResults`:
                        n.setSearchResults(e.payload.matches || []), n.setSearching(!1);
                        break;
                    case `SocialGraphData`:
                        n.setSocialGraph(e.payload.graph);
                        break;
                    case `NpcDialogueResponse`:
                        n.setLastNpcDialogue(e.payload);
                        break;
                    case `Error`:
                        n.appendStreamContent(`\n\n**System Error:** ${e.payload.message}\n`), n.commitStream(), n.clearReasoning(), n.setStreaming(!1);
                        break;
                }
            };
            return r(), ()=>{
                clearTimeout(n), e.current && e.current.close();
            };
        }, []), {
            sendNexus: t
        };
    }
    var Wt = `/assets/tempest_wasm_bg-CoIbC3KN.wasm`, Gt = async (e = {}, t)=>{
        let n;
        if (t.startsWith(`data:`)) {
            let r = t.replace(/^data:.*?base64,/, ``), i;
            if (typeof Buffer == `function` && typeof Buffer.from == `function`) i = Buffer.from(r, `base64`);
            else if (typeof atob == `function`) {
                let e = atob(r);
                i = new Uint8Array(e.length);
                for(let t = 0; t < e.length; t++)i[t] = e.charCodeAt(t);
            } else throw Error(`Cannot decode base64-encoded data URL`);
            n = await WebAssembly.instantiate(i, e);
        } else {
            let r = await fetch(t), i = r.headers.get(`Content-Type`) || ``;
            if (`instantiateStreaming` in WebAssembly && i.startsWith(`application/wasm`)) n = await WebAssembly.instantiateStreaming(r, e);
            else {
                let t = await r.arrayBuffer();
                n = await WebAssembly.instantiate(t, e);
            }
        }
        return n.instance.exports;
    }, Kt = class e {
        static __wrap(t) {
            let n = Object.create(e.prototype);
            return n.__wbg_ptr = t, hd.register(n, n.__wbg_ptr, n), n;
        }
        __destroy_into_raw() {
            let e = this.__wbg_ptr;
            return this.__wbg_ptr = 0, hd.unregister(this), e;
        }
        free() {
            let e = this.__destroy_into_raw();
            $.__wbg_dashboard_free(e, 0);
        }
        render() {
            $.dashboard_render(this.__wbg_ptr);
        }
        resize(e, t) {
            $.dashboard_resize(this.__wbg_ptr, e, t);
        }
    };
    Symbol.dispose && (Kt.prototype[Symbol.dispose] = Kt.prototype.free);
    function qt(e) {
        let t = Z(e, $.__wbindgen_malloc, $.__wbindgen_realloc), n = Q;
        return $.initialize_dashboard(t, n);
    }
    function Jt(e) {
        return e.Window;
    }
    function Yt(e) {
        return e.WorkerGlobalScope;
    }
    function Xt(e) {
        let t = e, n = typeof t == `boolean` ? t : void 0;
        return X(n) ? 16777215 : +!!n;
    }
    function Zt(e, t) {
        let n = Z(_d(t), $.__wbindgen_malloc, $.__wbindgen_realloc), r = Q;
        q().setInt32(e + 4, r, !0), q().setInt32(e + 0, n, !0);
    }
    function Qt(e) {
        return typeof e == `function`;
    }
    function $t(e) {
        return e === null;
    }
    function en(e) {
        return e === void 0;
    }
    function tn(e, t) {
        let n = t, r = typeof n == `number` ? n : void 0;
        q().setFloat64(e + 8, X(r) ? 0 : r, !0), q().setInt32(e + 0, !X(r), !0);
    }
    function nn(e, t) {
        let n = t, r = typeof n == `string` ? n : void 0;
        var i = X(r) ? 0 : Z(r, $.__wbindgen_malloc, $.__wbindgen_realloc), a = Q;
        q().setInt32(e + 4, a, !0), q().setInt32(e + 0, i, !0);
    }
    function rn(e, t) {
        throw Error(J(e, t));
    }
    function an(e) {
        e._wbg_cb_unref();
    }
    function on(e, t) {
        e.activeTexture(t >>> 0);
    }
    function sn(e, t) {
        e.activeTexture(t >>> 0);
    }
    function U(e, t, n) {
        e.attachShader(t, n);
    }
    function cn(e, t, n) {
        e.attachShader(t, n);
    }
    function ln(e, t, n) {
        e.beginQuery(t >>> 0, n);
    }
    function un() {
        return Y(function(e, t) {
            return e.beginRenderPass(t);
        }, arguments);
    }
    function dn(e, t, n, r, i) {
        e.bindAttribLocation(t, n >>> 0, J(r, i));
    }
    function fn(e, t, n, r, i) {
        e.bindAttribLocation(t, n >>> 0, J(r, i));
    }
    function pn(e, t, n, r, i, a) {
        e.bindBufferRange(t >>> 0, n >>> 0, r, i, a);
    }
    function mn(e, t, n) {
        e.bindBuffer(t >>> 0, n);
    }
    function hn(e, t, n) {
        e.bindBuffer(t >>> 0, n);
    }
    function gn(e, t, n) {
        e.bindFramebuffer(t >>> 0, n);
    }
    function _n(e, t, n) {
        e.bindFramebuffer(t >>> 0, n);
    }
    function vn(e, t, n) {
        e.bindRenderbuffer(t >>> 0, n);
    }
    function yn(e, t, n) {
        e.bindRenderbuffer(t >>> 0, n);
    }
    function bn(e, t, n) {
        e.bindSampler(t >>> 0, n);
    }
    function xn(e, t, n) {
        e.bindTexture(t >>> 0, n);
    }
    function Sn(e, t, n) {
        e.bindTexture(t >>> 0, n);
    }
    function Cn(e, t) {
        e.bindVertexArrayOES(t);
    }
    function wn(e, t) {
        e.bindVertexArray(t);
    }
    function Tn(e, t, n, r, i) {
        e.blendColor(t, n, r, i);
    }
    function En(e, t, n, r, i) {
        e.blendColor(t, n, r, i);
    }
    function Dn(e, t, n) {
        e.blendEquationSeparate(t >>> 0, n >>> 0);
    }
    function On(e, t, n) {
        e.blendEquationSeparate(t >>> 0, n >>> 0);
    }
    function kn(e, t) {
        e.blendEquation(t >>> 0);
    }
    function An(e, t) {
        e.blendEquation(t >>> 0);
    }
    function jn(e, t, n, r, i) {
        e.blendFuncSeparate(t >>> 0, n >>> 0, r >>> 0, i >>> 0);
    }
    function Mn(e, t, n, r, i) {
        e.blendFuncSeparate(t >>> 0, n >>> 0, r >>> 0, i >>> 0);
    }
    function Nn(e, t, n) {
        e.blendFunc(t >>> 0, n >>> 0);
    }
    function Pn(e, t, n) {
        e.blendFunc(t >>> 0, n >>> 0);
    }
    function Fn(e, t, n, r, i, a, o, s, c, l, u) {
        e.blitFramebuffer(t, n, r, i, a, o, s, c, l >>> 0, u >>> 0);
    }
    function In(e, t, n, r) {
        e.bufferData(t >>> 0, n, r >>> 0);
    }
    function Ln(e, t, n, r) {
        e.bufferData(t >>> 0, n, r >>> 0);
    }
    function Rn(e, t, n, r) {
        e.bufferData(t >>> 0, n, r >>> 0);
    }
    function zn(e, t, n, r) {
        e.bufferData(t >>> 0, n, r >>> 0);
    }
    function Bn(e, t, n, r) {
        e.bufferSubData(t >>> 0, n, r);
    }
    function Vn(e, t, n, r) {
        e.bufferSubData(t >>> 0, n, r);
    }
    function Hn() {
        return Y(function(e, t, n) {
            return e.call(t, n);
        }, arguments);
    }
    function Un(e, t, n, r, i) {
        e.clearBufferfv(t >>> 0, n, G(r, i));
    }
    function Wn(e, t, n, r, i) {
        e.clearBufferiv(t >>> 0, n, K(r, i));
    }
    function Gn(e, t, n, r, i) {
        e.clearBufferuiv(t >>> 0, n, xd(r, i));
    }
    function Kn(e, t) {
        e.clearDepth(t);
    }
    function qn(e, t) {
        e.clearDepth(t);
    }
    function Jn(e, t) {
        e.clearStencil(t);
    }
    function Yn(e, t) {
        e.clearStencil(t);
    }
    function Xn(e, t) {
        e.clear(t >>> 0);
    }
    function Zn(e, t) {
        e.clear(t >>> 0);
    }
    function Qn(e) {
        return e.clientHeight;
    }
    function $n(e, t, n, r) {
        return e.clientWaitSync(t, n >>> 0, r >>> 0);
    }
    function er(e) {
        return e.clientWidth;
    }
    function tr(e, t, n, r, i) {
        e.colorMask(t !== 0, n !== 0, r !== 0, i !== 0);
    }
    function nr(e, t, n, r, i) {
        e.colorMask(t !== 0, n !== 0, r !== 0, i !== 0);
    }
    function rr(e, t) {
        e.compileShader(t);
    }
    function ir(e, t) {
        e.compileShader(t);
    }
    function ar(e, t, n, r, i, a, o, s, c, l) {
        e.compressedTexSubImage2D(t >>> 0, n, r, i, a, o, s >>> 0, c, l);
    }
    function or(e, t, n, r, i, a, o, s, c) {
        e.compressedTexSubImage2D(t >>> 0, n, r, i, a, o, s >>> 0, c);
    }
    function sr(e, t, n, r, i, a, o, s, c) {
        e.compressedTexSubImage2D(t >>> 0, n, r, i, a, o, s >>> 0, c);
    }
    function cr(e, t, n, r, i, a, o, s, c, l, u, d) {
        e.compressedTexSubImage3D(t >>> 0, n, r, i, a, o, s, c, l >>> 0, u, d);
    }
    function lr(e, t, n, r, i, a, o, s, c, l, u) {
        e.compressedTexSubImage3D(t >>> 0, n, r, i, a, o, s, c, l >>> 0, u);
    }
    function ur() {
        return Y(function(e, t) {
            e.configure(t);
        }, arguments);
    }
    function dr(e, t, n, r, i, a) {
        e.copyBufferSubData(t >>> 0, n >>> 0, r, i, a);
    }
    function fr(e, t, n, r, i, a, o, s, c) {
        e.copyTexSubImage2D(t >>> 0, n, r, i, a, o, s, c);
    }
    function pr(e, t, n, r, i, a, o, s, c) {
        e.copyTexSubImage2D(t >>> 0, n, r, i, a, o, s, c);
    }
    function mr(e, t, n, r, i, a, o, s, c, l) {
        e.copyTexSubImage3D(t >>> 0, n, r, i, a, o, s, c, l);
    }
    function hr() {
        return Y(function(e, t) {
            return e.createBindGroupLayout(t);
        }, arguments);
    }
    function gr(e, t) {
        return e.createBindGroup(t);
    }
    function _r(e) {
        let t = e.createBuffer();
        return X(t) ? 0 : W(t);
    }
    function vr(e) {
        let t = e.createBuffer();
        return X(t) ? 0 : W(t);
    }
    function yr() {
        return Y(function(e, t) {
            return e.createBuffer(t);
        }, arguments);
    }
    function br(e, t) {
        return e.createCommandEncoder(t);
    }
    function xr(e) {
        let t = e.createFramebuffer();
        return X(t) ? 0 : W(t);
    }
    function Sr(e) {
        let t = e.createFramebuffer();
        return X(t) ? 0 : W(t);
    }
    function Cr(e, t) {
        return e.createPipelineLayout(t);
    }
    function wr(e) {
        let t = e.createProgram();
        return X(t) ? 0 : W(t);
    }
    function Tr(e) {
        let t = e.createProgram();
        return X(t) ? 0 : W(t);
    }
    function Er(e) {
        let t = e.createQuery();
        return X(t) ? 0 : W(t);
    }
    function Dr() {
        return Y(function(e, t) {
            return e.createRenderPipeline(t);
        }, arguments);
    }
    function Or(e) {
        let t = e.createRenderbuffer();
        return X(t) ? 0 : W(t);
    }
    function kr(e) {
        let t = e.createRenderbuffer();
        return X(t) ? 0 : W(t);
    }
    function Ar(e) {
        let t = e.createSampler();
        return X(t) ? 0 : W(t);
    }
    function jr(e, t) {
        return e.createShaderModule(t);
    }
    function Mr(e, t) {
        let n = e.createShader(t >>> 0);
        return X(n) ? 0 : W(n);
    }
    function Nr(e, t) {
        let n = e.createShader(t >>> 0);
        return X(n) ? 0 : W(n);
    }
    function Pr(e) {
        let t = e.createTexture();
        return X(t) ? 0 : W(t);
    }
    function Fr(e) {
        let t = e.createTexture();
        return X(t) ? 0 : W(t);
    }
    function Ir(e) {
        let t = e.createVertexArrayOES();
        return X(t) ? 0 : W(t);
    }
    function Lr(e) {
        let t = e.createVertexArray();
        return X(t) ? 0 : W(t);
    }
    function Rr() {
        return Y(function(e, t) {
            return e.createView(t);
        }, arguments);
    }
    function zr(e, t) {
        e.cullFace(t >>> 0);
    }
    function Br(e, t) {
        e.cullFace(t >>> 0);
    }
    function Vr(e) {
        return Kt.__wrap(e);
    }
    function Hr(e, t) {
        e.deleteBuffer(t);
    }
    function Ur(e, t) {
        e.deleteBuffer(t);
    }
    function Wr(e, t) {
        e.deleteFramebuffer(t);
    }
    function Gr(e, t) {
        e.deleteFramebuffer(t);
    }
    function Kr(e, t) {
        e.deleteProgram(t);
    }
    function qr(e, t) {
        e.deleteProgram(t);
    }
    function Jr(e, t) {
        e.deleteQuery(t);
    }
    function Yr(e, t) {
        e.deleteRenderbuffer(t);
    }
    function Xr(e, t) {
        e.deleteRenderbuffer(t);
    }
    function Zr(e, t) {
        e.deleteSampler(t);
    }
    function Qr(e, t) {
        e.deleteShader(t);
    }
    function $r(e, t) {
        e.deleteShader(t);
    }
    function ei(e, t) {
        e.deleteSync(t);
    }
    function ti(e, t) {
        e.deleteTexture(t);
    }
    function ni(e, t) {
        e.deleteTexture(t);
    }
    function ri(e, t) {
        e.deleteVertexArrayOES(t);
    }
    function ii(e, t) {
        e.deleteVertexArray(t);
    }
    function ai(e, t) {
        e.depthFunc(t >>> 0);
    }
    function oi(e, t) {
        e.depthFunc(t >>> 0);
    }
    function si(e, t) {
        e.depthMask(t !== 0);
    }
    function ci(e, t) {
        e.depthMask(t !== 0);
    }
    function li(e, t, n) {
        e.depthRange(t, n);
    }
    function ui(e, t, n) {
        e.depthRange(t, n);
    }
    function di(e) {
        e.destroy();
    }
    function fi(e, t) {
        e.disableVertexAttribArray(t >>> 0);
    }
    function pi(e, t) {
        e.disableVertexAttribArray(t >>> 0);
    }
    function mi(e, t) {
        e.disable(t >>> 0);
    }
    function hi(e, t) {
        e.disable(t >>> 0);
    }
    function gi(e) {
        let t = e.document;
        return X(t) ? 0 : W(t);
    }
    function _i(e, t, n, r, i) {
        e.drawArraysInstancedANGLE(t >>> 0, n, r, i);
    }
    function vi(e, t, n, r, i) {
        e.drawArraysInstanced(t >>> 0, n, r, i);
    }
    function yi(e, t, n, r) {
        e.drawArrays(t >>> 0, n, r);
    }
    function bi(e, t, n, r) {
        e.drawArrays(t >>> 0, n, r);
    }
    function xi(e, t) {
        e.drawBuffersWEBGL(t);
    }
    function Si(e, t) {
        e.drawBuffers(t);
    }
    function Ci(e, t, n, r, i, a) {
        e.drawElementsInstancedANGLE(t >>> 0, n, r >>> 0, i, a);
    }
    function wi(e, t, n, r, i, a) {
        e.drawElementsInstanced(t >>> 0, n, r >>> 0, i, a);
    }
    function Ti(e, t, n, r, i) {
        e.draw(t >>> 0, n >>> 0, r >>> 0, i >>> 0);
    }
    function Ei(e, t) {
        e.enableVertexAttribArray(t >>> 0);
    }
    function Di(e, t) {
        e.enableVertexAttribArray(t >>> 0);
    }
    function Oi(e, t) {
        e.enable(t >>> 0);
    }
    function ki(e, t) {
        e.enable(t >>> 0);
    }
    function Ai(e, t) {
        e.endQuery(t >>> 0);
    }
    function ji(e) {
        e.end();
    }
    function Mi(e, t) {
        let n, r;
        try {
            n = e, r = t, console.error(J(e, t));
        } finally{
            $.__wbindgen_free(n, r, 1);
        }
    }
    function Ni(e, t, n) {
        let r = e.fenceSync(t >>> 0, n >>> 0);
        return X(r) ? 0 : W(r);
    }
    function Pi(e) {
        return e.finish();
    }
    function Fi(e, t) {
        return e.finish(t);
    }
    function Ii(e) {
        e.flush();
    }
    function Li(e) {
        e.flush();
    }
    function Ri(e, t, n, r, i) {
        e.framebufferRenderbuffer(t >>> 0, n >>> 0, r >>> 0, i);
    }
    function zi(e, t, n, r, i) {
        e.framebufferRenderbuffer(t >>> 0, n >>> 0, r >>> 0, i);
    }
    function Bi(e, t, n, r, i, a) {
        e.framebufferTexture2D(t >>> 0, n >>> 0, r >>> 0, i, a);
    }
    function Vi(e, t, n, r, i, a) {
        e.framebufferTexture2D(t >>> 0, n >>> 0, r >>> 0, i, a);
    }
    function Hi(e, t, n, r, i, a) {
        e.framebufferTextureLayer(t >>> 0, n >>> 0, r, i, a);
    }
    function Ui(e, t, n, r, i, a, o) {
        e.framebufferTextureMultiviewOVR(t >>> 0, n >>> 0, r, i, a, o);
    }
    function Wi(e, t) {
        e.frontFace(t >>> 0);
    }
    function Gi(e, t) {
        e.frontFace(t >>> 0);
    }
    function Ki(e, t, n, r) {
        e.getBufferSubData(t >>> 0, n, r);
    }
    function qi() {
        return Y(function(e, t, n, r) {
            let i = e.getContext(J(t, n), r);
            return X(i) ? 0 : W(i);
        }, arguments);
    }
    function Ji() {
        return Y(function(e, t, n, r) {
            let i = e.getContext(J(t, n), r);
            return X(i) ? 0 : W(i);
        }, arguments);
    }
    function Yi() {
        return Y(function(e, t, n) {
            let r = e.getContext(J(t, n));
            return X(r) ? 0 : W(r);
        }, arguments);
    }
    function Xi() {
        return Y(function(e, t, n) {
            let r = e.getContext(J(t, n));
            return X(r) ? 0 : W(r);
        }, arguments);
    }
    function Zi() {
        return Y(function(e) {
            return e.getCurrentTexture();
        }, arguments);
    }
    function Qi(e, t, n) {
        let r = e.getElementById(J(t, n));
        return X(r) ? 0 : W(r);
    }
    function $i() {
        return Y(function(e, t, n) {
            let r = e.getExtension(J(t, n));
            return X(r) ? 0 : W(r);
        }, arguments);
    }
    function ea() {
        return Y(function(e, t, n) {
            return e.getIndexedParameter(t >>> 0, n >>> 0);
        }, arguments);
    }
    function ta() {
        return Y(function(e, t) {
            return e.getParameter(t >>> 0);
        }, arguments);
    }
    function na() {
        return Y(function(e, t) {
            return e.getParameter(t >>> 0);
        }, arguments);
    }
    function ra(e) {
        let t = e.getPreferredCanvasFormat();
        return (ud.indexOf(t) + 1 || 96) - 1;
    }
    function ia(e, t, n) {
        let r = t.getProgramInfoLog(n);
        var i = X(r) ? 0 : Z(r, $.__wbindgen_malloc, $.__wbindgen_realloc), a = Q;
        q().setInt32(e + 4, a, !0), q().setInt32(e + 0, i, !0);
    }
    function aa(e, t, n) {
        let r = t.getProgramInfoLog(n);
        var i = X(r) ? 0 : Z(r, $.__wbindgen_malloc, $.__wbindgen_realloc), a = Q;
        q().setInt32(e + 4, a, !0), q().setInt32(e + 0, i, !0);
    }
    function oa(e, t, n) {
        return e.getProgramParameter(t, n >>> 0);
    }
    function sa(e, t, n) {
        return e.getProgramParameter(t, n >>> 0);
    }
    function ca(e, t, n) {
        return e.getQueryParameter(t, n >>> 0);
    }
    function la(e, t, n) {
        let r = t.getShaderInfoLog(n);
        var i = X(r) ? 0 : Z(r, $.__wbindgen_malloc, $.__wbindgen_realloc), a = Q;
        q().setInt32(e + 4, a, !0), q().setInt32(e + 0, i, !0);
    }
    function ua(e, t, n) {
        let r = t.getShaderInfoLog(n);
        var i = X(r) ? 0 : Z(r, $.__wbindgen_malloc, $.__wbindgen_realloc), a = Q;
        q().setInt32(e + 4, a, !0), q().setInt32(e + 0, i, !0);
    }
    function da(e, t, n) {
        return e.getShaderParameter(t, n >>> 0);
    }
    function fa(e, t, n) {
        return e.getShaderParameter(t, n >>> 0);
    }
    function pa(e) {
        let t = e.getSupportedExtensions();
        return X(t) ? 0 : W(t);
    }
    function ma(e) {
        let t = e.getSupportedProfiles();
        return X(t) ? 0 : W(t);
    }
    function ha(e, t, n) {
        return e.getSyncParameter(t, n >>> 0);
    }
    function ga(e, t, n, r) {
        return e.getUniformBlockIndex(t, J(n, r));
    }
    function _a(e, t, n, r) {
        let i = e.getUniformLocation(t, J(n, r));
        return X(i) ? 0 : W(i);
    }
    function va(e, t, n, r) {
        let i = e.getUniformLocation(t, J(n, r));
        return X(i) ? 0 : W(i);
    }
    function ya(e, t) {
        let n = e[t >>> 0];
        return X(n) ? 0 : W(n);
    }
    function ba(e, t) {
        return e[t >>> 0];
    }
    function xa(e) {
        return e.gpu;
    }
    function Sa(e) {
        return e.height;
    }
    function Ca(e, t, n) {
        return e.includes(t, n);
    }
    function wa(e) {
        let t;
        try {
            t = e instanceof GPUAdapter;
        } catch  {
            t = !1;
        }
        return t;
    }
    function Ta(e) {
        let t;
        try {
            t = e instanceof GPUCanvasContext;
        } catch  {
            t = !1;
        }
        return t;
    }
    function Ea(e) {
        let t;
        try {
            t = e instanceof HTMLCanvasElement;
        } catch  {
            t = !1;
        }
        return t;
    }
    function Da(e) {
        let t;
        try {
            t = e instanceof WebGL2RenderingContext;
        } catch  {
            t = !1;
        }
        return t;
    }
    function Oa(e) {
        let t;
        try {
            t = e instanceof Window;
        } catch  {
            t = !1;
        }
        return t;
    }
    function ka() {
        return Y(function(e, t, n) {
            e.invalidateFramebuffer(t >>> 0, n);
        }, arguments);
    }
    function Aa(e, t) {
        return Object.is(e, t);
    }
    function ja(e, t) {
        let n = t.label, r = Z(n, $.__wbindgen_malloc, $.__wbindgen_realloc), i = Q;
        q().setInt32(e + 4, i, !0), q().setInt32(e + 0, r, !0);
    }
    function Ma(e) {
        return e.length;
    }
    function Na(e, t) {
        e.linkProgram(t);
    }
    function Pa(e, t) {
        e.linkProgram(t);
    }
    function Fa(e, t) {
        console.log(J(e, t));
    }
    function Ia(e, t, n, r) {
        return e.mapAsync(t >>> 0, n, r);
    }
    function La(e) {
        return e.navigator;
    }
    function Ra(e) {
        return e.navigator;
    }
    function za() {
        return Error();
    }
    function Ba() {
        return [];
    }
    function Va() {
        return {};
    }
    function Ha(e, t) {
        try {
            var n = {
                a: e,
                b: t
            };
            return new Promise((e, t)=>{
                let r = n.a;
                n.a = 0;
                try {
                    return Ku(r, n.b, e, t);
                } finally{
                    n.a = r;
                }
            });
        } finally{
            n.a = 0;
        }
    }
    function Ua(e) {
        return e.now();
    }
    function Wa(e) {
        return [
            e
        ];
    }
    function Ga(e) {
        return e.onSubmittedWorkDone();
    }
    function Ka(e) {
        let t = e.performance;
        return X(t) ? 0 : W(t);
    }
    function qa(e, t, n) {
        e.pixelStorei(t >>> 0, n);
    }
    function Ja(e, t, n) {
        e.pixelStorei(t >>> 0, n);
    }
    function Ya(e, t, n) {
        e.polygonOffset(t, n);
    }
    function Xa(e, t, n) {
        e.polygonOffset(t, n);
    }
    function Za(e, t) {
        return e.push(t);
    }
    function Qa(e, t, n) {
        e.queryCounterEXT(t, n >>> 0);
    }
    function $a() {
        return Y(function(e, t, n) {
            return e.querySelectorAll(J(t, n));
        }, arguments);
    }
    function eo() {
        return Y(function(e, t, n) {
            let r = e.querySelector(J(t, n));
            return X(r) ? 0 : W(r);
        }, arguments);
    }
    function to(e) {
        return e.queueMicrotask;
    }
    function no(e) {
        queueMicrotask(e);
    }
    function ro(e) {
        return e.queue;
    }
    function io(e, t) {
        e.readBuffer(t >>> 0);
    }
    function ao() {
        return Y(function(e, t, n, r, i, a, o, s) {
            e.readPixels(t, n, r, i, a >>> 0, o >>> 0, s);
        }, arguments);
    }
    function oo() {
        return Y(function(e, t, n, r, i, a, o, s) {
            e.readPixels(t, n, r, i, a >>> 0, o >>> 0, s);
        }, arguments);
    }
    function so() {
        return Y(function(e, t, n, r, i, a, o, s) {
            e.readPixels(t, n, r, i, a >>> 0, o >>> 0, s);
        }, arguments);
    }
    function co(e, t, n, r, i, a) {
        e.renderbufferStorageMultisample(t >>> 0, n, r >>> 0, i, a);
    }
    function lo(e, t, n, r, i) {
        e.renderbufferStorage(t >>> 0, n >>> 0, r, i);
    }
    function uo(e, t, n, r, i) {
        e.renderbufferStorage(t >>> 0, n >>> 0, r, i);
    }
    function fo(e, t) {
        return e.requestAdapter(t);
    }
    function po() {
        return Y(function(e, t) {
            return e.requestAnimationFrame(t);
        }, arguments);
    }
    function mo(e, t) {
        return e.requestDevice(t);
    }
    function ho(e) {
        return Promise.resolve(e);
    }
    function go(e, t, n, r) {
        e.samplerParameterf(t, n >>> 0, r);
    }
    function _o(e, t, n, r) {
        e.samplerParameteri(t, n >>> 0, r);
    }
    function vo(e, t, n, r, i) {
        e.scissor(t, n, r, i);
    }
    function yo(e, t, n, r, i) {
        e.scissor(t, n, r, i);
    }
    function bo() {
        return Y(function(e, t, n, r, i, a, o) {
            e.setBindGroup(t >>> 0, n, xd(r, i), a, o >>> 0);
        }, arguments);
    }
    function xo(e, t, n) {
        e.setBindGroup(t >>> 0, n);
    }
    function So(e, t) {
        e.setPipeline(t);
    }
    function Co() {
        return Y(function(e, t, n) {
            return Reflect.set(e, t, n);
        }, arguments);
    }
    function wo(e, t) {
        e.a = t;
    }
    function To(e, t) {
        e.access = sd[t];
    }
    function Eo(e, t) {
        e.alpha = t;
    }
    function Do(e, t) {
        e.alphaMode = Zu[t];
    }
    function Oo(e, t) {
        e.alphaToCoverageEnabled = t !== 0;
    }
    function ko(e, t) {
        e.arrayLayerCount = t >>> 0;
    }
    function Ao(e, t) {
        e.arrayStride = t;
    }
    function jo(e, t) {
        e.aspect = ld[t];
    }
    function Mo(e, t) {
        e.attributes = t;
    }
    function No(e, t) {
        e.b = t;
    }
    function Po(e, t) {
        e.baseArrayLayer = t >>> 0;
    }
    function Fo(e, t) {
        e.baseMipLevel = t >>> 0;
    }
    function Io(e, t) {
        e.beginningOfPassWriteIndex = t >>> 0;
    }
    function Lo(e, t) {
        e.bindGroupLayouts = t;
    }
    function Ro(e, t) {
        e.binding = t >>> 0;
    }
    function zo(e, t) {
        e.binding = t >>> 0;
    }
    function Bo(e, t) {
        e.blend = t;
    }
    function Vo(e, t) {
        e.buffer = t;
    }
    function Ho(e, t) {
        e.buffer = t;
    }
    function Uo(e, t) {
        e.buffers = t;
    }
    function Wo(e, t) {
        e.clearValue = t;
    }
    function Go(e, t, n) {
        e.code = J(t, n);
    }
    function Ko(e, t) {
        e.colorAttachments = t;
    }
    function qo(e, t) {
        e.color = t;
    }
    function Jo(e, t) {
        e.compare = Qu[t];
    }
    function Yo(e, t) {
        e.count = t >>> 0;
    }
    function Xo(e, t) {
        e.cullMode = $u[t];
    }
    function Zo(e, t) {
        e.depthBias = t;
    }
    function Qo(e, t) {
        e.depthBiasClamp = t;
    }
    function $o(e, t) {
        e.depthBiasSlopeScale = t;
    }
    function es(e, t) {
        e.depthClearValue = t;
    }
    function ts(e, t) {
        e.depthCompare = Qu[t];
    }
    function ns(e, t) {
        e.depthFailOp = od[t];
    }
    function rs(e, t) {
        e.depthLoadOp = nd[t];
    }
    function is(e, t) {
        e.depthReadOnly = t !== 0;
    }
    function as(e, t) {
        e.depthStencil = t;
    }
    function os(e, t) {
        e.depthStencilAttachment = t;
    }
    function ss(e, t) {
        e.depthStoreOp = cd[t];
    }
    function cs(e, t) {
        e.depthWriteEnabled = t !== 0;
    }
    function ls(e, t) {
        e.device = t;
    }
    function us(e, t) {
        e.dimension = fd[t];
    }
    function ds(e, t) {
        e.dstFactor = Ju[t];
    }
    function fs(e, t) {
        e.endOfPassWriteIndex = t >>> 0;
    }
    function ps(e, t) {
        e.entries = t;
    }
    function ms(e, t) {
        e.entries = t;
    }
    function hs(e, t, n) {
        e.entryPoint = J(t, n);
    }
    function gs(e, t, n) {
        e.entryPoint = J(t, n);
    }
    function _s(e, t) {
        e.externalTexture = t;
    }
    function vs(e, t) {
        e.failOp = od[t];
    }
    function ys(e, t) {
        e.format = ud[t];
    }
    function bs(e, t) {
        e.format = pd[t];
    }
    function xs(e, t) {
        e.format = ud[t];
    }
    function Ss(e, t) {
        e.format = ud[t];
    }
    function Cs(e, t) {
        e.format = ud[t];
    }
    function ws(e, t) {
        e.format = ud[t];
    }
    function Ts(e, t) {
        e.fragment = t;
    }
    function Es(e, t) {
        e.frontFace = ed[t];
    }
    function Ds(e, t) {
        e.g = t;
    }
    function Os(e, t) {
        e.hasDynamicOffset = t !== 0;
    }
    function ks(e, t) {
        e.height = t >>> 0;
    }
    function As(e, t) {
        e.height = t >>> 0;
    }
    function js(e, t, n) {
        e.label = J(t, n);
    }
    function Ms(e, t, n) {
        e.label = J(t, n);
    }
    function Ns(e, t, n) {
        e.label = J(t, n);
    }
    function Ps(e, t, n) {
        e.label = J(t, n);
    }
    function Fs(e, t, n) {
        e.label = J(t, n);
    }
    function Is(e, t, n) {
        e.label = J(t, n);
    }
    function Ls(e, t, n) {
        e.label = J(t, n);
    }
    function Rs(e, t, n) {
        e.label = J(t, n);
    }
    function zs(e, t, n) {
        e.label = J(t, n);
    }
    function Bs(e, t, n) {
        e.label = J(t, n);
    }
    function Vs(e, t, n) {
        e.label = J(t, n);
    }
    function Hs(e, t) {
        e.layout = t;
    }
    function Us(e, t) {
        e.layout = t;
    }
    function Ws(e, t) {
        e.loadOp = nd[t];
    }
    function Gs(e, t) {
        e.mappedAtCreation = t !== 0;
    }
    function Ks(e, t) {
        e.mask = t >>> 0;
    }
    function qs(e, t) {
        e.minBindingSize = t;
    }
    function Js(e, t) {
        e.mipLevelCount = t >>> 0;
    }
    function Ys(e, t) {
        e.module = t;
    }
    function Xs(e, t) {
        e.module = t;
    }
    function Zs(e, t) {
        e.multisample = t;
    }
    function Qs(e, t) {
        e.multisampled = t !== 0;
    }
    function $s(e, t) {
        e.offset = t;
    }
    function ec(e, t) {
        e.offset = t;
    }
    function tc(e, t) {
        e.operation = Yu[t];
    }
    function nc(e, t) {
        e.passOp = od[t];
    }
    function rc(e, t) {
        e.powerPreference = rd[t];
    }
    function ic(e, t) {
        e.primitive = t;
    }
    function ac(e, t) {
        e.querySet = t;
    }
    function oc(e, t) {
        e.r = t;
    }
    function sc(e, t) {
        e.requiredFeatures = t;
    }
    function cc(e, t) {
        e.requiredLimits = t;
    }
    function lc(e, t) {
        e.resolveTarget = t;
    }
    function uc(e, t) {
        e.resource = t;
    }
    function dc(e, t) {
        e.sampleType = dd[t];
    }
    function fc(e, t) {
        e.sampler = t;
    }
    function pc(e, t) {
        e.shaderLocation = t >>> 0;
    }
    function mc(e, t) {
        e.size = t;
    }
    function hc(e, t) {
        e.size = t;
    }
    function gc(e, t) {
        e.srcFactor = Ju[t];
    }
    function _c(e, t) {
        e.stencilBack = t;
    }
    function vc(e, t) {
        e.stencilClearValue = t >>> 0;
    }
    function yc(e, t) {
        e.stencilFront = t;
    }
    function bc(e, t) {
        e.stencilLoadOp = nd[t];
    }
    function xc(e, t) {
        e.stencilReadMask = t >>> 0;
    }
    function Sc(e, t) {
        e.stencilReadOnly = t !== 0;
    }
    function Cc(e, t) {
        e.stencilStoreOp = cd[t];
    }
    function wc(e, t) {
        e.stencilWriteMask = t >>> 0;
    }
    function Tc(e, t) {
        e.stepMode = md[t];
    }
    function Ec(e, t) {
        e.storageTexture = t;
    }
    function Dc(e, t) {
        e.storeOp = cd[t];
    }
    function Oc(e, t) {
        e.stripIndexFormat = td[t];
    }
    function kc(e, t) {
        e.targets = t;
    }
    function Ac(e, t) {
        e.texture = t;
    }
    function jc(e, t) {
        e.timestampWrites = t;
    }
    function Mc(e, t) {
        e.topology = id[t];
    }
    function Nc(e, t) {
        e.type = Xu[t];
    }
    function Pc(e, t) {
        e.type = ad[t];
    }
    function Fc(e, t) {
        e.unclippedDepth = t !== 0;
    }
    function Ic(e, t) {
        e.usage = t >>> 0;
    }
    function Lc(e, t) {
        e.usage = t >>> 0;
    }
    function Rc(e, t) {
        e.usage = t >>> 0;
    }
    function zc(e, t) {
        e.vertex = t;
    }
    function Bc(e, t) {
        e.view = t;
    }
    function Vc(e, t) {
        e.view = t;
    }
    function Hc(e, t) {
        e.viewDimension = fd[t];
    }
    function Uc(e, t) {
        e.viewDimension = fd[t];
    }
    function Wc(e, t) {
        e.viewFormats = t;
    }
    function Gc(e, t) {
        e.visibility = t >>> 0;
    }
    function Kc(e, t) {
        e.width = t >>> 0;
    }
    function qc(e, t) {
        e.width = t >>> 0;
    }
    function Jc(e, t) {
        e.writeMask = t >>> 0;
    }
    function Yc(e, t, n, r) {
        e.shaderSource(t, J(n, r));
    }
    function Xc(e, t, n, r) {
        e.shaderSource(t, J(n, r));
    }
    function Zc(e, t) {
        let n = t.stack, r = Z(n, $.__wbindgen_malloc, $.__wbindgen_realloc), i = Q;
        q().setInt32(e + 4, i, !0), q().setInt32(e + 0, r, !0);
    }
    function Qc() {
        let e = typeof global > `u` ? null : global;
        return X(e) ? 0 : W(e);
    }
    function $c() {
        let e = typeof globalThis > `u` ? null : globalThis;
        return X(e) ? 0 : W(e);
    }
    function el() {
        let e = typeof self > `u` ? null : self;
        return X(e) ? 0 : W(e);
    }
    function tl() {
        let e = typeof window > `u` ? null : window;
        return X(e) ? 0 : W(e);
    }
    function nl(e, t, n, r, i) {
        e.stencilFuncSeparate(t >>> 0, n >>> 0, r, i >>> 0);
    }
    function rl(e, t, n, r, i) {
        e.stencilFuncSeparate(t >>> 0, n >>> 0, r, i >>> 0);
    }
    function il(e, t, n) {
        e.stencilMaskSeparate(t >>> 0, n >>> 0);
    }
    function al(e, t, n) {
        e.stencilMaskSeparate(t >>> 0, n >>> 0);
    }
    function ol(e, t) {
        e.stencilMask(t >>> 0);
    }
    function sl(e, t) {
        e.stencilMask(t >>> 0);
    }
    function cl(e, t, n, r, i) {
        e.stencilOpSeparate(t >>> 0, n >>> 0, r >>> 0, i >>> 0);
    }
    function ll(e, t, n, r, i) {
        e.stencilOpSeparate(t >>> 0, n >>> 0, r >>> 0, i >>> 0);
    }
    function ul(e, t) {
        e.submit(t);
    }
    function dl() {
        return Y(function(e, t, n, r, i, a, o, s, c, l) {
            e.texImage2D(t >>> 0, n, r, i, a, o, s >>> 0, c >>> 0, l);
        }, arguments);
    }
    function fl() {
        return Y(function(e, t, n, r, i, a, o, s, c, l) {
            e.texImage2D(t >>> 0, n, r, i, a, o, s >>> 0, c >>> 0, l);
        }, arguments);
    }
    function pl() {
        return Y(function(e, t, n, r, i, a, o, s, c, l) {
            e.texImage2D(t >>> 0, n, r, i, a, o, s >>> 0, c >>> 0, l);
        }, arguments);
    }
    function ml() {
        return Y(function(e, t, n, r, i, a, o, s, c, l, u) {
            e.texImage3D(t >>> 0, n, r, i, a, o, s, c >>> 0, l >>> 0, u);
        }, arguments);
    }
    function hl() {
        return Y(function(e, t, n, r, i, a, o, s, c, l, u) {
            e.texImage3D(t >>> 0, n, r, i, a, o, s, c >>> 0, l >>> 0, u);
        }, arguments);
    }
    function gl(e, t, n, r) {
        e.texParameteri(t >>> 0, n >>> 0, r);
    }
    function _l(e, t, n, r) {
        e.texParameteri(t >>> 0, n >>> 0, r);
    }
    function vl(e, t, n, r, i, a) {
        e.texStorage2D(t >>> 0, n, r >>> 0, i, a);
    }
    function yl(e, t, n, r, i, a, o) {
        e.texStorage3D(t >>> 0, n, r >>> 0, i, a, o);
    }
    function bl() {
        return Y(function(e, t, n, r, i, a, o, s, c, l) {
            e.texSubImage2D(t >>> 0, n, r, i, a, o, s >>> 0, c >>> 0, l);
        }, arguments);
    }
    function xl() {
        return Y(function(e, t, n, r, i, a, o, s, c, l) {
            e.texSubImage2D(t >>> 0, n, r, i, a, o, s >>> 0, c >>> 0, l);
        }, arguments);
    }
    function Sl() {
        return Y(function(e, t, n, r, i, a, o, s, c, l) {
            e.texSubImage2D(t >>> 0, n, r, i, a, o, s >>> 0, c >>> 0, l);
        }, arguments);
    }
    function Cl() {
        return Y(function(e, t, n, r, i, a, o, s, c, l) {
            e.texSubImage2D(t >>> 0, n, r, i, a, o, s >>> 0, c >>> 0, l);
        }, arguments);
    }
    function wl() {
        return Y(function(e, t, n, r, i, a, o, s, c, l) {
            e.texSubImage2D(t >>> 0, n, r, i, a, o, s >>> 0, c >>> 0, l);
        }, arguments);
    }
    function Tl() {
        return Y(function(e, t, n, r, i, a, o, s, c, l) {
            e.texSubImage2D(t >>> 0, n, r, i, a, o, s >>> 0, c >>> 0, l);
        }, arguments);
    }
    function El() {
        return Y(function(e, t, n, r, i, a, o, s, c, l) {
            e.texSubImage2D(t >>> 0, n, r, i, a, o, s >>> 0, c >>> 0, l);
        }, arguments);
    }
    function Dl() {
        return Y(function(e, t, n, r, i, a, o, s, c, l) {
            e.texSubImage2D(t >>> 0, n, r, i, a, o, s >>> 0, c >>> 0, l);
        }, arguments);
    }
    function Ol() {
        return Y(function(e, t, n, r, i, a, o, s, c, l, u, d) {
            e.texSubImage3D(t >>> 0, n, r, i, a, o, s, c, l >>> 0, u >>> 0, d);
        }, arguments);
    }
    function kl() {
        return Y(function(e, t, n, r, i, a, o, s, c, l, u, d) {
            e.texSubImage3D(t >>> 0, n, r, i, a, o, s, c, l >>> 0, u >>> 0, d);
        }, arguments);
    }
    function Al() {
        return Y(function(e, t, n, r, i, a, o, s, c, l, u, d) {
            e.texSubImage3D(t >>> 0, n, r, i, a, o, s, c, l >>> 0, u >>> 0, d);
        }, arguments);
    }
    function jl() {
        return Y(function(e, t, n, r, i, a, o, s, c, l, u, d) {
            e.texSubImage3D(t >>> 0, n, r, i, a, o, s, c, l >>> 0, u >>> 0, d);
        }, arguments);
    }
    function Ml() {
        return Y(function(e, t, n, r, i, a, o, s, c, l, u, d) {
            e.texSubImage3D(t >>> 0, n, r, i, a, o, s, c, l >>> 0, u >>> 0, d);
        }, arguments);
    }
    function Nl() {
        return Y(function(e, t, n, r, i, a, o, s, c, l, u, d) {
            e.texSubImage3D(t >>> 0, n, r, i, a, o, s, c, l >>> 0, u >>> 0, d);
        }, arguments);
    }
    function Pl() {
        return Y(function(e, t, n, r, i, a, o, s, c, l, u, d) {
            e.texSubImage3D(t >>> 0, n, r, i, a, o, s, c, l >>> 0, u >>> 0, d);
        }, arguments);
    }
    function Fl(e, t, n) {
        return e.then(t, n);
    }
    function Il(e, t, n) {
        return e.then(t, n);
    }
    function Ll(e, t) {
        return e.then(t);
    }
    function Rl(e, t, n) {
        e.uniform1f(t, n);
    }
    function zl(e, t, n) {
        e.uniform1f(t, n);
    }
    function Bl(e, t, n) {
        e.uniform1i(t, n);
    }
    function Vl(e, t, n) {
        e.uniform1i(t, n);
    }
    function Hl(e, t, n) {
        e.uniform1ui(t, n >>> 0);
    }
    function Ul(e, t, n, r) {
        e.uniform2fv(t, G(n, r));
    }
    function Wl(e, t, n, r) {
        e.uniform2fv(t, G(n, r));
    }
    function Gl(e, t, n, r) {
        e.uniform2iv(t, K(n, r));
    }
    function Kl(e, t, n, r) {
        e.uniform2iv(t, K(n, r));
    }
    function ql(e, t, n, r) {
        e.uniform2uiv(t, xd(n, r));
    }
    function Jl(e, t, n, r) {
        e.uniform3fv(t, G(n, r));
    }
    function Yl(e, t, n, r) {
        e.uniform3fv(t, G(n, r));
    }
    function Xl(e, t, n, r) {
        e.uniform3iv(t, K(n, r));
    }
    function Zl(e, t, n, r) {
        e.uniform3iv(t, K(n, r));
    }
    function Ql(e, t, n, r) {
        e.uniform3uiv(t, xd(n, r));
    }
    function $l(e, t, n, r, i, a) {
        e.uniform4f(t, n, r, i, a);
    }
    function eu(e, t, n, r, i, a) {
        e.uniform4f(t, n, r, i, a);
    }
    function tu(e, t, n, r) {
        e.uniform4fv(t, G(n, r));
    }
    function nu(e, t, n, r) {
        e.uniform4fv(t, G(n, r));
    }
    function ru(e, t, n, r) {
        e.uniform4iv(t, K(n, r));
    }
    function iu(e, t, n, r) {
        e.uniform4iv(t, K(n, r));
    }
    function au(e, t, n, r) {
        e.uniform4uiv(t, xd(n, r));
    }
    function ou(e, t, n, r) {
        e.uniformBlockBinding(t, n >>> 0, r >>> 0);
    }
    function su(e, t, n, r, i) {
        e.uniformMatrix2fv(t, n !== 0, G(r, i));
    }
    function cu(e, t, n, r, i) {
        e.uniformMatrix2fv(t, n !== 0, G(r, i));
    }
    function lu(e, t, n, r, i) {
        e.uniformMatrix2x3fv(t, n !== 0, G(r, i));
    }
    function uu(e, t, n, r, i) {
        e.uniformMatrix2x4fv(t, n !== 0, G(r, i));
    }
    function du(e, t, n, r, i) {
        e.uniformMatrix3fv(t, n !== 0, G(r, i));
    }
    function fu(e, t, n, r, i) {
        e.uniformMatrix3fv(t, n !== 0, G(r, i));
    }
    function pu(e, t, n, r, i) {
        e.uniformMatrix3x2fv(t, n !== 0, G(r, i));
    }
    function mu(e, t, n, r, i) {
        e.uniformMatrix3x4fv(t, n !== 0, G(r, i));
    }
    function hu(e, t, n, r, i) {
        e.uniformMatrix4fv(t, n !== 0, G(r, i));
    }
    function gu(e, t, n, r, i) {
        e.uniformMatrix4fv(t, n !== 0, G(r, i));
    }
    function _u(e, t, n, r, i) {
        e.uniformMatrix4x2fv(t, n !== 0, G(r, i));
    }
    function vu(e, t, n, r, i) {
        e.uniformMatrix4x3fv(t, n !== 0, G(r, i));
    }
    function yu(e) {
        e.unmap();
    }
    function bu(e, t) {
        e.useProgram(t);
    }
    function xu(e, t) {
        e.useProgram(t);
    }
    function Su(e, t, n) {
        e.vertexAttribDivisorANGLE(t >>> 0, n >>> 0);
    }
    function Cu(e, t, n) {
        e.vertexAttribDivisor(t >>> 0, n >>> 0);
    }
    function wu(e, t, n, r, i, a) {
        e.vertexAttribIPointer(t >>> 0, n, r >>> 0, i, a);
    }
    function Tu(e, t, n, r, i, a, o) {
        e.vertexAttribPointer(t >>> 0, n, r >>> 0, i !== 0, a, o);
    }
    function Eu(e, t, n, r, i, a, o) {
        e.vertexAttribPointer(t >>> 0, n, r >>> 0, i !== 0, a, o);
    }
    function Du(e, t, n, r, i) {
        e.viewport(t, n, r, i);
    }
    function Ou(e, t, n, r, i) {
        e.viewport(t, n, r, i);
    }
    function ku(e) {
        return e.width;
    }
    function Au() {
        return Y(function(e, t, n, r, i, a, o) {
            e.writeBuffer(t, n, Sd(r, i), a, o);
        }, arguments);
    }
    function ju(e, t) {
        return Rd(e, t, Gu);
    }
    function Mu(e, t) {
        return Rd(e, t, Wu);
    }
    function Nu(e, t) {
        return Rd(e, t, qu);
    }
    function Pu(e) {
        return e;
    }
    function Fu(e, t) {
        return G(e, t);
    }
    function Iu(e, t) {
        return vd(e, t);
    }
    function Lu(e, t) {
        return K(e, t);
    }
    function Ru(e, t) {
        return yd(e, t);
    }
    function zu(e, t) {
        return bd(e, t);
    }
    function Bu(e, t) {
        return xd(e, t);
    }
    function Vu(e, t) {
        return Sd(e, t);
    }
    function Hu(e, t) {
        return J(e, t);
    }
    function Uu() {
        let e = $.__wbindgen_externrefs, t = e.grow(4);
        e.set(0, void 0), e.set(t + 0, void 0), e.set(t + 1, null), e.set(t + 2, !0), e.set(t + 3, !1);
    }
    function Wu(e, t, n) {
        $.wasm_bindgen_a08aeafd9b55c23c___convert__closures_____invoke___wasm_bindgen_a08aeafd9b55c23c___JsValue______true_(e, t, n);
    }
    function Gu(e, t, n) {
        let r = $.wasm_bindgen_a08aeafd9b55c23c___convert__closures_____invoke___wasm_bindgen_a08aeafd9b55c23c___JsValue__core_37ee0ce0c4cd57d5___result__Result_____wasm_bindgen_a08aeafd9b55c23c___JsError___true_(e, t, n);
        if (r[1]) throw zd(r[0]);
    }
    function Ku(e, t, n, r) {
        $.wasm_bindgen_a08aeafd9b55c23c___convert__closures_____invoke___js_sys_c27fa935c9036963___Function_fn_wasm_bindgen_a08aeafd9b55c23c___JsValue_____wasm_bindgen_a08aeafd9b55c23c___sys__Undefined___js_sys_c27fa935c9036963___Function_fn_wasm_bindgen_a08aeafd9b55c23c___JsValue_____wasm_bindgen_a08aeafd9b55c23c___sys__Undefined_______true_(e, t, n, r);
    }
    function qu(e, t, n) {
        $.wasm_bindgen_a08aeafd9b55c23c___convert__closures_____invoke___f64______true_(e, t, n);
    }
    var Ju = [
        `zero`,
        `one`,
        `src`,
        `one-minus-src`,
        `src-alpha`,
        `one-minus-src-alpha`,
        `dst`,
        `one-minus-dst`,
        `dst-alpha`,
        `one-minus-dst-alpha`,
        `src-alpha-saturated`,
        `constant`,
        `one-minus-constant`,
        `src1`,
        `one-minus-src1`,
        `src1-alpha`,
        `one-minus-src1-alpha`
    ], Yu = [
        `add`,
        `subtract`,
        `reverse-subtract`,
        `min`,
        `max`
    ], Xu = [
        `uniform`,
        `storage`,
        `read-only-storage`
    ], Zu = [
        `opaque`,
        `premultiplied`
    ], Qu = [
        `never`,
        `less`,
        `equal`,
        `less-equal`,
        `greater`,
        `not-equal`,
        `greater-equal`,
        `always`
    ], $u = [
        `none`,
        `front`,
        `back`
    ], ed = [
        `ccw`,
        `cw`
    ], td = [
        `uint16`,
        `uint32`
    ], nd = [
        `load`,
        `clear`
    ], rd = [
        `low-power`,
        `high-performance`
    ], id = [
        `point-list`,
        `line-list`,
        `line-strip`,
        `triangle-list`,
        `triangle-strip`
    ], ad = [
        `filtering`,
        `non-filtering`,
        `comparison`
    ], od = [
        `keep`,
        `zero`,
        `replace`,
        `invert`,
        `increment-clamp`,
        `decrement-clamp`,
        `increment-wrap`,
        `decrement-wrap`
    ], sd = [
        `write-only`,
        `read-only`,
        `read-write`
    ], cd = [
        `store`,
        `discard`
    ], ld = [
        `all`,
        `stencil-only`,
        `depth-only`
    ], ud = `r8unorm.r8snorm.r8uint.r8sint.r16uint.r16sint.r16float.rg8unorm.rg8snorm.rg8uint.rg8sint.r32uint.r32sint.r32float.rg16uint.rg16sint.rg16float.rgba8unorm.rgba8unorm-srgb.rgba8snorm.rgba8uint.rgba8sint.bgra8unorm.bgra8unorm-srgb.rgb9e5ufloat.rgb10a2uint.rgb10a2unorm.rg11b10ufloat.rg32uint.rg32sint.rg32float.rgba16uint.rgba16sint.rgba16float.rgba32uint.rgba32sint.rgba32float.stencil8.depth16unorm.depth24plus.depth24plus-stencil8.depth32float.depth32float-stencil8.bc1-rgba-unorm.bc1-rgba-unorm-srgb.bc2-rgba-unorm.bc2-rgba-unorm-srgb.bc3-rgba-unorm.bc3-rgba-unorm-srgb.bc4-r-unorm.bc4-r-snorm.bc5-rg-unorm.bc5-rg-snorm.bc6h-rgb-ufloat.bc6h-rgb-float.bc7-rgba-unorm.bc7-rgba-unorm-srgb.etc2-rgb8unorm.etc2-rgb8unorm-srgb.etc2-rgb8a1unorm.etc2-rgb8a1unorm-srgb.etc2-rgba8unorm.etc2-rgba8unorm-srgb.eac-r11unorm.eac-r11snorm.eac-rg11unorm.eac-rg11snorm.astc-4x4-unorm.astc-4x4-unorm-srgb.astc-5x4-unorm.astc-5x4-unorm-srgb.astc-5x5-unorm.astc-5x5-unorm-srgb.astc-6x5-unorm.astc-6x5-unorm-srgb.astc-6x6-unorm.astc-6x6-unorm-srgb.astc-8x5-unorm.astc-8x5-unorm-srgb.astc-8x6-unorm.astc-8x6-unorm-srgb.astc-8x8-unorm.astc-8x8-unorm-srgb.astc-10x5-unorm.astc-10x5-unorm-srgb.astc-10x6-unorm.astc-10x6-unorm-srgb.astc-10x8-unorm.astc-10x8-unorm-srgb.astc-10x10-unorm.astc-10x10-unorm-srgb.astc-12x10-unorm.astc-12x10-unorm-srgb.astc-12x12-unorm.astc-12x12-unorm-srgb`.split(`.`), dd = [
        `float`,
        `unfilterable-float`,
        `depth`,
        `sint`,
        `uint`
    ], fd = [
        `1d`,
        `2d`,
        `2d-array`,
        `cube`,
        `cube-array`,
        `3d`
    ], pd = `uint8.uint8x2.uint8x4.sint8.sint8x2.sint8x4.unorm8.unorm8x2.unorm8x4.snorm8.snorm8x2.snorm8x4.uint16.uint16x2.uint16x4.sint16.sint16x2.sint16x4.unorm16.unorm16x2.unorm16x4.snorm16.snorm16x2.snorm16x4.float16.float16x2.float16x4.float32.float32x2.float32x3.float32x4.uint32.uint32x2.uint32x3.uint32x4.sint32.sint32x2.sint32x3.sint32x4.unorm10-10-10-2.unorm8x4-bgra`.split(`.`), md = [
        `vertex`,
        `instance`
    ], hd = typeof FinalizationRegistry > `u` ? {
        register: ()=>{},
        unregister: ()=>{}
    } : new FinalizationRegistry((e)=>$.__wbg_dashboard_free(e, 1));
    function W(e) {
        let t = $.__externref_table_alloc();
        return $.__wbindgen_externrefs.set(t, e), t;
    }
    var gd = typeof FinalizationRegistry > `u` ? {
        register: ()=>{},
        unregister: ()=>{}
    } : new FinalizationRegistry((e)=>$.__wbindgen_destroy_closure(e.a, e.b));
    function _d(e) {
        let t = typeof e;
        if (t == `number` || t == `boolean` || e == null) return `${e}`;
        if (t == `string`) return `"${e}"`;
        if (t == `symbol`) {
            let t = e.description;
            return t == null ? `Symbol` : `Symbol(${t})`;
        }
        if (t == `function`) {
            let t = e.name;
            return typeof t == `string` && t.length > 0 ? `Function(${t})` : `Function`;
        }
        if (Array.isArray(e)) {
            let t = e.length, n = `[`;
            t > 0 && (n += _d(e[0]));
            for(let r = 1; r < t; r++)n += `, ` + _d(e[r]);
            return n += `]`, n;
        }
        let n = /\[object ([^\]]+)\]/.exec(toString.call(e)), r;
        if (n && n.length > 1) r = n[1];
        else return toString.call(e);
        if (r == `Object`) try {
            return `Object(` + JSON.stringify(e) + `)`;
        } catch  {
            return `Object`;
        }
        return e instanceof Error ? `${e.name}: ${e.message}\n${e.stack}` : r;
    }
    function G(e, t) {
        return e >>>= 0, Td().subarray(e / 4, e / 4 + t);
    }
    function vd(e, t) {
        return e >>>= 0, Dd().subarray(e / 2, e / 2 + t);
    }
    function K(e, t) {
        return e >>>= 0, kd().subarray(e / 4, e / 4 + t);
    }
    function yd(e, t) {
        return e >>>= 0, jd().subarray(e / 1, e / 1 + t);
    }
    function bd(e, t) {
        return e >>>= 0, Nd().subarray(e / 2, e / 2 + t);
    }
    function xd(e, t) {
        return e >>>= 0, Fd().subarray(e / 4, e / 4 + t);
    }
    function Sd(e, t) {
        return e >>>= 0, Ld().subarray(e / 1, e / 1 + t);
    }
    var Cd = null;
    function q() {
        return (Cd === null || Cd.buffer.detached === !0 || Cd.buffer.detached === void 0 && Cd.buffer !== $.memory.buffer) && (Cd = new DataView($.memory.buffer)), Cd;
    }
    var wd = null;
    function Td() {
        return (wd === null || wd.byteLength === 0) && (wd = new Float32Array($.memory.buffer)), wd;
    }
    var Ed = null;
    function Dd() {
        return (Ed === null || Ed.byteLength === 0) && (Ed = new Int16Array($.memory.buffer)), Ed;
    }
    var Od = null;
    function kd() {
        return (Od === null || Od.byteLength === 0) && (Od = new Int32Array($.memory.buffer)), Od;
    }
    var Ad = null;
    function jd() {
        return (Ad === null || Ad.byteLength === 0) && (Ad = new Int8Array($.memory.buffer)), Ad;
    }
    function J(e, t) {
        return Ud(e >>> 0, t);
    }
    var Md = null;
    function Nd() {
        return (Md === null || Md.byteLength === 0) && (Md = new Uint16Array($.memory.buffer)), Md;
    }
    var Pd = null;
    function Fd() {
        return (Pd === null || Pd.byteLength === 0) && (Pd = new Uint32Array($.memory.buffer)), Pd;
    }
    var Id = null;
    function Ld() {
        return (Id === null || Id.byteLength === 0) && (Id = new Uint8Array($.memory.buffer)), Id;
    }
    function Y(e, t) {
        try {
            return e.apply(this, t);
        } catch (e) {
            let t = W(e);
            $.__wbindgen_exn_store(t);
        }
    }
    function X(e) {
        return e == null;
    }
    function Rd(e, t, n) {
        let r = {
            a: e,
            b: t,
            cnt: 1
        }, i = (...e)=>{
            r.cnt++;
            let t = r.a;
            r.a = 0;
            try {
                return n(t, r.b, ...e);
            } finally{
                r.a = t, i._wbg_cb_unref();
            }
        };
        return i._wbg_cb_unref = ()=>{
            --r.cnt === 0 && ($.__wbindgen_destroy_closure(r.a, r.b), r.a = 0, gd.unregister(r));
        }, gd.register(i, r, r), i;
    }
    function Z(e, t, n) {
        if (n === void 0) {
            let n = Wd.encode(e), r = t(n.length, 1) >>> 0;
            return Ld().subarray(r, r + n.length).set(n), Q = n.length, r;
        }
        let r = e.length, i = t(r, 1) >>> 0, a = Ld(), o = 0;
        for(; o < r; o++){
            let t = e.charCodeAt(o);
            if (t > 127) break;
            a[i + o] = t;
        }
        if (o !== r) {
            o !== 0 && (e = e.slice(o)), i = n(i, r, r = o + e.length * 3, 1) >>> 0;
            let t = Ld().subarray(i + o, i + r), a = Wd.encodeInto(e, t);
            o += a.written, i = n(i, r, o, 1) >>> 0;
        }
        return Q = o, i;
    }
    function zd(e) {
        let t = $.__wbindgen_externrefs.get(e);
        return $.__externref_table_dealloc(e), t;
    }
    var Bd = new TextDecoder(`utf-8`, {
        ignoreBOM: !0,
        fatal: !0
    });
    Bd.decode();
    var Vd = 2146435072, Hd = 0;
    function Ud(e, t) {
        return Hd += t, Hd >= Vd && (Bd = new TextDecoder(`utf-8`, {
            ignoreBOM: !0,
            fatal: !0
        }), Bd.decode(), Hd = t), Bd.decode(Ld().subarray(e, e + t));
    }
    var Wd = new TextEncoder;
    `encodeInto` in Wd || (Wd.encodeInto = function(e, t) {
        let n = Wd.encode(e);
        return t.set(n), {
            read: e.length,
            written: n.length
        };
    });
    var Q = 0, $;
    function Gd(e) {
        $ = e;
    }
    var Kd = t({
        __abort_handler: ()=>$d,
        __externref_table_alloc: ()=>lf,
        __externref_table_dealloc: ()=>pf,
        __instance_terminated: ()=>ef,
        __wbg_dashboard_free: ()=>Jd,
        __wbindgen_destroy_closure: ()=>ff,
        __wbindgen_exn_store: ()=>cf,
        __wbindgen_externrefs: ()=>uf,
        __wbindgen_free: ()=>df,
        __wbindgen_malloc: ()=>of,
        __wbindgen_realloc: ()=>sf,
        __wbindgen_start: ()=>mf,
        dashboard_render: ()=>Yd,
        dashboard_resize: ()=>Xd,
        initialize_dashboard: ()=>Zd,
        memory: ()=>qd,
        start: ()=>Qd,
        wasm_bindgen_a08aeafd9b55c23c___convert__closures_____invoke___f64______true_: ()=>tf,
        wasm_bindgen_a08aeafd9b55c23c___convert__closures_____invoke___js_sys_c27fa935c9036963___Function_fn_wasm_bindgen_a08aeafd9b55c23c___JsValue_____wasm_bindgen_a08aeafd9b55c23c___sys__Undefined___js_sys_c27fa935c9036963___Function_fn_wasm_bindgen_a08aeafd9b55c23c___JsValue_____wasm_bindgen_a08aeafd9b55c23c___sys__Undefined_______true_: ()=>rf,
        wasm_bindgen_a08aeafd9b55c23c___convert__closures_____invoke___wasm_bindgen_a08aeafd9b55c23c___JsValue______true_: ()=>af,
        wasm_bindgen_a08aeafd9b55c23c___convert__closures_____invoke___wasm_bindgen_a08aeafd9b55c23c___JsValue__core_37ee0ce0c4cd57d5___result__Result_____wasm_bindgen_a08aeafd9b55c23c___JsError___true_: ()=>nf
    });
    URL = globalThis.URL;
    var { memory: qd, __wbg_dashboard_free: Jd, dashboard_render: Yd, dashboard_resize: Xd, initialize_dashboard: Zd, start: Qd, __abort_handler: $d, __instance_terminated: ef, wasm_bindgen_a08aeafd9b55c23c___convert__closures_____invoke___f64______true_: tf, wasm_bindgen_a08aeafd9b55c23c___convert__closures_____invoke___wasm_bindgen_a08aeafd9b55c23c___JsValue__core_37ee0ce0c4cd57d5___result__Result_____wasm_bindgen_a08aeafd9b55c23c___JsError___true_: nf, wasm_bindgen_a08aeafd9b55c23c___convert__closures_____invoke___js_sys_c27fa935c9036963___Function_fn_wasm_bindgen_a08aeafd9b55c23c___JsValue_____wasm_bindgen_a08aeafd9b55c23c___sys__Undefined___js_sys_c27fa935c9036963___Function_fn_wasm_bindgen_a08aeafd9b55c23c___JsValue_____wasm_bindgen_a08aeafd9b55c23c___sys__Undefined_______true_: rf, wasm_bindgen_a08aeafd9b55c23c___convert__closures_____invoke___wasm_bindgen_a08aeafd9b55c23c___JsValue______true_: af, __wbindgen_malloc: of, __wbindgen_realloc: sf, __wbindgen_exn_store: cf, __externref_table_alloc: lf, __wbindgen_externrefs: uf, __wbindgen_free: df, __wbindgen_destroy_closure: ff, __externref_table_dealloc: pf, __wbindgen_start: mf } = await Gt({
        "./tempest_wasm_bg.js": {
            __wbg_log_200443f8ef9972e4: Fa,
            __wbg_dashboard_new: Vr,
            __wbg_call_a6e5c5dce5018821: Hn,
            __wbg_new_typed_1824d93f294193e5: Ha,
            __wbg_set_a_5f6e488475272136: wo,
            __wbg_set_b_688365d692bba214: No,
            __wbg_set_g_d4d1d77cf8fdd362: Ds,
            __wbg_set_r_527e5a41c4b1a846: oc,
            __wbg_set_alpha_aa2e606e9e647b21: Eo,
            __wbg_set_color_bc393d7efc3c8594: qo,
            __wbg_set_entry_point_8db3b6d103e3b865: gs,
            __wbg_set_module_14e471fdd94c582d: Xs,
            __wbg_set_buffers_85a7238f4ef28ab4: Uo,
            __wbg_set_buffer_55f096330c8912b4: Vo,
            __wbg_set_size_1e6281b07cd39177: mc,
            __wbg_set_offset_73156b0e0b41d79a: $s,
            __wbg_set_entry_point_6fec5723cc790927: hs,
            __wbg_set_module_08ad08e736d8edbf: Ys,
            __wbg_set_targets_6b0b3bdd87f35668: kc,
            __wbg_set_binding_f3c188a8cd21455b: zo,
            __wbg_set_resource_fe385d2e3dadaf63: uc,
            __wbg_set_dst_factor_1ed75271a89a711e: ds,
            __wbg_set_src_factor_1c4f755f8676df1b: gc,
            __wbg_set_operation_b5862f5a1a143b30: tc,
            __wbg_set_front_face_50cdf4eb61504a46: Es,
            __wbg_set_unclipped_depth_5a4f7eb57fe006b2: Fc,
            __wbg_set_strip_index_format_0cd0510e166c4ec4: Oc,
            __wbg_set_topology_beefb3aca0612b00: Mc,
            __wbg_set_cull_mode_9d466c1ab414cac8: Xo,
            __wbg_set_shader_location_0ff30a733291a396: pc,
            __wbg_set_format_6606f5c1fba6f459: bs,
            __wbg_set_offset_8d9d9afffa18b591: ec,
            __wbg_set_mapped_at_creation_48de4735fab51e78: Gs,
            __wbg_set_size_41cd9255ca1e4242: hc,
            __wbg_set_usage_908213a4d4bb8bde: Lc,
            __wbg_set_label_cd567b7b35838e4c: zs,
            __wbg_set_write_mask_144b25e2bd909124: Jc,
            __wbg_set_format_abf7a1bc5425c56a: Ss,
            __wbg_set_blend_8d6e9c08b5702a09: Bo,
            __wbg_set_required_limits_3b031f66f838f4e3: cc,
            __wbg_set_required_features_54918de8185c5fab: sc,
            __wbg_set_label_bae57fb9f24fde5c: Is,
            __wbg_set_alpha_to_coverage_enabled_b4ce9c3f7f8b7ad7: Oo,
            __wbg_set_mask_0c49a66362fc0079: Ks,
            __wbg_set_count_26a934d1cd07d080: Yo,
            __wbg_set_depth_fail_op_5e42dc3e4c382951: ns,
            __wbg_set_compare_1509dc1a5420943f: Jo,
            __wbg_set_fail_op_77ab26c98f847b65: vs,
            __wbg_set_pass_op_e9470d1262fb8a8b: nc,
            __wbg_set_depth_bias_428c9340b0fd937b: Zo,
            __wbg_set_stencil_back_6ef4683123b19b25: _c,
            __wbg_set_depth_compare_30e9ea552da12fe2: ts,
            __wbg_set_stencil_front_aeb8580a97e5424b: yc,
            __wbg_set_depth_bias_clamp_f009599ca67fa30c: Qo,
            __wbg_set_stencil_read_mask_2954f260d47349ea: xc,
            __wbg_set_stencil_write_mask_3f8e9b3781814a95: wc,
            __wbg_set_depth_write_enabled_64c2e7f6fa4b6b7b: cs,
            __wbg_set_depth_bias_slope_scale_7125880b4cb7a951: $o,
            __wbg_set_format_f9341112e43ea182: ws,
            __wbg_set_attributes_05f9117fd32ca606: Mo,
            __wbg_set_array_stride_c2c009eabc18b5f6: Ao,
            __wbg_set_step_mode_a35aef328761c452: Tc,
            __wbg_set_entries_fc76ca4d7da6a709: ms,
            __wbg_set_layout_eeef59714f5bf48b: Us,
            __wbg_set_label_f92ae11c77d74198: Vs,
            __wbg_set_min_binding_size_689661b9ed25e083: qs,
            __wbg_set_has_dynamic_offset_7d30014fdbfe90c5: Os,
            __wbg_set_type_38961e08504ca674: Nc,
            __wbg_set_alpha_mode_92402195b3ae1ee7: Do,
            __wbg_set_view_formats_fe531a043efb71fa: Wc,
            __wbg_set_device_0d774b66e7288f72: ls,
            __wbg_set_format_d347899cd860709c: Cs,
            __wbg_set_usage_ae014e77ff77ce06: Rc,
            __wbg_set_visibility_1bca121a89accba5: Gc,
            __wbg_set_storage_texture_ab9eed9786337ef0: Ec,
            __wbg_set_external_texture_825fe2bc7a0c0603: _s,
            __wbg_set_binding_b6b0fe5c281b8c69: Ro,
            __wbg_set_buffer_e89095a9f0cafad3: Ho,
            __wbg_set_sampler_8c5d7fb1b02058c6: fc,
            __wbg_set_texture_e25a73da75cf5808: Ac,
            __wbg_set_timestamp_writes_c552d52fbb417005: jc,
            __wbg_set_color_attachments_abe67f6631926e28: Ko,
            __wbg_set_depth_stencil_attachment_1ee0d93bc3273369: os,
            __wbg_set_label_8fd860a36d2c7b74: Fs,
            __wbg_set_type_c1eebc19f8a6aeb9: Pc,
            __wbg_set_sample_type_7088b1efddce6a69: dc,
            __wbg_set_multisampled_40505c1381e1c32c: Qs,
            __wbg_set_view_dimension_3ed01b237e85826f: Uc,
            __wbg_set_power_preference_c0d3fa7ce46b1a2e: rc,
            __wbg_set_base_mip_level_e07a3efe9006d5ea: Fo,
            __wbg_set_mip_level_count_72f8bc1f80f7539b: Js,
            __wbg_set_base_array_layer_cc6c68d233489c4b: Po,
            __wbg_set_array_layer_count_daec613068108a9d: ko,
            __wbg_set_label_03d2396d4655a3e1: js,
            __wbg_set_usage_7f0dda8309469b1c: Ic,
            __wbg_set_aspect_a823a14d00d42d37: jo,
            __wbg_set_format_90860b0321868db4: xs,
            __wbg_set_dimension_174ad7e2fb67fb4e: us,
            __wbg_set_code_56e2d45ec1ff6c2d: Go,
            __wbg_set_label_be45aed56e4b9fee: Ls,
            __wbg_set_label_2d2227f4d5991e50: Ns,
            __wbg_set_label_d1c24b5a7a3ac31d: Bs,
            __wbg_set_bind_group_layouts_5325d038771af328: Lo,
            __wbg_set_label_2f592bd1be3db6b3: Ps,
            __wbg_set_multisample_85f073947b782d07: Zs,
            __wbg_set_depth_stencil_1bd50dbc450c8650: as,
            __wbg_set_layout_7c5ba5bdcde8a0f0: Hs,
            __wbg_set_vertex_a4951dd9a7a4ed54: zc,
            __wbg_set_label_c47c451211e2f6d2: Rs,
            __wbg_set_fragment_1a595620425637e1: Ts,
            __wbg_set_primitive_369241acd17871f1: ic,
            __wbg_set_entries_3017e6132f938c6e: ps,
            __wbg_set_label_1175a3329a06e52b: Ms,
            __wbg_set_clear_value_642701f928a5ccb3: Wo,
            __wbg_set_resolve_target_fe76b3f99cf72078: lc,
            __wbg_set_load_op_56844f51434037bf: Ws,
            __wbg_set_store_op_caeede4654b3d847: Dc,
            __wbg_set_view_bdeab150b5f0768c: Bc,
            __wbg_set_end_of_pass_write_index_e8f52fc08bc0603e: fs,
            __wbg_set_beginning_of_pass_write_index_27be5b0b35ec3de0: Io,
            __wbg_set_query_set_18679a8580267d5a: ac,
            __wbg_set_view_dimension_263387976511ebc9: Hc,
            __wbg_set_format_1786adb7bc74c7c9: ys,
            __wbg_set_access_091f317905cd76a5: To,
            __wbg_set_depth_load_op_34d430b74bb36d91: rs,
            __wbg_set_depth_store_op_0ea0a215313dbda7: ss,
            __wbg_set_depth_read_only_138a11b10c731094: is,
            __wbg_set_stencil_load_op_f20a90a66acd3d8c: bc,
            __wbg_set_stencil_store_op_477c4cf6422dfa3f: Cc,
            __wbg_set_depth_clear_value_442bf492734f63b6: es,
            __wbg_set_stencil_read_only_fb489d191b6d969b: Sc,
            __wbg_set_stencil_clear_value_10b58f674d0177c2: vc,
            __wbg_set_view_dbd0294573f64d05: Vc,
            __wbg_instanceof_GpuCanvasContext_1a39fd0621603553: Ta,
            __wbg_label_47480289cc2bce71: ja,
            __wbg_configure_3d64c677c7d68a15: ur,
            __wbg_getPreferredCanvasFormat_1b8495aeb1d11ab1: ra,
            __wbg_finish_087cb89c65c06eb1: Pi,
            __wbg_finish_cfaeede3baf55be1: Fi,
            __wbg_setPipeline_bab24dbce96903b9: So,
            __wbg_writeBuffer_b4bdd36178348ca5: Au,
            __wbg_end_414453a89205612c: ji,
            __wbg_getCurrentTexture_51975ae7185fd15f: Zi,
            __wbg_requestAdapter_9ff5c9d1ff271165: fo,
            __wbg_onSubmittedWorkDone_1460145eecea40ef: Ga,
            __wbg_beginRenderPass_10e1d8bb36f2f74e: un,
            __wbg_submit_1290d44bb76ecef4: ul,
            __wbg_destroy_b5b39f25f0799295: di,
            __wbg_requestDevice_c1c34f88a477e509: mo,
            __wbg_queue_65d985f3e6d786a6: ro,
            __wbg_createView_cc96b5bdd3d5bf5e: Rr,
            __wbg_setBindGroup_6124849cc8547086: xo,
            __wbg_createBindGroup_2320df4db188406c: gr,
            __wbg_createBindGroupLayout_9ea1a44942aaf13e: hr,
            __wbg_createBuffer_2f08c0205e04efca: yr,
            __wbg_setBindGroup_4ba56e1e0d26f244: bo,
            __wbg_createCommandEncoder_cd88faca35d9ed68: br,
            __wbg_mapAsync_bb0029907dd91181: Ia,
            __wbg_unmap_8f06698a75b8331a: yu,
            __wbg_createPipelineLayout_7a186f2e9bf0d605: Cr,
            __wbg_createRenderPipeline_f48187ba9f7701e8: Dr,
            __wbg_draw_ad0811de56a2d768: Ti,
            __wbg_createShaderModule_53701de4fb271c90: jr,
            __wbg_Window_a07901001eb4269f: Jt,
            __wbg_gpu_a7c12045c25d009a: xa,
            __wbg_WorkerGlobalScope_d1b9459d53a39f3d: Yt,
            __wbg_length_370319915dc99107: Ma,
            __wbg_instanceof_GpuAdapter_fc7b89fc546de0bc: wa,
            __wbg_then_16d107c451e9905d: Fl,
            __wbg_push_d2ae3af0c1217ae6: Za,
            __wbg_get_unchecked_6e0ad6d2a41b06f6: ba,
            __wbg_includes_78c9a3115b08eddc: Ca,
            __wbg_instanceof_Window_05ba1ee4f6781663: Oa,
            __wbg_uniform2iv_f84a24961c0cfcd0: Kl,
            __wbg_uniform3fv_95d1933ea1440725: Yl,
            __wbg_clearBufferuiv_df94a395d4915377: Gn,
            __wbg_uniform3iv_a3a7008990fd84f0: Zl,
            __wbg_uniform4fv_4ca8c114ca3de099: tu,
            __wbg_clear_53d71d234e14e4c1: Xn,
            __wbg_compressedTexSubImage2D_da01674d2975d1ae: or,
            __wbg_clearDepth_8b5d226aae155082: Kn,
            __wbg_clearStencil_a66fe23df6313fc7: Yn,
            __wbg_colorMask_44ebb91cad2502f2: tr,
            __wbg_compileShader_fc2e4b73240d4fd7: ir,
            __wbg_copyTexSubImage2D_c73f91f1d7022402: pr,
            __wbg_createBuffer_2075765bde5035d5: vr,
            __wbg_createFramebuffer_b24d2c80a8b9e7cc: xr,
            __wbg_compressedTexSubImage3D_04cb8b046c4321fe: cr,
            __wbg_createProgram_118becaac3a20318: wr,
            __wbg_createRenderbuffer_71af5c0d615e9271: Or,
            __wbg_compressedTexSubImage3D_af0228a80ffd5993: lr,
            __wbg_createShader_78bc8b7e9a88e1a8: Mr,
            __wbg_createTexture_0ee0fa5f924f3d14: Pr,
            __wbg_cullFace_62bbea3bef0e6b99: zr,
            __wbg_deleteBuffer_08eb938e35c27967: Hr,
            __wbg_deleteFramebuffer_d1a36e889b009344: Gr,
            __wbg_deleteProgram_09bd45a51105b2f6: Kr,
            __wbg_deleteRenderbuffer_ca999f7883b777af: Xr,
            __wbg_deleteShader_3120790d36063afe: Qr,
            __wbg_deleteTexture_2b163b157ea1be24: ti,
            __wbg_copyBufferSubData_cdf61f74aa6e0902: dr,
            __wbg_depthFunc_455cfeb8a9d2fb4c: ai,
            __wbg_depthMask_4bd6c73b1339d257: si,
            __wbg_depthRange_38b2287ffbea14fd: li,
            __wbg_clientWaitSync_cf8e49f8ba228377: $n,
            __wbg_uniform4iv_45ab52abcb3f882c: ru,
            __wbg_uniformMatrix2fv_769725d64641341f: su,
            __wbg_uniformMatrix3fv_33e96c7d29dc1e22: du,
            __wbg_uniformMatrix4fv_25115a23e04f6db7: hu,
            __wbg_activeTexture_92b04d918019d603: on,
            __wbg_attachShader_5f7f4077e124e23b: U,
            __wbg_bindAttribLocation_94202d7a59ab7863: fn,
            __wbg_bindBuffer_a01497b1abdcdd9a: hn,
            __wbg_bindFramebuffer_658e4b06f7ee8bb4: _n,
            __wbg_bindRenderbuffer_75e8469e930840fa: vn,
            __wbg_bindTexture_9b04b1b7c00d4dd6: Sn,
            __wbg_blendColor_793b560dc69ddd0b: Tn,
            __wbg_blendEquation_f5c5272993f6cb01: An,
            __wbg_blendEquationSeparate_c7e2b2261c94e1c5: On,
            __wbg_blendFunc_a854d7e4459150ba: Pn,
            __wbg_blendFuncSeparate_37156309688f8f88: jn,
            __wbg_compressedTexSubImage2D_c1362291573c7268: ar,
            __wbg_disable_40c3975167c1ee07: hi,
            __wbg_disableVertexAttribArray_160060fbd7e97de0: fi,
            __wbg_drawArrays_676becae0149ed65: yi,
            __wbg_copyTexSubImage3D_bfe7a14dac9ad777: mr,
            __wbg_createQuery_047c7c524e4ac4f8: Er,
            __wbg_enable_611804c0ac1504ce: ki,
            __wbg_createSampler_70c8392d98896235: Ar,
            __wbg_enableVertexAttribArray_4c08219124740f14: Ei,
            __wbg_createVertexArray_baf9eef7ea5a2c7a: Lr,
            __wbg_flush_db77b4a63d6b337d: Ii,
            __wbg_deleteQuery_0d1dcc4402a86ee1: Jr,
            __wbg_framebufferRenderbuffer_4404cf9f9cb76937: Ri,
            __wbg_deleteSampler_0abb528566c4ab3b: Zr,
            __wbg_getIndexedParameter_6d7a5bcccaa0f3e2: ea,
            __wbg_linkProgram_d7c71c539c8c6a43: Pa,
            __wbg_pixelStorei_2a93b18efde9acf8: qa,
            __wbg_getQueryParameter_919125495ccb17ca: ca,
            __wbg_polygonOffset_eccb68e40a18f861: Xa,
            __wbg_renderbufferStorage_ab5f745ff8efce3d: uo,
            __wbg_getSyncParameter_d8f6c145657a3550: ha,
            __wbg_scissor_573b844152316b8d: yo,
            __wbg_getUniformBlockIndex_cfee6ff6d323c784: ga,
            __wbg_shaderSource_4cf90af97621ff49: Yc,
            __wbg_invalidateFramebuffer_343bbfb15e6835fd: ka,
            __wbg_stencilFuncSeparate_35136c4e5153406f: nl,
            __wbg_stencilMask_1c99b79b516d12dd: ol,
            __wbg_stencilMaskSeparate_63976cc45fb94d84: al,
            __wbg_stencilOpSeparate_b2cb9af05b803e02: cl,
            __wbg_texParameteri_9d0daa263d3a863f: _l,
            __wbg_framebufferTexture2D_e1fb64212fcda219: Vi,
            __wbg_deleteSync_9b0e43580942a0f6: ei,
            __wbg_frontFace_fc6d98dafa42de87: Gi,
            __wbg_deleteVertexArray_475d4e969aac1dd0: ii,
            __wbg_drawArraysInstanced_51b161548a3f10c4: vi,
            __wbg_drawBuffers_1c1ec9b292442a2a: Si,
            __wbg_drawElementsInstanced_c7f96ea02e6d5326: wi,
            __wbg_endQuery_a50f7fc49cfe56e9: Ai,
            __wbg_fenceSync_fe2cdba4a0d73679: Ni,
            __wbg_getParameter_039a5899307fab55: ta,
            __wbg_framebufferTextureLayer_f2d9db097bfbb863: Hi,
            __wbg_getProgramInfoLog_c4762e0513468a26: ia,
            __wbg_getProgramParameter_b9995b56c258ac86: oa,
            __wbg_getShaderInfoLog_bc236afe696c1283: ua,
            __wbg_getBufferSubData_11018928c908ac2c: Ki,
            __wbg_getShaderParameter_cbcc0995e8e16214: fa,
            __wbg_getUniformLocation_24ef46cdda2148ab: _a,
            __wbg_uniform1f_b79d0c5667f9fb40: zl,
            __wbg_readBuffer_4271437a70aae481: io,
            __wbg_uniform1i_5830de6702add20a: Bl,
            __wbg_readPixels_5f013a7d85b23800: ao,
            __wbg_readPixels_82c9dee754d58176: oo,
            __wbg_uniform4f_b25e39808b830021: eu,
            __wbg_useProgram_182d120fe476921b: bu,
            __wbg_renderbufferStorageMultisample_5c6e5d20c0eaa6ba: co,
            __wbg_texImage3D_ef16a1f721b3f908: hl,
            __wbg_texStorage2D_7f947efc63dac273: vl,
            __wbg_texStorage3D_f8f2e4b3386736f9: yl,
            __wbg_texSubImage2D_d1af697e69f8a9e4: Tl,
            __wbg_texSubImage2D_047380bb2660e4f9: bl,
            __wbg_texSubImage2D_6a376bfc3a31436b: Sl,
            __wbg_texSubImage2D_98c43894eb217aa7: Cl,
            __wbg_samplerParameterf_0b3308eeb1faa3a1: go,
            __wbg_samplerParameteri_7b1b4091de49aabb: _o,
            __wbg_texImage2D_5abd8779d1d033c7: fl,
            __wbg_texImage2D_8d168171984f2a40: pl,
            __wbg_vertexAttribPointer_b300c8e000cdac93: Eu,
            __wbg_viewport_e8a16ca4a5085e5f: Ou,
            __wbg_texImage3D_bdd9bebe42ed1f52: ml,
            __wbg_texSubImage2D_5058af3d30a8e205: xl,
            __wbg_texSubImage2D_e107b4f88c19b920: Dl,
            __wbg_texSubImage2D_bed5e7a3cd81d409: wl,
            __wbg_texSubImage3D_8077e90ec309c414: jl,
            __wbg_texSubImage3D_45e498ae6298998c: Ol,
            __wbg_uniform1ui_cd7ad5581093b3df: Hl,
            __wbg_performance_3ef602e13d6c3b56: Ka,
            __wbg_uniform2fv_1b43656b33177d21: Ul,
            __wbg_getElementById_1cbd8f06dbe8eb8e: Qi,
            __wbg_uniform2iv_859048b9d60f46ae: Gl,
            __wbg_texSubImage3D_4fdd4cd95a2925c2: kl,
            __wbg_texSubImage3D_6cb6cfd732dad145: Al,
            __wbg_texSubImage3D_93b38c69acb735c8: Ml,
            __wbg_texSubImage3D_c9e5a071796d412f: Nl,
            __wbg_texSubImage3D_feebaf7f0f4594c6: Pl,
            __wbg_querySelector_fd7d157ebe17cd16: eo,
            __wbg_querySelectorAll_7e98cbe256deaadd: $a,
            __wbg_uniform2uiv_8a9cb3155271213b: ql,
            __wbg_requestAnimationFrame_1a85deeab66448c2: po,
            __wbg_uniform4fv_674a247aeb15012d: nu,
            __wbg_uniform4iv_d02934d7b94df609: iu,
            __wbg_uniform3fv_8ecb5ebb510b7bce: Jl,
            __wbg_uniform3iv_09abae5eabd6b9d6: Xl,
            __wbg_uniform3uiv_3c0b163732f5b8f0: Ql,
            __wbg_uniform4uiv_0d1a8ed214f10c31: au,
            __wbg_uniformMatrix3fv_568aa181379c8a75: fu,
            __wbg_uniformMatrix3x2fv_ce43e8186ea60a1e: pu,
            __wbg_uniformMatrix3x4fv_8abccc5745b0dd90: mu,
            __wbg_uniformBlockBinding_a9ed6b750199e03c: ou,
            __wbg_uniformMatrix2fv_9284424cc6aac672: cu,
            __wbg_uniformMatrix2x3fv_dba00c4fc8eefe47: lu,
            __wbg_uniformMatrix2x4fv_d801a561c3c18169: uu,
            __wbg_uniformMatrix4fv_423b958042692150: gu,
            __wbg_vertexAttribIPointer_de08a8d8b625e253: wu,
            __wbg_activeTexture_d12958674e97a118: sn,
            __wbg_attachShader_8971266b4c9bc514: cn,
            __wbg_bindAttribLocation_0fe5da7e01ac0d15: dn,
            __wbg_bindBuffer_1e00cfb4321ef9a4: mn,
            __wbg_bindFramebuffer_390311eff3896937: gn,
            __wbg_bindRenderbuffer_c3d0c4b8cd1c3891: yn,
            __wbg_bindTexture_28eff4bbd8aaab54: xn,
            __wbg_blendColor_eae0cd578a2c7d15: En,
            __wbg_blendEquation_455b8986ededabc0: kn,
            __wbg_blendEquationSeparate_043e2f50f6ecb2d3: Dn,
            __wbg_blendFunc_114dc7056ccfeb8d: Nn,
            __wbg_blendFuncSeparate_3ee6d939a9f3938b: Mn,
            __wbg_clear_dd06a0da4ce8e13f: Zn,
            __wbg_clearDepth_ca9b22d41551b513: qn,
            __wbg_clearStencil_58f2af46612bccae: Jn,
            __wbg_colorMask_a4d164c2039b5731: nr,
            __wbg_compileShader_9bdfd792722cf704: rr,
            __wbg_uniformMatrix4x2fv_1ac2bf986a322e3f: _u,
            __wbg_uniformMatrix4x3fv_8640fa85b90ea910: vu,
            __wbg_vertexAttribDivisor_fb31b5ed9bc856da: Cu,
            __wbg_copyTexSubImage2D_8daea651fc408645: fr,
            __wbg_createBuffer_01568a9d930d90dd: _r,
            __wbg_createFramebuffer_de0d521f546e7534: Sr,
            __wbg_createProgram_538c9777a4ac084f: Tr,
            __wbg_createRenderbuffer_9d801bf44c314f44: kr,
            __wbg_createShader_7d139f2d50f77365: Nr,
            __wbg_createTexture_d13f98e0d3d912f4: Fr,
            __wbg_cullFace_f1c75ae19b07eaf3: Br,
            __wbg_deleteBuffer_1ca3ffe668a488e7: Ur,
            __wbg_getExtension_101c7e41de3e4d90: $i,
            __wbg_getParameter_d39f59581389af1b: na,
            __wbg_getProgramInfoLog_d1ce570463a68779: aa,
            __wbg_getProgramParameter_c8d1154fbb3c0890: sa,
            __wbg_getShaderInfoLog_5cee2add982c7165: la,
            __wbg_getShaderParameter_3394e75dcb97f380: da,
            __wbg_getSupportedExtensions_2a7458ec45e82560: pa,
            __wbg_getUniformLocation_788a34295dd6fabe: va,
            __wbg_framebufferTextureMultiviewOVR_28d492b9dc484220: Ui,
            __wbg_drawBuffersWEBGL_c9b47f7f207125cf: xi,
            __wbg_drawArraysInstancedANGLE_d58dbd2d38fdebaa: _i,
            __wbg_bindVertexArrayOES_5cad2205a17e8990: Cn,
            __wbg_getSupportedProfiles_90a4f330938d0241: ma,
            __wbg_deleteFramebuffer_963cd69957209d37: Wr,
            __wbg_deleteProgram_132e191baa9fa84f: qr,
            __wbg_deleteRenderbuffer_52bdbf5ab2cbe62a: Yr,
            __wbg_deleteShader_993edb4beb3c4d53: $r,
            __wbg_deleteTexture_bdc2202d7a50dcea: ni,
            __wbg_depthFunc_74a8f8acf8973c86: oi,
            __wbg_depthMask_a644a67deced3257: ci,
            __wbg_depthRange_5e90d4d236280ff5: ui,
            __wbg_disable_1659d1b7d50c31e7: mi,
            __wbg_disableVertexAttribArray_c7915eb0de6dd8f1: pi,
            __wbg_drawArrays_b0c59a6e158122f2: bi,
            __wbg_enable_28bbeed576131d1f: Oi,
            __wbg_enableVertexAttribArray_7470ba2dcf2606e3: Di,
            __wbg_flush_e03c08da6863b5ab: Li,
            __wbg_framebufferRenderbuffer_ba8bd5e008ee87eb: zi,
            __wbg_framebufferTexture2D_3c2abd606fc53f31: Bi,
            __wbg_frontFace_29ef7151de8b5ed9: Wi,
            __wbg_linkProgram_4e047fb3197a0348: Na,
            __wbg_pixelStorei_c844cd0db4f1fde6: Ja,
            __wbg_polygonOffset_4eb460adf41db6cd: Ya,
            __wbg_renderbufferStorage_0a8de92542893819: lo,
            __wbg_scissor_105e756596bc35df: vo,
            __wbg_vertexAttribPointer_a8f0af57269c2067: Tu,
            __wbg_viewport_affdf15c559df1e2: Du,
            __wbg_drawElementsInstancedANGLE_9b58c4013373b180: Ci,
            __wbg_createVertexArrayOES_2fa3e59eebd5f674: Ir,
            __wbg_shaderSource_c3469dc2221dd528: Xc,
            __wbg_stencilFuncSeparate_814300446c2969ef: rl,
            __wbg_stencilMask_9a844dc58a89992f: sl,
            __wbg_stencilMaskSeparate_49367b0b5883a8bd: il,
            __wbg_stencilOpSeparate_c77fcb47561d0aee: ll,
            __wbg_texParameteri_1fc451e0964fc91c: gl,
            __wbg_uniform1f_62692c8fa8e7bf1e: Rl,
            __wbg_uniform1i_7621f908f78177df: Vl,
            __wbg_uniform4f_9ff60fc65b0ed726: $l,
            __wbg_useProgram_49495850b446fa56: xu,
            __wbg_now_390768da5ee9e776: Ua,
            __wbg_bufferSubData_bae930b21e9c1c48: Bn,
            __wbg_navigator_99621db14b3f1099: Ra,
            __wbg_texSubImage2D_d3cd09d0ffcb27be: El,
            __wbg_clearBufferfv_2e0f1a0ea56de859: Un,
            __wbg_uniform2fv_948dab6a82b428ac: Wl,
            __wbg_clearBufferiv_0360269bf6e34c54: Wn,
            __wbg_get_b2053e9bfdf3ca8e: ya,
            __wbg_deleteVertexArrayOES_7fa59c32cfdfa6fa: ri,
            __wbg_vertexAttribDivisorANGLE_978337b09d11ed84: Su,
            __wbg_bufferData_ce4f44d56e9ddab5: zn,
            __wbg_beginQuery_042a1f99e870066c: ln,
            __wbg_set_width_49ac9b7d914afc85: Kc,
            __wbg_navigator_51379c10a84aeec9: La,
            __wbg_document_179650d6cb13c263: gi,
            __wbg_set_height_bbeef8f354041577: As,
            __wbg_bufferData_073a7c6abef7a55f: In,
            __wbg_bindBufferRange_f5c29912db0476e9: pn,
            __wbg_queryCounterEXT_b74a4567ddfeecf0: Qa,
            __wbg_getContext_fd298c901058eb31: Xi,
            __wbg_bindSampler_ce608f0de9d31acf: bn,
            __wbg_getContext_7476e39fa008047e: qi,
            __wbg_bufferSubData_ce9854d3d337e2cf: Vn,
            __wbg_bindVertexArray_427eeac0c1764d8a: wn,
            __wbg_blitFramebuffer_a1215976f663b058: Fn,
            __wbg_bufferData_3d4f29bdfb1fa46c: Ln,
            __wbg_width_6d9315ecc7140ff6: ku,
            __wbg_set_width_8e30d010cd66830d: qc,
            __wbg_height_6eec812c213259a1: Sa,
            __wbg_bufferData_90ef588bac2be2f5: Rn,
            __wbg_set_height_7d9d8f892e6964c6: ks,
            __wbg_getContext_e79ddf6a9cb3cc76: Yi,
            __wbg_compressedTexSubImage2D_dd6dc580749eb5cf: sr,
            __wbg_getContext_ca12bb65aab778a4: Ji,
            __wbg_readPixels_c7861e25836bf57b: so,
            __wbg_clientWidth_6852617da948be39: er,
            __wbg_clientHeight_994541cde34d3ca0: Qn,
            __wbg_texImage2D_3813406af5bf54c8: dl,
            __wbg_instanceof_HtmlCanvasElement_ed02ed9136056019: Ea,
            __wbg_instanceof_WebGl2RenderingContext_90225152e4e3c799: Da,
            __wbg_new_da52cf8fe3429cb2: Va,
            __wbg_queueMicrotask_0ab5b2d2393e99b9: to,
            __wbg_resolve_2191a4dfe481c25b: ho,
            __wbg_new_32b398fb48b6d94a: Ba,
            __wbg_of_85f52f8b6491a7ca: Wa,
            __wbg_then_6ec10ae38b3e92f7: Ll,
            __wbg_queueMicrotask_6a09b7bc46549209: no,
            __wbg_is_7b9d0b289033c7de: Aa,
            __wbg_then_4a0b9283a66c4a8a: Il,
            __wbg_set_8535240470bf2500: Co,
            __wbg_static_accessor_GLOBAL_THIS_8d1badc68b5a74f4: $c,
            __wbg_static_accessor_SELF_146583524fe1469b: el,
            __wbg_static_accessor_GLOBAL_4ef717fb391d88b7: Qc,
            __wbg_static_accessor_WINDOW_f2829a2234d7819e: tl,
            __wbg_new_227d7c05414eb861: za,
            __wbg_stack_3b0d974bbf31e44f: Zc,
            __wbg_error_a6fa202b58aa1cd3: Mi,
            __wbg___wbindgen_number_get_394265ed1e1b84ee: tn,
            __wbg___wbindgen_throw_344f42d3211c4765: rn,
            __wbg___wbindgen_is_null_ea9085d691f535d3: $t,
            __wbg___wbindgen_string_get_b0ca35b86a603356: nn,
            __wbg___wbindgen_boolean_get_fa956cfa2d1bd751: Xt,
            __wbg___wbindgen_is_function_1ff95bcc5517c252: Qt,
            __wbg___wbindgen_is_undefined_c05833b95a3cf397: en,
            __wbg__wbg_cb_unref_fffb441def202758: an,
            __wbg___wbindgen_debug_string_c25d447a39f5578f: Zt,
            __wbindgen_init_externref_table: Uu,
            __wbindgen_cast_0000000000000001: ju,
            __wbindgen_cast_0000000000000002: Mu,
            __wbindgen_cast_0000000000000003: Nu,
            __wbindgen_cast_0000000000000004: Pu,
            __wbindgen_cast_0000000000000005: Fu,
            __wbindgen_cast_0000000000000006: Iu,
            __wbindgen_cast_0000000000000007: Lu,
            __wbindgen_cast_0000000000000008: Ru,
            __wbindgen_cast_0000000000000009: zu,
            __wbindgen_cast_000000000000000a: Bu,
            __wbindgen_cast_000000000000000b: Vu,
            __wbindgen_cast_000000000000000c: Hu
        }
    }, Wt);
    Gd(Kd), mf();
    function hf() {
        let e = (0, P.useRef)(null), { isConnected: t, engineStatus: r, plannerModel: a, cpu: o, gpu: c, ram: l, tps: u, ctxUsed: d, ctxTotal: f, backgroundIntensity: p, isEditorFocused: m, activeFile: h, setActiveFile: g, isTerminalOpen: _, setTerminalOpen: y, activeTab: b, setActiveTab: x, chatViewMode: S, setChatViewMode: ee, isFileEditable: w, setFileEditable: te, setModelBuilderOpen: ne, setBlastRadiusOpen: D } = F();
        Ut(), (0, P.useEffect)(()=>{
            let t = setTimeout(()=>{
                e.current && e.current.getSize().asPercentage < 10 && e.current.resize(h ? `20` : `25`);
            }, 100);
            return ()=>clearTimeout(t);
        }, [
            h
        ]), (0, P.useEffect)(()=>{
            let e = (e)=>{
                (e.metaKey || e.ctrlKey) && e.key === `j` && (e.preventDefault(), y(!_));
            };
            return window.addEventListener(`keydown`, e), ()=>window.removeEventListener(`keydown`, e);
        }, [
            _,
            y
        ]);
        let re = async ()=>{
            try {
                let e = await qt(`vortex-canvas`);
                console.log(`🌪️ WASM Dashboard Online`), window.addEventListener(`resize`, ()=>{
                    let t = document.getElementById(`vortex-canvas`);
                    t && (t.width = window.innerWidth, t.height = window.innerHeight, e.resize(window.innerWidth, window.innerHeight));
                });
            } catch (e) {
                console.error(`❌ Failed to load WASM:`, e);
            }
        };
        return (0, P.useEffect)(()=>{
            re();
        }, []), (0, L.jsxs)(`div`, {
            className: `h-screen w-screen overflow-hidden flex flex-col relative text-foreground`,
            children: [
                (0, L.jsx)(Nt, {}),
                (0, L.jsx)(Pt, {}),
                (0, L.jsx)(Bt, {}),
                (0, L.jsx)(kt, {}),
                (0, L.jsx)(`div`, {
                    className: `fixed inset-0 z-[-1] transition-all duration-700 pointer-events-none ${p === `subtle` ? `opacity-20` : p === `medium` ? `opacity-50` : `opacity-100`} ${m ? `blur-[8px] opacity-10 scale-105` : ``}`,
                    children: (0, L.jsx)(`canvas`, {
                        id: `vortex-canvas`,
                        className: `w-full h-full block`
                    })
                }),
                (0, L.jsxs)(`header`, {
                    className: `flex-none h-14 glass-panel border-b border-border/50 flex items-center justify-between px-6 z-10`,
                    children: [
                        (0, L.jsxs)(`div`, {
                            className: `flex items-center gap-4`,
                            children: [
                                (0, L.jsxs)(`div`, {
                                    className: `flex items-center gap-2.5`,
                                    children: [
                                        (0, L.jsx)(`span`, {
                                            className: `text-xl`,
                                            children: `🌪️`
                                        }),
                                        (0, L.jsxs)(`h1`, {
                                            className: `text-lg font-semibold tracking-widest`,
                                            children: [
                                                `TEMPEST`,
                                                ` `,
                                                (0, L.jsx)(`span`, {
                                                    className: `text-accent drop-shadow-[0_0_8px_rgba(0,242,255,0.4)]`,
                                                    children: `AI`
                                                })
                                            ]
                                        })
                                    ]
                                }),
                                (0, L.jsxs)(`div`, {
                                    className: `flex items-center gap-1.5 bg-white/5 border border-accent/40 rounded-lg px-3 py-1.5 text-xs font-mono shadow-[0_0_12px_rgba(0,242,255,0.1)] hover:border-accent transition-all group`,
                                    children: [
                                        (0, L.jsx)(j, {
                                            className: `w-3.5 h-3.5 text-accent animate-pulse`
                                        }),
                                        (0, L.jsxs)(`select`, {
                                            value: a === `--` ? `tempest-rust-expert:8b` : a,
                                            onChange: (e)=>I(`/switch ${e.target.value}`),
                                            className: `bg-transparent text-white outline-none cursor-pointer font-mono font-semibold appearance-none pr-4 hover:text-accent transition-colors`,
                                            title: `Click to switch active backend model`,
                                            children: [
                                                (0, L.jsx)(`option`, {
                                                    value: `tempest-rust-expert:8b`,
                                                    className: `bg-slate-900 text-white`,
                                                    children: `⚡ tempest-rust-expert:8b`
                                                }),
                                                (0, L.jsx)(`option`, {
                                                    value: `lfm2.5:8b`,
                                                    className: `bg-slate-900 text-white`,
                                                    children: `🤖 lfm2.5:8b (Default)`
                                                }),
                                                (0, L.jsx)(`option`, {
                                                    value: `qwen2.5-coder:14b`,
                                                    className: `bg-slate-900 text-white`,
                                                    children: `💻 qwen2.5-coder:14b`
                                                }),
                                                (0, L.jsx)(`option`, {
                                                    value: `llama3.1:8b`,
                                                    className: `bg-slate-900 text-white`,
                                                    children: `🦙 llama3.1:8b`
                                                }),
                                                (0, L.jsx)(`option`, {
                                                    value: `deepseek-r1:14b`,
                                                    className: `bg-slate-900 text-white`,
                                                    children: `🧠 deepseek-r1:14b`
                                                }),
                                                (0, L.jsx)(`option`, {
                                                    value: `mistral:7b`,
                                                    className: `bg-slate-900 text-white`,
                                                    children: `🌪️ mistral:7b`
                                                })
                                            ]
                                        }),
                                        (0, L.jsx)(ke, {
                                            className: `w-3 h-3 text-muted-foreground group-hover:text-accent -ml-3 pointer-events-none transition-colors`
                                        })
                                    ]
                                })
                            ]
                        }),
                        (0, L.jsxs)(`div`, {
                            className: `flex items-center gap-6`,
                            children: [
                                (0, L.jsx)(`button`, {
                                    onClick: ()=>ee(S === `classic` ? `timeline` : `classic`),
                                    className: `flex items-center gap-2 px-3 py-1.5 rounded-md border text-xs font-mono transition-all cursor-pointer bg-white/5 border-border text-muted-foreground hover:bg-white/10 hover:text-white`,
                                    children: S === `classic` ? `CLASSIC VIEW` : `TIMELINE VIEW`
                                }),
                                (0, L.jsxs)(`button`, {
                                    onClick: ()=>ne(!0),
                                    className: `flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-xs font-mono transition-all cursor-pointer bg-white/5 border-border text-muted-foreground hover:bg-white/10 hover:text-white`,
                                    title: `Create Custom Ollama Model with LoRA & RAG`,
                                    children: [
                                        (0, L.jsx)(Ze, {
                                            size: 14,
                                            className: `text-accent`
                                        }),
                                        ` MODEL STUDIO`
                                    ]
                                }),
                                (0, L.jsxs)(`button`, {
                                    onClick: ()=>D(!0),
                                    className: `flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-xs font-mono transition-all cursor-pointer bg-white/5 border-border text-muted-foreground hover:bg-white/10 hover:text-white`,
                                    title: `AST Blast Radius Impact Analyzer`,
                                    children: [
                                        (0, L.jsx)(T, {
                                            size: 14,
                                            className: `text-amber-400`
                                        }),
                                        ` BLAST RADIUS`
                                    ]
                                }),
                                (0, L.jsxs)(`button`, {
                                    onClick: ()=>y(!_),
                                    className: `flex items-center gap-2 px-3 py-1.5 rounded-md border text-xs font-mono transition-all cursor-pointer ${_ ? `bg-accent/15 border-accent text-accent shadow-[0_0_10px_rgba(0,242,255,0.15)]` : `bg-white/5 border-border text-muted-foreground hover:bg-white/10 hover:text-white`}`,
                                    children: [
                                        (0, L.jsx)(Se, {
                                            size: 14
                                        }),
                                        ` TERMINAL`
                                    ]
                                }),
                                (0, L.jsxs)(`div`, {
                                    className: `flex gap-4 font-mono text-xs text-muted-foreground`,
                                    children: [
                                        (0, L.jsxs)(`span`, {
                                            className: `bg-white/5 px-3 py-1 rounded-md border-l-2 border-accent`,
                                            children: [
                                                `CPU: `,
                                                o.toFixed(1),
                                                `%`
                                            ]
                                        }),
                                        (0, L.jsxs)(`span`, {
                                            className: `bg-white/5 px-3 py-1 rounded-md border-l-2 border-accent`,
                                            children: [
                                                `GPU: `,
                                                c.toFixed(1),
                                                `%`
                                            ]
                                        }),
                                        (0, L.jsxs)(`span`, {
                                            className: `bg-white/5 px-3 py-1 rounded-md border-l-2 border-accent`,
                                            children: [
                                                `RAM: `,
                                                l
                                            ]
                                        })
                                    ]
                                })
                            ]
                        })
                    ]
                }),
                (0, L.jsxs)(`main`, {
                    className: `flex-1 min-h-0 relative z-10 flex p-4 pb-0`,
                    children: [
                        (0, L.jsxs)(i, {
                            orientation: `horizontal`,
                            className: `h-full w-full`,
                            id: `workspace-group`,
                            onLayout: ()=>bt(),
                            children: [
                                (0, L.jsxs)(n, {
                                    id: `sidebar-panel`,
                                    panelRef: e,
                                    defaultSize: h ? `20` : `25`,
                                    minSize: `15`,
                                    maxSize: `35`,
                                    style: {
                                        minWidth: `240px`,
                                        maxWidth: `400px`
                                    },
                                    className: `glass-panel border border-border/50 rounded-xl overflow-hidden flex flex-col`,
                                    children: [
                                        (0, L.jsx)(`div`, {
                                            className: `flex border-b border-border/50 bg-black/20 p-1 gap-1`,
                                            children: [
                                                {
                                                    id: `files`,
                                                    label: `Explorer`,
                                                    icon: E
                                                },
                                                {
                                                    id: `agent`,
                                                    label: `Core`,
                                                    icon: N
                                                },
                                                {
                                                    id: `search`,
                                                    label: `Diagnostics`,
                                                    icon: k
                                                },
                                                {
                                                    id: `settings`,
                                                    label: `Tuning`,
                                                    icon: v
                                                },
                                                {
                                                    id: `gamemaster`,
                                                    label: `GM World`,
                                                    icon: C
                                                }
                                            ].map((e)=>{
                                                let t = e.icon, n = b === e.id;
                                                return (0, L.jsxs)(`button`, {
                                                    onClick: ()=>{
                                                        vt(), x(e.id);
                                                    },
                                                    className: `flex-1 py-2 rounded-lg flex flex-col items-center gap-1 text-[10px] uppercase font-bold tracking-wider transition-all cursor-pointer ${n ? `bg-white/10 text-white border border-white/5 shadow-sm` : `text-muted-foreground hover:text-white hover:bg-white/5 border border-transparent`}`,
                                                    children: [
                                                        (0, L.jsx)(t, {
                                                            size: 14,
                                                            className: n ? `text-accent` : ``
                                                        }),
                                                        (0, L.jsx)(`span`, {
                                                            children: e.label
                                                        })
                                                    ]
                                                }, e.id);
                                            })
                                        }),
                                        (0, L.jsxs)(`div`, {
                                            className: `flex-1 p-4 overflow-y-auto min-h-0`,
                                            children: [
                                                b === `files` && (0, L.jsx)(xt, {}),
                                                b === `agent` && (0, L.jsx)(Dt, {}),
                                                b === `search` && (0, L.jsx)(At, {}),
                                                b === `settings` && (0, L.jsx)(Mt, {}),
                                                b === `gamemaster` && (0, L.jsx)(H, {})
                                            ]
                                        })
                                    ]
                                }),
                                (0, L.jsx)(s, {
                                    className: `w-1.5 hover:bg-accent/30 transition-all cursor-col-resize relative flex items-center justify-center bg-white/5 border-l border-r border-white/5 duration-150`,
                                    children: (0, L.jsx)(`div`, {
                                        className: `w-0.5 h-8 bg-muted-foreground/20 rounded-full`
                                    })
                                }),
                                (0, L.jsx)(n, {
                                    id: `chat-panel`,
                                    defaultSize: h ? `40` : `75`,
                                    minSize: `30`,
                                    style: {
                                        minWidth: `320px`
                                    },
                                    className: `glass-panel border border-border/50 rounded-xl overflow-hidden flex flex-col`,
                                    children: S === `classic` ? (0, L.jsx)(Ct, {}) : (0, L.jsx)(Rt, {})
                                }),
                                h && (0, L.jsxs)(L.Fragment, {
                                    children: [
                                        (0, L.jsx)(s, {
                                            className: `w-1.5 hover:bg-accent/30 transition-all cursor-col-resize relative flex items-center justify-center bg-white/5 border-l border-r border-white/5 duration-150`,
                                            children: (0, L.jsx)(`div`, {
                                                className: `w-0.5 h-8 bg-muted-foreground/20 rounded-full`
                                            })
                                        }),
                                        (0, L.jsxs)(n, {
                                            id: `editor-panel`,
                                            defaultSize: `40`,
                                            minSize: `20`,
                                            style: {
                                                minWidth: `300px`
                                            },
                                            className: `glass-panel border border-border/50 rounded-xl overflow-visible relative flex flex-col`,
                                            children: [
                                                (0, L.jsxs)(`div`, {
                                                    className: `p-3 border-b border-border/50 flex justify-between items-center bg-black/20`,
                                                    children: [
                                                        (0, L.jsx)(`span`, {
                                                            className: `font-mono text-sm truncate pr-4`,
                                                            children: h.name
                                                        }),
                                                        (0, L.jsxs)(`div`, {
                                                            className: `flex items-center gap-2`,
                                                            children: [
                                                                (0, L.jsx)(`button`, {
                                                                    onClick: ()=>{
                                                                        w && window.sendNexus && h && window.sendNexus(`WriteFile`, {
                                                                            path: h.name,
                                                                            content: h.content
                                                                        }), te(!w);
                                                                    },
                                                                    className: `text-xs font-semibold px-3 py-1 rounded transition-colors cursor-pointer ${w ? `bg-green-500/20 text-green-400 hover:bg-green-500/30` : `bg-white/10 hover:bg-white/20`}`,
                                                                    children: w ? `SAVE` : `EDIT`
                                                                }),
                                                                (0, L.jsx)(`button`, {
                                                                    onClick: ()=>g(null),
                                                                    className: `text-muted-foreground hover:text-white px-2 py-1 hover:bg-white/5 rounded transition-all cursor-pointer text-sm font-bold`,
                                                                    title: `Close File`,
                                                                    children: `✕`
                                                                })
                                                            ]
                                                        })
                                                    ]
                                                }),
                                                (0, L.jsx)(Ot, {})
                                            ]
                                        })
                                    ]
                                })
                            ]
                        }, h ? `workspace-3` : `workspace-2`),
                        (0, L.jsx)(Vt, {}),
                        (0, L.jsx)(Ht, {})
                    ]
                }),
                (0, L.jsxs)(`div`, {
                    className: `absolute bottom-4 left-1/2 -translate-x-1/2 w-[80%] h-64 glass-panel border border-border/50 rounded-t-xl z-30 transition-all duration-300 ${_ ? `translate-y-0 opacity-100` : `translate-y-full opacity-0 pointer-events-none`}`,
                    children: [
                        (0, L.jsxs)(`div`, {
                            className: `flex items-center justify-between p-2 border-b border-border/50 bg-black/40`,
                            children: [
                                (0, L.jsx)(`span`, {
                                    className: `font-mono text-xs pl-2`,
                                    children: `🖥️ TERMINAL`
                                }),
                                (0, L.jsx)(`button`, {
                                    onClick: ()=>y(!1),
                                    className: `text-muted-foreground hover:text-white px-2`,
                                    children: `✕`
                                })
                            ]
                        }),
                        (0, L.jsx)(`div`, {
                            className: `h-[calc(100%-40px)] w-full`,
                            children: _ && (0, L.jsx)(lt, {})
                        })
                    ]
                }),
                (0, L.jsxs)(`footer`, {
                    className: `flex-none h-10 glass-panel border-t border-border/50 flex items-center justify-between px-6 z-10 text-xs font-mono text-muted-foreground mt-4`,
                    children: [
                        (0, L.jsxs)(`div`, {
                            className: `flex items-center gap-3`,
                            children: [
                                (0, L.jsx)(`span`, {
                                    className: `w-2 h-2 rounded-full ${t ? `bg-green-500 shadow-[0_0_8px_#00ff88]` : `bg-red-500 shadow-[0_0_8px_#ff0000]`}`
                                }),
                                (0, L.jsxs)(`span`, {
                                    children: [
                                        `Engine: `,
                                        r
                                    ]
                                })
                            ]
                        }),
                        (0, L.jsxs)(`div`, {
                            className: `flex items-center gap-4`,
                            children: [
                                (0, L.jsxs)(`span`, {
                                    children: [
                                        `TPS: `,
                                        u
                                    ]
                                }),
                                (0, L.jsx)(`span`, {
                                    children: `│`
                                }),
                                (0, L.jsxs)(`span`, {
                                    children: [
                                        `CTX: `,
                                        d >= 1024 ? `${(d / 1024).toFixed(1)}k` : d,
                                        `/`,
                                        f >= 1024 ? `${(f / 1024).toFixed(0)}k` : f
                                    ]
                                })
                            ]
                        })
                    ]
                })
            ]
        });
    }
    ct.createRoot(document.getElementById(`root`)).render((0, L.jsx)(P.StrictMode, {
        children: (0, L.jsx)(hf, {})
    }));
});
