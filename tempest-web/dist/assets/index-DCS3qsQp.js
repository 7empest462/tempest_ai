const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/GameMasterPanel-BqPjJRGt.js","assets/rolldown-runtime-Cyuzqnbw.js","assets/vendor-COyXhJkX.js","assets/vendor-framer-motion-B9jWlAXH.js","assets/vendor-lucide-CWeFOSEv.js","assets/store-CtUEcnTz.js"])))=>i.map(i=>d[i]);
import { a as e, r as t } from "./rolldown-runtime-Cyuzqnbw.js";
import { at as n, ct as r, it as i, ot as a, rt as o, st as s, t as c } from "./vendor-COyXhJkX.js";
import { n as l, t as u } from "./store-CtUEcnTz.js";
import { n as d, t as f } from "./vendor-xterm-BIbaqHeJ.js";
import { n as p, t as m } from "./vendor-framer-motion-B9jWlAXH.js";
import { $ as h, A as g, B as _, C as v, E as y, G as b, H as x, J as S, K as C, L as w, M as T, O as ee, Q as E, S as D, T as O, X as k, Y as A, Z as j, a as te, c as ne, d as re, dt as ie, et as ae, f as oe, ft as se, g as ce, gt as le, h as ue, ht as de, j as fe, l as pe, lt as me, m as he, mt as ge, n as _e, nt as M, o as ve, ot as ye, pt as be, q as xe, r as Se, rt as Ce, t as N, u as we, ut as Te, v as Ee, vt as De, w as Oe, x as ke, xt as Ae, yt as P, z as je } from "./vendor-lucide-CWeFOSEv.js";
import { ei as Me, ni as Ne, ri as Pe, ti as Fe, __tla as __tla_0 } from "./vendor-monaco-J7f7wzaP.js";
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
    var Ie = e(s(), 1), F = e(r(), 1), I = a();
    function Le() {
        let e = (0, F.useRef)(null), t = (0, F.useRef)(null), n = (0, F.useRef)(new f);
        return (0, F.useEffect)(()=>{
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
        }, []), (0, I.jsx)(`div`, {
            ref: e,
            className: `h-full w-full p-2`
        });
    }
    var Re = null, L = ()=>(Re ||= new (window.AudioContext || window.webkitAudioContext), Re.state === `suspended` && Re.resume(), Re), R = .15, z = ()=>!l.getState().muteSounds, ze = ()=>{
        if (!z()) return;
        let e = L(), t = e.currentTime, n = e.createOscillator(), r = e.createGain();
        n.type = `triangle`, n.frequency.setValueAtTime(800, t), n.frequency.exponentialRampToValueAtTime(1200, t + .1), r.gain.setValueAtTime(0, t), r.gain.linearRampToValueAtTime(R, t + .02), r.gain.exponentialRampToValueAtTime(.01, t + .15), n.connect(r), r.connect(e.destination), n.start(t), n.stop(t + .2);
    }, Be = ()=>{
        if (!z()) return;
        let e = L(), t = e.currentTime, n = e.createOscillator(), r = e.createOscillator(), i = e.createGain();
        n.type = `sine`, r.type = `sine`, n.frequency.setValueAtTime(880, t), r.frequency.setValueAtTime(1760, t), i.gain.setValueAtTime(0, t), i.gain.linearRampToValueAtTime(R * .8, t + .05), i.gain.exponentialRampToValueAtTime(.01, t + .6), n.connect(i), r.connect(i), i.connect(e.destination), n.start(t), r.start(t), n.stop(t + .7), r.stop(t + .7);
    }, Ve = ()=>{
        if (!z()) return;
        let e = L(), t = e.currentTime, n = e.createOscillator(), r = e.createGain();
        n.type = `sawtooth`, n.frequency.setValueAtTime(150, t), n.frequency.exponentialRampToValueAtTime(80, t + .3), r.gain.setValueAtTime(0, t), r.gain.linearRampToValueAtTime(R, t + .02), r.gain.setValueAtTime(R, t + .1), r.gain.setValueAtTime(0, t + .11), r.gain.setValueAtTime(R * .8, t + .15), r.gain.exponentialRampToValueAtTime(.01, t + .4), n.connect(r), r.connect(e.destination), n.start(t), n.stop(t + .5);
    }, He = ()=>{
        if (!z()) return;
        let e = L(), t = e.currentTime, n = e.createOscillator(), r = e.createGain();
        n.type = `sine`, n.frequency.setValueAtTime(1200, t), n.frequency.exponentialRampToValueAtTime(2e3, t + .3), r.gain.setValueAtTime(0, t), r.gain.linearRampToValueAtTime(R * .5, t + .1), r.gain.exponentialRampToValueAtTime(.01, t + .6), n.connect(r), r.connect(e.destination), n.start(t), n.stop(t + .7);
    }, Ue = ()=>{
        if (!z()) return;
        let e = L(), t = e.currentTime, n = e.createOscillator(), r = e.createGain();
        n.type = `square`, n.frequency.setValueAtTime(150, t), n.frequency.exponentialRampToValueAtTime(40, t + .1), r.gain.setValueAtTime(0, t), r.gain.linearRampToValueAtTime(R * .8, t + .01), r.gain.exponentialRampToValueAtTime(.01, t + .15);
        let i = e.createBiquadFilter();
        i.type = `lowpass`, i.frequency.value = 400, n.connect(i), i.connect(r), r.connect(e.destination), n.start(t), n.stop(t + .2);
    }, We = 0, Ge = ()=>{
        if (!z()) return;
        let e = Date.now();
        if (e - We < 40) return;
        We = e;
        let t = L(), n = t.currentTime, r = t.createOscillator(), i = t.createGain();
        r.type = `square`, r.frequency.value = 2e3 + Math.random() * 2e3, i.gain.setValueAtTime(R * .1, n), i.gain.exponentialRampToValueAtTime(.01, n + .05), r.connect(i), i.connect(t.destination), r.start(n), r.stop(n + .06);
    }, Ke = ()=>{
        if (!z()) return;
        let e = L(), t = e.currentTime, n = e.createOscillator(), r = e.createGain();
        n.type = `sine`, n.frequency.setValueAtTime(1e3, t), n.frequency.exponentialRampToValueAtTime(600, t + .05), r.gain.setValueAtTime(0, t), r.gain.linearRampToValueAtTime(R * .4, t + .01), r.gain.exponentialRampToValueAtTime(.01, t + .05), n.connect(r), r.connect(e.destination), n.start(t), n.stop(t + .06);
    }, qe = 0, Je = ()=>{
        if (!z()) return;
        let e = Date.now();
        if (e - qe < 100) return;
        qe = e;
        let t = L(), n = t.currentTime, r = t.createOscillator(), i = t.createGain();
        r.type = `triangle`, r.frequency.value = 100 + Math.random() * 50, i.gain.setValueAtTime(0, n), i.gain.linearRampToValueAtTime(R * .2, n + .02), i.gain.exponentialRampToValueAtTime(.01, n + .1), r.connect(i), i.connect(t.destination), r.start(n), r.stop(n + .12);
    };
    function Ye() {
        let { currentPath: e, fileItems: t, setBlastRadiusOpen: n } = l(), [r, i] = (0, F.useState)(null), [a, o] = (0, F.useState)(null), [s, c] = (0, F.useState)(null), [u, d] = (0, F.useState)(``), f = (t)=>{
            if (Ke(), a || s || r) {
                x();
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
        }, h = ()=>{
            if (Ke(), x(), window.sendNexus && e !== `.` && e !== `/`) {
                let t = e.split(`/`);
                t.pop();
                let n = t.join(`/`) || `.`;
                window.sendNexus(`ListFiles`, {
                    path: n
                });
            }
        }, g = ()=>{
            setTimeout(()=>{
                window.sendNexus && window.sendNexus(`ListFiles`, {
                    path: e
                });
            }, 200);
        }, _ = ()=>{
            i(`createFile`), d(``), o(null), c(null);
        }, v = ()=>{
            i(`createFolder`), d(``), o(null), c(null);
        }, y = (e, t)=>{
            e.stopPropagation(), t.name !== `..` && (o(t), d(t.name), i(null), c(null));
        }, b = (e, t)=>{
            e.stopPropagation(), t.name !== `..` && (c(t), i(null), o(null), d(``));
        }, x = ()=>{
            i(null), o(null), c(null), d(``);
        }, S = ()=>{
            if (!u || !u.trim()) return;
            let t = u.trim(), n = e === `.` ? t : `${e}/${t}`;
            window.sendNexus && (r === `createFile` ? window.sendNexus(`CreateFile`, {
                path: n
            }) : r === `createFolder` && window.sendNexus(`CreateFolder`, {
                path: n
            })), g(), x();
        }, w = ()=>{
            if (!a || !u || !u.trim() || u.trim() === a.name) return;
            let t = u.trim(), n = e === `.` ? a.name : `${e}/${a.name}`, r = e === `.` ? t : `${e}/${t}`;
            window.sendNexus && window.sendNexus(`RenameItem`, {
                old_path: n,
                new_path: r
            }), g(), x();
        }, ee = ()=>{
            if (!s) return;
            let t = e === `.` ? s.name : `${e}/${s.name}`;
            window.sendNexus && window.sendNexus(`DeleteItem`, {
                path: t
            }), g(), x();
        };
        return (0, I.jsxs)(`div`, {
            className: `flex flex-col h-full select-none`,
            children: [
                (0, I.jsxs)(`div`, {
                    className: `flex items-center justify-between p-2 mb-2 bg-white/5 rounded-md text-xs font-mono`,
                    children: [
                        (0, I.jsxs)(`div`, {
                            className: `flex items-center gap-2 truncate text-muted-foreground`,
                            children: [
                                (0, I.jsx)(`button`, {
                                    onClick: h,
                                    className: `hover:text-white transition-colors`,
                                    children: `< BACK`
                                }),
                                (0, I.jsx)(`span`, {
                                    className: `truncate`,
                                    children: e
                                })
                            ]
                        }),
                        (0, I.jsxs)(`div`, {
                            className: `flex items-center gap-1`,
                            children: [
                                (0, I.jsx)(`button`, {
                                    onClick: _,
                                    className: `p-1 hover:bg-white/10 rounded transition-colors`,
                                    title: `New File`,
                                    children: (0, I.jsx)(j, {
                                        size: 14
                                    })
                                }),
                                (0, I.jsx)(`button`, {
                                    onClick: v,
                                    className: `p-1 hover:bg-white/10 rounded transition-colors`,
                                    title: `New Folder`,
                                    children: (0, I.jsx)(xe, {
                                        size: 14
                                    })
                                })
                            ]
                        })
                    ]
                }),
                (0, I.jsx)(p, {
                    children: r && (0, I.jsxs)(m.div, {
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
                            (0, I.jsxs)(`div`, {
                                className: `flex items-center gap-2`,
                                children: [
                                    r === `createFile` ? (0, I.jsx)(j, {
                                        size: 14,
                                        className: `text-accent`
                                    }) : (0, I.jsx)(xe, {
                                        size: 14,
                                        className: `text-accent`
                                    }),
                                    (0, I.jsx)(`span`, {
                                        className: `text-xs font-semibold uppercase text-muted-foreground`,
                                        children: r === `createFile` ? `New File` : `New Folder`
                                    })
                                ]
                            }),
                            (0, I.jsx)(`div`, {
                                className: `flex gap-2`,
                                children: (0, I.jsx)(`input`, {
                                    type: `text`,
                                    value: u,
                                    onChange: (e)=>d(e.target.value),
                                    onKeyDown: (e)=>{
                                        e.key === `Enter` && S(), e.key === `Escape` && x();
                                    },
                                    placeholder: r === `createFile` ? `filename.txt` : `folder-name`,
                                    className: `bg-black/20 border border-white/10 rounded px-2 py-1 text-sm text-white flex-1 font-mono focus:outline-none focus:border-accent/50`,
                                    autoFocus: !0
                                })
                            }),
                            (0, I.jsxs)(`div`, {
                                className: `flex justify-end gap-1.5 text-[10px] font-mono`,
                                children: [
                                    (0, I.jsx)(`button`, {
                                        onClick: S,
                                        className: `px-2 py-1 rounded bg-accent/20 text-accent hover:bg-accent/30 hover:text-white transition-all cursor-pointer font-bold`,
                                        children: `CREATE`
                                    }),
                                    (0, I.jsx)(`button`, {
                                        onClick: x,
                                        className: `px-2 py-1 rounded bg-white/5 text-muted-foreground hover:bg-white/10 hover:text-white transition-all cursor-pointer`,
                                        children: `CANCEL`
                                    })
                                ]
                            })
                        ]
                    })
                }),
                (0, I.jsx)(`div`, {
                    className: `flex-1 overflow-y-auto`,
                    children: (0, I.jsx)(p, {
                        children: t.length === 0 ? (0, I.jsx)(m.p, {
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
                            return i ? (0, I.jsxs)(m.div, {
                                className: `flex items-center gap-2 p-1 bg-white/5 border border-accent/20 rounded-md my-1`,
                                onClick: (e)=>e.stopPropagation(),
                                children: [
                                    t.is_dir ? (0, I.jsx)(C, {
                                        size: 14,
                                        className: `text-accent/70 shrink-0`
                                    }) : (0, I.jsx)(A, {
                                        size: 14,
                                        className: `shrink-0`
                                    }),
                                    (0, I.jsx)(`input`, {
                                        type: `text`,
                                        value: u,
                                        onChange: (e)=>d(e.target.value),
                                        onKeyDown: (e)=>{
                                            e.key === `Enter` && w(), e.key === `Escape` && x();
                                        },
                                        className: `bg-black/30 border border-white/10 rounded px-1.5 py-0.5 text-xs text-white flex-1 font-mono focus:outline-none focus:border-accent/40`,
                                        autoFocus: !0
                                    }),
                                    (0, I.jsx)(`button`, {
                                        onClick: w,
                                        className: `text-[9px] font-mono font-bold bg-accent/20 text-accent px-1.5 py-0.5 rounded hover:bg-accent/30 cursor-pointer`,
                                        children: `SAVE`
                                    }),
                                    (0, I.jsx)(`button`, {
                                        onClick: x,
                                        className: `text-[9px] font-mono bg-white/5 text-muted-foreground px-1.5 py-0.5 rounded hover:bg-white/10 cursor-pointer`,
                                        children: `X`
                                    })
                                ]
                            }, t.name) : o ? (0, I.jsxs)(m.div, {
                                className: `flex items-center justify-between gap-2 p-1.5 bg-red-950/20 border border-red-500/30 rounded-md my-1 text-xs`,
                                onClick: (e)=>e.stopPropagation(),
                                children: [
                                    (0, I.jsxs)(`span`, {
                                        className: `text-red-400 font-medium truncate flex-1`,
                                        children: [
                                            `Delete `,
                                            t.name,
                                            `?`
                                        ]
                                    }),
                                    (0, I.jsxs)(`div`, {
                                        className: `flex gap-1 shrink-0`,
                                        children: [
                                            (0, I.jsx)(`button`, {
                                                onClick: ee,
                                                className: `text-[9px] font-mono font-bold bg-red-500/20 text-red-300 px-2 py-0.5 rounded hover:bg-red-500/30 cursor-pointer`,
                                                children: `YES`
                                            }),
                                            (0, I.jsx)(`button`, {
                                                onClick: x,
                                                className: `text-[9px] font-mono bg-white/5 text-muted-foreground px-2 py-0.5 rounded hover:bg-white/10 cursor-pointer`,
                                                children: `NO`
                                            })
                                        ]
                                    })
                                ]
                            }, t.name) : (0, I.jsxs)(m.div, {
                                onClick: ()=>f(t),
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
                                    t.is_dir ? (0, I.jsx)(ge, {
                                        size: 14,
                                        className: `group-hover:text-accent transition-colors shrink-0`
                                    }) : (0, I.jsx)(`span`, {
                                        className: `w-3.5 shrink-0`
                                    }),
                                    t.is_dir ? (0, I.jsx)(C, {
                                        size: 14,
                                        className: `text-accent/70 shrink-0`
                                    }) : (0, I.jsx)(A, {
                                        size: 14,
                                        className: `shrink-0`
                                    }),
                                    (0, I.jsx)(`span`, {
                                        className: `truncate flex-1`,
                                        children: t.name
                                    }),
                                    t.name !== `..` && (0, I.jsxs)(`div`, {
                                        className: `opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-opacity`,
                                        children: [
                                            (0, I.jsx)(`button`, {
                                                onClick: (r)=>{
                                                    r.stopPropagation(), n(!0, e === `.` ? t.name : `${e}/${t.name}`);
                                                },
                                                className: `p-1 hover:bg-amber-500/20 rounded text-amber-400 hover:text-amber-300 transition-colors`,
                                                title: `Analyze AST Blast Radius`,
                                                children: (0, I.jsx)(N, {
                                                    size: 13
                                                })
                                            }),
                                            (0, I.jsx)(`button`, {
                                                onClick: (e)=>y(e, t),
                                                className: `p-1 hover:bg-white/10 rounded text-muted-foreground hover:text-white transition-colors`,
                                                title: `Rename`,
                                                children: (0, I.jsx)(T, {
                                                    size: 13
                                                })
                                            }),
                                            (0, I.jsx)(`button`, {
                                                onClick: (e)=>b(e, t),
                                                className: `p-1 hover:bg-red-500/20 rounded text-red-400 hover:text-red-300 transition-colors`,
                                                title: `Delete`,
                                                children: (0, I.jsx)(we, {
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
    var Xe = [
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
    function Ze() {
        let { messages: e, isStreaming: t, streamAccumulator: n, reasoningAccumulator: r, currentToolResults: i, agentPhase: a, setModelBuilderOpen: o, setBlastRadiusOpen: s } = l(), [c, d] = (0, F.useState)(``), [f, h] = (0, F.useState)(!1), g = (0, F.useRef)(null);
        (0, F.useEffect)(()=>{
            g.current && (g.current.scrollTop = g.current.scrollHeight);
        }, [
            e,
            t,
            n,
            r,
            i,
            a
        ]);
        let _ = (e)=>{
            d(e), h(e.startsWith(`/`));
        }, v = ()=>{
            !c.trim() || t || (u(c), d(``), h(!1));
        }, b = ()=>{
            window.sendNexus && window.sendNexus(`StopStream`, {}), l.getState().commitStream();
        }, x = (e)=>{
            d(`${e} `), h(!1);
        };
        return (0, I.jsxs)(`div`, {
            className: `flex flex-col h-full w-full relative`,
            children: [
                (0, I.jsxs)(`div`, {
                    ref: g,
                    className: `flex-1 overflow-y-auto p-4 flex flex-col gap-4`,
                    children: [
                        (0, I.jsx)(p, {
                            children: e.map((e)=>(0, I.jsxs)(m.div, {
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
                                        e.role === `system` && (0, I.jsx)(`span`, {
                                            className: `mr-2`,
                                            children: `⚡`
                                        }),
                                        e.reasoning && (0, I.jsxs)(`details`, {
                                            className: `text-xs text-muted-foreground border-l-2 border-accent/50 pl-2 mb-2`,
                                            children: [
                                                (0, I.jsx)(`summary`, {
                                                    className: `cursor-pointer font-semibold select-none hover:text-white transition-colors`,
                                                    children: `Thought Process`
                                                }),
                                                (0, I.jsx)(`div`, {
                                                    className: `mt-1 font-mono whitespace-pre-wrap opacity-70`,
                                                    children: e.reasoning
                                                })
                                            ]
                                        }),
                                        e.tools && e.tools.length > 0 && (0, I.jsx)(`div`, {
                                            className: `flex flex-col gap-2 mb-2`,
                                            children: e.tools.map((e, t)=>(0, I.jsxs)(`details`, {
                                                    className: `bg-black/20 border border-white/5 rounded block`,
                                                    children: [
                                                        (0, I.jsxs)(`summary`, {
                                                            className: `text-xs cursor-pointer select-none py-1 px-2 text-purple-400 font-semibold hover:bg-white/5 transition-colors`,
                                                            children: [
                                                                `🔧 Tool: `,
                                                                e.name,
                                                                ` `,
                                                                e.success ? `✅` : `❌`
                                                            ]
                                                        }),
                                                        (0, I.jsxs)(`div`, {
                                                            className: `p-2 border-t border-white/5 text-[10px] font-mono`,
                                                            children: [
                                                                e.args && (0, I.jsxs)(`div`, {
                                                                    className: `mb-1`,
                                                                    children: [
                                                                        (0, I.jsx)(`strong`, {
                                                                            className: `text-muted-foreground`,
                                                                            children: `Input:`
                                                                        }),
                                                                        (0, I.jsx)(`pre`, {
                                                                            className: `whitespace-pre-wrap text-white/70 overflow-x-auto`,
                                                                            children: e.args
                                                                        })
                                                                    ]
                                                                }),
                                                                e.output && (0, I.jsxs)(`div`, {
                                                                    children: [
                                                                        (0, I.jsx)(`strong`, {
                                                                            className: `text-muted-foreground`,
                                                                            children: `Output:`
                                                                        }),
                                                                        (0, I.jsx)(`pre`, {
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
                                        e.content && (0, I.jsx)(`div`, {
                                            className: `whitespace-pre-wrap`,
                                            children: e.content
                                        })
                                    ]
                                }, e.id))
                        }),
                        t && (r || n || i.length > 0) && (0, I.jsxs)(`div`, {
                            className: `max-w-[85%] p-4 rounded-xl text-sm leading-relaxed bg-white/5 border border-white/10 self-start flex flex-col gap-2`,
                            children: [
                                r && (0, I.jsxs)(`details`, {
                                    open: !0,
                                    className: `text-xs text-muted-foreground border-l-2 border-accent/50 pl-2 mb-1`,
                                    children: [
                                        (0, I.jsx)(`summary`, {
                                            className: `cursor-pointer font-semibold select-none hover:text-white transition-colors`,
                                            children: `Thinking Process`
                                        }),
                                        (0, I.jsx)(`div`, {
                                            className: `mt-1 font-mono whitespace-pre-wrap opacity-70`,
                                            children: r
                                        })
                                    ]
                                }),
                                i.length > 0 && (0, I.jsx)(`div`, {
                                    className: `flex flex-col gap-2 mb-1`,
                                    children: i.map((e, t)=>(0, I.jsxs)(`details`, {
                                            open: !0,
                                            className: `bg-black/20 border border-white/5 rounded block`,
                                            children: [
                                                (0, I.jsxs)(`summary`, {
                                                    className: `text-xs cursor-pointer select-none py-1 px-2 text-purple-400 font-semibold hover:bg-white/5 transition-colors`,
                                                    children: [
                                                        `🔧 Tool: `,
                                                        e.name,
                                                        ` `,
                                                        e.success ? `✅` : `❌`
                                                    ]
                                                }),
                                                (0, I.jsxs)(`div`, {
                                                    className: `p-2 border-t border-white/5 text-[10px] font-mono`,
                                                    children: [
                                                        e.args && (0, I.jsxs)(`div`, {
                                                            className: `mb-1`,
                                                            children: [
                                                                (0, I.jsx)(`strong`, {
                                                                    className: `text-muted-foreground`,
                                                                    children: `Input:`
                                                                }),
                                                                (0, I.jsx)(`pre`, {
                                                                    className: `whitespace-pre-wrap text-white/70 overflow-x-auto`,
                                                                    children: e.args
                                                                })
                                                            ]
                                                        }),
                                                        e.output && (0, I.jsxs)(`div`, {
                                                            children: [
                                                                (0, I.jsx)(`strong`, {
                                                                    className: `text-muted-foreground`,
                                                                    children: `Output:`
                                                                }),
                                                                (0, I.jsx)(`pre`, {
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
                                n && (0, I.jsx)(`div`, {
                                    className: `whitespace-pre-wrap`,
                                    children: n
                                })
                            ]
                        }),
                        a === `Compacting` && (0, I.jsxs)(`div`, {
                            className: `max-w-[85%] p-4 rounded-xl text-sm leading-relaxed bg-white/5 border border-white/10 self-start flex items-center gap-3`,
                            children: [
                                (0, I.jsx)(`span`, {
                                    className: `animate-spin text-base`,
                                    children: `🌪️`
                                }),
                                (0, I.jsx)(`span`, {
                                    className: `text-purple-400 font-mono font-bold animate-pulse`,
                                    children: `agent is compacting history. Please wait one moment.`
                                })
                            ]
                        })
                    ]
                }),
                (0, I.jsx)(p, {
                    children: f && (0, I.jsxs)(m.div, {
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
                            (0, I.jsxs)(`div`, {
                                className: `text-[10px] font-mono uppercase text-muted-foreground px-2 py-1 flex items-center gap-1.5 border-b border-white/10 mb-1`,
                                children: [
                                    (0, I.jsx)(re, {
                                        className: `w-3 h-3 text-accent`
                                    }),
                                    `Slash Commands`
                                ]
                            }),
                            Xe.filter((e)=>e.cmd.startsWith(c.trim())).map((e)=>(0, I.jsxs)(`button`, {
                                    onClick: ()=>x(e.cmd),
                                    className: `w-full text-left px-3 py-2 rounded-lg hover:bg-accent/20 flex items-center justify-between text-xs transition-colors group`,
                                    children: [
                                        (0, I.jsxs)(`div`, {
                                            className: `flex items-center gap-2 font-mono text-white group-hover:text-accent`,
                                            children: [
                                                (0, I.jsx)(`span`, {
                                                    children: e.icon
                                                }),
                                                (0, I.jsx)(`span`, {
                                                    className: `font-bold`,
                                                    children: e.cmd
                                                })
                                            ]
                                        }),
                                        (0, I.jsx)(`span`, {
                                            className: `text-[11px] text-muted-foreground`,
                                            children: e.desc
                                        })
                                    ]
                                }, e.cmd))
                        ]
                    })
                }),
                (0, I.jsxs)(`div`, {
                    className: `p-4 bg-black/20 border-t border-border/50 flex flex-col gap-2.5`,
                    children: [
                        (0, I.jsxs)(`div`, {
                            className: `flex items-center gap-2 overflow-x-auto pb-1 text-xs no-scrollbar`,
                            children: [
                                (0, I.jsxs)(`button`, {
                                    onClick: ()=>s(!0),
                                    className: `px-2.5 py-1 bg-amber-500/10 border border-amber-500/30 rounded-lg text-amber-300 hover:bg-amber-500/20 transition-all flex items-center gap-1.5 font-medium shrink-0 cursor-pointer`,
                                    title: `Analyze AST structural blast radius`,
                                    children: [
                                        (0, I.jsx)(N, {
                                            className: `w-3.5 h-3.5`
                                        }),
                                        `💥 Blast Radius`
                                    ]
                                }),
                                (0, I.jsxs)(`button`, {
                                    onClick: ()=>o(!0),
                                    className: `px-2.5 py-1 bg-purple-500/10 border border-purple-500/30 rounded-lg text-purple-300 hover:bg-purple-500/20 transition-all flex items-center gap-1.5 font-medium shrink-0 cursor-pointer`,
                                    title: `Open Model Studio`,
                                    children: [
                                        (0, I.jsx)(M, {
                                            className: `w-3.5 h-3.5`
                                        }),
                                        `🎛️ Model Studio`
                                    ]
                                }),
                                (0, I.jsxs)(`button`, {
                                    onClick: ()=>u(`/safemode`),
                                    className: `px-2.5 py-1 bg-accent/10 border border-accent/30 rounded-lg text-accent-light hover:bg-accent/20 transition-all flex items-center gap-1.5 font-medium shrink-0 cursor-pointer`,
                                    title: `Toggle Safe Mode Approval`,
                                    children: [
                                        (0, I.jsx)(ke, {
                                            className: `w-3.5 h-3.5`
                                        }),
                                        `🛡️ Safe Mode`
                                    ]
                                }),
                                (0, I.jsxs)(`button`, {
                                    onClick: ()=>u(`/undo`),
                                    className: `px-2.5 py-1 bg-blue-500/10 border border-blue-500/30 rounded-lg text-blue-300 hover:bg-blue-500/20 transition-all flex items-center gap-1.5 font-medium shrink-0 cursor-pointer`,
                                    title: `Revert modified files to pre-turn checkpoint`,
                                    children: [
                                        (0, I.jsx)(y, {
                                            className: `w-3.5 h-3.5 text-blue-400`
                                        }),
                                        `↩️ Undo`
                                    ]
                                }),
                                (0, I.jsxs)(`button`, {
                                    onClick: ()=>u(`/compact`),
                                    className: `px-2.5 py-1 bg-emerald-500/10 border border-emerald-500/30 rounded-lg text-emerald-300 hover:bg-emerald-500/20 transition-all flex items-center gap-1.5 font-medium shrink-0 cursor-pointer`,
                                    title: `Compact history to reduce token pressure`,
                                    children: [
                                        (0, I.jsx)(ce, {
                                            className: `w-3.5 h-3.5 text-emerald-400`
                                        }),
                                        `🧹 Compact`
                                    ]
                                }),
                                (0, I.jsxs)(`button`, {
                                    onClick: ()=>u(`Run cargo check to verify current project compilation`),
                                    className: `px-2.5 py-1 bg-rose-500/10 border border-rose-500/30 rounded-lg text-rose-300 hover:bg-rose-500/20 transition-all flex items-center gap-1.5 font-medium shrink-0 cursor-pointer`,
                                    title: `Run cargo check build verification`,
                                    children: [
                                        (0, I.jsx)(Se, {
                                            className: `w-3.5 h-3.5 text-rose-400`
                                        }),
                                        `⚡ Build Check`
                                    ]
                                })
                            ]
                        }),
                        (0, I.jsxs)(`div`, {
                            className: `flex gap-3`,
                            children: [
                                (0, I.jsx)(`input`, {
                                    value: c,
                                    onChange: (e)=>_(e.target.value),
                                    onKeyDown: (e)=>e.key === `Enter` && v(),
                                    className: `flex-1 bg-white/5 border border-border/50 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-accent transition-colors shadow-inner text-white placeholder-muted-foreground font-sans`,
                                    placeholder: `Enter objective or type '/' for commands...`,
                                    disabled: t
                                }),
                                (0, I.jsx)(`button`, {
                                    onClick: t ? b : v,
                                    disabled: !t && !c,
                                    className: `font-bold px-6 py-3 rounded-lg flex items-center justify-center transition-all shadow-lg hover:-translate-y-0.5 active:translate-y-0 ${t ? `bg-destructive hover:bg-destructive/90 text-white` : `bg-accent hover:bg-accent/90 text-background`}`,
                                    children: t ? (0, I.jsx)(he, {
                                        size: 18,
                                        className: `fill-current`
                                    }) : (0, I.jsx)(Oe, {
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
    var Qe = [
        {
            id: `Thinking`,
            icon: P,
            label: `Thinking`
        },
        {
            id: `Planning`,
            icon: Te,
            label: `Planning`
        },
        {
            id: `Executing`,
            icon: Se,
            label: `Executing`
        }
    ];
    function $e(e) {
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
    function et({ mem: e }) {
        let [t, n] = (0, F.useState)(!1), [r, i] = (0, F.useState)(!1), a = (t)=>{
            t.stopPropagation(), navigator.clipboard.writeText(e.content), i(!0), setTimeout(()=>i(!1), 1500);
        }, o = $e(e.topic), s = ((e)=>{
            let t = e;
            return t = t.replace(/^CORE INSTRUCTION \([^)]+\):\s*/i, ``), t = t.replace(/^CORE INSTRUCTION:\s*/i, ``), t.length > 95 ? t.substring(0, 92) + `...` : t;
        })(e.content);
        return (0, I.jsxs)(`div`, {
            className: `shrink-0 bg-white/[0.02] border border-white/5 rounded-xl overflow-hidden hover:bg-white/[0.04] transition-all duration-200 border-l-2 ${t ? `border-l-accent bg-white/[0.04] shadow-[0_0_15px_rgba(0,242,255,0.05)]` : `border-l-purple-500/30`}`,
            children: [
                (0, I.jsxs)(`div`, {
                    onClick: ()=>n(!t),
                    className: `p-3.5 flex items-start gap-3 cursor-pointer justify-between select-none min-h-[52px]`,
                    children: [
                        (0, I.jsxs)(`div`, {
                            className: `flex-1 min-w-0 flex flex-col gap-1.5`,
                            children: [
                                (0, I.jsxs)(`div`, {
                                    className: `flex items-center justify-between gap-2`,
                                    children: [
                                        (0, I.jsx)(`span`, {
                                            className: `font-bold text-[12px] text-white/95 tracking-wide font-mono truncate`,
                                            children: o
                                        }),
                                        (0, I.jsx)(`span`, {
                                            className: `text-[8px] text-muted-foreground font-mono shrink-0`,
                                            children: new Date(e.updated_at).toLocaleDateString()
                                        })
                                    ]
                                }),
                                !t && (0, I.jsx)(`p`, {
                                    className: `text-[10px] text-muted-foreground/85 leading-normal break-words font-sans`,
                                    children: s
                                }),
                                e.tags && (0, I.jsx)(`div`, {
                                    className: `flex flex-wrap gap-1 mt-0.5`,
                                    children: e.tags.split(`,`).map((e)=>(0, I.jsxs)(`span`, {
                                            className: `text-[8px] font-mono bg-purple-500/10 text-purple-400 border border-purple-500/20 px-1.5 py-0.5 rounded-full flex items-center gap-0.5`,
                                            children: [
                                                (0, I.jsx)(oe, {
                                                    size: 8
                                                }),
                                                ` `,
                                                e.trim()
                                            ]
                                        }, e))
                                })
                            ]
                        }),
                        (0, I.jsx)(m.div, {
                            animate: {
                                rotate: t ? 180 : 0
                            },
                            transition: {
                                duration: .15
                            },
                            className: `text-muted-foreground mt-0.5 shrink-0`,
                            children: (0, I.jsx)(de, {
                                size: 14
                            })
                        })
                    ]
                }),
                (0, I.jsx)(`div`, {
                    className: `grid transition-all duration-200 ease-in-out ${t ? `grid-rows-[1fr] opacity-100` : `grid-rows-[0fr] opacity-0 pointer-events-none`}`,
                    children: (0, I.jsx)(`div`, {
                        className: `overflow-hidden`,
                        children: (0, I.jsxs)(`div`, {
                            className: `px-3.5 pb-3.5 border-t border-white/5 bg-black/25 flex flex-col gap-3 text-xs font-mono select-text`,
                            children: [
                                (0, I.jsx)(`div`, {
                                    className: `text-white/80 whitespace-pre-wrap leading-relaxed break-words py-2.5 px-3 bg-black/35 rounded-lg border border-white/5 text-[11px] mt-2`,
                                    children: e.content
                                }),
                                (0, I.jsxs)(`div`, {
                                    className: `flex items-center justify-between text-[8px] text-muted-foreground/60 select-none pt-1`,
                                    children: [
                                        (0, I.jsxs)(`span`, {
                                            className: `flex items-center gap-1 font-sans`,
                                            children: [
                                                (0, I.jsx)(De, {
                                                    size: 8
                                                }),
                                                ` Updated: `,
                                                new Date(e.updated_at).toLocaleString()
                                            ]
                                        }),
                                        (0, I.jsx)(`button`, {
                                            onClick: a,
                                            className: `flex items-center gap-1.5 hover:text-white transition-all py-1 px-2 rounded bg-white/5 border border-white/5 hover:border-white/10 cursor-pointer font-bold font-sans`,
                                            title: `Copy memory content`,
                                            children: r ? (0, I.jsxs)(I.Fragment, {
                                                children: [
                                                    (0, I.jsx)(le, {
                                                        size: 8,
                                                        className: `text-green-400`
                                                    }),
                                                    (0, I.jsx)(`span`, {
                                                        className: `text-green-400 font-sans`,
                                                        children: `COPIED`
                                                    })
                                                ]
                                            }) : (0, I.jsxs)(I.Fragment, {
                                                children: [
                                                    (0, I.jsx)(Ce, {
                                                        size: 8
                                                    }),
                                                    (0, I.jsx)(`span`, {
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
    function tt() {
        let { agentPhase: e, currentTask: t, activeTools: n, memories: r } = l(), [i, a] = (0, F.useState)(``), o = (t)=>t === `Planning` && e === `PendingTools` || t === `Executing` && e === `ExecutingTools` ? !0 : e === t, s = ()=>{
            window.sendNexus && window.sendNexus(`GetMemories`, {});
        }, c = r.filter((e)=>e.topic.toLowerCase().includes(i.toLowerCase()) || e.content.toLowerCase().includes(i.toLowerCase()) || e.tags && e.tags.toLowerCase().includes(i.toLowerCase()));
        return (0, I.jsxs)(`div`, {
            className: `flex flex-col gap-5 select-text h-full max-h-full overflow-hidden`,
            children: [
                (0, I.jsxs)(`div`, {
                    className: `flex justify-between items-center px-2 relative flex-none`,
                    children: [
                        (0, I.jsx)(`div`, {
                            className: `absolute top-5 left-8 right-8 h-0.5 bg-border -z-10`
                        }),
                        Qe.map((e)=>{
                            let t = o(e.id);
                            return (0, I.jsxs)(`div`, {
                                className: `flex flex-col items-center gap-2 bg-transparent`,
                                children: [
                                    (0, I.jsx)(m.div, {
                                        animate: {
                                            scale: t ? 1.15 : 1,
                                            boxShadow: t ? `0 0 15px rgba(0,242,255,0.4)` : `none`
                                        },
                                        className: `w-10 h-10 rounded-full flex items-center justify-center transition-colors ${t ? `bg-accent text-background` : `glass-panel border border-border text-muted-foreground`}`,
                                        children: (0, I.jsx)(e.icon, {
                                            size: 18
                                        })
                                    }),
                                    (0, I.jsx)(`span`, {
                                        className: `text-[10px] uppercase font-bold tracking-wider ${t ? `text-accent` : `text-muted-foreground`}`,
                                        children: e.label
                                    })
                                ]
                            }, e.id);
                        })
                    ]
                }),
                t !== `--` && (0, I.jsxs)(`div`, {
                    className: `bg-white/5 border border-white/10 p-3 rounded-lg flex-none`,
                    children: [
                        (0, I.jsx)(`h4`, {
                            className: `text-[10px] uppercase font-bold tracking-wider text-muted-foreground mb-1`,
                            children: `Current Task`
                        }),
                        (0, I.jsx)(`p`, {
                            className: `text-xs font-mono text-white leading-normal`,
                            children: t
                        })
                    ]
                }),
                (0, I.jsxs)(`div`, {
                    className: `flex-none`,
                    children: [
                        (0, I.jsx)(`h4`, {
                            className: `text-[10px] uppercase font-bold tracking-wider text-muted-foreground mb-2`,
                            children: `Active Tools`
                        }),
                        (0, I.jsx)(`div`, {
                            className: `flex flex-col gap-2`,
                            children: n.length === 0 ? (0, I.jsx)(`span`, {
                                className: `text-xs italic text-muted-foreground border border-transparent p-1`,
                                children: `No tools running`
                            }) : n.map((e, t)=>(0, I.jsxs)(m.div, {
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
                                        (0, I.jsx)(`span`, {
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
                (0, I.jsx)(`div`, {
                    className: `border-t border-border/40 flex-none`
                }),
                (0, I.jsxs)(`div`, {
                    className: `flex-1 min-h-0 flex flex-col gap-3 overflow-hidden`,
                    children: [
                        (0, I.jsxs)(`div`, {
                            className: `flex items-center justify-between flex-none`,
                            children: [
                                (0, I.jsxs)(`div`, {
                                    className: `flex items-center gap-2`,
                                    children: [
                                        (0, I.jsx)(P, {
                                            size: 14,
                                            className: `text-accent`
                                        }),
                                        (0, I.jsx)(`h4`, {
                                            className: `text-[10px] uppercase font-bold tracking-wider text-white`,
                                            children: `THE BRAIN`
                                        })
                                    ]
                                }),
                                (0, I.jsx)(`button`, {
                                    onClick: s,
                                    className: `p-1 hover:bg-white/5 border border-transparent hover:border-white/10 rounded transition-all cursor-pointer text-muted-foreground hover:text-white`,
                                    title: `Refresh memory store`,
                                    children: (0, I.jsx)(ee, {
                                        size: 12
                                    })
                                })
                            ]
                        }),
                        (0, I.jsxs)(`div`, {
                            className: `relative flex-none`,
                            children: [
                                (0, I.jsx)(O, {
                                    size: 12,
                                    className: `absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground`
                                }),
                                (0, I.jsx)(`input`, {
                                    value: i,
                                    onChange: (e)=>a(e.target.value),
                                    placeholder: `Search agent memories...`,
                                    className: `w-full bg-white/5 border border-border/50 rounded-lg pl-8 pr-4 py-2 text-xs focus:outline-none focus:border-accent transition-colors text-white placeholder-muted-foreground`
                                })
                            ]
                        }),
                        (0, I.jsx)(`div`, {
                            className: `flex-1 overflow-y-auto pr-1 flex flex-col gap-2 min-h-0 scroll-smooth`,
                            children: c.length === 0 ? (0, I.jsx)(`div`, {
                                className: `text-center py-6 text-xs text-muted-foreground italic border border-white/5 rounded-xl bg-white/[0.01]`,
                                children: `No memories found matching filter.`
                            }) : c.map((e)=>(0, I.jsx)(et, {
                                    mem: e
                                }, e.topic))
                        })
                    ]
                })
            ]
        });
    }
    function nt({ filePath: e, content: t, onJumpToLine: n }) {
        let [r, i] = (0, F.useState)(!1), [a, o] = (0, F.useState)(null), [s, c] = (0, F.useState)({}), u = (0, F.useRef)(null), d = (0, F.useRef)(null), f = (0, F.useMemo)(()=>e.split(`/`).filter(Boolean), [
            e
        ]), h = (0, F.useMemo)(()=>f[f.length - 1] || e, [
            f,
            e
        ]), g = (0, F.useCallback)((t)=>{
            let n = t.replace(/^\.\//, ``).replace(/\/$/, ``);
            return e.startsWith(`/`) && !n.startsWith(`/`) && (n = `/` + n), n;
        }, [
            e
        ]);
        (0, F.useEffect)(()=>{
            let e = (e)=>{
                let t = e.detail;
                if (t && t.path != null && t.items) {
                    let e = g(t.path);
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
            g
        ]);
        let v = (0, F.useMemo)(()=>{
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
        (0, F.useEffect)(()=>{
            let e = (e)=>{
                d.current && !d.current.contains(e.target) && (i(!1), o(null));
            };
            return document.addEventListener(`mousedown`, e), ()=>document.removeEventListener(`mousedown`, e);
        }, []);
        let y = (e)=>{
            switch(e){
                case `function`:
                    return (0, I.jsx)(N, {
                        size: 11,
                        className: `text-amber-400`
                    });
                case `struct`:
                case `class`:
                    return (0, I.jsx)(Ae, {
                        size: 11,
                        className: `text-accent`
                    });
                case `impl`:
                    return (0, I.jsx)(_, {
                        size: 11,
                        className: `text-purple-400`
                    });
                default:
                    return (0, I.jsx)(ye, {
                        size: 11,
                        className: `text-emerald-400`
                    });
            }
        }, b = (e)=>{
            let t = g(e);
            if (a === t) o(null);
            else {
                o(t), i(!1);
                let e = l.getState();
                g(e.currentPath) === t && e.fileItems.length > 0 && c((n)=>({
                        ...n,
                        [t]: {
                            items: e.fileItems,
                            loaded: !0
                        }
                    })), window.sendNexus && window.sendNexus(`ListFolderItems`, {
                    path: t
                });
            }
        }, x = (e)=>{
            window.sendNexus && window.sendNexus(`ReadFile`, {
                path: e
            }), o(null);
        };
        return (0, I.jsxs)(`div`, {
            ref: d,
            className: `relative flex items-center gap-1.5 px-3 py-1.5 bg-black/40 border-b border-white/5 text-[11px] font-mono text-muted-foreground select-none z-30 overflow-visible`,
            children: [
                f.map((e, t)=>{
                    let n = g(f.slice(0, t + 1).join(`/`)), r = a === n, i = s[n] || {
                        items: [],
                        loaded: !1
                    }, o = i.items;
                    return (0, I.jsxs)(`div`, {
                        className: `relative flex items-center gap-1 shrink-0`,
                        children: [
                            (0, I.jsxs)(`button`, {
                                onClick: ()=>b(n),
                                className: `flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-white/10 hover:text-white transition-all cursor-pointer ${r ? `bg-accent/20 text-accent font-bold` : ``}`,
                                title: `View contents of ${n}`,
                                children: [
                                    (0, I.jsx)(C, {
                                        size: 12,
                                        className: `text-accent/70`
                                    }),
                                    (0, I.jsx)(`span`, {
                                        children: e
                                    })
                                ]
                            }),
                            (0, I.jsx)(`button`, {
                                onClick: ()=>b(n),
                                className: `hover:text-accent p-0.5 rounded hover:bg-white/10 transition-all cursor-pointer`,
                                title: `Show sister files in ${n}`,
                                children: (0, I.jsx)(ge, {
                                    size: 11,
                                    className: `transition-transform duration-200 ${r ? `rotate-90 text-accent` : `opacity-40`}`
                                })
                            }),
                            (0, I.jsx)(p, {
                                children: r && (0, I.jsxs)(m.div, {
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
                                        (0, I.jsxs)(`div`, {
                                            className: `text-[9px] uppercase font-bold text-muted-foreground px-2 py-1 border-b border-white/10 mb-1 flex justify-between items-center`,
                                            children: [
                                                (0, I.jsxs)(`span`, {
                                                    children: [
                                                        `Directory: `,
                                                        e
                                                    ]
                                                }),
                                                (0, I.jsxs)(`span`, {
                                                    className: `text-accent font-mono`,
                                                    children: [
                                                        o.length,
                                                        ` items`
                                                    ]
                                                })
                                            ]
                                        }),
                                        i.loaded ? o.length === 0 ? (0, I.jsx)(`div`, {
                                            className: `p-3 text-center text-xs text-muted-foreground`,
                                            children: `No files in directory`
                                        }) : o.map((e, t)=>{
                                            let r = `${n}/${e.name}`;
                                            return (0, I.jsxs)(`button`, {
                                                onClick: ()=>{
                                                    e.is_dir ? b(r) : x(r);
                                                },
                                                className: `w-full text-left px-2 py-1.5 rounded hover:bg-accent/20 flex items-center gap-2 text-xs transition-colors group cursor-pointer`,
                                                children: [
                                                    e.is_dir ? (0, I.jsx)(C, {
                                                        size: 12,
                                                        className: `text-accent shrink-0`
                                                    }) : (0, I.jsx)(A, {
                                                        size: 12,
                                                        className: `text-muted-foreground group-hover:text-white shrink-0`
                                                    }),
                                                    (0, I.jsx)(`span`, {
                                                        className: `truncate ${e.name === h ? `text-accent font-bold` : `text-white/80 group-hover:text-white`}`,
                                                        children: e.name
                                                    })
                                                ]
                                            }, t);
                                        }) : (0, I.jsx)(`div`, {
                                            className: `p-3 text-center text-xs text-muted-foreground animate-pulse`,
                                            children: `Loading files...`
                                        })
                                    ]
                                })
                            })
                        ]
                    }, t);
                }),
                (0, I.jsxs)(`div`, {
                    className: `flex items-center gap-1.5 font-bold text-white shrink-0 ml-0.5`,
                    children: [
                        (0, I.jsx)(E, {
                            size: 12,
                            className: `text-accent`
                        }),
                        (0, I.jsx)(`span`, {
                            children: h
                        })
                    ]
                }),
                v.length > 0 && (0, I.jsxs)(`div`, {
                    className: `relative shrink-0 ml-1`,
                    ref: u,
                    children: [
                        (0, I.jsxs)(`button`, {
                            onClick: ()=>{
                                i(!r), o(null);
                            },
                            className: `flex items-center gap-1.5 px-2 py-0.5 rounded bg-white/5 border border-white/10 hover:border-accent hover:text-accent transition-all text-[10px] cursor-pointer`,
                            title: `Click to view symbol outline & jump to functions`,
                            children: [
                                y(v[0].kind),
                                (0, I.jsx)(`span`, {
                                    className: `font-semibold text-white/90`,
                                    children: v[0].name
                                }),
                                (0, I.jsxs)(`span`, {
                                    className: `text-[9px] text-muted-foreground`,
                                    children: [
                                        `(`,
                                        v.length,
                                        `)`
                                    ]
                                }),
                                (0, I.jsx)(de, {
                                    size: 10,
                                    className: `text-muted-foreground ml-0.5`
                                })
                            ]
                        }),
                        (0, I.jsx)(p, {
                            children: r && (0, I.jsxs)(m.div, {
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
                                    (0, I.jsxs)(`div`, {
                                        className: `text-[9px] uppercase font-bold text-muted-foreground px-2 py-1 border-b border-white/10 mb-1 flex justify-between items-center`,
                                        children: [
                                            (0, I.jsx)(`span`, {
                                                children: `Symbol Outline`
                                            }),
                                            (0, I.jsxs)(`span`, {
                                                className: `text-accent font-mono`,
                                                children: [
                                                    v.length,
                                                    ` symbols`
                                                ]
                                            })
                                        ]
                                    }),
                                    v.map((e, t)=>(0, I.jsxs)(`button`, {
                                            onClick: ()=>{
                                                n?.(e.line), i(!1);
                                            },
                                            className: `w-full text-left px-2 py-1.5 rounded hover:bg-accent/20 flex items-center justify-between text-xs transition-colors group cursor-pointer`,
                                            children: [
                                                (0, I.jsxs)(`div`, {
                                                    className: `flex items-center gap-2 font-mono text-white/90 group-hover:text-accent truncate max-w-[80%]`,
                                                    children: [
                                                        y(e.kind),
                                                        (0, I.jsx)(`span`, {
                                                            className: `truncate`,
                                                            children: e.name
                                                        })
                                                    ]
                                                }),
                                                (0, I.jsxs)(`span`, {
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
    Pe.config({
        paths: {
            vs: `/monaco-editor/min/vs`
        }
    });
    function rt() {
        let { activeFile: e, setEditorFocused: t, isFileEditable: n, monacoSettings: r } = l(), i = (0, F.useRef)(null);
        if (!e) return (0, I.jsx)(`div`, {
            className: `flex-1 flex items-center justify-center bg-black/40 text-muted-foreground text-sm font-mono p-4`,
            children: (0, I.jsxs)(`div`, {
                className: `text-center`,
                children: [
                    (0, I.jsx)(`p`, {
                        className: `mb-2`,
                        children: `No active file`
                    }),
                    (0, I.jsx)(`p`, {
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
        return (0, I.jsxs)(`div`, {
            className: `flex-1 w-full h-full flex flex-col overflow-visible relative`,
            onFocus: ()=>t(!0),
            onBlur: ()=>t(!1),
            children: [
                (0, I.jsx)(nt, {
                    filePath: e.name,
                    content: e.content,
                    onJumpToLine: (e)=>{
                        i.current && (i.current.revealLineInCenter(e), i.current.setPosition({
                            lineNumber: e,
                            column: 1
                        }), i.current.focus());
                    }
                }),
                (0, I.jsx)(`div`, {
                    className: `flex-1 w-full min-h-0`,
                    children: (0, I.jsx)(Fe, {
                        height: `100%`,
                        language: s,
                        theme: r.theme || `vs-dark`,
                        value: e.content,
                        onChange: (e)=>l.getState().updateActiveFileContent(e || ``),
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
                        loading: (0, I.jsx)(`div`, {
                            className: `text-accent animate-pulse font-mono text-sm p-4`,
                            children: `Loading editor...`
                        })
                    })
                })
            ]
        });
    }
    function it() {
        let [e, t] = (0, F.useState)(!1), { setBackgroundIntensity: n, backgroundIntensity: r } = l();
        return (0, F.useEffect)(()=>{
            let e = (e)=>{
                e.key === `k` && (e.metaKey || e.ctrlKey) && (e.preventDefault(), t((e)=>!e));
            };
            return document.addEventListener(`keydown`, e), ()=>document.removeEventListener(`keydown`, e);
        }, []), e ? (0, I.jsx)(`div`, {
            className: `fixed inset-0 z-[100] flex items-start justify-center pt-[15vh] bg-black/40 backdrop-blur-sm`,
            onClick: ()=>t(!1),
            children: (0, I.jsx)(`div`, {
                className: `w-[600px] max-w-full glass-panel border border-border/70 rounded-xl shadow-[0_0_40px_rgba(0,0,0,0.6)] overflow-hidden`,
                onClick: (e)=>e.stopPropagation(),
                children: (0, I.jsxs)(c, {
                    label: `Global Command Menu`,
                    className: `w-full text-foreground bg-transparent`,
                    shouldFilter: !0,
                    children: [
                        (0, I.jsx)(c.Input, {
                            autoFocus: !0,
                            className: `w-full bg-transparent px-4 py-4 border-b border-border/50 focus:outline-none placeholder:text-muted-foreground text-[15px]`,
                            placeholder: `Type a command or search... (e.g. 'background')`
                        }),
                        (0, I.jsxs)(c.List, {
                            className: `p-2 max-h-[400px] overflow-y-auto`,
                            children: [
                                (0, I.jsx)(c.Empty, {
                                    className: `p-6 text-center text-muted-foreground text-sm`,
                                    children: `No results found.`
                                }),
                                (0, I.jsxs)(c.Group, {
                                    heading: `Settings: Appearance`,
                                    className: `text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1 px-3 pt-3`,
                                    children: [
                                        (0, I.jsxs)(c.Item, {
                                            onSelect: ()=>{
                                                n(`subtle`), t(!1);
                                            },
                                            className: `flex items-center px-3 py-3 mt-1 rounded-lg cursor-pointer hover:bg-accent/20 aria-selected:bg-accent/20 text-foreground text-sm transition-colors`,
                                            children: [
                                                `Set Background Intensity: Subtle`,
                                                ` `,
                                                r === `subtle` && (0, I.jsx)(`span`, {
                                                    className: `ml-2 text-accent`,
                                                    children: `✓`
                                                })
                                            ]
                                        }),
                                        (0, I.jsxs)(c.Item, {
                                            onSelect: ()=>{
                                                n(`medium`), t(!1);
                                            },
                                            className: `flex items-center px-3 py-3 mt-1 rounded-lg cursor-pointer hover:bg-accent/20 aria-selected:bg-accent/20 text-foreground text-sm transition-colors`,
                                            children: [
                                                `Set Background Intensity: Medium`,
                                                ` `,
                                                r === `medium` && (0, I.jsx)(`span`, {
                                                    className: `ml-2 text-accent`,
                                                    children: `✓`
                                                })
                                            ]
                                        }),
                                        (0, I.jsxs)(c.Item, {
                                            onSelect: ()=>{
                                                n(`full`), t(!1);
                                            },
                                            className: `flex items-center px-3 py-3 mt-1 rounded-lg cursor-pointer hover:bg-accent/20 aria-selected:bg-accent/20 text-foreground text-sm transition-colors`,
                                            children: [
                                                `Set Background Intensity: Full`,
                                                ` `,
                                                r === `full` && (0, I.jsx)(`span`, {
                                                    className: `ml-2 text-accent`,
                                                    children: `✓`
                                                })
                                            ]
                                        })
                                    ]
                                }),
                                (0, I.jsxs)(c.Group, {
                                    heading: `Studio & AI Engine Tools`,
                                    className: `text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1 px-3 pt-4`,
                                    children: [
                                        (0, I.jsx)(c.Item, {
                                            onSelect: ()=>{
                                                l.getState().setModelBuilderOpen(!0), t(!1);
                                            },
                                            className: `flex items-center px-3 py-3 mt-1 rounded-lg cursor-pointer hover:bg-accent/20 aria-selected:bg-accent/20 text-foreground text-sm transition-colors`,
                                            children: `🎛️ Build Custom Ollama Model (LoRA & RAG Studio)`
                                        }),
                                        (0, I.jsx)(c.Item, {
                                            onSelect: ()=>{
                                                l.getState().setBlastRadiusOpen(!0), t(!1);
                                            },
                                            className: `flex items-center px-3 py-3 mt-1 rounded-lg cursor-pointer hover:bg-accent/20 aria-selected:bg-accent/20 text-foreground text-sm transition-colors`,
                                            children: `💥 Analyze AST Blast Radius Impact`
                                        })
                                    ]
                                }),
                                (0, I.jsxs)(c.Group, {
                                    heading: `Workspace`,
                                    className: `text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1 px-3 pt-4`,
                                    children: [
                                        (0, I.jsx)(c.Item, {
                                            onSelect: ()=>{
                                                l.getState().setTerminalOpen(!l.getState().isTerminalOpen), t(!1);
                                            },
                                            className: `flex items-center px-3 py-3 mt-1 rounded-lg cursor-pointer hover:bg-accent/20 aria-selected:bg-accent/20 text-foreground text-sm transition-colors`,
                                            children: `Toggle Terminal Panel`
                                        }),
                                        (0, I.jsx)(c.Item, {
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
    function at() {
        let [e, t] = (0, F.useState)(``), [n, r] = (0, F.useState)(!0), { searchResults: i, isSearching: a, setSearching: o, setSearchResults: s, engineStatus: c, plannerModel: d, executorModel: f, verifierModel: h, kvCacheHitPct: g, planningDurationMs: _, executingDurationMs: v, verifyingDurationMs: y } = l(), b = ()=>{
            !e.trim() || a || (o(!0), s([]), window.sendNexus && window.sendNexus(`SearchFiles`, {
                query: e,
                path: `.`
            }));
        }, x = (e)=>{
            window.sendNexus && window.sendNexus(`ReadFile`, {
                path: e
            });
        };
        return (0, I.jsxs)(`div`, {
            className: `flex flex-col h-full gap-4`,
            children: [
                (0, I.jsxs)(`div`, {
                    className: `bg-white/[0.01] border border-white/5 rounded-xl flex flex-col flex-none hover:border-white/10 transition-colors overflow-hidden`,
                    children: [
                        (0, I.jsxs)(`div`, {
                            onClick: ()=>r(!n),
                            className: `p-3 flex items-center justify-between cursor-pointer select-none`,
                            children: [
                                (0, I.jsxs)(`h4`, {
                                    className: `text-[10px] uppercase font-bold tracking-wider text-muted-foreground flex items-center gap-1.5`,
                                    children: [
                                        (0, I.jsx)(M, {
                                            size: 12,
                                            className: `text-accent`
                                        }),
                                        ` Active Models & Engine`
                                    ]
                                }),
                                (0, I.jsx)(m.div, {
                                    animate: {
                                        rotate: n ? 180 : 0
                                    },
                                    transition: {
                                        duration: .15
                                    },
                                    className: `text-muted-foreground`,
                                    children: (0, I.jsx)(de, {
                                        size: 14
                                    })
                                })
                            ]
                        }),
                        (0, I.jsx)(`div`, {
                            className: `grid transition-all duration-200 ease-in-out ${n ? `grid-rows-[1fr] opacity-100` : `grid-rows-[0fr] opacity-0`}`,
                            children: (0, I.jsx)(`div`, {
                                className: `overflow-hidden`,
                                children: (0, I.jsxs)(`div`, {
                                    className: `px-3 pb-3`,
                                    children: [
                                        d === f && f === h && d !== `--` ? (0, I.jsxs)(`div`, {
                                            className: `flex flex-col gap-2 text-[10px] font-mono`,
                                            children: [
                                                (0, I.jsxs)(`div`, {
                                                    className: `bg-black/35 border border-white/5 px-3 py-2.5 rounded-lg flex flex-col gap-1.5 select-text hover:bg-black/45 transition-colors`,
                                                    children: [
                                                        (0, I.jsxs)(`div`, {
                                                            className: `flex items-center justify-between`,
                                                            children: [
                                                                (0, I.jsx)(`span`, {
                                                                    className: `text-muted-foreground/60 uppercase text-[8px] tracking-wider font-semibold`,
                                                                    children: `Engine`
                                                                }),
                                                                (0, I.jsx)(`span`, {
                                                                    className: `text-[7px] font-bold uppercase tracking-widest bg-accent/15 text-accent border border-accent/25 px-2 py-0.5 rounded-full`,
                                                                    children: `VRAM Sharing`
                                                                })
                                                            ]
                                                        }),
                                                        (0, I.jsx)(`span`, {
                                                            className: `text-accent truncate font-bold text-[11px]`,
                                                            title: c,
                                                            children: c.replace(` (VRAM Sharing)`, ``)
                                                        })
                                                    ]
                                                }),
                                                (0, I.jsxs)(`div`, {
                                                    className: `bg-black/35 border border-white/5 px-3 py-2.5 rounded-lg flex flex-col gap-1.5 select-text hover:bg-black/45 transition-colors`,
                                                    children: [
                                                        (0, I.jsxs)(`span`, {
                                                            className: `text-muted-foreground/60 uppercase text-[8px] tracking-wider font-semibold flex items-center gap-1`,
                                                            children: [
                                                                (0, I.jsx)(P, {
                                                                    size: 8,
                                                                    className: `text-purple-400`
                                                                }),
                                                                ` Unified Model`
                                                            ]
                                                        }),
                                                        (0, I.jsx)(`span`, {
                                                            className: `text-purple-400 truncate font-bold text-[11px]`,
                                                            title: d,
                                                            children: d
                                                        }),
                                                        (0, I.jsx)(`span`, {
                                                            className: `text-[8px] text-muted-foreground/50 leading-tight`,
                                                            children: `Planner · Executor · Verifier — single model, dynamic system prompt switching`
                                                        })
                                                    ]
                                                })
                                            ]
                                        }) : (0, I.jsxs)(`div`, {
                                            className: `grid grid-cols-2 gap-2 text-[10px] font-mono`,
                                            children: [
                                                (0, I.jsxs)(`div`, {
                                                    className: `bg-black/35 border border-white/5 px-2.5 py-1.5 rounded-lg flex flex-col gap-0.5 select-text hover:bg-black/45 transition-colors`,
                                                    children: [
                                                        (0, I.jsx)(`span`, {
                                                            className: `text-muted-foreground/60 uppercase text-[8px] tracking-wider font-semibold`,
                                                            children: `Engine`
                                                        }),
                                                        (0, I.jsx)(`span`, {
                                                            className: `text-accent truncate font-bold`,
                                                            title: c,
                                                            children: c
                                                        })
                                                    ]
                                                }),
                                                (0, I.jsxs)(`div`, {
                                                    className: `bg-black/35 border border-white/5 px-2.5 py-1.5 rounded-lg flex flex-col gap-0.5 select-text hover:bg-black/45 transition-colors`,
                                                    children: [
                                                        (0, I.jsxs)(`span`, {
                                                            className: `text-muted-foreground/60 uppercase text-[8px] tracking-wider font-semibold flex items-center gap-1`,
                                                            children: [
                                                                (0, I.jsx)(P, {
                                                                    size: 8,
                                                                    className: `text-purple-400`
                                                                }),
                                                                ` Planner`
                                                            ]
                                                        }),
                                                        (0, I.jsx)(`span`, {
                                                            className: `text-purple-400 truncate font-bold`,
                                                            title: d,
                                                            children: d
                                                        })
                                                    ]
                                                }),
                                                (0, I.jsxs)(`div`, {
                                                    className: `bg-black/35 border border-white/5 px-2.5 py-1.5 rounded-lg flex flex-col gap-0.5 select-text hover:bg-black/45 transition-colors`,
                                                    children: [
                                                        (0, I.jsxs)(`span`, {
                                                            className: `text-muted-foreground/60 uppercase text-[8px] tracking-wider font-semibold flex items-center gap-1`,
                                                            children: [
                                                                (0, I.jsx)(Se, {
                                                                    size: 8,
                                                                    className: `text-pink-400`
                                                                }),
                                                                ` Executor`
                                                            ]
                                                        }),
                                                        (0, I.jsx)(`span`, {
                                                            className: `text-pink-400 truncate font-bold`,
                                                            title: f,
                                                            children: f
                                                        })
                                                    ]
                                                }),
                                                (0, I.jsxs)(`div`, {
                                                    className: `bg-black/35 border border-white/5 px-2.5 py-1.5 rounded-lg flex flex-col gap-0.5 select-text hover:bg-black/45 transition-colors`,
                                                    children: [
                                                        (0, I.jsxs)(`span`, {
                                                            className: `text-muted-foreground/60 uppercase text-[8px] tracking-wider font-semibold flex items-center gap-1`,
                                                            children: [
                                                                (0, I.jsx)(ke, {
                                                                    size: 8,
                                                                    className: `text-emerald-400`
                                                                }),
                                                                ` Verifier`
                                                            ]
                                                        }),
                                                        (0, I.jsx)(`span`, {
                                                            className: `text-emerald-400 truncate font-bold`,
                                                            title: h,
                                                            children: h
                                                        })
                                                    ]
                                                })
                                            ]
                                        }),
                                        g !== null && (0, I.jsxs)(`div`, {
                                            className: `mt-3 pt-3 border-t border-white/5 flex flex-col gap-2 font-mono text-[10px]`,
                                            children: [
                                                (0, I.jsxs)(`div`, {
                                                    className: `flex items-center justify-between`,
                                                    children: [
                                                        (0, I.jsxs)(`span`, {
                                                            className: `text-muted-foreground/60 uppercase text-[8px] tracking-wider font-semibold flex items-center gap-1.5`,
                                                            children: [
                                                                (0, I.jsx)(ae, {
                                                                    size: 10,
                                                                    className: `text-[#00f2ff]`
                                                                }),
                                                                ` KV Cache Hit Rate`
                                                            ]
                                                        }),
                                                        (0, I.jsxs)(`span`, {
                                                            className: `text-[#00f2ff] font-bold font-mono`,
                                                            children: [
                                                                g.toFixed(1),
                                                                `%`
                                                            ]
                                                        })
                                                    ]
                                                }),
                                                (0, I.jsx)(`div`, {
                                                    className: `w-full bg-black/40 border border-white/5 h-2 rounded-full overflow-hidden relative`,
                                                    children: (0, I.jsx)(m.div, {
                                                        initial: {
                                                            width: 0
                                                        },
                                                        animate: {
                                                            width: `${g}%`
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
                                        (_ !== null || v !== null || y !== null) && (0, I.jsxs)(`div`, {
                                            className: `mt-3 pt-3 border-t border-white/5 flex flex-col gap-2 font-mono text-[10px]`,
                                            children: [
                                                (0, I.jsxs)(`span`, {
                                                    className: `text-muted-foreground/60 uppercase text-[8px] tracking-wider font-semibold flex items-center gap-1.5 mb-1`,
                                                    children: [
                                                        (0, I.jsx)(me, {
                                                            size: 10,
                                                            className: `text-cyan-400`
                                                        }),
                                                        ` Turn Phase Durations`
                                                    ]
                                                }),
                                                _ !== null && (0, I.jsxs)(`div`, {
                                                    className: `flex flex-col gap-1`,
                                                    children: [
                                                        (0, I.jsxs)(`div`, {
                                                            className: `flex items-center justify-between text-[9px]`,
                                                            children: [
                                                                (0, I.jsx)(`span`, {
                                                                    className: `text-purple-400 font-semibold`,
                                                                    children: `Planning`
                                                                }),
                                                                (0, I.jsxs)(`span`, {
                                                                    className: `text-purple-300 font-bold`,
                                                                    children: [
                                                                        _,
                                                                        ` ms`
                                                                    ]
                                                                })
                                                            ]
                                                        }),
                                                        (0, I.jsx)(`div`, {
                                                            className: `w-full bg-black/40 h-1.5 rounded-full overflow-hidden relative border border-white/5`,
                                                            children: (0, I.jsx)(m.div, {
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
                                                                className: `bg-purple-500 h-full rounded-full`
                                                            })
                                                        })
                                                    ]
                                                }),
                                                v !== null && (0, I.jsxs)(`div`, {
                                                    className: `flex flex-col gap-1`,
                                                    children: [
                                                        (0, I.jsxs)(`div`, {
                                                            className: `flex items-center justify-between text-[9px]`,
                                                            children: [
                                                                (0, I.jsx)(`span`, {
                                                                    className: `text-pink-400 font-semibold`,
                                                                    children: `Execution (Tool Use)`
                                                                }),
                                                                (0, I.jsxs)(`span`, {
                                                                    className: `text-pink-300 font-bold`,
                                                                    children: [
                                                                        v,
                                                                        ` ms`
                                                                    ]
                                                                })
                                                            ]
                                                        }),
                                                        (0, I.jsx)(`div`, {
                                                            className: `w-full bg-black/40 h-1.5 rounded-full overflow-hidden relative border border-white/5`,
                                                            children: (0, I.jsx)(m.div, {
                                                                initial: {
                                                                    width: 0
                                                                },
                                                                animate: {
                                                                    width: `${Math.min(100, v / 15e3 * 100)}%`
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
                                                y !== null && (0, I.jsxs)(`div`, {
                                                    className: `flex flex-col gap-1`,
                                                    children: [
                                                        (0, I.jsxs)(`div`, {
                                                            className: `flex items-center justify-between text-[9px]`,
                                                            children: [
                                                                (0, I.jsx)(`span`, {
                                                                    className: `text-emerald-400 font-semibold`,
                                                                    children: `Verification`
                                                                }),
                                                                (0, I.jsxs)(`span`, {
                                                                    className: `text-emerald-300 font-bold`,
                                                                    children: [
                                                                        y,
                                                                        ` ms`
                                                                    ]
                                                                })
                                                            ]
                                                        }),
                                                        (0, I.jsx)(`div`, {
                                                            className: `w-full bg-black/40 h-1.5 rounded-full overflow-hidden relative border border-white/5`,
                                                            children: (0, I.jsx)(m.div, {
                                                                initial: {
                                                                    width: 0
                                                                },
                                                                animate: {
                                                                    width: `${Math.min(100, y / 1e4 * 100)}%`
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
                (0, I.jsxs)(`div`, {
                    className: `bg-white/[0.01] border border-white/5 rounded-xl flex flex-col flex-none hover:border-white/10 transition-colors p-3 mb-1`,
                    children: [
                        (0, I.jsxs)(`h4`, {
                            className: `text-[10px] uppercase font-bold tracking-wider text-muted-foreground flex items-center gap-1.5 mb-2`,
                            children: [
                                (0, I.jsx)(P, {
                                    size: 12,
                                    className: `text-accent`
                                }),
                                ` Quick Actions`
                            ]
                        }),
                        (0, I.jsx)(`div`, {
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
                            ].map((e, t)=>(0, I.jsx)(`button`, {
                                    onClick: ()=>{
                                        Ke(), u(e.query);
                                    },
                                    className: `text-[10px] font-semibold text-left p-2 rounded bg-white/5 hover:bg-accent/20 hover:text-accent border border-white/5 hover:border-accent/30 transition-all text-muted-foreground cursor-pointer`,
                                    children: e.label
                                }, t))
                        })
                    ]
                }),
                (0, I.jsxs)(`div`, {
                    className: `flex gap-2 p-2 mb-3 bg-white/5 rounded-lg border border-white/10`,
                    children: [
                        (0, I.jsx)(`input`, {
                            type: `text`,
                            value: e,
                            onChange: (e)=>t(e.target.value),
                            onKeyDown: (e)=>e.key === `Enter` && b(),
                            className: `flex-1 bg-transparent px-2 py-1 text-sm focus:outline-none text-white placeholder-muted-foreground`,
                            placeholder: `Search regex / string...`,
                            disabled: a
                        }),
                        (0, I.jsx)(`button`, {
                            onClick: b,
                            disabled: a || !e.trim(),
                            className: `p-2 bg-accent text-background rounded hover:bg-accent/90 transition-colors disabled:opacity-50 flex items-center justify-center`,
                            children: a ? (0, I.jsx)(je, {
                                size: 14,
                                className: `animate-spin`
                            }) : (0, I.jsx)(O, {
                                size: 14
                            })
                        })
                    ]
                }),
                (0, I.jsxs)(`div`, {
                    className: `flex-1 overflow-y-auto`,
                    children: [
                        a && (0, I.jsxs)(`div`, {
                            className: `flex flex-col items-center justify-center p-6 text-muted-foreground text-sm font-mono gap-2`,
                            children: [
                                (0, I.jsx)(je, {
                                    className: `animate-spin text-accent`,
                                    size: 20
                                }),
                                (0, I.jsx)(`span`, {
                                    children: `Scanning project tree...`
                                })
                            ]
                        }),
                        !a && i.length === 0 && e && (0, I.jsx)(`p`, {
                            className: `text-muted-foreground text-sm p-4 text-center italic`,
                            children: `No matches found`
                        }),
                        (0, I.jsx)(`div`, {
                            className: `flex flex-col gap-3`,
                            children: (0, I.jsx)(p, {
                                children: !a && i.map((e, t)=>(0, I.jsxs)(m.div, {
                                        onClick: ()=>x(e.file),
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
                                            (0, I.jsxs)(`div`, {
                                                className: `flex items-center gap-2 mb-1 text-xs font-mono text-accent truncate`,
                                                children: [
                                                    (0, I.jsx)(E, {
                                                        size: 12
                                                    }),
                                                    (0, I.jsx)(`span`, {
                                                        className: `truncate`,
                                                        children: e.file
                                                    }),
                                                    (0, I.jsxs)(`span`, {
                                                        className: `text-muted-foreground ml-auto`,
                                                        children: [
                                                            `Line `,
                                                            e.line
                                                        ]
                                                    })
                                                ]
                                            }),
                                            (0, I.jsx)(`pre`, {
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
    function ot() {
        let e = l((e)=>e.monacoSettings), t = l((e)=>e.updateMonacoSettings);
        return (0, I.jsxs)(`div`, {
            className: `flex flex-col gap-2 mt-4`,
            children: [
                (0, I.jsxs)(`h4`, {
                    className: `text-[10px] uppercase font-bold tracking-wider text-muted-foreground flex items-center gap-1.5`,
                    children: [
                        (0, I.jsx)(ue, {
                            size: 12
                        }),
                        ` Editor Settings`
                    ]
                }),
                (0, I.jsxs)(`div`, {
                    className: `bg-white/5 p-4 rounded-lg border border-white/5 flex flex-col gap-4`,
                    children: [
                        (0, I.jsxs)(`div`, {
                            children: [
                                (0, I.jsxs)(`div`, {
                                    className: `flex justify-between items-center text-xs font-mono mb-1 text-muted-foreground`,
                                    children: [
                                        (0, I.jsx)(`span`, {
                                            children: `Font Size`
                                        }),
                                        (0, I.jsxs)(`span`, {
                                            className: `text-white/80 text-[10px]`,
                                            children: [
                                                e.fontSize,
                                                `px`
                                            ]
                                        })
                                    ]
                                }),
                                (0, I.jsx)(`input`, {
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
                        (0, I.jsxs)(`div`, {
                            children: [
                                (0, I.jsx)(`div`, {
                                    className: `text-xs font-mono mb-2 text-muted-foreground`,
                                    children: `Font Family`
                                }),
                                (0, I.jsxs)(`select`, {
                                    value: e.fontFamily,
                                    onChange: (e)=>t({
                                            fontFamily: e.target.value
                                        }),
                                    className: `w-full bg-black/40 border border-white/10 rounded text-xs font-mono px-3 py-2 text-white outline-none focus:border-accent`,
                                    children: [
                                        (0, I.jsx)(`option`, {
                                            value: `"JetBrains Mono", monospace`,
                                            children: `JetBrains Mono`
                                        }),
                                        (0, I.jsx)(`option`, {
                                            value: `"Fira Code", monospace`,
                                            children: `Fira Code`
                                        }),
                                        (0, I.jsx)(`option`, {
                                            value: `Consolas, monospace`,
                                            children: `Consolas`
                                        })
                                    ]
                                })
                            ]
                        }),
                        (0, I.jsxs)(`div`, {
                            children: [
                                (0, I.jsx)(`div`, {
                                    className: `text-xs font-mono mb-2 text-muted-foreground`,
                                    children: `Theme`
                                }),
                                (0, I.jsxs)(`select`, {
                                    value: e.theme,
                                    onChange: (e)=>t({
                                            theme: e.target.value
                                        }),
                                    className: `w-full bg-black/40 border border-white/10 rounded text-xs font-mono px-3 py-2 text-white outline-none focus:border-accent`,
                                    children: [
                                        (0, I.jsx)(`option`, {
                                            value: `vs-dark`,
                                            children: `VS Dark`
                                        }),
                                        (0, I.jsx)(`option`, {
                                            value: `light`,
                                            children: `Light`
                                        }),
                                        (0, I.jsx)(`option`, {
                                            value: `hc-black`,
                                            children: `High Contrast`
                                        })
                                    ]
                                })
                            ]
                        }),
                        (0, I.jsxs)(`div`, {
                            className: `flex flex-col gap-2 border-t border-white/5 pt-3`,
                            children: [
                                (0, I.jsxs)(`label`, {
                                    className: `flex justify-between items-center cursor-pointer group`,
                                    children: [
                                        (0, I.jsx)(`span`, {
                                            className: `text-xs font-mono text-muted-foreground group-hover:text-white transition-colors`,
                                            children: `Show Minimap`
                                        }),
                                        (0, I.jsx)(`input`, {
                                            type: `checkbox`,
                                            checked: e.minimap,
                                            onChange: (e)=>t({
                                                    minimap: e.target.checked
                                                }),
                                            className: `accent-accent w-3.5 h-3.5 cursor-pointer`
                                        })
                                    ]
                                }),
                                (0, I.jsxs)(`label`, {
                                    className: `flex justify-between items-center cursor-pointer group`,
                                    children: [
                                        (0, I.jsx)(`span`, {
                                            className: `text-xs font-mono text-muted-foreground group-hover:text-white transition-colors`,
                                            children: `Word Wrap`
                                        }),
                                        (0, I.jsx)(`input`, {
                                            type: `checkbox`,
                                            checked: e.wordWrap,
                                            onChange: (e)=>t({
                                                    wordWrap: e.target.checked
                                                }),
                                            className: `accent-accent w-3.5 h-3.5 cursor-pointer`
                                        })
                                    ]
                                }),
                                (0, I.jsxs)(`label`, {
                                    className: `flex justify-between items-center cursor-pointer group`,
                                    children: [
                                        (0, I.jsx)(`span`, {
                                            className: `text-xs font-mono text-muted-foreground group-hover:text-white transition-colors`,
                                            children: `Line Numbers`
                                        }),
                                        (0, I.jsx)(`input`, {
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
    function st() {
        let { backgroundIntensity: e, setBackgroundIntensity: t, sliderAggressiveCareful: n, sliderCreativePrecise: r, sliderFastThorough: i, activeRole: a, contextLimit: o, muteSounds: s, setSliderAggressiveCareful: c, setSliderCreativePrecise: u, setSliderFastThorough: d, setActiveRole: f, setContextLimit: p, setMuteSounds: m } = l(), g = [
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
        ], _ = [
            {
                id: `pair-programmer`,
                label: `Pair Programmer`,
                desc: `Collaborative development assistant. Focused on step-by-step logic, clear designs, and code-review cooperation.`,
                icon: (0, I.jsx)(re, {
                    size: 14,
                    className: `text-blue-400`
                })
            },
            {
                id: `senior-editor`,
                label: `Senior Editor`,
                desc: `Focused on codebase styling, structure, clean architecture, readability, and ensuring code quality rules are followed.`,
                icon: (0, I.jsx)(Ee, {
                    size: 14,
                    className: `text-yellow-400`
                })
            },
            {
                id: `security-auditor`,
                label: `Security Auditor`,
                desc: `Focused on vetting inputs, checks sanitization, and hunting for injection, race conditions, or execution vulnerability vectors.`,
                icon: (0, I.jsx)(D, {
                    size: 14,
                    className: `text-red-400`
                })
            },
            {
                id: `code-poet`,
                label: `Code Poet`,
                desc: `Focused on highly elegant, expressive, and self-documenting code with beautifully styled comments.`,
                icon: (0, I.jsx)(ce, {
                    size: 14,
                    className: `text-purple-400`
                })
            },
            {
                id: `refactor-ninja`,
                label: `Refactor Ninja`,
                desc: `Focused on cleaning up duplicates, simplifying cognitive load, optimizing speed, and refactoring with surgical changes.`,
                icon: (0, I.jsx)(N, {
                    size: 14,
                    className: `text-green-400`
                })
            }
        ], y = Math.max(.01, r * 1 + n * .6 + i * .4);
        return (0, I.jsxs)(`div`, {
            className: `flex flex-col gap-6 text-sm h-full overflow-y-auto pr-1`,
            children: [
                (0, I.jsxs)(`div`, {
                    className: `flex flex-col gap-2`,
                    children: [
                        (0, I.jsxs)(`h4`, {
                            className: `text-[10px] uppercase font-bold tracking-wider text-muted-foreground flex items-center gap-1.5`,
                            children: [
                                (0, I.jsx)(h, {
                                    size: 12
                                }),
                                ` Visual Effects`
                            ]
                        }),
                        (0, I.jsx)(`p`, {
                            className: `text-xs text-muted-foreground mb-1`,
                            children: `Set background Vortex canvas visibility.`
                        }),
                        (0, I.jsx)(`div`, {
                            className: `grid grid-cols-3 gap-2`,
                            children: g.map((n)=>(0, I.jsx)(`button`, {
                                    onClick: ()=>t(n.id),
                                    className: `py-2 px-3 text-xs font-semibold rounded-md border transition-all cursor-pointer ${e === n.id ? `bg-accent border-accent text-background shadow-md font-bold` : `bg-white/5 border-border hover:bg-white/10 text-muted-foreground`}`,
                                    children: n.label
                                }, n.id))
                        })
                    ]
                }),
                (0, I.jsxs)(`div`, {
                    className: `flex flex-col gap-2`,
                    children: [
                        (0, I.jsxs)(`h4`, {
                            className: `text-[10px] uppercase font-bold tracking-wider text-muted-foreground flex items-center gap-1.5`,
                            children: [
                                (0, I.jsx)(ve, {
                                    size: 12
                                }),
                                ` Audio Effects`
                            ]
                        }),
                        (0, I.jsxs)(`div`, {
                            className: `flex items-center justify-between bg-white/5 p-3 rounded-lg border border-white/5`,
                            children: [
                                (0, I.jsxs)(`div`, {
                                    className: `flex flex-col`,
                                    children: [
                                        (0, I.jsx)(`span`, {
                                            className: `text-xs font-bold text-white`,
                                            children: `System Sounds`
                                        }),
                                        (0, I.jsx)(`span`, {
                                            className: `text-[10px] text-muted-foreground`,
                                            children: `Synthesized audio cues for UI interactions`
                                        })
                                    ]
                                }),
                                (0, I.jsxs)(`button`, {
                                    onClick: ()=>m(!s),
                                    className: `px-3 py-1.5 text-xs font-semibold rounded-md border transition-all cursor-pointer flex items-center gap-2 ${s ? `bg-white/5 border-border hover:bg-white/10 text-muted-foreground` : `bg-accent/10 border-accent text-accent shadow-[0_0_10px_rgba(0,242,255,0.15)]`}`,
                                    children: [
                                        s ? (0, I.jsx)(te, {
                                            size: 14
                                        }) : (0, I.jsx)(ve, {
                                            size: 14
                                        }),
                                        s ? `MUTED` : `ENABLED`
                                    ]
                                })
                            ]
                        })
                    ]
                }),
                (0, I.jsxs)(`div`, {
                    className: `flex flex-col gap-2`,
                    children: [
                        (0, I.jsxs)(`h4`, {
                            className: `text-[10px] uppercase font-bold tracking-wider text-muted-foreground flex items-center gap-1.5`,
                            children: [
                                (0, I.jsx)(ne, {
                                    size: 12
                                }),
                                ` Preset Agent Personas`
                            ]
                        }),
                        (0, I.jsx)(`p`, {
                            className: `text-xs text-muted-foreground mb-1`,
                            children: `Select the operational role guidelines for the agent.`
                        }),
                        (0, I.jsx)(`div`, {
                            className: `flex flex-col gap-2`,
                            children: _.map((e)=>(0, I.jsxs)(`button`, {
                                    onClick: ()=>f(e.id),
                                    className: `p-3 rounded-lg border text-left transition-all duration-300 flex flex-col gap-1 cursor-pointer relative overflow-hidden group ${a === e.id ? `bg-accent/10 border-accent text-white shadow-[0_0_15px_rgba(0,242,255,0.08)]` : `bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/10 text-muted-foreground`}`,
                                    children: [
                                        a === e.id && (0, I.jsx)(`span`, {
                                            className: `absolute top-0 left-0 w-1 h-full bg-accent`
                                        }),
                                        (0, I.jsxs)(`div`, {
                                            className: `flex items-center gap-2 font-bold text-xs text-white`,
                                            children: [
                                                e.icon,
                                                (0, I.jsx)(`span`, {
                                                    className: `group-hover:text-accent transition-colors`,
                                                    children: e.label
                                                })
                                            ]
                                        }),
                                        (0, I.jsx)(`span`, {
                                            className: `text-[11px] opacity-70 leading-normal font-sans`,
                                            children: e.desc
                                        })
                                    ]
                                }, e.id))
                        })
                    ]
                }),
                (0, I.jsxs)(`div`, {
                    className: `flex flex-col gap-2`,
                    children: [
                        (0, I.jsxs)(`h4`, {
                            className: `text-[10px] uppercase font-bold tracking-wider text-muted-foreground flex items-center gap-1.5`,
                            children: [
                                (0, I.jsx)(Ee, {
                                    size: 12
                                }),
                                ` Inference Settings`
                            ]
                        }),
                        (0, I.jsxs)(`div`, {
                            className: `bg-white/5 p-4 rounded-lg border border-white/5 flex flex-col gap-4`,
                            children: [
                                (0, I.jsxs)(`div`, {
                                    className: `flex justify-between items-center bg-accent/10 border border-accent/20 rounded-md p-2.5 font-mono`,
                                    children: [
                                        (0, I.jsx)(`span`, {
                                            className: `text-xs text-white font-semibold`,
                                            children: `Calculated Temperature:`
                                        }),
                                        (0, I.jsx)(`span`, {
                                            className: `text-accent text-sm font-bold shadow-neon`,
                                            children: y.toFixed(2)
                                        })
                                    ]
                                }),
                                (0, I.jsxs)(`div`, {
                                    children: [
                                        (0, I.jsxs)(`div`, {
                                            className: `flex justify-between items-center text-xs font-mono mb-1 text-muted-foreground`,
                                            children: [
                                                (0, I.jsx)(`span`, {
                                                    children: `Creative vs Precise`
                                                }),
                                                (0, I.jsxs)(`span`, {
                                                    className: `text-white/80 text-[10px]`,
                                                    children: [
                                                        (r * 100).toFixed(0),
                                                        `%`
                                                    ]
                                                })
                                            ]
                                        }),
                                        (0, I.jsxs)(`div`, {
                                            className: `flex items-center gap-2 text-[10px] text-muted-foreground mb-1`,
                                            children: [
                                                (0, I.jsx)(`span`, {
                                                    children: `Precise`
                                                }),
                                                (0, I.jsx)(`input`, {
                                                    type: `range`,
                                                    min: `0.0`,
                                                    max: `1.0`,
                                                    step: `0.05`,
                                                    value: r,
                                                    onChange: (e)=>u(parseFloat(e.target.value)),
                                                    className: `flex-1 accent-accent h-1 bg-white/10 rounded-lg appearance-none cursor-pointer`
                                                }),
                                                (0, I.jsx)(`span`, {
                                                    children: `Creative`
                                                })
                                            ]
                                        })
                                    ]
                                }),
                                (0, I.jsxs)(`div`, {
                                    children: [
                                        (0, I.jsxs)(`div`, {
                                            className: `flex justify-between items-center text-xs font-mono mb-1 text-muted-foreground`,
                                            children: [
                                                (0, I.jsx)(`span`, {
                                                    children: `Aggressive vs Careful`
                                                }),
                                                (0, I.jsxs)(`span`, {
                                                    className: `text-white/80 text-[10px]`,
                                                    children: [
                                                        (n * 100).toFixed(0),
                                                        `%`
                                                    ]
                                                })
                                            ]
                                        }),
                                        (0, I.jsxs)(`div`, {
                                            className: `flex items-center gap-2 text-[10px] text-muted-foreground mb-1`,
                                            children: [
                                                (0, I.jsx)(`span`, {
                                                    children: `Careful`
                                                }),
                                                (0, I.jsx)(`input`, {
                                                    type: `range`,
                                                    min: `0.0`,
                                                    max: `1.0`,
                                                    step: `0.05`,
                                                    value: n,
                                                    onChange: (e)=>c(parseFloat(e.target.value)),
                                                    className: `flex-1 accent-accent h-1 bg-white/10 rounded-lg appearance-none cursor-pointer`
                                                }),
                                                (0, I.jsx)(`span`, {
                                                    children: `Aggressive`
                                                })
                                            ]
                                        })
                                    ]
                                }),
                                (0, I.jsxs)(`div`, {
                                    children: [
                                        (0, I.jsxs)(`div`, {
                                            className: `flex justify-between items-center text-xs font-mono mb-1 text-muted-foreground`,
                                            children: [
                                                (0, I.jsx)(`span`, {
                                                    children: `Fast vs Thorough`
                                                }),
                                                (0, I.jsxs)(`span`, {
                                                    className: `text-white/80 text-[10px]`,
                                                    children: [
                                                        (i * 100).toFixed(0),
                                                        `%`
                                                    ]
                                                })
                                            ]
                                        }),
                                        (0, I.jsxs)(`div`, {
                                            className: `flex items-center gap-2 text-[10px] text-muted-foreground mb-1`,
                                            children: [
                                                (0, I.jsx)(`span`, {
                                                    children: `Thorough`
                                                }),
                                                (0, I.jsx)(`input`, {
                                                    type: `range`,
                                                    min: `0.0`,
                                                    max: `1.0`,
                                                    step: `0.05`,
                                                    value: i,
                                                    onChange: (e)=>d(parseFloat(e.target.value)),
                                                    className: `flex-1 accent-accent h-1 bg-white/10 rounded-lg appearance-none cursor-pointer`
                                                }),
                                                (0, I.jsx)(`span`, {
                                                    children: `Fast`
                                                })
                                            ]
                                        })
                                    ]
                                }),
                                (0, I.jsxs)(`div`, {
                                    className: `border-t border-white/5 pt-3 mt-1`,
                                    children: [
                                        (0, I.jsxs)(`div`, {
                                            className: `flex justify-between items-center text-xs font-mono mb-1 text-muted-foreground`,
                                            children: [
                                                (0, I.jsx)(`span`, {
                                                    children: `Context Limit`
                                                }),
                                                (0, I.jsxs)(`span`, {
                                                    className: `text-accent`,
                                                    children: [
                                                        o,
                                                        ` tokens`
                                                    ]
                                                })
                                            ]
                                        }),
                                        (0, I.jsx)(`input`, {
                                            type: `range`,
                                            min: `2048`,
                                            max: `32768`,
                                            step: `1024`,
                                            value: o,
                                            onChange: (e)=>p(parseInt(e.target.value)),
                                            className: `w-full accent-accent h-1 bg-white/10 rounded-lg appearance-none cursor-pointer`
                                        })
                                    ]
                                })
                            ]
                        })
                    ]
                }),
                (0, I.jsx)(ot, {}),
                (0, I.jsxs)(`div`, {
                    className: `p-3 bg-accent/5 rounded-lg border border-accent/15 flex flex-col gap-2 text-xs text-muted-foreground font-mono mb-4`,
                    children: [
                        (0, I.jsxs)(`div`, {
                            className: `flex items-center gap-2 text-accent font-semibold`,
                            children: [
                                (0, I.jsx)(v, {
                                    size: 12
                                }),
                                ` System Diagnostics`
                            ]
                        }),
                        (0, I.jsx)(`div`, {
                            children: `Config: local/config.toml`
                        }),
                        (0, I.jsx)(`div`, {
                            children: `UI Frame: React 19.2 + Vite`
                        }),
                        (0, I.jsxs)(`div`, {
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
    function ct() {
        let { safeModeRequest: e, setSafeModeRequest: t } = l();
        return e ? (0, I.jsx)(`div`, {
            className: `fixed inset-0 z-[150] flex items-center justify-center p-6 bg-black/60 backdrop-blur-md`,
            children: (0, I.jsxs)(m.div, {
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
                    (0, I.jsx)(`div`, {
                        className: `flex items-center justify-between px-6 py-4 border-b border-border/50 bg-black/40`,
                        children: (0, I.jsxs)(`div`, {
                            className: `flex items-center gap-3 text-amber-400`,
                            children: [
                                (0, I.jsx)(D, {
                                    className: `drop-shadow-[0_0_8px_rgba(251,191,36,0.3)]`
                                }),
                                (0, I.jsxs)(`div`, {
                                    children: [
                                        (0, I.jsx)(`h3`, {
                                            className: `font-semibold text-sm tracking-wider`,
                                            children: `APPROVAL REQUIRED`
                                        }),
                                        (0, I.jsx)(`p`, {
                                            className: `text-[10px] text-muted-foreground uppercase font-bold tracking-widest mt-0.5`,
                                            children: `Safe Mode Sentinel Gate`
                                        })
                                    ]
                                })
                            ]
                        })
                    }),
                    (0, I.jsxs)(`div`, {
                        className: `flex-1 p-6 overflow-y-auto flex flex-col gap-4 min-h-0`,
                        children: [
                            (0, I.jsxs)(`div`, {
                                className: `bg-white/5 border border-white/5 p-4 rounded-xl`,
                                children: [
                                    (0, I.jsx)(`h4`, {
                                        className: `text-[10px] uppercase font-bold tracking-wider text-muted-foreground mb-1`,
                                        children: `Proposed Rationale`
                                    }),
                                    (0, I.jsx)(`p`, {
                                        className: `text-sm leading-relaxed text-white`,
                                        children: e.rationale
                                    })
                                ]
                            }),
                            (0, I.jsxs)(`div`, {
                                className: `flex-1 flex flex-col gap-1 min-h-0`,
                                children: [
                                    (0, I.jsx)(`h4`, {
                                        className: `text-[10px] uppercase font-bold tracking-wider text-muted-foreground mb-1`,
                                        children: `Code Diff`
                                    }),
                                    (0, I.jsx)(`div`, {
                                        className: `flex-1 bg-black/40 border border-border/50 rounded-xl overflow-auto p-4 max-h-[45vh] font-mono text-xs select-text leading-relaxed`,
                                        children: e.diff ? e.diff.split(`
`).map((e, t)=>{
                                            let n = `text-muted-foreground/80`;
                                            return e.startsWith(`+`) ? n = `text-green-400 bg-green-500/10 px-1.5 rounded-sm block w-full py-0.5` : e.startsWith(`-`) ? n = `text-red-400 bg-red-500/10 px-1.5 rounded-sm block w-full py-0.5` : e.startsWith(`@@`) && (n = `text-accent/80 font-bold block py-1 border-t border-white/5 mt-1`), (0, I.jsx)(`span`, {
                                                className: n,
                                                children: e
                                            }, t);
                                        }) : (0, I.jsx)(`span`, {
                                            className: `italic text-muted-foreground`,
                                            children: `No diff payload provided (Permission Escalation)`
                                        })
                                    })
                                ]
                            })
                        ]
                    }),
                    (0, I.jsxs)(`div`, {
                        className: `flex justify-end items-center gap-4 px-6 py-4 border-t border-border/50 bg-black/40 flex-none`,
                        children: [
                            (0, I.jsxs)(`button`, {
                                onClick: ()=>{
                                    window.sendNexus && window.sendNexus(`SafeModeReject`, {}), t(null);
                                },
                                className: `flex items-center gap-2 px-5 py-2.5 rounded-lg border border-red-500/30 bg-red-500/10 text-red-400 text-xs font-bold uppercase tracking-wider hover:bg-red-500/20 active:translate-y-px transition-all cursor-pointer`,
                                children: [
                                    (0, I.jsx)(_e, {
                                        size: 14
                                    }),
                                    ` Reject`
                                ]
                            }),
                            (0, I.jsxs)(`button`, {
                                onClick: ()=>{
                                    He(), window.sendNexus && window.sendNexus(`SafeModeApprove`, {}), t(null);
                                },
                                className: `flex items-center gap-2 px-5 py-2.5 rounded-lg bg-accent text-background text-xs font-bold uppercase tracking-wider hover:bg-accent/90 active:translate-y-px transition-all shadow-[0_0_15px_rgba(0,242,255,0.2)] cursor-pointer`,
                                children: [
                                    (0, I.jsx)(le, {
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
    function lt() {
        let { askUserRequest: e, setAskUserRequest: t } = l(), [n, r] = (0, F.useState)(``);
        if (!e) return null;
        let i = (e)=>{
            if (e && e.preventDefault(), !n.trim()) return;
            He();
            let i = l.getState();
            i.addMessage({
                id: Date.now().toString(),
                role: `user`,
                content: n
            }), i.setStreaming(!0), i.setActiveTab(`agent`), window.sendNexus && window.sendNexus(`AskUserResponse`, {
                answer: n
            }), t(null), r(``);
        };
        return (0, I.jsx)(`div`, {
            className: `fixed inset-0 z-[150] flex items-center justify-center p-6 bg-black/60 backdrop-blur-md`,
            children: (0, I.jsxs)(m.div, {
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
                    (0, I.jsx)(`div`, {
                        className: `flex items-center justify-between px-6 py-4 border-b border-border/50 bg-black/40`,
                        children: (0, I.jsxs)(`div`, {
                            className: `flex items-center gap-3 text-accent`,
                            children: [
                                (0, I.jsx)(w, {
                                    className: `drop-shadow-[0_0_8px_rgba(0,242,255,0.3)]`
                                }),
                                (0, I.jsxs)(`div`, {
                                    children: [
                                        (0, I.jsx)(`h3`, {
                                            className: `font-semibold text-sm tracking-wider`,
                                            children: `AGENT QUESTION`
                                        }),
                                        (0, I.jsx)(`p`, {
                                            className: `text-[10px] text-muted-foreground uppercase font-bold tracking-widest mt-0.5`,
                                            children: `Clarification Required`
                                        })
                                    ]
                                })
                            ]
                        })
                    }),
                    (0, I.jsxs)(`div`, {
                        className: `flex-1 p-6 flex flex-col gap-4`,
                        children: [
                            (0, I.jsx)(`div`, {
                                className: `bg-white/5 border border-white/5 p-4 rounded-xl`,
                                children: (0, I.jsx)(`p`, {
                                    className: `text-sm leading-relaxed text-white whitespace-pre-wrap`,
                                    children: e.question
                                })
                            }),
                            (0, I.jsxs)(`form`, {
                                onSubmit: i,
                                className: `mt-2 relative`,
                                children: [
                                    (0, I.jsx)(`textarea`, {
                                        autoFocus: !0,
                                        value: n,
                                        onChange: (e)=>r(e.target.value),
                                        onKeyDown: (e)=>{
                                            e.key === `Enter` && !e.shiftKey && (e.preventDefault(), i());
                                        },
                                        placeholder: `Type your response here...`,
                                        className: `w-full h-[120px] bg-black/40 border border-border/50 rounded-xl p-4 text-sm resize-none focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/50 text-foreground placeholder:text-muted-foreground transition-all`
                                    }),
                                    (0, I.jsx)(`div`, {
                                        className: `absolute bottom-3 right-3 text-[10px] text-muted-foreground/60 select-none pointer-events-none`,
                                        children: `Press Enter to send, Shift+Enter for newline`
                                    })
                                ]
                            })
                        ]
                    }),
                    (0, I.jsx)(`div`, {
                        className: `flex justify-end items-center px-6 py-4 border-t border-border/50 bg-black/40 flex-none`,
                        children: (0, I.jsxs)(`button`, {
                            onClick: ()=>i(),
                            disabled: !n.trim(),
                            className: `flex items-center gap-2 px-5 py-2.5 rounded-lg bg-accent text-background text-xs font-bold uppercase tracking-wider hover:bg-accent/90 active:translate-y-px transition-all shadow-[0_0_15px_rgba(0,242,255,0.2)] disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none disabled:active:translate-y-0 cursor-pointer`,
                            children: [
                                (0, I.jsx)(Oe, {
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
    function ut({ reasoning: e, title: t = `Thought Process`, defaultOpen: n = !1 }) {
        let [r, i] = (0, F.useState)(n);
        return (0, I.jsxs)(`div`, {
            className: `text-xs text-muted-foreground border-l-2 border-accent/50 pl-3 py-1`,
            children: [
                (0, I.jsxs)(`div`, {
                    onClick: ()=>i(!r),
                    className: `cursor-pointer font-semibold select-none hover:text-white transition-colors flex items-center gap-2 w-max`,
                    children: [
                        (0, I.jsx)(x, {
                            size: 14,
                            className: `text-accent`
                        }),
                        (0, I.jsx)(`span`, {
                            children: t
                        }),
                        (0, I.jsx)(m.span, {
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
                (0, I.jsx)(p, {
                    initial: !1,
                    children: r && (0, I.jsx)(m.div, {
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
                        children: (0, I.jsx)(`div`, {
                            className: `font-mono whitespace-pre-wrap opacity-70 bg-black/20 p-3 rounded`,
                            children: e
                        })
                    })
                })
            ]
        });
    }
    function dt({ tool: e, defaultOpen: t = !1 }) {
        let [n, r] = (0, F.useState)(t);
        return (0, I.jsxs)(`div`, {
            className: `bg-black/20 border border-white/5 rounded block overflow-hidden animate-in fade-in duration-300`,
            children: [
                (0, I.jsxs)(`div`, {
                    onClick: ()=>r(!n),
                    className: `text-xs cursor-pointer select-none py-2 px-3 text-purple-400 font-semibold hover:bg-white/5 transition-colors flex items-center gap-2`,
                    children: [
                        (0, I.jsx)(ue, {
                            size: 14
                        }),
                        (0, I.jsxs)(`span`, {
                            children: [
                                `Executed: `,
                                e.name
                            ]
                        }),
                        (0, I.jsx)(m.span, {
                            animate: {
                                rotate: n ? 90 : 0
                            },
                            transition: {
                                duration: .15
                            },
                            className: `text-[10px] opacity-60 inline-block`,
                            children: `▶`
                        }),
                        e.success ? (0, I.jsx)(se, {
                            size: 12,
                            className: `text-green-500 ml-auto`
                        }) : (0, I.jsx)(be, {
                            size: 12,
                            className: `text-red-500 ml-auto`
                        })
                    ]
                }),
                (0, I.jsx)(p, {
                    initial: !1,
                    children: n && (0, I.jsx)(m.div, {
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
                        children: (0, I.jsxs)(`div`, {
                            className: `p-3 border-t border-white/5 text-[11px] font-mono`,
                            children: [
                                e.args && (0, I.jsxs)(`div`, {
                                    className: `mb-2`,
                                    children: [
                                        (0, I.jsx)(`strong`, {
                                            className: `text-muted-foreground`,
                                            children: `Input:`
                                        }),
                                        (0, I.jsx)(`pre`, {
                                            className: `whitespace-pre-wrap text-white/70 overflow-x-auto bg-black/40 p-2 mt-1 rounded`,
                                            children: e.args
                                        })
                                    ]
                                }),
                                e.output && (0, I.jsxs)(`div`, {
                                    children: [
                                        (0, I.jsx)(`strong`, {
                                            className: `text-muted-foreground`,
                                            children: `Output:`
                                        }),
                                        (0, I.jsx)(`pre`, {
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
    function ft() {
        let { activeToolExecutions: e } = l();
        return !e || e.length === 0 ? null : (0, I.jsxs)(`div`, {
            className: `flex flex-col gap-3 my-4 p-4 rounded-xl border border-white/5 bg-white/[0.02] backdrop-blur-sm animate-in fade-in slide-in-from-bottom-2 duration-300`,
            children: [
                (0, I.jsxs)(`div`, {
                    className: `flex items-center justify-between`,
                    children: [
                        (0, I.jsxs)(`h4`, {
                            className: `text-xs font-bold text-accent uppercase tracking-wider flex items-center gap-2`,
                            children: [
                                (0, I.jsx)(`span`, {
                                    className: `w-1.5 h-1.5 rounded-full bg-accent animate-ping`
                                }),
                                `Parallel Execution Streams (`,
                                e.filter((e)=>e.status === `running`).length,
                                ` Active)`
                            ]
                        }),
                        (0, I.jsx)(`div`, {
                            className: `text-[10px] text-muted-foreground font-mono`,
                            children: `Sync: Concurrent Threading`
                        })
                    ]
                }),
                (0, I.jsx)(`div`, {
                    className: `grid grid-cols-1 md:grid-cols-2 gap-4`,
                    children: e.map((e)=>(0, I.jsxs)(m.div, {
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
                                (0, I.jsx)(`div`, {
                                    className: `absolute top-0 right-0 w-24 h-24 rounded-full filter blur-[40px] opacity-10 pointer-events-none -mr-8 -mt-8 ${e.status === `running` ? `bg-blue-500` : e.status === `success` ? `bg-green-500` : `bg-red-500`}`
                                }),
                                (0, I.jsxs)(`div`, {
                                    className: `flex items-start justify-between`,
                                    children: [
                                        (0, I.jsxs)(`div`, {
                                            className: `flex flex-col min-w-0`,
                                            children: [
                                                (0, I.jsxs)(`span`, {
                                                    className: `text-xs font-bold text-white font-mono flex items-center gap-1.5 truncate`,
                                                    children: [
                                                        `⚙️ `,
                                                        e.name
                                                    ]
                                                }),
                                                e.args && (0, I.jsx)(`span`, {
                                                    className: `text-[9px] text-muted-foreground font-mono truncate max-w-[180px] mt-0.5`,
                                                    title: e.args,
                                                    children: e.args
                                                })
                                            ]
                                        }),
                                        (0, I.jsx)(`span`, {
                                            className: `text-[9px] px-2 py-0.5 rounded-full font-bold uppercase shrink-0 ${e.status === `running` ? `bg-blue-500/25 text-blue-400 animate-pulse` : e.status === `success` ? `bg-green-500/25 text-green-400` : `bg-red-500/25 text-red-400`}`,
                                            children: e.status
                                        })
                                    ]
                                }),
                                e.status === `running` ? (0, I.jsxs)(`div`, {
                                    className: `mt-2 flex flex-col gap-1`,
                                    children: [
                                        (0, I.jsx)(`div`, {
                                            className: `h-1 w-full bg-white/5 rounded-full overflow-hidden`,
                                            children: (0, I.jsx)(m.div, {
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
                                        (0, I.jsx)(`span`, {
                                            className: `text-[8px] text-blue-400/80 font-mono animate-pulse`,
                                            children: `Streaming execution thread...`
                                        })
                                    ]
                                }) : (0, I.jsx)(`div`, {
                                    className: `mt-2 flex flex-col gap-1.5`,
                                    children: (0, I.jsxs)(`details`, {
                                        className: `text-[9px] text-muted-foreground font-mono bg-black/40 rounded border border-white/5 overflow-hidden`,
                                        children: [
                                            (0, I.jsx)(`summary`, {
                                                className: `cursor-pointer py-1 px-2 select-none hover:bg-white/5 font-semibold text-[8px] text-white/60`,
                                                children: `Show Log Output`
                                            }),
                                            (0, I.jsx)(`div`, {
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
    function pt() {
        let { messages: e, isStreaming: t, streamAccumulator: n, reasoningAccumulator: r, currentToolResults: i } = l(), [a, o] = (0, F.useState)(``), [s, c] = (0, F.useState)(null), d = (0, F.useRef)(null);
        (0, F.useEffect)(()=>{
            d.current && (d.current.scrollTop = d.current.scrollHeight);
        }, [
            e,
            t,
            n,
            r,
            i
        ]);
        let f = ()=>{
            !a.trim() || t || (u(a), o(``));
        }, h = ()=>{
            window.sendNexus && window.sendNexus(`StopStream`, {}), l.getState().commitStream();
        }, g = (t)=>{
            let n = e.filter((e)=>e.role === `user`).findIndex((e)=>e.id === t.id);
            if (n !== -1) {
                let r = e.findIndex((e)=>e.id === t.id);
                if (r !== -1) {
                    let t = e.slice(0, r + 1);
                    l.getState().setMessages(t);
                }
                window.sendNexus && window.sendNexus(`RollbackHistory`, {
                    user_message_index: n
                });
            }
            c(null);
        };
        return (0, I.jsxs)(`div`, {
            className: `flex flex-col h-full w-full bg-background relative`,
            children: [
                (0, I.jsxs)(`div`, {
                    ref: d,
                    className: `flex-1 overflow-y-auto p-6 flex flex-col relative`,
                    children: [
                        (0, I.jsx)(`div`, {
                            className: `absolute left-10 top-6 bottom-6 w-0.5 bg-white/10 z-0`
                        }),
                        (0, I.jsxs)(`div`, {
                            className: `flex flex-col gap-6 z-10 relative`,
                            children: [
                                (0, I.jsx)(p, {
                                    children: e.map((e)=>(0, I.jsxs)(m.div, {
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
                                                (0, I.jsx)(`div`, {
                                                    className: `flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center bg-background border-2 shadow-sm z-10 
                  ${e.role === `user` ? `border-blue-500 text-blue-500` : e.role === `system` ? `border-accent text-accent` : `border-green-500 text-green-500`}
                `,
                                                    children: e.role === `user` ? (0, I.jsx)(ie, {
                                                        size: 16
                                                    }) : e.role === `system` ? (0, I.jsx)(M, {
                                                        size: 16
                                                    }) : (0, I.jsx)(se, {
                                                        size: 16
                                                    })
                                                }),
                                                (0, I.jsxs)(`div`, {
                                                    className: `flex-1 flex flex-col gap-2 relative ${e.role === `user` ? `pt-1` : ``}`,
                                                    children: [
                                                        e.role === `user` && e.id !== `init` && (0, I.jsx)(`div`, {
                                                            className: `absolute top-1 right-2 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-20`,
                                                            children: (0, I.jsxs)(`button`, {
                                                                onClick: ()=>c(e.id),
                                                                className: `flex items-center gap-1.5 px-2 py-1 bg-accent/20 hover:bg-accent/40 border border-accent/30 rounded text-[10px] text-accent font-bold cursor-pointer transition-colors shadow-sm`,
                                                                title: `Rewind conversation to here`,
                                                                children: [
                                                                    (0, I.jsx)(y, {
                                                                        size: 10
                                                                    }),
                                                                    ` REWIND`
                                                                ]
                                                            })
                                                        }),
                                                        s === e.id && (0, I.jsxs)(`div`, {
                                                            className: `absolute inset-0 bg-background/90 backdrop-blur-md rounded-xl flex items-center justify-between px-6 z-30 border border-accent/30 animate-in fade-in duration-200`,
                                                            children: [
                                                                (0, I.jsxs)(`div`, {
                                                                    className: `flex items-center gap-2 text-xs font-mono text-white/90`,
                                                                    children: [
                                                                        (0, I.jsx)(y, {
                                                                            size: 14,
                                                                            className: `text-accent animate-pulse`
                                                                        }),
                                                                        (0, I.jsx)(`span`, {
                                                                            children: `Rewind session to this prompt? (LLM context will be reset).`
                                                                        })
                                                                    ]
                                                                }),
                                                                (0, I.jsxs)(`div`, {
                                                                    className: `flex gap-2`,
                                                                    children: [
                                                                        (0, I.jsx)(`button`, {
                                                                            onClick: ()=>g(e),
                                                                            className: `bg-accent hover:bg-accent/90 text-background px-3 py-1 rounded text-xs font-bold transition-all cursor-pointer shadow-md`,
                                                                            children: `CONFIRM`
                                                                        }),
                                                                        (0, I.jsx)(`button`, {
                                                                            onClick: ()=>c(null),
                                                                            className: `bg-white/10 hover:bg-white/20 text-white px-3 py-1 rounded text-xs font-bold transition-all cursor-pointer border border-white/10`,
                                                                            children: `CANCEL`
                                                                        })
                                                                    ]
                                                                })
                                                            ]
                                                        }),
                                                        e.role === `user` && (0, I.jsx)(`div`, {
                                                            className: `text-sm font-semibold text-white/90`,
                                                            children: `User`
                                                        }),
                                                        e.role === `ai` && (0, I.jsx)(`div`, {
                                                            className: `text-sm font-semibold text-green-400`,
                                                            children: `Tempest Agent`
                                                        }),
                                                        e.role === `system` && (0, I.jsx)(`div`, {
                                                            className: `text-sm font-semibold text-accent`,
                                                            children: `System`
                                                        }),
                                                        e.reasoning && (0, I.jsx)(ut, {
                                                            reasoning: e.reasoning
                                                        }),
                                                        e.tools && e.tools.length > 0 && (0, I.jsx)(`div`, {
                                                            className: `flex flex-col gap-2 border-l-2 border-purple-500/50 pl-3 py-1`,
                                                            children: e.tools.map((e, t)=>(0, I.jsx)(dt, {
                                                                    tool: e
                                                                }, t))
                                                        }),
                                                        e.content && (0, I.jsx)(`div`, {
                                                            className: `text-sm leading-relaxed whitespace-pre-wrap p-4 rounded-xl border ${e.role === `user` ? `bg-blue-500/10 border-blue-500/20 text-white/90` : e.role === `system` ? `bg-accent/10 border-accent/20 font-mono text-accent` : `bg-green-500/10 border-green-500/20 text-white/90`}`,
                                                            children: e.content
                                                        })
                                                    ]
                                                })
                                            ]
                                        }, e.id))
                                }),
                                t && (0, I.jsxs)(m.div, {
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
                                        (0, I.jsx)(`div`, {
                                            className: `flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center bg-background border-2 shadow-sm z-10 border-accent text-accent animate-pulse`,
                                            children: (0, I.jsx)(M, {
                                                size: 16
                                            })
                                        }),
                                        (0, I.jsxs)(`div`, {
                                            className: `flex-1 flex flex-col gap-2`,
                                            children: [
                                                (0, I.jsx)(`div`, {
                                                    className: `text-sm font-semibold text-accent animate-pulse`,
                                                    children: `Tempest Agent (Active)`
                                                }),
                                                r && (0, I.jsx)(ut, {
                                                    reasoning: r,
                                                    title: `Thinking...`,
                                                    defaultOpen: !0
                                                }),
                                                (0, I.jsx)(ft, {}),
                                                i.length > 0 && (0, I.jsx)(`div`, {
                                                    className: `flex flex-col gap-2 border-l-2 border-purple-500/50 pl-3 py-1`,
                                                    children: i.map((e, t)=>(0, I.jsx)(dt, {
                                                            tool: e,
                                                            defaultOpen: !0
                                                        }, t))
                                                }),
                                                n && (0, I.jsx)(`div`, {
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
                (0, I.jsx)(`div`, {
                    className: `p-4 bg-black/20 border-t border-border/50 relative z-20`,
                    children: (0, I.jsxs)(`div`, {
                        className: `flex gap-3`,
                        children: [
                            (0, I.jsx)(`input`, {
                                value: a,
                                onChange: (e)=>o(e.target.value),
                                onKeyDown: (e)=>e.key === `Enter` && f(),
                                className: `flex-1 bg-white/5 border border-border/50 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-accent transition-colors shadow-inner text-white placeholder-muted-foreground`,
                                placeholder: `Enter objective...`,
                                disabled: t
                            }),
                            (0, I.jsx)(`button`, {
                                onClick: t ? h : f,
                                disabled: !t && !a,
                                className: `font-bold px-6 py-3 rounded-lg flex items-center justify-center transition-all shadow-lg hover:-translate-y-0.5 active:translate-y-0 ${t ? `bg-destructive hover:bg-destructive/90 text-white` : `bg-accent hover:bg-accent/90 text-background`}`,
                                children: t ? (0, I.jsx)(he, {
                                    size: 18,
                                    className: `fill-current`
                                }) : (0, I.jsx)(Oe, {
                                    size: 18
                                })
                            })
                        ]
                    })
                })
            ]
        });
    }
    var mt = (e)=>({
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
    function ht() {
        let { turnReviewRequest: e, setTurnReviewRequest: t } = l(), [n, r] = (0, F.useState)(0);
        if (!e || e.files.length === 0) return null;
        let i = e.files[n] || e.files[0];
        return (0, I.jsx)(`div`, {
            className: `fixed inset-0 z-[150] flex items-center justify-center p-6 bg-black/70 backdrop-blur-md`,
            children: (0, I.jsxs)(m.div, {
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
                    (0, I.jsxs)(`div`, {
                        className: `flex items-center justify-between px-6 py-4 border-b border-border/50 bg-black/40 flex-none`,
                        children: [
                            (0, I.jsxs)(`div`, {
                                className: `flex items-center gap-3`,
                                children: [
                                    (0, I.jsx)(`div`, {
                                        className: `w-10 h-10 rounded-lg bg-accent/10 border border-accent/30 flex items-center justify-center text-accent`,
                                        children: (0, I.jsx)(ye, {
                                            size: 20,
                                            className: `drop-shadow-[0_0_6px_rgba(0,242,255,0.4)]`
                                        })
                                    }),
                                    (0, I.jsxs)(`div`, {
                                        children: [
                                            (0, I.jsx)(`h3`, {
                                                className: `font-semibold text-sm tracking-wider text-white`,
                                                children: `TURN COMPLETION REVIEW`
                                            }),
                                            (0, I.jsx)(`p`, {
                                                className: `text-[10px] text-muted-foreground uppercase font-bold tracking-widest mt-0.5`,
                                                children: `Verify and commit code changes from the agent's turn`
                                            })
                                        ]
                                    })
                                ]
                            }),
                            (0, I.jsxs)(`div`, {
                                className: `flex items-center gap-2 bg-amber-500/10 border border-amber-500/20 px-3 py-1.5 rounded-lg text-amber-400 font-mono text-[10px] uppercase`,
                                children: [
                                    (0, I.jsx)(pe, {
                                        size: 12
                                    }),
                                    (0, I.jsx)(`span`, {
                                        children: `Workspace Changes Pending Approval`
                                    })
                                ]
                            })
                        ]
                    }),
                    (0, I.jsxs)(`div`, {
                        className: `flex-1 min-h-0 flex flex-row`,
                        children: [
                            (0, I.jsxs)(`div`, {
                                className: `w-[320px] flex-shrink-0 border-r border-border/50 bg-black/25 flex flex-col`,
                                children: [
                                    (0, I.jsx)(`div`, {
                                        className: `p-4 border-b border-border/30 bg-white/[0.01]`,
                                        children: (0, I.jsxs)(`span`, {
                                            className: `text-[10px] font-bold text-muted-foreground uppercase tracking-widest`,
                                            children: [
                                                `Modified Files (`,
                                                e.files.length,
                                                `)`
                                            ]
                                        })
                                    }),
                                    (0, I.jsx)(`div`, {
                                        className: `flex-1 overflow-y-auto p-2 flex flex-col gap-1`,
                                        children: e.files.map((e, t)=>{
                                            let i = e.path.split(`/`).pop() || e.path, a = e.path.split(`/`).slice(0, -1).join(`/`), o = n === t;
                                            return (0, I.jsxs)(`button`, {
                                                onClick: ()=>r(t),
                                                className: `w-full text-left p-3 rounded-xl border transition-all duration-200 flex items-start gap-3 cursor-pointer ${o ? `bg-accent/10 border-accent/40 text-white` : `bg-transparent border-transparent hover:bg-white/5 text-muted-foreground hover:text-white`}`,
                                                children: [
                                                    (0, I.jsx)(k, {
                                                        size: 16,
                                                        className: `mt-0.5 ${o ? `text-accent` : `text-muted-foreground/60`}`
                                                    }),
                                                    (0, I.jsxs)(`div`, {
                                                        className: `flex-1 min-w-0 flex flex-col gap-0.5`,
                                                        children: [
                                                            (0, I.jsx)(`span`, {
                                                                className: `text-xs font-bold font-mono truncate`,
                                                                children: i
                                                            }),
                                                            a && (0, I.jsx)(`span`, {
                                                                className: `text-[9px] font-mono opacity-50 truncate`,
                                                                children: a
                                                            })
                                                        ]
                                                    }),
                                                    (0, I.jsx)(ge, {
                                                        size: 14,
                                                        className: `mt-1 transition-transform ${o ? `text-accent translate-x-0.5` : `opacity-0`}`
                                                    })
                                                ]
                                            }, t);
                                        })
                                    })
                                ]
                            }),
                            (0, I.jsxs)(`div`, {
                                className: `flex-1 min-w-0 flex flex-col bg-black/10`,
                                children: [
                                    (0, I.jsxs)(`div`, {
                                        className: `px-6 py-3 border-b border-border/30 bg-white/[0.01] flex items-center justify-between`,
                                        children: [
                                            (0, I.jsxs)(`span`, {
                                                className: `text-[10px] font-bold font-mono text-muted-foreground`,
                                                children: [
                                                    `PATH: `,
                                                    (0, I.jsx)(`span`, {
                                                        className: `text-white`,
                                                        children: i?.path
                                                    })
                                                ]
                                            }),
                                            (0, I.jsx)(`span`, {
                                                className: `text-[9px] font-mono bg-purple-500/10 text-purple-400 border border-purple-500/20 px-2 py-0.5 rounded uppercase`,
                                                children: mt(i?.path || ``)
                                            })
                                        ]
                                    }),
                                    (0, I.jsx)(`div`, {
                                        className: `flex-1 min-h-0 select-text`,
                                        children: i ? (0, I.jsx)(Ne, {
                                            height: `100%`,
                                            language: mt(i.path),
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
                                            loading: (0, I.jsx)(`div`, {
                                                className: `flex items-center justify-center h-full text-accent font-mono text-xs animate-pulse`,
                                                children: `Generating side-by-side comparison...`
                                            })
                                        }) : (0, I.jsx)(`div`, {
                                            className: `flex items-center justify-center h-full text-muted-foreground text-xs font-mono`,
                                            children: `Select a file from the sidebar to inspect diff details.`
                                        })
                                    })
                                ]
                            })
                        ]
                    }),
                    (0, I.jsxs)(`div`, {
                        className: `px-6 py-4 border-t border-border/50 bg-black/40 flex items-center justify-between flex-none`,
                        children: [
                            (0, I.jsx)(`span`, {
                                className: `text-[10px] text-muted-foreground/60 font-mono`,
                                children: `Pro Tip: Click 'Tweak' to close review and make manual edits in the main panel.`
                            }),
                            (0, I.jsxs)(`div`, {
                                className: `flex items-center gap-3`,
                                children: [
                                    (0, I.jsxs)(`button`, {
                                        onClick: ()=>{
                                            i && (window.sendNexus && (window.sendNexus(`ReadFile`, {
                                                path: i.path
                                            }), l.getState().setFileEditable(!0), l.getState().setEditorFocused(!0)), t(null));
                                        },
                                        className: `flex items-center gap-2 px-4 py-2.5 rounded-lg border border-white/10 hover:border-white/20 bg-white/5 text-white text-xs font-bold uppercase tracking-wider hover:bg-white/10 active:translate-y-px transition-all cursor-pointer`,
                                        children: [
                                            (0, I.jsx)(ye, {
                                                size: 14
                                            }),
                                            ` Tweak Code`
                                        ]
                                    }),
                                    (0, I.jsxs)(`button`, {
                                        onClick: ()=>{
                                            window.sendNexus && window.sendNexus(`ReviewReject`, {}), t(null);
                                        },
                                        className: `flex items-center gap-2 px-4 py-2.5 rounded-lg border border-red-500/30 bg-red-500/10 text-red-400 text-xs font-bold uppercase tracking-wider hover:bg-red-500/20 active:translate-y-px transition-all cursor-pointer`,
                                        children: [
                                            (0, I.jsx)(_e, {
                                                size: 14
                                            }),
                                            ` Reject All`
                                        ]
                                    }),
                                    (0, I.jsxs)(`button`, {
                                        onClick: ()=>{
                                            window.sendNexus && window.sendNexus(`ReviewApprove`, {}), t(null);
                                        },
                                        className: `flex items-center gap-2 px-5 py-2.5 rounded-lg bg-accent text-background text-xs font-bold uppercase tracking-wider hover:bg-accent/90 active:translate-y-px transition-all shadow-[0_0_15px_rgba(0,242,255,0.2)] cursor-pointer`,
                                        children: [
                                            (0, I.jsx)(le, {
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
    function gt() {
        let { isModelBuilderOpen: e, setModelBuilderOpen: t, fileItems: n, activeFile: r } = l(), [i, a] = (0, F.useState)(`tempest-rust-expert:8b`), [o, s] = (0, F.useState)(`lfm2.5:8b`), [c, d] = (0, F.useState)(`You are a specialized Rust systems engineer. Write robust, memory-safe code.`), [f, h] = (0, F.useState)(``), [_, v] = (0, F.useState)(!1), [y, b] = (0, F.useState)(``), [x, S] = (0, F.useState)([
            `AGENTS.md`
        ]), [C, w] = (0, F.useState)(!1), [T, ee] = (0, F.useState)(32768), [E, D] = (0, F.useState)(.1);
        if (!e) return null;
        let O = [
            `./adapters/security_auditor.gguf`,
            `./adapters/coder_lora.gguf`,
            `./adapters/rust_expert.gguf`
        ].filter((e)=>e.toLowerCase().includes(f.trim().toLowerCase())), A = Array.from(new Set([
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
        ])).filter((e)=>!x.includes(e)).filter((e)=>e.toLowerCase().includes(y.trim().toLowerCase())), j = (e)=>{
            let t = (e || y).trim();
            t ? (x.includes(t) || S([
                ...x,
                t
            ]), b(``), w(!1)) : w(!C);
        }, te = (e)=>{
            S(x.filter((t)=>t !== e));
        };
        return (0, I.jsx)(p, {
            children: (0, I.jsx)(`div`, {
                className: `fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md`,
                onClick: ()=>t(!1),
                children: (0, I.jsxs)(m.div, {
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
                        (0, I.jsxs)(`div`, {
                            className: `flex items-center justify-between px-6 py-4 border-b border-white/10 bg-white/5`,
                            children: [
                                (0, I.jsxs)(`div`, {
                                    className: `flex items-center gap-3`,
                                    children: [
                                        (0, I.jsx)(`div`, {
                                            className: `p-2 rounded-xl bg-accent/20 text-accent border border-accent/40`,
                                            children: (0, I.jsx)(M, {
                                                className: `w-5 h-5`
                                            })
                                        }),
                                        (0, I.jsxs)(`div`, {
                                            children: [
                                                (0, I.jsxs)(`h2`, {
                                                    className: `text-lg font-bold tracking-tight text-white flex items-center gap-2`,
                                                    children: [
                                                        `Custom Ollama Model Studio`,
                                                        (0, I.jsx)(`span`, {
                                                            className: `text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-accent/30 text-accent-light border border-accent/40`,
                                                            children: `Pro`
                                                        })
                                                    ]
                                                }),
                                                (0, I.jsx)(`p`, {
                                                    className: `text-xs text-muted-foreground`,
                                                    children: `Build fine-tuned local LLMs with LoRA adapters, pre-baked RAG, and custom params`
                                                })
                                            ]
                                        })
                                    ]
                                }),
                                (0, I.jsx)(`button`, {
                                    onClick: ()=>t(!1),
                                    className: `p-1.5 rounded-lg text-muted-foreground hover:text-white hover:bg-white/10 transition-colors`,
                                    children: (0, I.jsx)(_e, {
                                        className: `w-5 h-5`
                                    })
                                })
                            ]
                        }),
                        (0, I.jsxs)(`div`, {
                            className: `p-6 overflow-y-auto flex flex-col gap-5 text-sm`,
                            children: [
                                (0, I.jsxs)(`div`, {
                                    className: `grid grid-cols-1 md:grid-cols-2 gap-4`,
                                    children: [
                                        (0, I.jsxs)(`div`, {
                                            children: [
                                                (0, I.jsx)(`label`, {
                                                    className: `block text-xs font-medium text-white/80 mb-1.5`,
                                                    children: `New Model Tag / Name`
                                                }),
                                                (0, I.jsx)(`input`, {
                                                    type: `text`,
                                                    value: i,
                                                    onChange: (e)=>a(e.target.value),
                                                    placeholder: `e.g. tempest-rust-expert:8b`,
                                                    className: `w-full bg-black/40 border border-white/10 rounded-xl px-3.5 py-2.5 text-white placeholder:text-white/30 focus:outline-none focus:border-accent/60 font-mono text-xs`
                                                })
                                            ]
                                        }),
                                        (0, I.jsxs)(`div`, {
                                            children: [
                                                (0, I.jsx)(`label`, {
                                                    className: `block text-xs font-medium text-white/80 mb-1.5`,
                                                    children: `Base Model Inheritance`
                                                }),
                                                (0, I.jsxs)(`select`, {
                                                    value: o,
                                                    onChange: (e)=>s(e.target.value),
                                                    className: `w-full bg-black/40 border border-white/10 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-accent/60 font-mono text-xs`,
                                                    children: [
                                                        (0, I.jsx)(`option`, {
                                                            value: `lfm2.5:8b`,
                                                            children: `lfm2.5:8b (Liquid AI - High tool call accuracy)`
                                                        }),
                                                        (0, I.jsx)(`option`, {
                                                            value: `qwen2.5-coder:7b`,
                                                            children: `qwen2.5-coder:7b (Coding specialist)`
                                                        }),
                                                        (0, I.jsx)(`option`, {
                                                            value: `deepseek-r1:8b`,
                                                            children: `deepseek-r1:8b (Reasoning model)`
                                                        }),
                                                        (0, I.jsx)(`option`, {
                                                            value: `llama3.2:1b`,
                                                            children: `llama3.2:1b (Fast, lightweight)`
                                                        }),
                                                        (0, I.jsx)(`option`, {
                                                            value: `mistral:7b`,
                                                            children: `mistral:7b (General purpose)`
                                                        }),
                                                        (0, I.jsx)(`option`, {
                                                            value: `codellama:7b`,
                                                            children: `codellama:7b (Code completion)`
                                                        })
                                                    ]
                                                })
                                            ]
                                        })
                                    ]
                                }),
                                (0, I.jsxs)(`div`, {
                                    children: [
                                        (0, I.jsx)(`label`, {
                                            className: `block text-xs font-medium text-white/80 mb-1.5`,
                                            children: `System Prompt Persona & Rules`
                                        }),
                                        (0, I.jsx)(`textarea`, {
                                            rows: 3,
                                            value: c,
                                            onChange: (e)=>d(e.target.value),
                                            placeholder: `Define persona, domain rules, syntax constraints...`,
                                            className: `w-full bg-black/40 border border-white/10 rounded-xl p-3 text-white placeholder:text-white/30 focus:outline-none focus:border-accent/60 font-mono text-xs leading-relaxed`
                                        })
                                    ]
                                }),
                                (0, I.jsxs)(`div`, {
                                    className: `relative`,
                                    children: [
                                        (0, I.jsxs)(`label`, {
                                            className: `block text-xs font-medium text-white/80 mb-1.5 flex items-center justify-between`,
                                            children: [
                                                (0, I.jsxs)(`span`, {
                                                    className: `flex items-center gap-1.5`,
                                                    children: [
                                                        (0, I.jsx)(M, {
                                                            className: `w-3.5 h-3.5 text-accent`
                                                        }),
                                                        `LoRA Adapter (.gguf path)`
                                                    ]
                                                }),
                                                (0, I.jsx)(`span`, {
                                                    className: `text-[10px] text-muted-foreground`,
                                                    children: `Optional GGUF Delta Weights`
                                                })
                                            ]
                                        }),
                                        (0, I.jsxs)(`div`, {
                                            className: `flex gap-2`,
                                            children: [
                                                (0, I.jsx)(`input`, {
                                                    type: `text`,
                                                    value: f,
                                                    onChange: (e)=>{
                                                        h(e.target.value), _ || v(!0);
                                                    },
                                                    onFocus: ()=>v(!0),
                                                    placeholder: `./adapters/security_auditor.gguf or click Browse...`,
                                                    className: `flex-1 bg-black/40 border border-white/10 rounded-xl px-3.5 py-2.5 text-white placeholder:text-white/30 focus:outline-none focus:border-accent/60 font-mono text-xs`
                                                }),
                                                (0, I.jsxs)(`button`, {
                                                    type: `button`,
                                                    onClick: ()=>v(!_),
                                                    className: `px-3.5 py-2 bg-accent/20 border border-accent/40 rounded-xl text-accent hover:bg-accent/30 text-xs font-semibold flex items-center gap-1.5 transition-all shadow-md shadow-accent/10`,
                                                    children: [
                                                        (0, I.jsx)(g, {
                                                            className: `w-3.5 h-3.5`
                                                        }),
                                                        `Browse Adapters`
                                                    ]
                                                })
                                            ]
                                        }),
                                        (0, I.jsx)(p, {
                                            children: _ && O.length > 0 && (0, I.jsxs)(m.div, {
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
                                                    (0, I.jsxs)(`div`, {
                                                        className: `px-2 py-1 text-[10px] uppercase font-mono text-muted-foreground border-b border-white/10 flex justify-between items-center`,
                                                        children: [
                                                            (0, I.jsx)(`span`, {
                                                                children: `Available GGUF Adapters & Models`
                                                            }),
                                                            (0, I.jsx)(`button`, {
                                                                type: `button`,
                                                                onClick: ()=>v(!1),
                                                                className: `text-white/40 hover:text-white`,
                                                                children: `✕`
                                                            })
                                                        ]
                                                    }),
                                                    O.map((e)=>(0, I.jsxs)(`button`, {
                                                            type: `button`,
                                                            onClick: ()=>{
                                                                h(e), v(!1);
                                                            },
                                                            className: `w-full text-left px-3 py-2 rounded-lg text-xs font-mono text-white/90 hover:bg-accent/20 hover:text-white flex items-center justify-between transition-colors group`,
                                                            children: [
                                                                (0, I.jsxs)(`span`, {
                                                                    className: `truncate flex items-center gap-2 max-w-[85%]`,
                                                                    children: [
                                                                        `🧠 `,
                                                                        e
                                                                    ]
                                                                }),
                                                                (0, I.jsx)(`span`, {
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
                                (0, I.jsxs)(`div`, {
                                    className: `relative`,
                                    children: [
                                        (0, I.jsxs)(`label`, {
                                            className: `block text-xs font-medium text-white/80 mb-1.5 flex items-center justify-between`,
                                            children: [
                                                (0, I.jsxs)(`span`, {
                                                    className: `flex items-center gap-1.5`,
                                                    children: [
                                                        (0, I.jsx)(k, {
                                                            className: `w-3.5 h-3.5 text-accent`
                                                        }),
                                                        `Pre-baked RAG Knowledge Base Files`
                                                    ]
                                                }),
                                                (0, I.jsx)(`span`, {
                                                    className: `text-[10px] text-muted-foreground`,
                                                    children: `Baked into system prompt`
                                                })
                                            ]
                                        }),
                                        (0, I.jsxs)(`div`, {
                                            className: `flex gap-2 mb-2`,
                                            children: [
                                                (0, I.jsx)(`input`, {
                                                    type: `text`,
                                                    value: y,
                                                    onChange: (e)=>{
                                                        b(e.target.value), C || w(!0);
                                                    },
                                                    onFocus: ()=>w(!0),
                                                    onKeyDown: (e)=>{
                                                        e.key === `Enter` && (e.preventDefault(), j());
                                                    },
                                                    placeholder: `Type file path (e.g. AGENTS.md, src/schema.rs) or click Browse...`,
                                                    className: `flex-1 bg-black/40 border border-white/10 rounded-xl px-3.5 py-2 text-white placeholder:text-white/30 focus:outline-none focus:border-accent/60 font-mono text-xs`
                                                }),
                                                (0, I.jsxs)(`button`, {
                                                    type: `button`,
                                                    onClick: ()=>j(),
                                                    className: `px-3.5 py-2 bg-accent/20 border border-accent/40 rounded-xl text-accent hover:bg-accent/30 text-xs font-semibold flex items-center gap-1.5 transition-all shadow-md shadow-accent/10`,
                                                    children: [
                                                        (0, I.jsx)(g, {
                                                            className: `w-3.5 h-3.5`
                                                        }),
                                                        y.trim() ? `Add File` : `Browse Files`
                                                    ]
                                                })
                                            ]
                                        }),
                                        (0, I.jsx)(p, {
                                            children: C && A.length > 0 && (0, I.jsxs)(m.div, {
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
                                                    (0, I.jsxs)(`div`, {
                                                        className: `px-2 py-1 text-[10px] uppercase font-mono text-muted-foreground border-b border-white/10 flex justify-between items-center`,
                                                        children: [
                                                            (0, I.jsx)(`span`, {
                                                                children: `Project File Suggestions`
                                                            }),
                                                            (0, I.jsx)(`button`, {
                                                                onClick: ()=>w(!1),
                                                                className: `text-white/40 hover:text-white`,
                                                                children: `✕`
                                                            })
                                                        ]
                                                    }),
                                                    A.map((e)=>(0, I.jsxs)(`button`, {
                                                            type: `button`,
                                                            onClick: ()=>j(e),
                                                            className: `w-full text-left px-3 py-2 rounded-lg text-xs font-mono text-white/90 hover:bg-accent/20 hover:text-white flex items-center justify-between transition-colors group`,
                                                            children: [
                                                                (0, I.jsxs)(`span`, {
                                                                    className: `flex items-center gap-2`,
                                                                    children: [
                                                                        `📄 `,
                                                                        e
                                                                    ]
                                                                }),
                                                                (0, I.jsx)(`span`, {
                                                                    className: `text-[10px] text-accent opacity-0 group-hover:opacity-100 transition-opacity font-semibold`,
                                                                    children: `+ Add`
                                                                })
                                                            ]
                                                        }, e))
                                                ]
                                            })
                                        }),
                                        x.length > 0 && (0, I.jsx)(`div`, {
                                            className: `flex flex-wrap gap-2 pt-1`,
                                            children: x.map((e)=>(0, I.jsxs)(`span`, {
                                                    className: `px-2.5 py-1 bg-white/5 border border-white/10 rounded-lg text-xs font-mono flex items-center gap-2 text-white/90`,
                                                    children: [
                                                        `📄 `,
                                                        e,
                                                        (0, I.jsx)(`button`, {
                                                            type: `button`,
                                                            onClick: ()=>te(e),
                                                            className: `text-white/40 hover:text-red-400 transition-colors`,
                                                            children: (0, I.jsx)(we, {
                                                                className: `w-3 h-3`
                                                            })
                                                        })
                                                    ]
                                                }, e))
                                        })
                                    ]
                                }),
                                (0, I.jsxs)(`div`, {
                                    className: `bg-black/30 border border-white/10 rounded-xl p-4 flex flex-col gap-4`,
                                    children: [
                                        (0, I.jsxs)(`div`, {
                                            className: `flex items-center gap-2 text-xs font-semibold text-white/90`,
                                            children: [
                                                (0, I.jsx)(Ee, {
                                                    className: `w-4 h-4 text-accent`
                                                }),
                                                `Hyperparameter Fine-Tuning`
                                            ]
                                        }),
                                        (0, I.jsxs)(`div`, {
                                            className: `grid grid-cols-1 md:grid-cols-2 gap-4 text-xs`,
                                            children: [
                                                (0, I.jsxs)(`div`, {
                                                    children: [
                                                        (0, I.jsxs)(`div`, {
                                                            className: `flex justify-between mb-1`,
                                                            children: [
                                                                (0, I.jsx)(`span`, {
                                                                    className: `text-muted-foreground`,
                                                                    children: `Context Window (num_ctx)`
                                                                }),
                                                                (0, I.jsxs)(`span`, {
                                                                    className: `font-mono text-accent`,
                                                                    children: [
                                                                        T.toLocaleString(),
                                                                        ` tokens`
                                                                    ]
                                                                })
                                                            ]
                                                        }),
                                                        (0, I.jsx)(`input`, {
                                                            type: `range`,
                                                            min: 4096,
                                                            max: 65536,
                                                            step: 4096,
                                                            value: T,
                                                            onChange: (e)=>ee(Number(e.target.value)),
                                                            className: `w-full accent-accent cursor-pointer`
                                                        })
                                                    ]
                                                }),
                                                (0, I.jsxs)(`div`, {
                                                    children: [
                                                        (0, I.jsxs)(`div`, {
                                                            className: `flex justify-between mb-1`,
                                                            children: [
                                                                (0, I.jsx)(`span`, {
                                                                    className: `text-muted-foreground`,
                                                                    children: `Temperature`
                                                                }),
                                                                (0, I.jsx)(`span`, {
                                                                    className: `font-mono text-accent`,
                                                                    children: E
                                                                })
                                                            ]
                                                        }),
                                                        (0, I.jsx)(`input`, {
                                                            type: `range`,
                                                            min: 0,
                                                            max: 1,
                                                            step: .05,
                                                            value: E,
                                                            onChange: (e)=>D(Number(e.target.value)),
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
                        (0, I.jsxs)(`div`, {
                            className: `flex items-center justify-end gap-3 px-6 py-4 border-t border-white/10 bg-white/5`,
                            children: [
                                (0, I.jsx)(`button`, {
                                    onClick: ()=>t(!1),
                                    className: `px-4 py-2 rounded-xl text-xs font-semibold text-muted-foreground hover:text-white transition-colors`,
                                    children: `Cancel`
                                }),
                                (0, I.jsxs)(`button`, {
                                    onClick: ()=>{
                                        if (!i.trim() || !o.trim()) return;
                                        let e = `/create-model ${i.trim()} ${o.trim()} "${c.replace(/"/g, `\\"`)}"`;
                                        f.trim() && (e += ` --adapter ${f.trim()}`), x.forEach((t)=>{
                                            e += ` --rag ${t}`;
                                        }), T !== 32768 && (e += ` --num_ctx ${T}`), E !== .1 && (e += ` --temp ${E}`), u(e), t(!1);
                                    },
                                    className: `px-5 py-2.5 bg-gradient-to-r from-accent to-purple-600 rounded-xl text-xs font-semibold text-white shadow-lg shadow-accent/30 hover:opacity-90 transition-all flex items-center gap-2`,
                                    children: [
                                        (0, I.jsx)(ce, {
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
    function _t() {
        let { isBlastRadiusOpen: e, targetBlastSymbol: t, setBlastRadiusOpen: n } = l(), [r, i] = (0, F.useState)(t || ``), [a, o] = (0, F.useState)(t);
        if (t !== a && (o(t), i(t || ``)), !e) return null;
        let s = (e)=>{
            let t = e || r;
            t.trim() && (u(`/blast-radius ${t.trim()}`), n(!1));
        };
        return (0, I.jsx)(p, {
            children: (0, I.jsx)(`div`, {
                className: `fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md`,
                onClick: ()=>n(!1),
                children: (0, I.jsxs)(m.div, {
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
                        (0, I.jsxs)(`div`, {
                            className: `flex items-center justify-between px-6 py-4 border-b border-white/10 bg-white/5`,
                            children: [
                                (0, I.jsxs)(`div`, {
                                    className: `flex items-center gap-3`,
                                    children: [
                                        (0, I.jsx)(`div`, {
                                            className: `p-2 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/40`,
                                            children: (0, I.jsx)(N, {
                                                className: `w-5 h-5`
                                            })
                                        }),
                                        (0, I.jsxs)(`div`, {
                                            children: [
                                                (0, I.jsx)(`h2`, {
                                                    className: `text-lg font-bold tracking-tight text-white flex items-center gap-2`,
                                                    children: `AST Blast-Radius Impact Inspector`
                                                }),
                                                (0, I.jsx)(`p`, {
                                                    className: `text-xs text-muted-foreground`,
                                                    children: `Compute structural dependencies, direct callers, and risk score`
                                                })
                                            ]
                                        })
                                    ]
                                }),
                                (0, I.jsx)(`button`, {
                                    onClick: ()=>n(!1),
                                    className: `p-1.5 rounded-lg text-muted-foreground hover:text-white hover:bg-white/10 transition-colors`,
                                    children: (0, I.jsx)(_e, {
                                        className: `w-5 h-5`
                                    })
                                })
                            ]
                        }),
                        (0, I.jsxs)(`div`, {
                            className: `p-6 flex flex-col gap-5 text-sm`,
                            children: [
                                (0, I.jsxs)(`div`, {
                                    children: [
                                        (0, I.jsx)(`label`, {
                                            className: `block text-xs font-medium text-white/80 mb-2`,
                                            children: `Target Function / Struct / Trait Symbol`
                                        }),
                                        (0, I.jsxs)(`div`, {
                                            className: `flex gap-2`,
                                            children: [
                                                (0, I.jsxs)(`div`, {
                                                    className: `relative flex-1`,
                                                    children: [
                                                        (0, I.jsx)(O, {
                                                            className: `w-4 h-4 text-muted-foreground absolute left-3.5 top-3`
                                                        }),
                                                        (0, I.jsx)(`input`, {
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
                                                (0, I.jsx)(`button`, {
                                                    onClick: ()=>s(),
                                                    className: `px-4 py-2.5 bg-amber-500/20 border border-amber-500/40 text-amber-300 rounded-xl text-xs font-semibold hover:bg-amber-500/30 transition-colors`,
                                                    children: `Analyze`
                                                })
                                            ]
                                        })
                                    ]
                                }),
                                (0, I.jsxs)(`div`, {
                                    children: [
                                        (0, I.jsx)(`label`, {
                                            className: `block text-[11px] font-medium text-muted-foreground mb-1.5`,
                                            children: `Suggested Workspace Symbols`
                                        }),
                                        (0, I.jsx)(`div`, {
                                            className: `flex flex-wrap gap-2`,
                                            children: [
                                                `CreateModelTool`,
                                                `BlastRadiusTool`,
                                                `Agent::new`,
                                                `compact_history`
                                            ].map((e)=>(0, I.jsx)(`button`, {
                                                    onClick: ()=>{
                                                        i(e), s(e);
                                                    },
                                                    className: `px-2.5 py-1 bg-white/5 border border-white/10 rounded-lg text-xs font-mono text-white/70 hover:text-white hover:bg-white/10 transition-colors`,
                                                    children: e
                                                }, e))
                                        })
                                    ]
                                }),
                                (0, I.jsxs)(`div`, {
                                    className: `bg-black/30 border border-white/10 rounded-xl p-4 flex items-start gap-3 text-xs text-white/70`,
                                    children: [
                                        (0, I.jsx)(D, {
                                            className: `w-5 h-5 text-amber-400 shrink-0 mt-0.5`
                                        }),
                                        (0, I.jsxs)(`div`, {
                                            children: [
                                                (0, I.jsx)(`p`, {
                                                    className: `font-semibold text-white mb-1`,
                                                    children: `How Blast-Radius Analysis Works`
                                                }),
                                                (0, I.jsx)(`p`, {
                                                    className: `leading-relaxed`,
                                                    children: `Tempest AI performs tree-sitter AST parsing across all workspace files to calculate reference counts, identify caller call-sites, assign a risk score, and generate recommended verification commands.`
                                                })
                                            ]
                                        })
                                    ]
                                })
                            ]
                        }),
                        (0, I.jsxs)(`div`, {
                            className: `flex items-center justify-between px-6 py-4 border-t border-white/10 bg-white/5`,
                            children: [
                                (0, I.jsxs)(`button`, {
                                    onClick: ()=>{
                                        r.trim() && (u(`cargo test ${r.trim()}`), n(!1));
                                    },
                                    className: `px-3.5 py-2 bg-white/5 border border-white/10 rounded-xl text-xs font-semibold text-white/80 hover:text-white hover:bg-white/10 transition-colors flex items-center gap-1.5`,
                                    children: [
                                        (0, I.jsx)(fe, {
                                            className: `w-3.5 h-3.5 text-accent`
                                        }),
                                        `Run Targeted Tests`
                                    ]
                                }),
                                (0, I.jsxs)(`div`, {
                                    className: `flex gap-2`,
                                    children: [
                                        (0, I.jsx)(`button`, {
                                            onClick: ()=>n(!1),
                                            className: `px-4 py-2 rounded-xl text-xs font-semibold text-muted-foreground hover:text-white transition-colors`,
                                            children: `Cancel`
                                        }),
                                        (0, I.jsx)(`button`, {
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
    function vt() {
        let e = (0, F.useRef)(null), t = (t, n)=>{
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
        return (0, F.useEffect)(()=>{
            window.sendNexus = t;
            let n, r = ()=>{
                let a = `${window.location.protocol === `https:` ? `wss:` : `ws:`}//${window.location.host}/ws`, o = new WebSocket(a);
                e.current = o, o.onopen = ()=>{
                    console.log(`📡 [NEXUS]: Connection established.`), l.getState().setConnected(!0), t(`ListFiles`, {
                        path: `.`
                    }), t(`GetHistory`, {}), t(`GetMemories`, {});
                }, o.onerror = (e)=>{
                    console.error(`❌ [NEXUS]: Socket error occurred:`, e), l.getState().setConnected(!1);
                }, o.onclose = ()=>{
                    console.log(`❌ [NEXUS]: Connection lost. Retrying...`);
                    let e = l.getState();
                    e.setConnected(!1), e.setStreaming(!1), n = setTimeout(r, 2e3);
                }, o.onmessage = (e)=>{
                    try {
                        i(JSON.parse(e.data));
                    } catch (e) {
                        console.error(`❌ [NEXUS]: Failed to parse WS message:`, e);
                    }
                };
            }, i = (e)=>{
                let n = l.getState();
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
                        Ge(), window.dispatchEvent(new CustomEvent(`terminal-output`, {
                            detail: e.payload.data
                        }));
                        break;
                    case `BackendInfo`:
                        {
                            let r = e.payload.features || [];
                            n.setBackendInfo(e.payload.backend, e.payload.planner, e.payload.executor, e.payload.verifier, r), r.includes(`game-master`) && t(`GetSocialGraph`, {});
                            break;
                        }
                    case `AgentStateChange`:
                        n.setAgentPhase(e.payload.state), e.payload.state === `Done` && (n.setActiveTools([]), n.setStreaming(!1));
                        break;
                    case `ActiveTools`:
                        n.setActiveTools(e.payload.tools);
                        break;
                    case `ToolStart`:
                        e.payload.name === `run_command` ? Ue() : ze(), n.addActiveToolExecution(e.payload.name, e.payload.args);
                        break;
                    case `ToolResult`:
                        e.payload.success ? Be() : Ve(), n.addToolResult({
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
    var yt = `/assets/tempest_wasm_bg-CoIbC3KN.wasm`, bt = async (e = {}, t)=>{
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
    }, xt = class e {
        static __wrap(t) {
            let n = Object.create(e.prototype);
            return n.__wbg_ptr = t, Wu.register(n, n.__wbg_ptr, n), n;
        }
        __destroy_into_raw() {
            let e = this.__wbg_ptr;
            return this.__wbg_ptr = 0, Wu.unregister(this), e;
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
    Symbol.dispose && (xt.prototype[Symbol.dispose] = xt.prototype.free);
    function St(e) {
        let t = Z(e, $.__wbindgen_malloc, $.__wbindgen_realloc), n = Q;
        return $.initialize_dashboard(t, n);
    }
    function Ct(e) {
        return e.Window;
    }
    function wt(e) {
        return e.WorkerGlobalScope;
    }
    function Tt(e) {
        let t = e, n = typeof t == `boolean` ? t : void 0;
        return X(n) ? 16777215 : +!!n;
    }
    function Et(e, t) {
        let n = Z(Ku(t), $.__wbindgen_malloc, $.__wbindgen_realloc), r = Q;
        K().setInt32(e + 4, r, !0), K().setInt32(e + 0, n, !0);
    }
    function Dt(e) {
        return typeof e == `function`;
    }
    function Ot(e) {
        return e === null;
    }
    function kt(e) {
        return e === void 0;
    }
    function At(e, t) {
        let n = t, r = typeof n == `number` ? n : void 0;
        K().setFloat64(e + 8, X(r) ? 0 : r, !0), K().setInt32(e + 0, !X(r), !0);
    }
    function jt(e, t) {
        let n = t, r = typeof n == `string` ? n : void 0;
        var i = X(r) ? 0 : Z(r, $.__wbindgen_malloc, $.__wbindgen_realloc), a = Q;
        K().setInt32(e + 4, a, !0), K().setInt32(e + 0, i, !0);
    }
    function Mt(e, t) {
        throw Error(q(e, t));
    }
    function Nt(e) {
        e._wbg_cb_unref();
    }
    function Pt(e, t) {
        e.activeTexture(t >>> 0);
    }
    function Ft(e, t) {
        e.activeTexture(t >>> 0);
    }
    function It(e, t, n) {
        e.attachShader(t, n);
    }
    function Lt(e, t, n) {
        e.attachShader(t, n);
    }
    function Rt(e, t, n) {
        e.beginQuery(t >>> 0, n);
    }
    function zt() {
        return Y(function(e, t) {
            return e.beginRenderPass(t);
        }, arguments);
    }
    function Bt(e, t, n, r, i) {
        e.bindAttribLocation(t, n >>> 0, q(r, i));
    }
    function Vt(e, t, n, r, i) {
        e.bindAttribLocation(t, n >>> 0, q(r, i));
    }
    function Ht(e, t, n, r, i, a) {
        e.bindBufferRange(t >>> 0, n >>> 0, r, i, a);
    }
    function Ut(e, t, n) {
        e.bindBuffer(t >>> 0, n);
    }
    function Wt(e, t, n) {
        e.bindBuffer(t >>> 0, n);
    }
    function Gt(e, t, n) {
        e.bindFramebuffer(t >>> 0, n);
    }
    function Kt(e, t, n) {
        e.bindFramebuffer(t >>> 0, n);
    }
    function qt(e, t, n) {
        e.bindRenderbuffer(t >>> 0, n);
    }
    function Jt(e, t, n) {
        e.bindRenderbuffer(t >>> 0, n);
    }
    function Yt(e, t, n) {
        e.bindSampler(t >>> 0, n);
    }
    function Xt(e, t, n) {
        e.bindTexture(t >>> 0, n);
    }
    function Zt(e, t, n) {
        e.bindTexture(t >>> 0, n);
    }
    function Qt(e, t) {
        e.bindVertexArrayOES(t);
    }
    function $t(e, t) {
        e.bindVertexArray(t);
    }
    function en(e, t, n, r, i) {
        e.blendColor(t, n, r, i);
    }
    function tn(e, t, n, r, i) {
        e.blendColor(t, n, r, i);
    }
    function nn(e, t, n) {
        e.blendEquationSeparate(t >>> 0, n >>> 0);
    }
    function rn(e, t, n) {
        e.blendEquationSeparate(t >>> 0, n >>> 0);
    }
    function an(e, t) {
        e.blendEquation(t >>> 0);
    }
    function on(e, t) {
        e.blendEquation(t >>> 0);
    }
    function sn(e, t, n, r, i) {
        e.blendFuncSeparate(t >>> 0, n >>> 0, r >>> 0, i >>> 0);
    }
    function cn(e, t, n, r, i) {
        e.blendFuncSeparate(t >>> 0, n >>> 0, r >>> 0, i >>> 0);
    }
    function ln(e, t, n) {
        e.blendFunc(t >>> 0, n >>> 0);
    }
    function un(e, t, n) {
        e.blendFunc(t >>> 0, n >>> 0);
    }
    function dn(e, t, n, r, i, a, o, s, c, l, u) {
        e.blitFramebuffer(t, n, r, i, a, o, s, c, l >>> 0, u >>> 0);
    }
    function fn(e, t, n, r) {
        e.bufferData(t >>> 0, n, r >>> 0);
    }
    function pn(e, t, n, r) {
        e.bufferData(t >>> 0, n, r >>> 0);
    }
    function mn(e, t, n, r) {
        e.bufferData(t >>> 0, n, r >>> 0);
    }
    function hn(e, t, n, r) {
        e.bufferData(t >>> 0, n, r >>> 0);
    }
    function gn(e, t, n, r) {
        e.bufferSubData(t >>> 0, n, r);
    }
    function _n(e, t, n, r) {
        e.bufferSubData(t >>> 0, n, r);
    }
    function vn() {
        return Y(function(e, t, n) {
            return e.call(t, n);
        }, arguments);
    }
    function yn(e, t, n, r, i) {
        e.clearBufferfv(t >>> 0, n, H(r, i));
    }
    function bn(e, t, n, r, i) {
        e.clearBufferiv(t >>> 0, n, U(r, i));
    }
    function xn(e, t, n, r, i) {
        e.clearBufferuiv(t >>> 0, n, W(r, i));
    }
    function Sn(e, t) {
        e.clearDepth(t);
    }
    function Cn(e, t) {
        e.clearDepth(t);
    }
    function wn(e, t) {
        e.clearStencil(t);
    }
    function Tn(e, t) {
        e.clearStencil(t);
    }
    function En(e, t) {
        e.clear(t >>> 0);
    }
    function Dn(e, t) {
        e.clear(t >>> 0);
    }
    function On(e) {
        return e.clientHeight;
    }
    function kn(e, t, n, r) {
        return e.clientWaitSync(t, n >>> 0, r >>> 0);
    }
    function An(e) {
        return e.clientWidth;
    }
    function jn(e, t, n, r, i) {
        e.colorMask(t !== 0, n !== 0, r !== 0, i !== 0);
    }
    function Mn(e, t, n, r, i) {
        e.colorMask(t !== 0, n !== 0, r !== 0, i !== 0);
    }
    function Nn(e, t) {
        e.compileShader(t);
    }
    function Pn(e, t) {
        e.compileShader(t);
    }
    function Fn(e, t, n, r, i, a, o, s, c, l) {
        e.compressedTexSubImage2D(t >>> 0, n, r, i, a, o, s >>> 0, c, l);
    }
    function In(e, t, n, r, i, a, o, s, c) {
        e.compressedTexSubImage2D(t >>> 0, n, r, i, a, o, s >>> 0, c);
    }
    function Ln(e, t, n, r, i, a, o, s, c) {
        e.compressedTexSubImage2D(t >>> 0, n, r, i, a, o, s >>> 0, c);
    }
    function Rn(e, t, n, r, i, a, o, s, c, l, u, d) {
        e.compressedTexSubImage3D(t >>> 0, n, r, i, a, o, s, c, l >>> 0, u, d);
    }
    function zn(e, t, n, r, i, a, o, s, c, l, u) {
        e.compressedTexSubImage3D(t >>> 0, n, r, i, a, o, s, c, l >>> 0, u);
    }
    function Bn() {
        return Y(function(e, t) {
            e.configure(t);
        }, arguments);
    }
    function Vn(e, t, n, r, i, a) {
        e.copyBufferSubData(t >>> 0, n >>> 0, r, i, a);
    }
    function Hn(e, t, n, r, i, a, o, s, c) {
        e.copyTexSubImage2D(t >>> 0, n, r, i, a, o, s, c);
    }
    function Un(e, t, n, r, i, a, o, s, c) {
        e.copyTexSubImage2D(t >>> 0, n, r, i, a, o, s, c);
    }
    function Wn(e, t, n, r, i, a, o, s, c, l) {
        e.copyTexSubImage3D(t >>> 0, n, r, i, a, o, s, c, l);
    }
    function Gn() {
        return Y(function(e, t) {
            return e.createBindGroupLayout(t);
        }, arguments);
    }
    function Kn(e, t) {
        return e.createBindGroup(t);
    }
    function qn(e) {
        let t = e.createBuffer();
        return X(t) ? 0 : V(t);
    }
    function Jn(e) {
        let t = e.createBuffer();
        return X(t) ? 0 : V(t);
    }
    function Yn() {
        return Y(function(e, t) {
            return e.createBuffer(t);
        }, arguments);
    }
    function Xn(e, t) {
        return e.createCommandEncoder(t);
    }
    function Zn(e) {
        let t = e.createFramebuffer();
        return X(t) ? 0 : V(t);
    }
    function Qn(e) {
        let t = e.createFramebuffer();
        return X(t) ? 0 : V(t);
    }
    function $n(e, t) {
        return e.createPipelineLayout(t);
    }
    function er(e) {
        let t = e.createProgram();
        return X(t) ? 0 : V(t);
    }
    function tr(e) {
        let t = e.createProgram();
        return X(t) ? 0 : V(t);
    }
    function nr(e) {
        let t = e.createQuery();
        return X(t) ? 0 : V(t);
    }
    function rr() {
        return Y(function(e, t) {
            return e.createRenderPipeline(t);
        }, arguments);
    }
    function ir(e) {
        let t = e.createRenderbuffer();
        return X(t) ? 0 : V(t);
    }
    function ar(e) {
        let t = e.createRenderbuffer();
        return X(t) ? 0 : V(t);
    }
    function or(e) {
        let t = e.createSampler();
        return X(t) ? 0 : V(t);
    }
    function sr(e, t) {
        return e.createShaderModule(t);
    }
    function cr(e, t) {
        let n = e.createShader(t >>> 0);
        return X(n) ? 0 : V(n);
    }
    function lr(e, t) {
        let n = e.createShader(t >>> 0);
        return X(n) ? 0 : V(n);
    }
    function ur(e) {
        let t = e.createTexture();
        return X(t) ? 0 : V(t);
    }
    function dr(e) {
        let t = e.createTexture();
        return X(t) ? 0 : V(t);
    }
    function fr(e) {
        let t = e.createVertexArrayOES();
        return X(t) ? 0 : V(t);
    }
    function pr(e) {
        let t = e.createVertexArray();
        return X(t) ? 0 : V(t);
    }
    function mr() {
        return Y(function(e, t) {
            return e.createView(t);
        }, arguments);
    }
    function hr(e, t) {
        e.cullFace(t >>> 0);
    }
    function gr(e, t) {
        e.cullFace(t >>> 0);
    }
    function _r(e) {
        return xt.__wrap(e);
    }
    function vr(e, t) {
        e.deleteBuffer(t);
    }
    function yr(e, t) {
        e.deleteBuffer(t);
    }
    function br(e, t) {
        e.deleteFramebuffer(t);
    }
    function xr(e, t) {
        e.deleteFramebuffer(t);
    }
    function Sr(e, t) {
        e.deleteProgram(t);
    }
    function Cr(e, t) {
        e.deleteProgram(t);
    }
    function wr(e, t) {
        e.deleteQuery(t);
    }
    function Tr(e, t) {
        e.deleteRenderbuffer(t);
    }
    function Er(e, t) {
        e.deleteRenderbuffer(t);
    }
    function Dr(e, t) {
        e.deleteSampler(t);
    }
    function Or(e, t) {
        e.deleteShader(t);
    }
    function kr(e, t) {
        e.deleteShader(t);
    }
    function Ar(e, t) {
        e.deleteSync(t);
    }
    function jr(e, t) {
        e.deleteTexture(t);
    }
    function Mr(e, t) {
        e.deleteTexture(t);
    }
    function Nr(e, t) {
        e.deleteVertexArrayOES(t);
    }
    function Pr(e, t) {
        e.deleteVertexArray(t);
    }
    function Fr(e, t) {
        e.depthFunc(t >>> 0);
    }
    function Ir(e, t) {
        e.depthFunc(t >>> 0);
    }
    function Lr(e, t) {
        e.depthMask(t !== 0);
    }
    function Rr(e, t) {
        e.depthMask(t !== 0);
    }
    function zr(e, t, n) {
        e.depthRange(t, n);
    }
    function Br(e, t, n) {
        e.depthRange(t, n);
    }
    function Vr(e) {
        e.destroy();
    }
    function Hr(e, t) {
        e.disableVertexAttribArray(t >>> 0);
    }
    function Ur(e, t) {
        e.disableVertexAttribArray(t >>> 0);
    }
    function Wr(e, t) {
        e.disable(t >>> 0);
    }
    function Gr(e, t) {
        e.disable(t >>> 0);
    }
    function Kr(e) {
        let t = e.document;
        return X(t) ? 0 : V(t);
    }
    function qr(e, t, n, r, i) {
        e.drawArraysInstancedANGLE(t >>> 0, n, r, i);
    }
    function Jr(e, t, n, r, i) {
        e.drawArraysInstanced(t >>> 0, n, r, i);
    }
    function Yr(e, t, n, r) {
        e.drawArrays(t >>> 0, n, r);
    }
    function Xr(e, t, n, r) {
        e.drawArrays(t >>> 0, n, r);
    }
    function Zr(e, t) {
        e.drawBuffersWEBGL(t);
    }
    function Qr(e, t) {
        e.drawBuffers(t);
    }
    function $r(e, t, n, r, i, a) {
        e.drawElementsInstancedANGLE(t >>> 0, n, r >>> 0, i, a);
    }
    function ei(e, t, n, r, i, a) {
        e.drawElementsInstanced(t >>> 0, n, r >>> 0, i, a);
    }
    function ti(e, t, n, r, i) {
        e.draw(t >>> 0, n >>> 0, r >>> 0, i >>> 0);
    }
    function ni(e, t) {
        e.enableVertexAttribArray(t >>> 0);
    }
    function ri(e, t) {
        e.enableVertexAttribArray(t >>> 0);
    }
    function ii(e, t) {
        e.enable(t >>> 0);
    }
    function ai(e, t) {
        e.enable(t >>> 0);
    }
    function oi(e, t) {
        e.endQuery(t >>> 0);
    }
    function si(e) {
        e.end();
    }
    function ci(e, t) {
        let n, r;
        try {
            n = e, r = t, console.error(q(e, t));
        } finally{
            $.__wbindgen_free(n, r, 1);
        }
    }
    function li(e, t, n) {
        let r = e.fenceSync(t >>> 0, n >>> 0);
        return X(r) ? 0 : V(r);
    }
    function ui(e) {
        return e.finish();
    }
    function di(e, t) {
        return e.finish(t);
    }
    function fi(e) {
        e.flush();
    }
    function pi(e) {
        e.flush();
    }
    function mi(e, t, n, r, i) {
        e.framebufferRenderbuffer(t >>> 0, n >>> 0, r >>> 0, i);
    }
    function hi(e, t, n, r, i) {
        e.framebufferRenderbuffer(t >>> 0, n >>> 0, r >>> 0, i);
    }
    function gi(e, t, n, r, i, a) {
        e.framebufferTexture2D(t >>> 0, n >>> 0, r >>> 0, i, a);
    }
    function _i(e, t, n, r, i, a) {
        e.framebufferTexture2D(t >>> 0, n >>> 0, r >>> 0, i, a);
    }
    function vi(e, t, n, r, i, a) {
        e.framebufferTextureLayer(t >>> 0, n >>> 0, r, i, a);
    }
    function yi(e, t, n, r, i, a, o) {
        e.framebufferTextureMultiviewOVR(t >>> 0, n >>> 0, r, i, a, o);
    }
    function bi(e, t) {
        e.frontFace(t >>> 0);
    }
    function xi(e, t) {
        e.frontFace(t >>> 0);
    }
    function Si(e, t, n, r) {
        e.getBufferSubData(t >>> 0, n, r);
    }
    function Ci() {
        return Y(function(e, t, n, r) {
            let i = e.getContext(q(t, n), r);
            return X(i) ? 0 : V(i);
        }, arguments);
    }
    function wi() {
        return Y(function(e, t, n, r) {
            let i = e.getContext(q(t, n), r);
            return X(i) ? 0 : V(i);
        }, arguments);
    }
    function Ti() {
        return Y(function(e, t, n) {
            let r = e.getContext(q(t, n));
            return X(r) ? 0 : V(r);
        }, arguments);
    }
    function Ei() {
        return Y(function(e, t, n) {
            let r = e.getContext(q(t, n));
            return X(r) ? 0 : V(r);
        }, arguments);
    }
    function Di() {
        return Y(function(e) {
            return e.getCurrentTexture();
        }, arguments);
    }
    function Oi(e, t, n) {
        let r = e.getElementById(q(t, n));
        return X(r) ? 0 : V(r);
    }
    function ki() {
        return Y(function(e, t, n) {
            let r = e.getExtension(q(t, n));
            return X(r) ? 0 : V(r);
        }, arguments);
    }
    function Ai() {
        return Y(function(e, t, n) {
            return e.getIndexedParameter(t >>> 0, n >>> 0);
        }, arguments);
    }
    function ji() {
        return Y(function(e, t) {
            return e.getParameter(t >>> 0);
        }, arguments);
    }
    function Mi() {
        return Y(function(e, t) {
            return e.getParameter(t >>> 0);
        }, arguments);
    }
    function Ni(e) {
        let t = e.getPreferredCanvasFormat();
        return (B.indexOf(t) + 1 || 96) - 1;
    }
    function Pi(e, t, n) {
        let r = t.getProgramInfoLog(n);
        var i = X(r) ? 0 : Z(r, $.__wbindgen_malloc, $.__wbindgen_realloc), a = Q;
        K().setInt32(e + 4, a, !0), K().setInt32(e + 0, i, !0);
    }
    function Fi(e, t, n) {
        let r = t.getProgramInfoLog(n);
        var i = X(r) ? 0 : Z(r, $.__wbindgen_malloc, $.__wbindgen_realloc), a = Q;
        K().setInt32(e + 4, a, !0), K().setInt32(e + 0, i, !0);
    }
    function Ii(e, t, n) {
        return e.getProgramParameter(t, n >>> 0);
    }
    function Li(e, t, n) {
        return e.getProgramParameter(t, n >>> 0);
    }
    function Ri(e, t, n) {
        return e.getQueryParameter(t, n >>> 0);
    }
    function zi(e, t, n) {
        let r = t.getShaderInfoLog(n);
        var i = X(r) ? 0 : Z(r, $.__wbindgen_malloc, $.__wbindgen_realloc), a = Q;
        K().setInt32(e + 4, a, !0), K().setInt32(e + 0, i, !0);
    }
    function Bi(e, t, n) {
        let r = t.getShaderInfoLog(n);
        var i = X(r) ? 0 : Z(r, $.__wbindgen_malloc, $.__wbindgen_realloc), a = Q;
        K().setInt32(e + 4, a, !0), K().setInt32(e + 0, i, !0);
    }
    function Vi(e, t, n) {
        return e.getShaderParameter(t, n >>> 0);
    }
    function Hi(e, t, n) {
        return e.getShaderParameter(t, n >>> 0);
    }
    function Ui(e) {
        let t = e.getSupportedExtensions();
        return X(t) ? 0 : V(t);
    }
    function Wi(e) {
        let t = e.getSupportedProfiles();
        return X(t) ? 0 : V(t);
    }
    function Gi(e, t, n) {
        return e.getSyncParameter(t, n >>> 0);
    }
    function Ki(e, t, n, r) {
        return e.getUniformBlockIndex(t, q(n, r));
    }
    function qi(e, t, n, r) {
        let i = e.getUniformLocation(t, q(n, r));
        return X(i) ? 0 : V(i);
    }
    function Ji(e, t, n, r) {
        let i = e.getUniformLocation(t, q(n, r));
        return X(i) ? 0 : V(i);
    }
    function Yi(e, t) {
        let n = e[t >>> 0];
        return X(n) ? 0 : V(n);
    }
    function Xi(e, t) {
        return e[t >>> 0];
    }
    function Zi(e) {
        return e.gpu;
    }
    function Qi(e) {
        return e.height;
    }
    function $i(e, t, n) {
        return e.includes(t, n);
    }
    function ea(e) {
        let t;
        try {
            t = e instanceof GPUAdapter;
        } catch  {
            t = !1;
        }
        return t;
    }
    function ta(e) {
        let t;
        try {
            t = e instanceof GPUCanvasContext;
        } catch  {
            t = !1;
        }
        return t;
    }
    function na(e) {
        let t;
        try {
            t = e instanceof HTMLCanvasElement;
        } catch  {
            t = !1;
        }
        return t;
    }
    function ra(e) {
        let t;
        try {
            t = e instanceof WebGL2RenderingContext;
        } catch  {
            t = !1;
        }
        return t;
    }
    function ia(e) {
        let t;
        try {
            t = e instanceof Window;
        } catch  {
            t = !1;
        }
        return t;
    }
    function aa() {
        return Y(function(e, t, n) {
            e.invalidateFramebuffer(t >>> 0, n);
        }, arguments);
    }
    function oa(e, t) {
        return Object.is(e, t);
    }
    function sa(e, t) {
        let n = t.label, r = Z(n, $.__wbindgen_malloc, $.__wbindgen_realloc), i = Q;
        K().setInt32(e + 4, i, !0), K().setInt32(e + 0, r, !0);
    }
    function ca(e) {
        return e.length;
    }
    function la(e, t) {
        e.linkProgram(t);
    }
    function ua(e, t) {
        e.linkProgram(t);
    }
    function da(e, t) {
        console.log(q(e, t));
    }
    function fa(e, t, n, r) {
        return e.mapAsync(t >>> 0, n, r);
    }
    function pa(e) {
        return e.navigator;
    }
    function ma(e) {
        return e.navigator;
    }
    function ha() {
        return Error();
    }
    function ga() {
        return [];
    }
    function _a() {
        return {};
    }
    function va(e, t) {
        try {
            var n = {
                a: e,
                b: t
            };
            return new Promise((e, t)=>{
                let r = n.a;
                n.a = 0;
                try {
                    return Su(r, n.b, e, t);
                } finally{
                    n.a = r;
                }
            });
        } finally{
            n.a = 0;
        }
    }
    function ya(e) {
        return e.now();
    }
    function ba(e) {
        return [
            e
        ];
    }
    function xa(e) {
        return e.onSubmittedWorkDone();
    }
    function Sa(e) {
        let t = e.performance;
        return X(t) ? 0 : V(t);
    }
    function Ca(e, t, n) {
        e.pixelStorei(t >>> 0, n);
    }
    function wa(e, t, n) {
        e.pixelStorei(t >>> 0, n);
    }
    function Ta(e, t, n) {
        e.polygonOffset(t, n);
    }
    function Ea(e, t, n) {
        e.polygonOffset(t, n);
    }
    function Da(e, t) {
        return e.push(t);
    }
    function Oa(e, t, n) {
        e.queryCounterEXT(t, n >>> 0);
    }
    function ka() {
        return Y(function(e, t, n) {
            return e.querySelectorAll(q(t, n));
        }, arguments);
    }
    function Aa() {
        return Y(function(e, t, n) {
            let r = e.querySelector(q(t, n));
            return X(r) ? 0 : V(r);
        }, arguments);
    }
    function ja(e) {
        return e.queueMicrotask;
    }
    function Ma(e) {
        queueMicrotask(e);
    }
    function Na(e) {
        return e.queue;
    }
    function Pa(e, t) {
        e.readBuffer(t >>> 0);
    }
    function Fa() {
        return Y(function(e, t, n, r, i, a, o, s) {
            e.readPixels(t, n, r, i, a >>> 0, o >>> 0, s);
        }, arguments);
    }
    function Ia() {
        return Y(function(e, t, n, r, i, a, o, s) {
            e.readPixels(t, n, r, i, a >>> 0, o >>> 0, s);
        }, arguments);
    }
    function La() {
        return Y(function(e, t, n, r, i, a, o, s) {
            e.readPixels(t, n, r, i, a >>> 0, o >>> 0, s);
        }, arguments);
    }
    function Ra(e, t, n, r, i, a) {
        e.renderbufferStorageMultisample(t >>> 0, n, r >>> 0, i, a);
    }
    function za(e, t, n, r, i) {
        e.renderbufferStorage(t >>> 0, n >>> 0, r, i);
    }
    function Ba(e, t, n, r, i) {
        e.renderbufferStorage(t >>> 0, n >>> 0, r, i);
    }
    function Va(e, t) {
        return e.requestAdapter(t);
    }
    function Ha() {
        return Y(function(e, t) {
            return e.requestAnimationFrame(t);
        }, arguments);
    }
    function Ua(e, t) {
        return e.requestDevice(t);
    }
    function Wa(e) {
        return Promise.resolve(e);
    }
    function Ga(e, t, n, r) {
        e.samplerParameterf(t, n >>> 0, r);
    }
    function Ka(e, t, n, r) {
        e.samplerParameteri(t, n >>> 0, r);
    }
    function qa(e, t, n, r, i) {
        e.scissor(t, n, r, i);
    }
    function Ja(e, t, n, r, i) {
        e.scissor(t, n, r, i);
    }
    function Ya() {
        return Y(function(e, t, n, r, i, a, o) {
            e.setBindGroup(t >>> 0, n, W(r, i), a, o >>> 0);
        }, arguments);
    }
    function Xa(e, t, n) {
        e.setBindGroup(t >>> 0, n);
    }
    function Za(e, t) {
        e.setPipeline(t);
    }
    function Qa() {
        return Y(function(e, t, n) {
            return Reflect.set(e, t, n);
        }, arguments);
    }
    function $a(e, t) {
        e.a = t;
    }
    function eo(e, t) {
        e.access = Lu[t];
    }
    function to(e, t) {
        e.alpha = t;
    }
    function no(e, t) {
        e.alphaMode = Du[t];
    }
    function ro(e, t) {
        e.alphaToCoverageEnabled = t !== 0;
    }
    function io(e, t) {
        e.arrayLayerCount = t >>> 0;
    }
    function ao(e, t) {
        e.arrayStride = t;
    }
    function oo(e, t) {
        e.aspect = zu[t];
    }
    function so(e, t) {
        e.attributes = t;
    }
    function co(e, t) {
        e.b = t;
    }
    function lo(e, t) {
        e.baseArrayLayer = t >>> 0;
    }
    function uo(e, t) {
        e.baseMipLevel = t >>> 0;
    }
    function fo(e, t) {
        e.beginningOfPassWriteIndex = t >>> 0;
    }
    function po(e, t) {
        e.bindGroupLayouts = t;
    }
    function mo(e, t) {
        e.binding = t >>> 0;
    }
    function ho(e, t) {
        e.binding = t >>> 0;
    }
    function go(e, t) {
        e.blend = t;
    }
    function _o(e, t) {
        e.buffer = t;
    }
    function vo(e, t) {
        e.buffer = t;
    }
    function yo(e, t) {
        e.buffers = t;
    }
    function bo(e, t) {
        e.clearValue = t;
    }
    function xo(e, t, n) {
        e.code = q(t, n);
    }
    function So(e, t) {
        e.colorAttachments = t;
    }
    function Co(e, t) {
        e.color = t;
    }
    function wo(e, t) {
        e.compare = Ou[t];
    }
    function To(e, t) {
        e.count = t >>> 0;
    }
    function Eo(e, t) {
        e.cullMode = ku[t];
    }
    function Do(e, t) {
        e.depthBias = t;
    }
    function Oo(e, t) {
        e.depthBiasClamp = t;
    }
    function ko(e, t) {
        e.depthBiasSlopeScale = t;
    }
    function Ao(e, t) {
        e.depthClearValue = t;
    }
    function jo(e, t) {
        e.depthCompare = Ou[t];
    }
    function Mo(e, t) {
        e.depthFailOp = Iu[t];
    }
    function No(e, t) {
        e.depthLoadOp = Mu[t];
    }
    function Po(e, t) {
        e.depthReadOnly = t !== 0;
    }
    function Fo(e, t) {
        e.depthStencil = t;
    }
    function Io(e, t) {
        e.depthStencilAttachment = t;
    }
    function Lo(e, t) {
        e.depthStoreOp = Ru[t];
    }
    function Ro(e, t) {
        e.depthWriteEnabled = t !== 0;
    }
    function zo(e, t) {
        e.device = t;
    }
    function Bo(e, t) {
        e.dimension = Vu[t];
    }
    function Vo(e, t) {
        e.dstFactor = wu[t];
    }
    function Ho(e, t) {
        e.endOfPassWriteIndex = t >>> 0;
    }
    function Uo(e, t) {
        e.entries = t;
    }
    function Wo(e, t) {
        e.entries = t;
    }
    function Go(e, t, n) {
        e.entryPoint = q(t, n);
    }
    function Ko(e, t, n) {
        e.entryPoint = q(t, n);
    }
    function qo(e, t) {
        e.externalTexture = t;
    }
    function Jo(e, t) {
        e.failOp = Iu[t];
    }
    function Yo(e, t) {
        e.format = B[t];
    }
    function Xo(e, t) {
        e.format = Hu[t];
    }
    function Zo(e, t) {
        e.format = B[t];
    }
    function Qo(e, t) {
        e.format = B[t];
    }
    function $o(e, t) {
        e.format = B[t];
    }
    function es(e, t) {
        e.format = B[t];
    }
    function ts(e, t) {
        e.fragment = t;
    }
    function ns(e, t) {
        e.frontFace = Au[t];
    }
    function rs(e, t) {
        e.g = t;
    }
    function is(e, t) {
        e.hasDynamicOffset = t !== 0;
    }
    function as(e, t) {
        e.height = t >>> 0;
    }
    function os(e, t) {
        e.height = t >>> 0;
    }
    function ss(e, t, n) {
        e.label = q(t, n);
    }
    function cs(e, t, n) {
        e.label = q(t, n);
    }
    function ls(e, t, n) {
        e.label = q(t, n);
    }
    function us(e, t, n) {
        e.label = q(t, n);
    }
    function ds(e, t, n) {
        e.label = q(t, n);
    }
    function fs(e, t, n) {
        e.label = q(t, n);
    }
    function ps(e, t, n) {
        e.label = q(t, n);
    }
    function ms(e, t, n) {
        e.label = q(t, n);
    }
    function hs(e, t, n) {
        e.label = q(t, n);
    }
    function gs(e, t, n) {
        e.label = q(t, n);
    }
    function _s(e, t, n) {
        e.label = q(t, n);
    }
    function vs(e, t) {
        e.layout = t;
    }
    function ys(e, t) {
        e.layout = t;
    }
    function bs(e, t) {
        e.loadOp = Mu[t];
    }
    function xs(e, t) {
        e.mappedAtCreation = t !== 0;
    }
    function Ss(e, t) {
        e.mask = t >>> 0;
    }
    function Cs(e, t) {
        e.minBindingSize = t;
    }
    function ws(e, t) {
        e.mipLevelCount = t >>> 0;
    }
    function Ts(e, t) {
        e.module = t;
    }
    function Es(e, t) {
        e.module = t;
    }
    function Ds(e, t) {
        e.multisample = t;
    }
    function Os(e, t) {
        e.multisampled = t !== 0;
    }
    function ks(e, t) {
        e.offset = t;
    }
    function As(e, t) {
        e.offset = t;
    }
    function js(e, t) {
        e.operation = Tu[t];
    }
    function Ms(e, t) {
        e.passOp = Iu[t];
    }
    function Ns(e, t) {
        e.powerPreference = Nu[t];
    }
    function Ps(e, t) {
        e.primitive = t;
    }
    function Fs(e, t) {
        e.querySet = t;
    }
    function Is(e, t) {
        e.r = t;
    }
    function Ls(e, t) {
        e.requiredFeatures = t;
    }
    function Rs(e, t) {
        e.requiredLimits = t;
    }
    function zs(e, t) {
        e.resolveTarget = t;
    }
    function Bs(e, t) {
        e.resource = t;
    }
    function Vs(e, t) {
        e.sampleType = Bu[t];
    }
    function Hs(e, t) {
        e.sampler = t;
    }
    function Us(e, t) {
        e.shaderLocation = t >>> 0;
    }
    function Ws(e, t) {
        e.size = t;
    }
    function Gs(e, t) {
        e.size = t;
    }
    function Ks(e, t) {
        e.srcFactor = wu[t];
    }
    function qs(e, t) {
        e.stencilBack = t;
    }
    function Js(e, t) {
        e.stencilClearValue = t >>> 0;
    }
    function Ys(e, t) {
        e.stencilFront = t;
    }
    function Xs(e, t) {
        e.stencilLoadOp = Mu[t];
    }
    function Zs(e, t) {
        e.stencilReadMask = t >>> 0;
    }
    function Qs(e, t) {
        e.stencilReadOnly = t !== 0;
    }
    function $s(e, t) {
        e.stencilStoreOp = Ru[t];
    }
    function ec(e, t) {
        e.stencilWriteMask = t >>> 0;
    }
    function tc(e, t) {
        e.stepMode = Uu[t];
    }
    function nc(e, t) {
        e.storageTexture = t;
    }
    function rc(e, t) {
        e.storeOp = Ru[t];
    }
    function ic(e, t) {
        e.stripIndexFormat = ju[t];
    }
    function ac(e, t) {
        e.targets = t;
    }
    function oc(e, t) {
        e.texture = t;
    }
    function sc(e, t) {
        e.timestampWrites = t;
    }
    function cc(e, t) {
        e.topology = Pu[t];
    }
    function lc(e, t) {
        e.type = Eu[t];
    }
    function uc(e, t) {
        e.type = Fu[t];
    }
    function dc(e, t) {
        e.unclippedDepth = t !== 0;
    }
    function fc(e, t) {
        e.usage = t >>> 0;
    }
    function pc(e, t) {
        e.usage = t >>> 0;
    }
    function mc(e, t) {
        e.usage = t >>> 0;
    }
    function hc(e, t) {
        e.vertex = t;
    }
    function gc(e, t) {
        e.view = t;
    }
    function _c(e, t) {
        e.view = t;
    }
    function vc(e, t) {
        e.viewDimension = Vu[t];
    }
    function yc(e, t) {
        e.viewDimension = Vu[t];
    }
    function bc(e, t) {
        e.viewFormats = t;
    }
    function xc(e, t) {
        e.visibility = t >>> 0;
    }
    function Sc(e, t) {
        e.width = t >>> 0;
    }
    function Cc(e, t) {
        e.width = t >>> 0;
    }
    function wc(e, t) {
        e.writeMask = t >>> 0;
    }
    function Tc(e, t, n, r) {
        e.shaderSource(t, q(n, r));
    }
    function Ec(e, t, n, r) {
        e.shaderSource(t, q(n, r));
    }
    function Dc(e, t) {
        let n = t.stack, r = Z(n, $.__wbindgen_malloc, $.__wbindgen_realloc), i = Q;
        K().setInt32(e + 4, i, !0), K().setInt32(e + 0, r, !0);
    }
    function Oc() {
        let e = typeof global > `u` ? null : global;
        return X(e) ? 0 : V(e);
    }
    function kc() {
        let e = typeof globalThis > `u` ? null : globalThis;
        return X(e) ? 0 : V(e);
    }
    function Ac() {
        let e = typeof self > `u` ? null : self;
        return X(e) ? 0 : V(e);
    }
    function jc() {
        let e = typeof window > `u` ? null : window;
        return X(e) ? 0 : V(e);
    }
    function Mc(e, t, n, r, i) {
        e.stencilFuncSeparate(t >>> 0, n >>> 0, r, i >>> 0);
    }
    function Nc(e, t, n, r, i) {
        e.stencilFuncSeparate(t >>> 0, n >>> 0, r, i >>> 0);
    }
    function Pc(e, t, n) {
        e.stencilMaskSeparate(t >>> 0, n >>> 0);
    }
    function Fc(e, t, n) {
        e.stencilMaskSeparate(t >>> 0, n >>> 0);
    }
    function Ic(e, t) {
        e.stencilMask(t >>> 0);
    }
    function Lc(e, t) {
        e.stencilMask(t >>> 0);
    }
    function Rc(e, t, n, r, i) {
        e.stencilOpSeparate(t >>> 0, n >>> 0, r >>> 0, i >>> 0);
    }
    function zc(e, t, n, r, i) {
        e.stencilOpSeparate(t >>> 0, n >>> 0, r >>> 0, i >>> 0);
    }
    function Bc(e, t) {
        e.submit(t);
    }
    function Vc() {
        return Y(function(e, t, n, r, i, a, o, s, c, l) {
            e.texImage2D(t >>> 0, n, r, i, a, o, s >>> 0, c >>> 0, l);
        }, arguments);
    }
    function Hc() {
        return Y(function(e, t, n, r, i, a, o, s, c, l) {
            e.texImage2D(t >>> 0, n, r, i, a, o, s >>> 0, c >>> 0, l);
        }, arguments);
    }
    function Uc() {
        return Y(function(e, t, n, r, i, a, o, s, c, l) {
            e.texImage2D(t >>> 0, n, r, i, a, o, s >>> 0, c >>> 0, l);
        }, arguments);
    }
    function Wc() {
        return Y(function(e, t, n, r, i, a, o, s, c, l, u) {
            e.texImage3D(t >>> 0, n, r, i, a, o, s, c >>> 0, l >>> 0, u);
        }, arguments);
    }
    function Gc() {
        return Y(function(e, t, n, r, i, a, o, s, c, l, u) {
            e.texImage3D(t >>> 0, n, r, i, a, o, s, c >>> 0, l >>> 0, u);
        }, arguments);
    }
    function Kc(e, t, n, r) {
        e.texParameteri(t >>> 0, n >>> 0, r);
    }
    function qc(e, t, n, r) {
        e.texParameteri(t >>> 0, n >>> 0, r);
    }
    function Jc(e, t, n, r, i, a) {
        e.texStorage2D(t >>> 0, n, r >>> 0, i, a);
    }
    function Yc(e, t, n, r, i, a, o) {
        e.texStorage3D(t >>> 0, n, r >>> 0, i, a, o);
    }
    function Xc() {
        return Y(function(e, t, n, r, i, a, o, s, c, l) {
            e.texSubImage2D(t >>> 0, n, r, i, a, o, s >>> 0, c >>> 0, l);
        }, arguments);
    }
    function Zc() {
        return Y(function(e, t, n, r, i, a, o, s, c, l) {
            e.texSubImage2D(t >>> 0, n, r, i, a, o, s >>> 0, c >>> 0, l);
        }, arguments);
    }
    function Qc() {
        return Y(function(e, t, n, r, i, a, o, s, c, l) {
            e.texSubImage2D(t >>> 0, n, r, i, a, o, s >>> 0, c >>> 0, l);
        }, arguments);
    }
    function $c() {
        return Y(function(e, t, n, r, i, a, o, s, c, l) {
            e.texSubImage2D(t >>> 0, n, r, i, a, o, s >>> 0, c >>> 0, l);
        }, arguments);
    }
    function el() {
        return Y(function(e, t, n, r, i, a, o, s, c, l) {
            e.texSubImage2D(t >>> 0, n, r, i, a, o, s >>> 0, c >>> 0, l);
        }, arguments);
    }
    function tl() {
        return Y(function(e, t, n, r, i, a, o, s, c, l) {
            e.texSubImage2D(t >>> 0, n, r, i, a, o, s >>> 0, c >>> 0, l);
        }, arguments);
    }
    function nl() {
        return Y(function(e, t, n, r, i, a, o, s, c, l) {
            e.texSubImage2D(t >>> 0, n, r, i, a, o, s >>> 0, c >>> 0, l);
        }, arguments);
    }
    function rl() {
        return Y(function(e, t, n, r, i, a, o, s, c, l) {
            e.texSubImage2D(t >>> 0, n, r, i, a, o, s >>> 0, c >>> 0, l);
        }, arguments);
    }
    function il() {
        return Y(function(e, t, n, r, i, a, o, s, c, l, u, d) {
            e.texSubImage3D(t >>> 0, n, r, i, a, o, s, c, l >>> 0, u >>> 0, d);
        }, arguments);
    }
    function al() {
        return Y(function(e, t, n, r, i, a, o, s, c, l, u, d) {
            e.texSubImage3D(t >>> 0, n, r, i, a, o, s, c, l >>> 0, u >>> 0, d);
        }, arguments);
    }
    function ol() {
        return Y(function(e, t, n, r, i, a, o, s, c, l, u, d) {
            e.texSubImage3D(t >>> 0, n, r, i, a, o, s, c, l >>> 0, u >>> 0, d);
        }, arguments);
    }
    function sl() {
        return Y(function(e, t, n, r, i, a, o, s, c, l, u, d) {
            e.texSubImage3D(t >>> 0, n, r, i, a, o, s, c, l >>> 0, u >>> 0, d);
        }, arguments);
    }
    function cl() {
        return Y(function(e, t, n, r, i, a, o, s, c, l, u, d) {
            e.texSubImage3D(t >>> 0, n, r, i, a, o, s, c, l >>> 0, u >>> 0, d);
        }, arguments);
    }
    function ll() {
        return Y(function(e, t, n, r, i, a, o, s, c, l, u, d) {
            e.texSubImage3D(t >>> 0, n, r, i, a, o, s, c, l >>> 0, u >>> 0, d);
        }, arguments);
    }
    function ul() {
        return Y(function(e, t, n, r, i, a, o, s, c, l, u, d) {
            e.texSubImage3D(t >>> 0, n, r, i, a, o, s, c, l >>> 0, u >>> 0, d);
        }, arguments);
    }
    function dl(e, t, n) {
        return e.then(t, n);
    }
    function fl(e, t, n) {
        return e.then(t, n);
    }
    function pl(e, t) {
        return e.then(t);
    }
    function ml(e, t, n) {
        e.uniform1f(t, n);
    }
    function hl(e, t, n) {
        e.uniform1f(t, n);
    }
    function gl(e, t, n) {
        e.uniform1i(t, n);
    }
    function _l(e, t, n) {
        e.uniform1i(t, n);
    }
    function vl(e, t, n) {
        e.uniform1ui(t, n >>> 0);
    }
    function yl(e, t, n, r) {
        e.uniform2fv(t, H(n, r));
    }
    function bl(e, t, n, r) {
        e.uniform2fv(t, H(n, r));
    }
    function xl(e, t, n, r) {
        e.uniform2iv(t, U(n, r));
    }
    function Sl(e, t, n, r) {
        e.uniform2iv(t, U(n, r));
    }
    function Cl(e, t, n, r) {
        e.uniform2uiv(t, W(n, r));
    }
    function wl(e, t, n, r) {
        e.uniform3fv(t, H(n, r));
    }
    function Tl(e, t, n, r) {
        e.uniform3fv(t, H(n, r));
    }
    function El(e, t, n, r) {
        e.uniform3iv(t, U(n, r));
    }
    function Dl(e, t, n, r) {
        e.uniform3iv(t, U(n, r));
    }
    function Ol(e, t, n, r) {
        e.uniform3uiv(t, W(n, r));
    }
    function kl(e, t, n, r, i, a) {
        e.uniform4f(t, n, r, i, a);
    }
    function Al(e, t, n, r, i, a) {
        e.uniform4f(t, n, r, i, a);
    }
    function jl(e, t, n, r) {
        e.uniform4fv(t, H(n, r));
    }
    function Ml(e, t, n, r) {
        e.uniform4fv(t, H(n, r));
    }
    function Nl(e, t, n, r) {
        e.uniform4iv(t, U(n, r));
    }
    function Pl(e, t, n, r) {
        e.uniform4iv(t, U(n, r));
    }
    function Fl(e, t, n, r) {
        e.uniform4uiv(t, W(n, r));
    }
    function Il(e, t, n, r) {
        e.uniformBlockBinding(t, n >>> 0, r >>> 0);
    }
    function Ll(e, t, n, r, i) {
        e.uniformMatrix2fv(t, n !== 0, H(r, i));
    }
    function Rl(e, t, n, r, i) {
        e.uniformMatrix2fv(t, n !== 0, H(r, i));
    }
    function zl(e, t, n, r, i) {
        e.uniformMatrix2x3fv(t, n !== 0, H(r, i));
    }
    function Bl(e, t, n, r, i) {
        e.uniformMatrix2x4fv(t, n !== 0, H(r, i));
    }
    function Vl(e, t, n, r, i) {
        e.uniformMatrix3fv(t, n !== 0, H(r, i));
    }
    function Hl(e, t, n, r, i) {
        e.uniformMatrix3fv(t, n !== 0, H(r, i));
    }
    function Ul(e, t, n, r, i) {
        e.uniformMatrix3x2fv(t, n !== 0, H(r, i));
    }
    function Wl(e, t, n, r, i) {
        e.uniformMatrix3x4fv(t, n !== 0, H(r, i));
    }
    function Gl(e, t, n, r, i) {
        e.uniformMatrix4fv(t, n !== 0, H(r, i));
    }
    function Kl(e, t, n, r, i) {
        e.uniformMatrix4fv(t, n !== 0, H(r, i));
    }
    function ql(e, t, n, r, i) {
        e.uniformMatrix4x2fv(t, n !== 0, H(r, i));
    }
    function Jl(e, t, n, r, i) {
        e.uniformMatrix4x3fv(t, n !== 0, H(r, i));
    }
    function Yl(e) {
        e.unmap();
    }
    function Xl(e, t) {
        e.useProgram(t);
    }
    function Zl(e, t) {
        e.useProgram(t);
    }
    function Ql(e, t, n) {
        e.vertexAttribDivisorANGLE(t >>> 0, n >>> 0);
    }
    function $l(e, t, n) {
        e.vertexAttribDivisor(t >>> 0, n >>> 0);
    }
    function eu(e, t, n, r, i, a) {
        e.vertexAttribIPointer(t >>> 0, n, r >>> 0, i, a);
    }
    function tu(e, t, n, r, i, a, o) {
        e.vertexAttribPointer(t >>> 0, n, r >>> 0, i !== 0, a, o);
    }
    function nu(e, t, n, r, i, a, o) {
        e.vertexAttribPointer(t >>> 0, n, r >>> 0, i !== 0, a, o);
    }
    function ru(e, t, n, r, i) {
        e.viewport(t, n, r, i);
    }
    function iu(e, t, n, r, i) {
        e.viewport(t, n, r, i);
    }
    function au(e) {
        return e.width;
    }
    function ou() {
        return Y(function(e, t, n, r, i, a, o) {
            e.writeBuffer(t, n, Xu(r, i), a, o);
        }, arguments);
    }
    function su(e, t) {
        return ud(e, t, xu);
    }
    function cu(e, t) {
        return ud(e, t, bu);
    }
    function lu(e, t) {
        return ud(e, t, Cu);
    }
    function uu(e) {
        return e;
    }
    function du(e, t) {
        return H(e, t);
    }
    function fu(e, t) {
        return qu(e, t);
    }
    function pu(e, t) {
        return U(e, t);
    }
    function mu(e, t) {
        return Ju(e, t);
    }
    function hu(e, t) {
        return Yu(e, t);
    }
    function gu(e, t) {
        return W(e, t);
    }
    function _u(e, t) {
        return Xu(e, t);
    }
    function vu(e, t) {
        return q(e, t);
    }
    function yu() {
        let e = $.__wbindgen_externrefs, t = e.grow(4);
        e.set(0, void 0), e.set(t + 0, void 0), e.set(t + 1, null), e.set(t + 2, !0), e.set(t + 3, !1);
    }
    function bu(e, t, n) {
        $.wasm_bindgen_a08aeafd9b55c23c___convert__closures_____invoke___wasm_bindgen_a08aeafd9b55c23c___JsValue______true_(e, t, n);
    }
    function xu(e, t, n) {
        let r = $.wasm_bindgen_a08aeafd9b55c23c___convert__closures_____invoke___wasm_bindgen_a08aeafd9b55c23c___JsValue__core_37ee0ce0c4cd57d5___result__Result_____wasm_bindgen_a08aeafd9b55c23c___JsError___true_(e, t, n);
        if (r[1]) throw dd(r[0]);
    }
    function Su(e, t, n, r) {
        $.wasm_bindgen_a08aeafd9b55c23c___convert__closures_____invoke___js_sys_c27fa935c9036963___Function_fn_wasm_bindgen_a08aeafd9b55c23c___JsValue_____wasm_bindgen_a08aeafd9b55c23c___sys__Undefined___js_sys_c27fa935c9036963___Function_fn_wasm_bindgen_a08aeafd9b55c23c___JsValue_____wasm_bindgen_a08aeafd9b55c23c___sys__Undefined_______true_(e, t, n, r);
    }
    function Cu(e, t, n) {
        $.wasm_bindgen_a08aeafd9b55c23c___convert__closures_____invoke___f64______true_(e, t, n);
    }
    var wu = [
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
    ], Tu = [
        `add`,
        `subtract`,
        `reverse-subtract`,
        `min`,
        `max`
    ], Eu = [
        `uniform`,
        `storage`,
        `read-only-storage`
    ], Du = [
        `opaque`,
        `premultiplied`
    ], Ou = [
        `never`,
        `less`,
        `equal`,
        `less-equal`,
        `greater`,
        `not-equal`,
        `greater-equal`,
        `always`
    ], ku = [
        `none`,
        `front`,
        `back`
    ], Au = [
        `ccw`,
        `cw`
    ], ju = [
        `uint16`,
        `uint32`
    ], Mu = [
        `load`,
        `clear`
    ], Nu = [
        `low-power`,
        `high-performance`
    ], Pu = [
        `point-list`,
        `line-list`,
        `line-strip`,
        `triangle-list`,
        `triangle-strip`
    ], Fu = [
        `filtering`,
        `non-filtering`,
        `comparison`
    ], Iu = [
        `keep`,
        `zero`,
        `replace`,
        `invert`,
        `increment-clamp`,
        `decrement-clamp`,
        `increment-wrap`,
        `decrement-wrap`
    ], Lu = [
        `write-only`,
        `read-only`,
        `read-write`
    ], Ru = [
        `store`,
        `discard`
    ], zu = [
        `all`,
        `stencil-only`,
        `depth-only`
    ], B = `r8unorm.r8snorm.r8uint.r8sint.r16uint.r16sint.r16float.rg8unorm.rg8snorm.rg8uint.rg8sint.r32uint.r32sint.r32float.rg16uint.rg16sint.rg16float.rgba8unorm.rgba8unorm-srgb.rgba8snorm.rgba8uint.rgba8sint.bgra8unorm.bgra8unorm-srgb.rgb9e5ufloat.rgb10a2uint.rgb10a2unorm.rg11b10ufloat.rg32uint.rg32sint.rg32float.rgba16uint.rgba16sint.rgba16float.rgba32uint.rgba32sint.rgba32float.stencil8.depth16unorm.depth24plus.depth24plus-stencil8.depth32float.depth32float-stencil8.bc1-rgba-unorm.bc1-rgba-unorm-srgb.bc2-rgba-unorm.bc2-rgba-unorm-srgb.bc3-rgba-unorm.bc3-rgba-unorm-srgb.bc4-r-unorm.bc4-r-snorm.bc5-rg-unorm.bc5-rg-snorm.bc6h-rgb-ufloat.bc6h-rgb-float.bc7-rgba-unorm.bc7-rgba-unorm-srgb.etc2-rgb8unorm.etc2-rgb8unorm-srgb.etc2-rgb8a1unorm.etc2-rgb8a1unorm-srgb.etc2-rgba8unorm.etc2-rgba8unorm-srgb.eac-r11unorm.eac-r11snorm.eac-rg11unorm.eac-rg11snorm.astc-4x4-unorm.astc-4x4-unorm-srgb.astc-5x4-unorm.astc-5x4-unorm-srgb.astc-5x5-unorm.astc-5x5-unorm-srgb.astc-6x5-unorm.astc-6x5-unorm-srgb.astc-6x6-unorm.astc-6x6-unorm-srgb.astc-8x5-unorm.astc-8x5-unorm-srgb.astc-8x6-unorm.astc-8x6-unorm-srgb.astc-8x8-unorm.astc-8x8-unorm-srgb.astc-10x5-unorm.astc-10x5-unorm-srgb.astc-10x6-unorm.astc-10x6-unorm-srgb.astc-10x8-unorm.astc-10x8-unorm-srgb.astc-10x10-unorm.astc-10x10-unorm-srgb.astc-12x10-unorm.astc-12x10-unorm-srgb.astc-12x12-unorm.astc-12x12-unorm-srgb`.split(`.`), Bu = [
        `float`,
        `unfilterable-float`,
        `depth`,
        `sint`,
        `uint`
    ], Vu = [
        `1d`,
        `2d`,
        `2d-array`,
        `cube`,
        `cube-array`,
        `3d`
    ], Hu = `uint8.uint8x2.uint8x4.sint8.sint8x2.sint8x4.unorm8.unorm8x2.unorm8x4.snorm8.snorm8x2.snorm8x4.uint16.uint16x2.uint16x4.sint16.sint16x2.sint16x4.unorm16.unorm16x2.unorm16x4.snorm16.snorm16x2.snorm16x4.float16.float16x2.float16x4.float32.float32x2.float32x3.float32x4.uint32.uint32x2.uint32x3.uint32x4.sint32.sint32x2.sint32x3.sint32x4.unorm10-10-10-2.unorm8x4-bgra`.split(`.`), Uu = [
        `vertex`,
        `instance`
    ], Wu = typeof FinalizationRegistry > `u` ? {
        register: ()=>{},
        unregister: ()=>{}
    } : new FinalizationRegistry((e)=>$.__wbg_dashboard_free(e, 1));
    function V(e) {
        let t = $.__externref_table_alloc();
        return $.__wbindgen_externrefs.set(t, e), t;
    }
    var Gu = typeof FinalizationRegistry > `u` ? {
        register: ()=>{},
        unregister: ()=>{}
    } : new FinalizationRegistry((e)=>$.__wbindgen_destroy_closure(e.a, e.b));
    function Ku(e) {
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
            t > 0 && (n += Ku(e[0]));
            for(let r = 1; r < t; r++)n += `, ` + Ku(e[r]);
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
    function H(e, t) {
        return e >>>= 0, Qu().subarray(e / 4, e / 4 + t);
    }
    function qu(e, t) {
        return e >>>= 0, ed().subarray(e / 2, e / 2 + t);
    }
    function U(e, t) {
        return e >>>= 0, nd().subarray(e / 4, e / 4 + t);
    }
    function Ju(e, t) {
        return e >>>= 0, id().subarray(e / 1, e / 1 + t);
    }
    function Yu(e, t) {
        return e >>>= 0, od().subarray(e / 2, e / 2 + t);
    }
    function W(e, t) {
        return e >>>= 0, cd().subarray(e / 4, e / 4 + t);
    }
    function Xu(e, t) {
        return e >>>= 0, J().subarray(e / 1, e / 1 + t);
    }
    var G = null;
    function K() {
        return (G === null || G.buffer.detached === !0 || G.buffer.detached === void 0 && G.buffer !== $.memory.buffer) && (G = new DataView($.memory.buffer)), G;
    }
    var Zu = null;
    function Qu() {
        return (Zu === null || Zu.byteLength === 0) && (Zu = new Float32Array($.memory.buffer)), Zu;
    }
    var $u = null;
    function ed() {
        return ($u === null || $u.byteLength === 0) && ($u = new Int16Array($.memory.buffer)), $u;
    }
    var td = null;
    function nd() {
        return (td === null || td.byteLength === 0) && (td = new Int32Array($.memory.buffer)), td;
    }
    var rd = null;
    function id() {
        return (rd === null || rd.byteLength === 0) && (rd = new Int8Array($.memory.buffer)), rd;
    }
    function q(e, t) {
        return hd(e >>> 0, t);
    }
    var ad = null;
    function od() {
        return (ad === null || ad.byteLength === 0) && (ad = new Uint16Array($.memory.buffer)), ad;
    }
    var sd = null;
    function cd() {
        return (sd === null || sd.byteLength === 0) && (sd = new Uint32Array($.memory.buffer)), sd;
    }
    var ld = null;
    function J() {
        return (ld === null || ld.byteLength === 0) && (ld = new Uint8Array($.memory.buffer)), ld;
    }
    function Y(e, t) {
        try {
            return e.apply(this, t);
        } catch (e) {
            let t = V(e);
            $.__wbindgen_exn_store(t);
        }
    }
    function X(e) {
        return e == null;
    }
    function ud(e, t, n) {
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
            --r.cnt === 0 && ($.__wbindgen_destroy_closure(r.a, r.b), r.a = 0, Gu.unregister(r));
        }, Gu.register(i, r, r), i;
    }
    function Z(e, t, n) {
        if (n === void 0) {
            let n = gd.encode(e), r = t(n.length, 1) >>> 0;
            return J().subarray(r, r + n.length).set(n), Q = n.length, r;
        }
        let r = e.length, i = t(r, 1) >>> 0, a = J(), o = 0;
        for(; o < r; o++){
            let t = e.charCodeAt(o);
            if (t > 127) break;
            a[i + o] = t;
        }
        if (o !== r) {
            o !== 0 && (e = e.slice(o)), i = n(i, r, r = o + e.length * 3, 1) >>> 0;
            let t = J().subarray(i + o, i + r), a = gd.encodeInto(e, t);
            o += a.written, i = n(i, r, o, 1) >>> 0;
        }
        return Q = o, i;
    }
    function dd(e) {
        let t = $.__wbindgen_externrefs.get(e);
        return $.__externref_table_dealloc(e), t;
    }
    var fd = new TextDecoder(`utf-8`, {
        ignoreBOM: !0,
        fatal: !0
    });
    fd.decode();
    var pd = 2146435072, md = 0;
    function hd(e, t) {
        return md += t, md >= pd && (fd = new TextDecoder(`utf-8`, {
            ignoreBOM: !0,
            fatal: !0
        }), fd.decode(), md = t), fd.decode(J().subarray(e, e + t));
    }
    var gd = new TextEncoder;
    `encodeInto` in gd || (gd.encodeInto = function(e, t) {
        let n = gd.encode(e);
        return t.set(n), {
            read: e.length,
            written: n.length
        };
    });
    var Q = 0, $;
    function _d(e) {
        $ = e;
    }
    var vd = t({
        __abort_handler: ()=>Td,
        __externref_table_alloc: ()=>Pd,
        __externref_table_dealloc: ()=>Rd,
        __instance_terminated: ()=>Ed,
        __wbg_dashboard_free: ()=>bd,
        __wbindgen_destroy_closure: ()=>Ld,
        __wbindgen_exn_store: ()=>Nd,
        __wbindgen_externrefs: ()=>Fd,
        __wbindgen_free: ()=>Id,
        __wbindgen_malloc: ()=>jd,
        __wbindgen_realloc: ()=>Md,
        __wbindgen_start: ()=>zd,
        dashboard_render: ()=>xd,
        dashboard_resize: ()=>Sd,
        initialize_dashboard: ()=>Cd,
        memory: ()=>yd,
        start: ()=>wd,
        wasm_bindgen_a08aeafd9b55c23c___convert__closures_____invoke___f64______true_: ()=>Dd,
        wasm_bindgen_a08aeafd9b55c23c___convert__closures_____invoke___js_sys_c27fa935c9036963___Function_fn_wasm_bindgen_a08aeafd9b55c23c___JsValue_____wasm_bindgen_a08aeafd9b55c23c___sys__Undefined___js_sys_c27fa935c9036963___Function_fn_wasm_bindgen_a08aeafd9b55c23c___JsValue_____wasm_bindgen_a08aeafd9b55c23c___sys__Undefined_______true_: ()=>kd,
        wasm_bindgen_a08aeafd9b55c23c___convert__closures_____invoke___wasm_bindgen_a08aeafd9b55c23c___JsValue______true_: ()=>Ad,
        wasm_bindgen_a08aeafd9b55c23c___convert__closures_____invoke___wasm_bindgen_a08aeafd9b55c23c___JsValue__core_37ee0ce0c4cd57d5___result__Result_____wasm_bindgen_a08aeafd9b55c23c___JsError___true_: ()=>Od
    });
    URL = globalThis.URL;
    var { memory: yd, __wbg_dashboard_free: bd, dashboard_render: xd, dashboard_resize: Sd, initialize_dashboard: Cd, start: wd, __abort_handler: Td, __instance_terminated: Ed, wasm_bindgen_a08aeafd9b55c23c___convert__closures_____invoke___f64______true_: Dd, wasm_bindgen_a08aeafd9b55c23c___convert__closures_____invoke___wasm_bindgen_a08aeafd9b55c23c___JsValue__core_37ee0ce0c4cd57d5___result__Result_____wasm_bindgen_a08aeafd9b55c23c___JsError___true_: Od, wasm_bindgen_a08aeafd9b55c23c___convert__closures_____invoke___js_sys_c27fa935c9036963___Function_fn_wasm_bindgen_a08aeafd9b55c23c___JsValue_____wasm_bindgen_a08aeafd9b55c23c___sys__Undefined___js_sys_c27fa935c9036963___Function_fn_wasm_bindgen_a08aeafd9b55c23c___JsValue_____wasm_bindgen_a08aeafd9b55c23c___sys__Undefined_______true_: kd, wasm_bindgen_a08aeafd9b55c23c___convert__closures_____invoke___wasm_bindgen_a08aeafd9b55c23c___JsValue______true_: Ad, __wbindgen_malloc: jd, __wbindgen_realloc: Md, __wbindgen_exn_store: Nd, __externref_table_alloc: Pd, __wbindgen_externrefs: Fd, __wbindgen_free: Id, __wbindgen_destroy_closure: Ld, __externref_table_dealloc: Rd, __wbindgen_start: zd } = await bt({
        "./tempest_wasm_bg.js": {
            __wbg_log_200443f8ef9972e4: da,
            __wbg_dashboard_new: _r,
            __wbg_call_a6e5c5dce5018821: vn,
            __wbg_new_typed_1824d93f294193e5: va,
            __wbg_set_a_5f6e488475272136: $a,
            __wbg_set_b_688365d692bba214: co,
            __wbg_set_g_d4d1d77cf8fdd362: rs,
            __wbg_set_r_527e5a41c4b1a846: Is,
            __wbg_set_alpha_aa2e606e9e647b21: to,
            __wbg_set_color_bc393d7efc3c8594: Co,
            __wbg_set_entry_point_8db3b6d103e3b865: Ko,
            __wbg_set_module_14e471fdd94c582d: Es,
            __wbg_set_buffers_85a7238f4ef28ab4: yo,
            __wbg_set_buffer_55f096330c8912b4: _o,
            __wbg_set_size_1e6281b07cd39177: Ws,
            __wbg_set_offset_73156b0e0b41d79a: ks,
            __wbg_set_entry_point_6fec5723cc790927: Go,
            __wbg_set_module_08ad08e736d8edbf: Ts,
            __wbg_set_targets_6b0b3bdd87f35668: ac,
            __wbg_set_binding_f3c188a8cd21455b: ho,
            __wbg_set_resource_fe385d2e3dadaf63: Bs,
            __wbg_set_dst_factor_1ed75271a89a711e: Vo,
            __wbg_set_src_factor_1c4f755f8676df1b: Ks,
            __wbg_set_operation_b5862f5a1a143b30: js,
            __wbg_set_front_face_50cdf4eb61504a46: ns,
            __wbg_set_unclipped_depth_5a4f7eb57fe006b2: dc,
            __wbg_set_strip_index_format_0cd0510e166c4ec4: ic,
            __wbg_set_topology_beefb3aca0612b00: cc,
            __wbg_set_cull_mode_9d466c1ab414cac8: Eo,
            __wbg_set_shader_location_0ff30a733291a396: Us,
            __wbg_set_format_6606f5c1fba6f459: Xo,
            __wbg_set_offset_8d9d9afffa18b591: As,
            __wbg_set_mapped_at_creation_48de4735fab51e78: xs,
            __wbg_set_size_41cd9255ca1e4242: Gs,
            __wbg_set_usage_908213a4d4bb8bde: pc,
            __wbg_set_label_cd567b7b35838e4c: hs,
            __wbg_set_write_mask_144b25e2bd909124: wc,
            __wbg_set_format_abf7a1bc5425c56a: Qo,
            __wbg_set_blend_8d6e9c08b5702a09: go,
            __wbg_set_required_limits_3b031f66f838f4e3: Rs,
            __wbg_set_required_features_54918de8185c5fab: Ls,
            __wbg_set_label_bae57fb9f24fde5c: fs,
            __wbg_set_alpha_to_coverage_enabled_b4ce9c3f7f8b7ad7: ro,
            __wbg_set_mask_0c49a66362fc0079: Ss,
            __wbg_set_count_26a934d1cd07d080: To,
            __wbg_set_depth_fail_op_5e42dc3e4c382951: Mo,
            __wbg_set_compare_1509dc1a5420943f: wo,
            __wbg_set_fail_op_77ab26c98f847b65: Jo,
            __wbg_set_pass_op_e9470d1262fb8a8b: Ms,
            __wbg_set_depth_bias_428c9340b0fd937b: Do,
            __wbg_set_stencil_back_6ef4683123b19b25: qs,
            __wbg_set_depth_compare_30e9ea552da12fe2: jo,
            __wbg_set_stencil_front_aeb8580a97e5424b: Ys,
            __wbg_set_depth_bias_clamp_f009599ca67fa30c: Oo,
            __wbg_set_stencil_read_mask_2954f260d47349ea: Zs,
            __wbg_set_stencil_write_mask_3f8e9b3781814a95: ec,
            __wbg_set_depth_write_enabled_64c2e7f6fa4b6b7b: Ro,
            __wbg_set_depth_bias_slope_scale_7125880b4cb7a951: ko,
            __wbg_set_format_f9341112e43ea182: es,
            __wbg_set_attributes_05f9117fd32ca606: so,
            __wbg_set_array_stride_c2c009eabc18b5f6: ao,
            __wbg_set_step_mode_a35aef328761c452: tc,
            __wbg_set_entries_fc76ca4d7da6a709: Wo,
            __wbg_set_layout_eeef59714f5bf48b: ys,
            __wbg_set_label_f92ae11c77d74198: _s,
            __wbg_set_min_binding_size_689661b9ed25e083: Cs,
            __wbg_set_has_dynamic_offset_7d30014fdbfe90c5: is,
            __wbg_set_type_38961e08504ca674: lc,
            __wbg_set_alpha_mode_92402195b3ae1ee7: no,
            __wbg_set_view_formats_fe531a043efb71fa: bc,
            __wbg_set_device_0d774b66e7288f72: zo,
            __wbg_set_format_d347899cd860709c: $o,
            __wbg_set_usage_ae014e77ff77ce06: mc,
            __wbg_set_visibility_1bca121a89accba5: xc,
            __wbg_set_storage_texture_ab9eed9786337ef0: nc,
            __wbg_set_external_texture_825fe2bc7a0c0603: qo,
            __wbg_set_binding_b6b0fe5c281b8c69: mo,
            __wbg_set_buffer_e89095a9f0cafad3: vo,
            __wbg_set_sampler_8c5d7fb1b02058c6: Hs,
            __wbg_set_texture_e25a73da75cf5808: oc,
            __wbg_set_timestamp_writes_c552d52fbb417005: sc,
            __wbg_set_color_attachments_abe67f6631926e28: So,
            __wbg_set_depth_stencil_attachment_1ee0d93bc3273369: Io,
            __wbg_set_label_8fd860a36d2c7b74: ds,
            __wbg_set_type_c1eebc19f8a6aeb9: uc,
            __wbg_set_sample_type_7088b1efddce6a69: Vs,
            __wbg_set_multisampled_40505c1381e1c32c: Os,
            __wbg_set_view_dimension_3ed01b237e85826f: yc,
            __wbg_set_power_preference_c0d3fa7ce46b1a2e: Ns,
            __wbg_set_base_mip_level_e07a3efe9006d5ea: uo,
            __wbg_set_mip_level_count_72f8bc1f80f7539b: ws,
            __wbg_set_base_array_layer_cc6c68d233489c4b: lo,
            __wbg_set_array_layer_count_daec613068108a9d: io,
            __wbg_set_label_03d2396d4655a3e1: ss,
            __wbg_set_usage_7f0dda8309469b1c: fc,
            __wbg_set_aspect_a823a14d00d42d37: oo,
            __wbg_set_format_90860b0321868db4: Zo,
            __wbg_set_dimension_174ad7e2fb67fb4e: Bo,
            __wbg_set_code_56e2d45ec1ff6c2d: xo,
            __wbg_set_label_be45aed56e4b9fee: ps,
            __wbg_set_label_2d2227f4d5991e50: ls,
            __wbg_set_label_d1c24b5a7a3ac31d: gs,
            __wbg_set_bind_group_layouts_5325d038771af328: po,
            __wbg_set_label_2f592bd1be3db6b3: us,
            __wbg_set_multisample_85f073947b782d07: Ds,
            __wbg_set_depth_stencil_1bd50dbc450c8650: Fo,
            __wbg_set_layout_7c5ba5bdcde8a0f0: vs,
            __wbg_set_vertex_a4951dd9a7a4ed54: hc,
            __wbg_set_label_c47c451211e2f6d2: ms,
            __wbg_set_fragment_1a595620425637e1: ts,
            __wbg_set_primitive_369241acd17871f1: Ps,
            __wbg_set_entries_3017e6132f938c6e: Uo,
            __wbg_set_label_1175a3329a06e52b: cs,
            __wbg_set_clear_value_642701f928a5ccb3: bo,
            __wbg_set_resolve_target_fe76b3f99cf72078: zs,
            __wbg_set_load_op_56844f51434037bf: bs,
            __wbg_set_store_op_caeede4654b3d847: rc,
            __wbg_set_view_bdeab150b5f0768c: gc,
            __wbg_set_end_of_pass_write_index_e8f52fc08bc0603e: Ho,
            __wbg_set_beginning_of_pass_write_index_27be5b0b35ec3de0: fo,
            __wbg_set_query_set_18679a8580267d5a: Fs,
            __wbg_set_view_dimension_263387976511ebc9: vc,
            __wbg_set_format_1786adb7bc74c7c9: Yo,
            __wbg_set_access_091f317905cd76a5: eo,
            __wbg_set_depth_load_op_34d430b74bb36d91: No,
            __wbg_set_depth_store_op_0ea0a215313dbda7: Lo,
            __wbg_set_depth_read_only_138a11b10c731094: Po,
            __wbg_set_stencil_load_op_f20a90a66acd3d8c: Xs,
            __wbg_set_stencil_store_op_477c4cf6422dfa3f: $s,
            __wbg_set_depth_clear_value_442bf492734f63b6: Ao,
            __wbg_set_stencil_read_only_fb489d191b6d969b: Qs,
            __wbg_set_stencil_clear_value_10b58f674d0177c2: Js,
            __wbg_set_view_dbd0294573f64d05: _c,
            __wbg_instanceof_GpuCanvasContext_1a39fd0621603553: ta,
            __wbg_label_47480289cc2bce71: sa,
            __wbg_configure_3d64c677c7d68a15: Bn,
            __wbg_getPreferredCanvasFormat_1b8495aeb1d11ab1: Ni,
            __wbg_finish_087cb89c65c06eb1: ui,
            __wbg_finish_cfaeede3baf55be1: di,
            __wbg_setPipeline_bab24dbce96903b9: Za,
            __wbg_writeBuffer_b4bdd36178348ca5: ou,
            __wbg_end_414453a89205612c: si,
            __wbg_getCurrentTexture_51975ae7185fd15f: Di,
            __wbg_requestAdapter_9ff5c9d1ff271165: Va,
            __wbg_onSubmittedWorkDone_1460145eecea40ef: xa,
            __wbg_beginRenderPass_10e1d8bb36f2f74e: zt,
            __wbg_submit_1290d44bb76ecef4: Bc,
            __wbg_destroy_b5b39f25f0799295: Vr,
            __wbg_requestDevice_c1c34f88a477e509: Ua,
            __wbg_queue_65d985f3e6d786a6: Na,
            __wbg_createView_cc96b5bdd3d5bf5e: mr,
            __wbg_setBindGroup_6124849cc8547086: Xa,
            __wbg_createBindGroup_2320df4db188406c: Kn,
            __wbg_createBindGroupLayout_9ea1a44942aaf13e: Gn,
            __wbg_createBuffer_2f08c0205e04efca: Yn,
            __wbg_setBindGroup_4ba56e1e0d26f244: Ya,
            __wbg_createCommandEncoder_cd88faca35d9ed68: Xn,
            __wbg_mapAsync_bb0029907dd91181: fa,
            __wbg_unmap_8f06698a75b8331a: Yl,
            __wbg_createPipelineLayout_7a186f2e9bf0d605: $n,
            __wbg_createRenderPipeline_f48187ba9f7701e8: rr,
            __wbg_draw_ad0811de56a2d768: ti,
            __wbg_createShaderModule_53701de4fb271c90: sr,
            __wbg_Window_a07901001eb4269f: Ct,
            __wbg_gpu_a7c12045c25d009a: Zi,
            __wbg_WorkerGlobalScope_d1b9459d53a39f3d: wt,
            __wbg_length_370319915dc99107: ca,
            __wbg_instanceof_GpuAdapter_fc7b89fc546de0bc: ea,
            __wbg_then_16d107c451e9905d: dl,
            __wbg_push_d2ae3af0c1217ae6: Da,
            __wbg_get_unchecked_6e0ad6d2a41b06f6: Xi,
            __wbg_includes_78c9a3115b08eddc: $i,
            __wbg_instanceof_Window_05ba1ee4f6781663: ia,
            __wbg_uniform2iv_f84a24961c0cfcd0: Sl,
            __wbg_uniform3fv_95d1933ea1440725: Tl,
            __wbg_clearBufferuiv_df94a395d4915377: xn,
            __wbg_uniform3iv_a3a7008990fd84f0: Dl,
            __wbg_uniform4fv_4ca8c114ca3de099: jl,
            __wbg_clear_53d71d234e14e4c1: En,
            __wbg_compressedTexSubImage2D_da01674d2975d1ae: In,
            __wbg_clearDepth_8b5d226aae155082: Sn,
            __wbg_clearStencil_a66fe23df6313fc7: Tn,
            __wbg_colorMask_44ebb91cad2502f2: jn,
            __wbg_compileShader_fc2e4b73240d4fd7: Pn,
            __wbg_copyTexSubImage2D_c73f91f1d7022402: Un,
            __wbg_createBuffer_2075765bde5035d5: Jn,
            __wbg_createFramebuffer_b24d2c80a8b9e7cc: Zn,
            __wbg_compressedTexSubImage3D_04cb8b046c4321fe: Rn,
            __wbg_createProgram_118becaac3a20318: er,
            __wbg_createRenderbuffer_71af5c0d615e9271: ir,
            __wbg_compressedTexSubImage3D_af0228a80ffd5993: zn,
            __wbg_createShader_78bc8b7e9a88e1a8: cr,
            __wbg_createTexture_0ee0fa5f924f3d14: ur,
            __wbg_cullFace_62bbea3bef0e6b99: hr,
            __wbg_deleteBuffer_08eb938e35c27967: vr,
            __wbg_deleteFramebuffer_d1a36e889b009344: xr,
            __wbg_deleteProgram_09bd45a51105b2f6: Sr,
            __wbg_deleteRenderbuffer_ca999f7883b777af: Er,
            __wbg_deleteShader_3120790d36063afe: Or,
            __wbg_deleteTexture_2b163b157ea1be24: jr,
            __wbg_copyBufferSubData_cdf61f74aa6e0902: Vn,
            __wbg_depthFunc_455cfeb8a9d2fb4c: Fr,
            __wbg_depthMask_4bd6c73b1339d257: Lr,
            __wbg_depthRange_38b2287ffbea14fd: zr,
            __wbg_clientWaitSync_cf8e49f8ba228377: kn,
            __wbg_uniform4iv_45ab52abcb3f882c: Nl,
            __wbg_uniformMatrix2fv_769725d64641341f: Ll,
            __wbg_uniformMatrix3fv_33e96c7d29dc1e22: Vl,
            __wbg_uniformMatrix4fv_25115a23e04f6db7: Gl,
            __wbg_activeTexture_92b04d918019d603: Pt,
            __wbg_attachShader_5f7f4077e124e23b: It,
            __wbg_bindAttribLocation_94202d7a59ab7863: Vt,
            __wbg_bindBuffer_a01497b1abdcdd9a: Wt,
            __wbg_bindFramebuffer_658e4b06f7ee8bb4: Kt,
            __wbg_bindRenderbuffer_75e8469e930840fa: qt,
            __wbg_bindTexture_9b04b1b7c00d4dd6: Zt,
            __wbg_blendColor_793b560dc69ddd0b: en,
            __wbg_blendEquation_f5c5272993f6cb01: on,
            __wbg_blendEquationSeparate_c7e2b2261c94e1c5: rn,
            __wbg_blendFunc_a854d7e4459150ba: un,
            __wbg_blendFuncSeparate_37156309688f8f88: sn,
            __wbg_compressedTexSubImage2D_c1362291573c7268: Fn,
            __wbg_disable_40c3975167c1ee07: Gr,
            __wbg_disableVertexAttribArray_160060fbd7e97de0: Hr,
            __wbg_drawArrays_676becae0149ed65: Yr,
            __wbg_copyTexSubImage3D_bfe7a14dac9ad777: Wn,
            __wbg_createQuery_047c7c524e4ac4f8: nr,
            __wbg_enable_611804c0ac1504ce: ai,
            __wbg_createSampler_70c8392d98896235: or,
            __wbg_enableVertexAttribArray_4c08219124740f14: ni,
            __wbg_createVertexArray_baf9eef7ea5a2c7a: pr,
            __wbg_flush_db77b4a63d6b337d: fi,
            __wbg_deleteQuery_0d1dcc4402a86ee1: wr,
            __wbg_framebufferRenderbuffer_4404cf9f9cb76937: mi,
            __wbg_deleteSampler_0abb528566c4ab3b: Dr,
            __wbg_getIndexedParameter_6d7a5bcccaa0f3e2: Ai,
            __wbg_linkProgram_d7c71c539c8c6a43: ua,
            __wbg_pixelStorei_2a93b18efde9acf8: Ca,
            __wbg_getQueryParameter_919125495ccb17ca: Ri,
            __wbg_polygonOffset_eccb68e40a18f861: Ea,
            __wbg_renderbufferStorage_ab5f745ff8efce3d: Ba,
            __wbg_getSyncParameter_d8f6c145657a3550: Gi,
            __wbg_scissor_573b844152316b8d: Ja,
            __wbg_getUniformBlockIndex_cfee6ff6d323c784: Ki,
            __wbg_shaderSource_4cf90af97621ff49: Tc,
            __wbg_invalidateFramebuffer_343bbfb15e6835fd: aa,
            __wbg_stencilFuncSeparate_35136c4e5153406f: Mc,
            __wbg_stencilMask_1c99b79b516d12dd: Ic,
            __wbg_stencilMaskSeparate_63976cc45fb94d84: Fc,
            __wbg_stencilOpSeparate_b2cb9af05b803e02: Rc,
            __wbg_texParameteri_9d0daa263d3a863f: qc,
            __wbg_framebufferTexture2D_e1fb64212fcda219: _i,
            __wbg_deleteSync_9b0e43580942a0f6: Ar,
            __wbg_frontFace_fc6d98dafa42de87: xi,
            __wbg_deleteVertexArray_475d4e969aac1dd0: Pr,
            __wbg_drawArraysInstanced_51b161548a3f10c4: Jr,
            __wbg_drawBuffers_1c1ec9b292442a2a: Qr,
            __wbg_drawElementsInstanced_c7f96ea02e6d5326: ei,
            __wbg_endQuery_a50f7fc49cfe56e9: oi,
            __wbg_fenceSync_fe2cdba4a0d73679: li,
            __wbg_getParameter_039a5899307fab55: ji,
            __wbg_framebufferTextureLayer_f2d9db097bfbb863: vi,
            __wbg_getProgramInfoLog_c4762e0513468a26: Pi,
            __wbg_getProgramParameter_b9995b56c258ac86: Ii,
            __wbg_getShaderInfoLog_bc236afe696c1283: Bi,
            __wbg_getBufferSubData_11018928c908ac2c: Si,
            __wbg_getShaderParameter_cbcc0995e8e16214: Hi,
            __wbg_getUniformLocation_24ef46cdda2148ab: qi,
            __wbg_uniform1f_b79d0c5667f9fb40: hl,
            __wbg_readBuffer_4271437a70aae481: Pa,
            __wbg_uniform1i_5830de6702add20a: gl,
            __wbg_readPixels_5f013a7d85b23800: Fa,
            __wbg_readPixels_82c9dee754d58176: Ia,
            __wbg_uniform4f_b25e39808b830021: Al,
            __wbg_useProgram_182d120fe476921b: Xl,
            __wbg_renderbufferStorageMultisample_5c6e5d20c0eaa6ba: Ra,
            __wbg_texImage3D_ef16a1f721b3f908: Gc,
            __wbg_texStorage2D_7f947efc63dac273: Jc,
            __wbg_texStorage3D_f8f2e4b3386736f9: Yc,
            __wbg_texSubImage2D_d1af697e69f8a9e4: tl,
            __wbg_texSubImage2D_047380bb2660e4f9: Xc,
            __wbg_texSubImage2D_6a376bfc3a31436b: Qc,
            __wbg_texSubImage2D_98c43894eb217aa7: $c,
            __wbg_samplerParameterf_0b3308eeb1faa3a1: Ga,
            __wbg_samplerParameteri_7b1b4091de49aabb: Ka,
            __wbg_texImage2D_5abd8779d1d033c7: Hc,
            __wbg_texImage2D_8d168171984f2a40: Uc,
            __wbg_vertexAttribPointer_b300c8e000cdac93: nu,
            __wbg_viewport_e8a16ca4a5085e5f: iu,
            __wbg_texImage3D_bdd9bebe42ed1f52: Wc,
            __wbg_texSubImage2D_5058af3d30a8e205: Zc,
            __wbg_texSubImage2D_e107b4f88c19b920: rl,
            __wbg_texSubImage2D_bed5e7a3cd81d409: el,
            __wbg_texSubImage3D_8077e90ec309c414: sl,
            __wbg_texSubImage3D_45e498ae6298998c: il,
            __wbg_uniform1ui_cd7ad5581093b3df: vl,
            __wbg_performance_3ef602e13d6c3b56: Sa,
            __wbg_uniform2fv_1b43656b33177d21: yl,
            __wbg_getElementById_1cbd8f06dbe8eb8e: Oi,
            __wbg_uniform2iv_859048b9d60f46ae: xl,
            __wbg_texSubImage3D_4fdd4cd95a2925c2: al,
            __wbg_texSubImage3D_6cb6cfd732dad145: ol,
            __wbg_texSubImage3D_93b38c69acb735c8: cl,
            __wbg_texSubImage3D_c9e5a071796d412f: ll,
            __wbg_texSubImage3D_feebaf7f0f4594c6: ul,
            __wbg_querySelector_fd7d157ebe17cd16: Aa,
            __wbg_querySelectorAll_7e98cbe256deaadd: ka,
            __wbg_uniform2uiv_8a9cb3155271213b: Cl,
            __wbg_requestAnimationFrame_1a85deeab66448c2: Ha,
            __wbg_uniform4fv_674a247aeb15012d: Ml,
            __wbg_uniform4iv_d02934d7b94df609: Pl,
            __wbg_uniform3fv_8ecb5ebb510b7bce: wl,
            __wbg_uniform3iv_09abae5eabd6b9d6: El,
            __wbg_uniform3uiv_3c0b163732f5b8f0: Ol,
            __wbg_uniform4uiv_0d1a8ed214f10c31: Fl,
            __wbg_uniformMatrix3fv_568aa181379c8a75: Hl,
            __wbg_uniformMatrix3x2fv_ce43e8186ea60a1e: Ul,
            __wbg_uniformMatrix3x4fv_8abccc5745b0dd90: Wl,
            __wbg_uniformBlockBinding_a9ed6b750199e03c: Il,
            __wbg_uniformMatrix2fv_9284424cc6aac672: Rl,
            __wbg_uniformMatrix2x3fv_dba00c4fc8eefe47: zl,
            __wbg_uniformMatrix2x4fv_d801a561c3c18169: Bl,
            __wbg_uniformMatrix4fv_423b958042692150: Kl,
            __wbg_vertexAttribIPointer_de08a8d8b625e253: eu,
            __wbg_activeTexture_d12958674e97a118: Ft,
            __wbg_attachShader_8971266b4c9bc514: Lt,
            __wbg_bindAttribLocation_0fe5da7e01ac0d15: Bt,
            __wbg_bindBuffer_1e00cfb4321ef9a4: Ut,
            __wbg_bindFramebuffer_390311eff3896937: Gt,
            __wbg_bindRenderbuffer_c3d0c4b8cd1c3891: Jt,
            __wbg_bindTexture_28eff4bbd8aaab54: Xt,
            __wbg_blendColor_eae0cd578a2c7d15: tn,
            __wbg_blendEquation_455b8986ededabc0: an,
            __wbg_blendEquationSeparate_043e2f50f6ecb2d3: nn,
            __wbg_blendFunc_114dc7056ccfeb8d: ln,
            __wbg_blendFuncSeparate_3ee6d939a9f3938b: cn,
            __wbg_clear_dd06a0da4ce8e13f: Dn,
            __wbg_clearDepth_ca9b22d41551b513: Cn,
            __wbg_clearStencil_58f2af46612bccae: wn,
            __wbg_colorMask_a4d164c2039b5731: Mn,
            __wbg_compileShader_9bdfd792722cf704: Nn,
            __wbg_uniformMatrix4x2fv_1ac2bf986a322e3f: ql,
            __wbg_uniformMatrix4x3fv_8640fa85b90ea910: Jl,
            __wbg_vertexAttribDivisor_fb31b5ed9bc856da: $l,
            __wbg_copyTexSubImage2D_8daea651fc408645: Hn,
            __wbg_createBuffer_01568a9d930d90dd: qn,
            __wbg_createFramebuffer_de0d521f546e7534: Qn,
            __wbg_createProgram_538c9777a4ac084f: tr,
            __wbg_createRenderbuffer_9d801bf44c314f44: ar,
            __wbg_createShader_7d139f2d50f77365: lr,
            __wbg_createTexture_d13f98e0d3d912f4: dr,
            __wbg_cullFace_f1c75ae19b07eaf3: gr,
            __wbg_deleteBuffer_1ca3ffe668a488e7: yr,
            __wbg_getExtension_101c7e41de3e4d90: ki,
            __wbg_getParameter_d39f59581389af1b: Mi,
            __wbg_getProgramInfoLog_d1ce570463a68779: Fi,
            __wbg_getProgramParameter_c8d1154fbb3c0890: Li,
            __wbg_getShaderInfoLog_5cee2add982c7165: zi,
            __wbg_getShaderParameter_3394e75dcb97f380: Vi,
            __wbg_getSupportedExtensions_2a7458ec45e82560: Ui,
            __wbg_getUniformLocation_788a34295dd6fabe: Ji,
            __wbg_framebufferTextureMultiviewOVR_28d492b9dc484220: yi,
            __wbg_drawBuffersWEBGL_c9b47f7f207125cf: Zr,
            __wbg_drawArraysInstancedANGLE_d58dbd2d38fdebaa: qr,
            __wbg_bindVertexArrayOES_5cad2205a17e8990: Qt,
            __wbg_getSupportedProfiles_90a4f330938d0241: Wi,
            __wbg_deleteFramebuffer_963cd69957209d37: br,
            __wbg_deleteProgram_132e191baa9fa84f: Cr,
            __wbg_deleteRenderbuffer_52bdbf5ab2cbe62a: Tr,
            __wbg_deleteShader_993edb4beb3c4d53: kr,
            __wbg_deleteTexture_bdc2202d7a50dcea: Mr,
            __wbg_depthFunc_74a8f8acf8973c86: Ir,
            __wbg_depthMask_a644a67deced3257: Rr,
            __wbg_depthRange_5e90d4d236280ff5: Br,
            __wbg_disable_1659d1b7d50c31e7: Wr,
            __wbg_disableVertexAttribArray_c7915eb0de6dd8f1: Ur,
            __wbg_drawArrays_b0c59a6e158122f2: Xr,
            __wbg_enable_28bbeed576131d1f: ii,
            __wbg_enableVertexAttribArray_7470ba2dcf2606e3: ri,
            __wbg_flush_e03c08da6863b5ab: pi,
            __wbg_framebufferRenderbuffer_ba8bd5e008ee87eb: hi,
            __wbg_framebufferTexture2D_3c2abd606fc53f31: gi,
            __wbg_frontFace_29ef7151de8b5ed9: bi,
            __wbg_linkProgram_4e047fb3197a0348: la,
            __wbg_pixelStorei_c844cd0db4f1fde6: wa,
            __wbg_polygonOffset_4eb460adf41db6cd: Ta,
            __wbg_renderbufferStorage_0a8de92542893819: za,
            __wbg_scissor_105e756596bc35df: qa,
            __wbg_vertexAttribPointer_a8f0af57269c2067: tu,
            __wbg_viewport_affdf15c559df1e2: ru,
            __wbg_drawElementsInstancedANGLE_9b58c4013373b180: $r,
            __wbg_createVertexArrayOES_2fa3e59eebd5f674: fr,
            __wbg_shaderSource_c3469dc2221dd528: Ec,
            __wbg_stencilFuncSeparate_814300446c2969ef: Nc,
            __wbg_stencilMask_9a844dc58a89992f: Lc,
            __wbg_stencilMaskSeparate_49367b0b5883a8bd: Pc,
            __wbg_stencilOpSeparate_c77fcb47561d0aee: zc,
            __wbg_texParameteri_1fc451e0964fc91c: Kc,
            __wbg_uniform1f_62692c8fa8e7bf1e: ml,
            __wbg_uniform1i_7621f908f78177df: _l,
            __wbg_uniform4f_9ff60fc65b0ed726: kl,
            __wbg_useProgram_49495850b446fa56: Zl,
            __wbg_now_390768da5ee9e776: ya,
            __wbg_bufferSubData_bae930b21e9c1c48: gn,
            __wbg_navigator_99621db14b3f1099: ma,
            __wbg_texSubImage2D_d3cd09d0ffcb27be: nl,
            __wbg_clearBufferfv_2e0f1a0ea56de859: yn,
            __wbg_uniform2fv_948dab6a82b428ac: bl,
            __wbg_clearBufferiv_0360269bf6e34c54: bn,
            __wbg_get_b2053e9bfdf3ca8e: Yi,
            __wbg_deleteVertexArrayOES_7fa59c32cfdfa6fa: Nr,
            __wbg_vertexAttribDivisorANGLE_978337b09d11ed84: Ql,
            __wbg_bufferData_ce4f44d56e9ddab5: hn,
            __wbg_beginQuery_042a1f99e870066c: Rt,
            __wbg_set_width_49ac9b7d914afc85: Sc,
            __wbg_navigator_51379c10a84aeec9: pa,
            __wbg_document_179650d6cb13c263: Kr,
            __wbg_set_height_bbeef8f354041577: os,
            __wbg_bufferData_073a7c6abef7a55f: fn,
            __wbg_bindBufferRange_f5c29912db0476e9: Ht,
            __wbg_queryCounterEXT_b74a4567ddfeecf0: Oa,
            __wbg_getContext_fd298c901058eb31: Ei,
            __wbg_bindSampler_ce608f0de9d31acf: Yt,
            __wbg_getContext_7476e39fa008047e: Ci,
            __wbg_bufferSubData_ce9854d3d337e2cf: _n,
            __wbg_bindVertexArray_427eeac0c1764d8a: $t,
            __wbg_blitFramebuffer_a1215976f663b058: dn,
            __wbg_bufferData_3d4f29bdfb1fa46c: pn,
            __wbg_width_6d9315ecc7140ff6: au,
            __wbg_set_width_8e30d010cd66830d: Cc,
            __wbg_height_6eec812c213259a1: Qi,
            __wbg_bufferData_90ef588bac2be2f5: mn,
            __wbg_set_height_7d9d8f892e6964c6: as,
            __wbg_getContext_e79ddf6a9cb3cc76: Ti,
            __wbg_compressedTexSubImage2D_dd6dc580749eb5cf: Ln,
            __wbg_getContext_ca12bb65aab778a4: wi,
            __wbg_readPixels_c7861e25836bf57b: La,
            __wbg_clientWidth_6852617da948be39: An,
            __wbg_clientHeight_994541cde34d3ca0: On,
            __wbg_texImage2D_3813406af5bf54c8: Vc,
            __wbg_instanceof_HtmlCanvasElement_ed02ed9136056019: na,
            __wbg_instanceof_WebGl2RenderingContext_90225152e4e3c799: ra,
            __wbg_new_da52cf8fe3429cb2: _a,
            __wbg_queueMicrotask_0ab5b2d2393e99b9: ja,
            __wbg_resolve_2191a4dfe481c25b: Wa,
            __wbg_new_32b398fb48b6d94a: ga,
            __wbg_of_85f52f8b6491a7ca: ba,
            __wbg_then_6ec10ae38b3e92f7: pl,
            __wbg_queueMicrotask_6a09b7bc46549209: Ma,
            __wbg_is_7b9d0b289033c7de: oa,
            __wbg_then_4a0b9283a66c4a8a: fl,
            __wbg_set_8535240470bf2500: Qa,
            __wbg_static_accessor_GLOBAL_THIS_8d1badc68b5a74f4: kc,
            __wbg_static_accessor_SELF_146583524fe1469b: Ac,
            __wbg_static_accessor_GLOBAL_4ef717fb391d88b7: Oc,
            __wbg_static_accessor_WINDOW_f2829a2234d7819e: jc,
            __wbg_new_227d7c05414eb861: ha,
            __wbg_stack_3b0d974bbf31e44f: Dc,
            __wbg_error_a6fa202b58aa1cd3: ci,
            __wbg___wbindgen_number_get_394265ed1e1b84ee: At,
            __wbg___wbindgen_throw_344f42d3211c4765: Mt,
            __wbg___wbindgen_is_null_ea9085d691f535d3: Ot,
            __wbg___wbindgen_string_get_b0ca35b86a603356: jt,
            __wbg___wbindgen_boolean_get_fa956cfa2d1bd751: Tt,
            __wbg___wbindgen_is_function_1ff95bcc5517c252: Dt,
            __wbg___wbindgen_is_undefined_c05833b95a3cf397: kt,
            __wbg__wbg_cb_unref_fffb441def202758: Nt,
            __wbg___wbindgen_debug_string_c25d447a39f5578f: Et,
            __wbindgen_init_externref_table: yu,
            __wbindgen_cast_0000000000000001: su,
            __wbindgen_cast_0000000000000002: cu,
            __wbindgen_cast_0000000000000003: lu,
            __wbindgen_cast_0000000000000004: uu,
            __wbindgen_cast_0000000000000005: du,
            __wbindgen_cast_0000000000000006: fu,
            __wbindgen_cast_0000000000000007: pu,
            __wbindgen_cast_0000000000000008: mu,
            __wbindgen_cast_0000000000000009: hu,
            __wbindgen_cast_000000000000000a: gu,
            __wbindgen_cast_000000000000000b: _u,
            __wbindgen_cast_000000000000000c: vu
        }
    }, yt);
    _d(vd), zd();
    var Bd = (0, F.lazy)(()=>Me(()=>import(`./GameMasterPanel-BqPjJRGt.js`).then(async (m)=>{
                await m.__tla;
                return m;
            }).then((e)=>({
                    default: e.GameMasterPanel
                })), __vite__mapDeps([0,1,2,3,4,5])));
    function Vd() {
        let e = (0, F.useRef)(null), { isConnected: t, engineStatus: r, plannerModel: a, cpu: s, gpu: c, ram: d, tps: f, ctxUsed: p, ctxTotal: m, backgroundIntensity: h, isEditorFocused: g, activeFile: _, setActiveFile: y, isTerminalOpen: x, setTerminalOpen: w, activeTab: T, setActiveTab: ee, chatViewMode: E, setChatViewMode: D, isFileEditable: k, setFileEditable: A, setModelBuilderOpen: j, setBlastRadiusOpen: te, enabledFeatures: ne } = l(), ie = ne.includes(`game-master`) || !1;
        vt(), (0, F.useEffect)(()=>{
            let t = setTimeout(()=>{
                e.current && e.current.getSize().asPercentage < 10 && e.current.resize(_ ? `20` : `25`);
            }, 100);
            return ()=>clearTimeout(t);
        }, [
            _
        ]), (0, F.useEffect)(()=>{
            let e = (e)=>{
                (e.metaKey || e.ctrlKey) && e.key === `j` && (e.preventDefault(), w(!x));
            };
            return window.addEventListener(`keydown`, e), ()=>window.removeEventListener(`keydown`, e);
        }, [
            x,
            w
        ]);
        let ae = async ()=>{
            try {
                let e = await St(`vortex-canvas`);
                console.log(`🌪️ WASM Dashboard Online`), window.addEventListener(`resize`, ()=>{
                    let t = document.getElementById(`vortex-canvas`);
                    t && (t.width = window.innerWidth, t.height = window.innerHeight, e.resize(window.innerWidth, window.innerHeight));
                });
            } catch (e) {
                console.error(`❌ Failed to load WASM:`, e);
            }
        };
        return (0, F.useEffect)(()=>{
            ae();
        }, []), (0, I.jsxs)(`div`, {
            className: `h-screen w-screen overflow-hidden flex flex-col relative text-foreground`,
            children: [
                (0, I.jsx)(ct, {}),
                (0, I.jsx)(lt, {}),
                (0, I.jsx)(ht, {}),
                (0, I.jsx)(it, {}),
                (0, I.jsx)(`div`, {
                    className: `fixed inset-0 z-[-1] transition-all duration-700 pointer-events-none ${h === `subtle` ? `opacity-20` : h === `medium` ? `opacity-50` : `opacity-100`} ${g ? `blur-[8px] opacity-10 scale-105` : ``}`,
                    children: (0, I.jsx)(`canvas`, {
                        id: `vortex-canvas`,
                        className: `w-full h-full block`
                    })
                }),
                (0, I.jsxs)(`header`, {
                    className: `flex-none h-14 glass-panel border-b border-border/50 flex items-center justify-between px-6 z-10`,
                    children: [
                        (0, I.jsxs)(`div`, {
                            className: `flex items-center gap-4`,
                            children: [
                                (0, I.jsxs)(`div`, {
                                    className: `flex items-center gap-2.5`,
                                    children: [
                                        (0, I.jsx)(`span`, {
                                            className: `text-xl`,
                                            children: `🌪️`
                                        }),
                                        (0, I.jsxs)(`h1`, {
                                            className: `text-lg font-semibold tracking-widest`,
                                            children: [
                                                `TEMPEST`,
                                                ` `,
                                                (0, I.jsx)(`span`, {
                                                    className: `text-accent drop-shadow-[0_0_8px_rgba(0,242,255,0.4)]`,
                                                    children: `AI`
                                                })
                                            ]
                                        })
                                    ]
                                }),
                                (0, I.jsxs)(`div`, {
                                    className: `flex items-center gap-1.5 bg-white/5 border border-accent/40 rounded-lg px-3 py-1.5 text-xs font-mono shadow-[0_0_12px_rgba(0,242,255,0.1)] hover:border-accent transition-all group`,
                                    children: [
                                        (0, I.jsx)(M, {
                                            className: `w-3.5 h-3.5 text-accent animate-pulse`
                                        }),
                                        (0, I.jsxs)(`select`, {
                                            value: a === `--` ? `tempest-rust-expert:8b` : a,
                                            onChange: (e)=>u(`/switch ${e.target.value}`),
                                            className: `bg-transparent text-white outline-none cursor-pointer font-mono font-semibold appearance-none pr-4 hover:text-accent transition-colors`,
                                            title: `Click to switch active backend model`,
                                            children: [
                                                (0, I.jsx)(`option`, {
                                                    value: `tempest-rust-expert:8b`,
                                                    className: `bg-slate-900 text-white`,
                                                    children: `⚡ tempest-rust-expert:8b`
                                                }),
                                                (0, I.jsx)(`option`, {
                                                    value: `lfm2.5:8b`,
                                                    className: `bg-slate-900 text-white`,
                                                    children: `🤖 lfm2.5:8b (Default)`
                                                }),
                                                (0, I.jsx)(`option`, {
                                                    value: `qwen2.5-coder:14b`,
                                                    className: `bg-slate-900 text-white`,
                                                    children: `💻 qwen2.5-coder:14b`
                                                }),
                                                (0, I.jsx)(`option`, {
                                                    value: `llama3.1:8b`,
                                                    className: `bg-slate-900 text-white`,
                                                    children: `🦙 llama3.1:8b`
                                                }),
                                                (0, I.jsx)(`option`, {
                                                    value: `deepseek-r1:14b`,
                                                    className: `bg-slate-900 text-white`,
                                                    children: `🧠 deepseek-r1:14b`
                                                }),
                                                (0, I.jsx)(`option`, {
                                                    value: `mistral:7b`,
                                                    className: `bg-slate-900 text-white`,
                                                    children: `🌪️ mistral:7b`
                                                })
                                            ]
                                        }),
                                        (0, I.jsx)(de, {
                                            className: `w-3 h-3 text-muted-foreground group-hover:text-accent -ml-3 pointer-events-none transition-colors`
                                        })
                                    ]
                                })
                            ]
                        }),
                        (0, I.jsxs)(`div`, {
                            className: `flex items-center gap-6`,
                            children: [
                                (0, I.jsx)(`button`, {
                                    onClick: ()=>D(E === `classic` ? `timeline` : `classic`),
                                    className: `flex items-center gap-2 px-3 py-1.5 rounded-md border text-xs font-mono transition-all cursor-pointer bg-white/5 border-border text-muted-foreground hover:bg-white/10 hover:text-white`,
                                    children: E === `classic` ? `CLASSIC VIEW` : `TIMELINE VIEW`
                                }),
                                (0, I.jsxs)(`button`, {
                                    onClick: ()=>j(!0),
                                    className: `flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-xs font-mono transition-all cursor-pointer bg-white/5 border-border text-muted-foreground hover:bg-white/10 hover:text-white`,
                                    title: `Create Custom Ollama Model with LoRA & RAG`,
                                    children: [
                                        (0, I.jsx)(Ee, {
                                            size: 14,
                                            className: `text-accent`
                                        }),
                                        ` MODEL STUDIO`
                                    ]
                                }),
                                (0, I.jsxs)(`button`, {
                                    onClick: ()=>te(!0),
                                    className: `flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-xs font-mono transition-all cursor-pointer bg-white/5 border-border text-muted-foreground hover:bg-white/10 hover:text-white`,
                                    title: `AST Blast Radius Impact Analyzer`,
                                    children: [
                                        (0, I.jsx)(S, {
                                            size: 14,
                                            className: `text-amber-400`
                                        }),
                                        ` BLAST RADIUS`
                                    ]
                                }),
                                (0, I.jsxs)(`button`, {
                                    onClick: ()=>w(!x),
                                    className: `flex items-center gap-2 px-3 py-1.5 rounded-md border text-xs font-mono transition-all cursor-pointer ${x ? `bg-accent/15 border-accent text-accent shadow-[0_0_10px_rgba(0,242,255,0.15)]` : `bg-white/5 border-border text-muted-foreground hover:bg-white/10 hover:text-white`}`,
                                    children: [
                                        (0, I.jsx)(re, {
                                            size: 14
                                        }),
                                        ` TERMINAL`
                                    ]
                                }),
                                (0, I.jsxs)(`div`, {
                                    className: `flex gap-4 font-mono text-xs text-muted-foreground`,
                                    children: [
                                        (0, I.jsxs)(`span`, {
                                            className: `bg-white/5 px-3 py-1 rounded-md border-l-2 border-accent`,
                                            children: [
                                                `CPU: `,
                                                s.toFixed(1),
                                                `%`
                                            ]
                                        }),
                                        (0, I.jsxs)(`span`, {
                                            className: `bg-white/5 px-3 py-1 rounded-md border-l-2 border-accent`,
                                            children: [
                                                `GPU: `,
                                                c.toFixed(1),
                                                `%`
                                            ]
                                        }),
                                        (0, I.jsxs)(`span`, {
                                            className: `bg-white/5 px-3 py-1 rounded-md border-l-2 border-accent`,
                                            children: [
                                                `RAM: `,
                                                d
                                            ]
                                        })
                                    ]
                                })
                            ]
                        })
                    ]
                }),
                (0, I.jsxs)(`main`, {
                    className: `flex-1 min-h-0 relative z-10 flex p-4 pb-0`,
                    children: [
                        (0, I.jsxs)(i, {
                            orientation: `horizontal`,
                            className: `h-full w-full`,
                            id: `workspace-group`,
                            onLayout: ()=>Je(),
                            children: [
                                (0, I.jsxs)(n, {
                                    id: `sidebar-panel`,
                                    panelRef: e,
                                    defaultSize: _ ? `20` : `25`,
                                    minSize: `15`,
                                    maxSize: `35`,
                                    style: {
                                        minWidth: `240px`,
                                        maxWidth: `400px`
                                    },
                                    className: `glass-panel border border-border/50 rounded-xl overflow-hidden flex flex-col`,
                                    children: [
                                        (0, I.jsx)(`div`, {
                                            className: `flex border-b border-border/50 bg-black/20 p-1 gap-1`,
                                            children: [
                                                {
                                                    id: `files`,
                                                    label: `Explorer`,
                                                    icon: C
                                                },
                                                {
                                                    id: `agent`,
                                                    label: `Core`,
                                                    icon: P
                                                },
                                                {
                                                    id: `search`,
                                                    label: `Diagnostics`,
                                                    icon: O
                                                },
                                                {
                                                    id: `settings`,
                                                    label: `Tuning`,
                                                    icon: v
                                                },
                                                ...ie ? [
                                                    {
                                                        id: `gamemaster`,
                                                        label: `GM World`,
                                                        icon: b
                                                    }
                                                ] : []
                                            ].map((e)=>{
                                                let t = e.icon, n = T === e.id;
                                                return (0, I.jsxs)(`button`, {
                                                    onClick: ()=>{
                                                        Ke(), ee(e.id);
                                                    },
                                                    className: `flex-1 py-2 rounded-lg flex flex-col items-center gap-1 text-[10px] uppercase font-bold tracking-wider transition-all cursor-pointer ${n ? `bg-white/10 text-white border border-white/5 shadow-sm` : `text-muted-foreground hover:text-white hover:bg-white/5 border border-transparent`}`,
                                                    children: [
                                                        (0, I.jsx)(t, {
                                                            size: 14,
                                                            className: n ? `text-accent` : ``
                                                        }),
                                                        (0, I.jsx)(`span`, {
                                                            children: e.label
                                                        })
                                                    ]
                                                }, e.id);
                                            })
                                        }),
                                        (0, I.jsxs)(`div`, {
                                            className: `flex-1 p-4 overflow-y-auto min-h-0`,
                                            children: [
                                                T === `files` && (0, I.jsx)(Ye, {}),
                                                T === `agent` && (0, I.jsx)(tt, {}),
                                                T === `search` && (0, I.jsx)(at, {}),
                                                T === `settings` && (0, I.jsx)(st, {}),
                                                ie && T === `gamemaster` && (0, I.jsx)(F.Suspense, {
                                                    fallback: (0, I.jsx)(`div`, {
                                                        className: `text-xs text-muted-foreground p-4`,
                                                        children: `Loading Game Master...`
                                                    }),
                                                    children: (0, I.jsx)(Bd, {})
                                                })
                                            ]
                                        })
                                    ]
                                }),
                                (0, I.jsx)(o, {
                                    className: `w-1.5 hover:bg-accent/30 transition-all cursor-col-resize relative flex items-center justify-center bg-white/5 border-l border-r border-white/5 duration-150`,
                                    children: (0, I.jsx)(`div`, {
                                        className: `w-0.5 h-8 bg-muted-foreground/20 rounded-full`
                                    })
                                }),
                                (0, I.jsx)(n, {
                                    id: `chat-panel`,
                                    defaultSize: _ ? `40` : `75`,
                                    minSize: `30`,
                                    style: {
                                        minWidth: `320px`
                                    },
                                    className: `glass-panel border border-border/50 rounded-xl overflow-hidden flex flex-col`,
                                    children: E === `classic` ? (0, I.jsx)(Ze, {}) : (0, I.jsx)(pt, {})
                                }),
                                _ && (0, I.jsxs)(I.Fragment, {
                                    children: [
                                        (0, I.jsx)(o, {
                                            className: `w-1.5 hover:bg-accent/30 transition-all cursor-col-resize relative flex items-center justify-center bg-white/5 border-l border-r border-white/5 duration-150`,
                                            children: (0, I.jsx)(`div`, {
                                                className: `w-0.5 h-8 bg-muted-foreground/20 rounded-full`
                                            })
                                        }),
                                        (0, I.jsxs)(n, {
                                            id: `editor-panel`,
                                            defaultSize: `40`,
                                            minSize: `20`,
                                            style: {
                                                minWidth: `300px`
                                            },
                                            className: `glass-panel border border-border/50 rounded-xl overflow-visible relative flex flex-col`,
                                            children: [
                                                (0, I.jsxs)(`div`, {
                                                    className: `p-3 border-b border-border/50 flex justify-between items-center bg-black/20`,
                                                    children: [
                                                        (0, I.jsx)(`span`, {
                                                            className: `font-mono text-sm truncate pr-4`,
                                                            children: _.name
                                                        }),
                                                        (0, I.jsxs)(`div`, {
                                                            className: `flex items-center gap-2`,
                                                            children: [
                                                                (0, I.jsx)(`button`, {
                                                                    onClick: ()=>{
                                                                        k && window.sendNexus && _ && window.sendNexus(`WriteFile`, {
                                                                            path: _.name,
                                                                            content: _.content
                                                                        }), A(!k);
                                                                    },
                                                                    className: `text-xs font-semibold px-3 py-1 rounded transition-colors cursor-pointer ${k ? `bg-green-500/20 text-green-400 hover:bg-green-500/30` : `bg-white/10 hover:bg-white/20`}`,
                                                                    children: k ? `SAVE` : `EDIT`
                                                                }),
                                                                (0, I.jsx)(`button`, {
                                                                    onClick: ()=>y(null),
                                                                    className: `text-muted-foreground hover:text-white px-2 py-1 hover:bg-white/5 rounded transition-all cursor-pointer text-sm font-bold`,
                                                                    title: `Close File`,
                                                                    children: `✕`
                                                                })
                                                            ]
                                                        })
                                                    ]
                                                }),
                                                (0, I.jsx)(rt, {})
                                            ]
                                        })
                                    ]
                                })
                            ]
                        }, _ ? `workspace-3` : `workspace-2`),
                        (0, I.jsx)(gt, {}),
                        (0, I.jsx)(_t, {})
                    ]
                }),
                (0, I.jsxs)(`div`, {
                    className: `absolute bottom-4 left-1/2 -translate-x-1/2 w-[80%] h-64 glass-panel border border-border/50 rounded-t-xl z-30 transition-all duration-300 ${x ? `translate-y-0 opacity-100` : `translate-y-full opacity-0 pointer-events-none`}`,
                    children: [
                        (0, I.jsxs)(`div`, {
                            className: `flex items-center justify-between p-2 border-b border-border/50 bg-black/40`,
                            children: [
                                (0, I.jsx)(`span`, {
                                    className: `font-mono text-xs pl-2`,
                                    children: `🖥️ TERMINAL`
                                }),
                                (0, I.jsx)(`button`, {
                                    onClick: ()=>w(!1),
                                    className: `text-muted-foreground hover:text-white px-2`,
                                    children: `✕`
                                })
                            ]
                        }),
                        (0, I.jsx)(`div`, {
                            className: `h-[calc(100%-40px)] w-full`,
                            children: x && (0, I.jsx)(Le, {})
                        })
                    ]
                }),
                (0, I.jsxs)(`footer`, {
                    className: `flex-none h-10 glass-panel border-t border-border/50 flex items-center justify-between px-6 z-10 text-xs font-mono text-muted-foreground mt-4`,
                    children: [
                        (0, I.jsxs)(`div`, {
                            className: `flex items-center gap-3`,
                            children: [
                                (0, I.jsx)(`span`, {
                                    className: `w-2 h-2 rounded-full ${t ? `bg-green-500 shadow-[0_0_8px_#00ff88]` : `bg-red-500 shadow-[0_0_8px_#ff0000]`}`
                                }),
                                (0, I.jsxs)(`span`, {
                                    children: [
                                        `Engine: `,
                                        r
                                    ]
                                })
                            ]
                        }),
                        (0, I.jsxs)(`div`, {
                            className: `flex items-center gap-4`,
                            children: [
                                (0, I.jsxs)(`span`, {
                                    children: [
                                        `TPS: `,
                                        f
                                    ]
                                }),
                                (0, I.jsx)(`span`, {
                                    children: `│`
                                }),
                                (0, I.jsxs)(`span`, {
                                    children: [
                                        `CTX: `,
                                        p >= 1024 ? `${(p / 1024).toFixed(1)}k` : p,
                                        `/`,
                                        m >= 1024 ? `${(m / 1024).toFixed(0)}k` : m
                                    ]
                                })
                            ]
                        })
                    ]
                })
            ]
        });
    }
    Ie.createRoot(document.getElementById(`root`)).render((0, I.jsx)(F.StrictMode, {
        children: (0, I.jsx)(Vd, {})
    }));
});
