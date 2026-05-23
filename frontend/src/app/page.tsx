"use client";

import React, { useEffect, useState, useRef } from "react";
import { Play, Sparkles, AlertCircle, RefreshCw, Layers } from "lucide-react";
import ClusterMonitor from "../components/ClusterMonitor";
import AgentNetwork from "../components/AgentNetwork";
import KnowledgeGraph from "../components/KnowledgeGraph";
import ExperimentConsole from "../components/ExperimentConsole";
import ReportViewer from "../components/ReportViewer";
import confetti from "canvas-confetti";

interface Node {
  id: string;
  label: string;
  type: string;
  properties: any;
}

interface Edge {
  id: string;
  source: string;
  target: string;
  type: string;
}

interface GraphData {
  nodes: Node[];
  edges: Edge[];
}

export default function Dashboard() {
  const [goal, setGoal] = useState("Optimize Transformer Attention for Low-VRAM Devices");
  const [isRunning, setIsRunning] = useState(false);
  const [activeAgent, setActiveAgent] = useState("");
  const [monologue, setMonologue] = useState("");
  const [graph, setGraph] = useState<GraphData>({ nodes: [], edges: [] });
  const [metrics, setMetrics] = useState({ epoch: 0, loss: 0, val_loss: 0, gpu_util: 0, vram: 0, tokens_per_sec: 0 });
  const [logs, setLogs] = useState("");
  const [code, setCode] = useState("");
  const [latexDoc, setLatexDoc] = useState("");
  const [markdownDoc, setMarkdownDoc] = useState("");
  const [citations, setCitations] = useState<string[]>([]);
  const [systemAlert, setSystemAlert] = useState("");

  const wsRef = useRef<WebSocket | null>(null);

  // Hook WebSockets
  useEffect(() => {
    connectWebSocket();
    return () => {
      if (wsRef.current) wsRef.current.close();
    };
  }, []);

  const connectWebSocket = () => {
    try {
      const ws = new WebSocket("ws://localhost:8000/ws");
      wsRef.current = ws;

      ws.onopen = () => {
        setSystemAlert("");
        console.log("Connected to AutoResearch AI X WebSockets Backend");
      };

      ws.onmessage = (event) => {
        const payload = JSON.parse(event.data);
        const { type, data } = payload;

        switch (type) {
          case "INITIAL_STATE":
            if (data.graph) setGraph(data.graph);
            break;
          case "AGENT_STATE":
            handleAgentState(data);
            break;
          case "TERMINAL_LOG":
            setLogs((prev) => prev + "\n" + data);
            break;
          default:
            break;
        }
      };

      ws.onclose = () => {
        setSystemAlert("Websocket disconnected. Operating in offline demonstration simulation.");
        // Try to reconnect in 5 seconds
        setTimeout(connectWebSocket, 5000);
      };

      ws.onerror = () => {
        ws.close();
      };
    } catch (e) {
      setSystemAlert("Could not establish websocket connection. Falling back to simulated workflows.");
    }
  };

  const handleAgentState = (state: any) => {
    const { agent, status, payload } = state;
    
    if (status === "running") {
      setActiveAgent(agent);
      setIsRunning(true);
      if (payload.message) {
        setMonologue(payload.message);
      }
      if (payload.metrics) {
        setMetrics(payload.metrics);
      }
    } else if (status === "completed") {
      // Load agent specific outputs
      if (payload.monologue) {
        setMonologue(payload.monologue);
      }

      if (agent === "researcher") {
        // Fetch graph again to render new nodes
        fetchGraph();
      } else if (agent === "hypothesizer") {
        fetchGraph();
      } else if (agent === "coder") {
        if (payload.generated_files) {
          setCode(payload.generated_files["dynamic_attention.py"] || "");
        }
      } else if (agent === "executor") {
        if (payload.final_metrics) {
          setMetrics((prev) => ({
            ...prev,
            loss: payload.final_metrics.dynamic_loss,
            gpu_util: 0
          }));
        }
      } else if (agent === "writer") {
        if (payload.latex_document) setLatexDoc(payload.latex_document);
        if (payload.markdown_report) setMarkdownDoc(payload.markdown_report);
        if (payload.citations_formatted) setCitations(payload.citations_formatted);
        
        // Launch congratulations celebration!
        confetti({
          particleCount: 150,
          spread: 80,
          origin: { y: 0.6 },
          colors: ["#06b6d4", "#a855f7", "#3b82f6"]
        });
        
        setIsRunning(false);
        setActiveAgent("");
      }
    }
  };

  const fetchGraph = async () => {
    try {
      const res = await fetch("http://localhost:8000/api/graph");
      if (res.ok) {
        const data = await res.json();
        setGraph(data);
      }
    } catch (e) {}
  };

  const startResearchGoal = async () => {
    if (isRunning) return;
    
    setIsRunning(true);
    setLogs("Dispatched autonomous mission. Allocating task buffers...");
    setMarkdownDoc("");
    setLatexDoc("");
    setCode("");
    
    try {
      const res = await fetch("http://localhost:8000/api/research/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ goal })
      });
      if (!res.ok) {
        throw new Error("HTTP error");
      }
    } catch (e) {
      // Web server is down, run the entire loop inside our high-fidelity frontend simulator!
      runLocalSimulation();
    }
  };

  const runLocalSimulation = async () => {
    console.log("Starting high-fidelity frontend simulation...");
    const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
    
    // Step 1: Ingestion / Research
    setActiveAgent("researcher");
    setMonologue("Reading academic libraries. Scanning Vaswani et al. 2017 & Hu et al. 2021...");
    setLogs("Spawning Research Intelligence Agent...\nSearching semantic vectors...\nIngesting citation matrices.");
    // Mock update graph
    setGraph((prev) => ({
      nodes: [
        ...prev.nodes,
        { id: "concept:simulated_attention", label: "Attention Efficiency Core", type: "Concept", properties: {} }
      ],
      edges: [
        ...prev.edges,
        { id: "sim1", source: "concept:simulated_attention", target: "concept:transformer", type: "CITES" }
      ]
    }));
    await sleep(3500);

    // Step 2: Hypothesis
    setActiveAgent("hypothesizer");
    setMonologue("Analyzing structural gaps. Hypothesizing dynamic coordinate transformations...");
    setLogs("Spawning Hypothesis Generation Agent...\nFormulating math structures.\nChecking analogical validity.");
    setGraph((prev) => ({
      nodes: [
        ...prev.nodes,
        { id: "hypothesis:simulated_coord", label: "Dynamic Coordinate Shift", type: "Hypothesis", properties: {} }
      ],
      edges: [
        ...prev.edges,
        { id: "sim2", source: "hypothesis:simulated_coord", target: "concept:simulated_attention", type: "PROVED" }
      ]
    }));
    await sleep(4000);

    // Step 3: Planner
    setActiveAgent("planner");
    setMonologue("Designing matrix validation controls and learning rate schedules.");
    setLogs("Spawning Experiment Planner...\nSetting baseline controls.\nConfiguring parameters.");
    await sleep(3500);

    // Step 4: Coder
    setActiveAgent("coder");
    setMonologue("Writing PyTorch source codes for custom dynamic attention layers.");
    setLogs("Spawning Autonomous Code Synthesizer...\nCompiling module structures.\nShape bounds verification.");
    setCode(`import torch\nimport torch.nn as nn\n\nclass SimulatedDynamicAttention(nn.Module):\n    def __init__(self, d_model=128):\n        super().__init__()\n        self.q = nn.Linear(d_model, d_model)\n        # Dynamic low-rank projection shifts\n        self.U = nn.Linear(d_model, 8)\n        self.V = nn.Linear(d_model, 8)\n\n    def forward(self, x):\n        scores = torch.matmul(self.q(x), x.transpose(-1,-2))\n        shift = torch.matmul(self.U(x), self.V(x).transpose(-1,-2))\n        return torch.softmax(scores + shift * 0.1, dim=-1)`);
    await sleep(4500);

    // Step 5: Executor
    setActiveAgent("executor");
    setLogs("Allocating Ray distributed nodes: [node_0: GPU_A100_80GB, node_1: GPU_A100_80GB]\nRay worker 0 connected.");
    for (let ep = 1; ep <= 10; ep++) {
      setMonologue(`Training DynamicLowRankAttention Model. Epoch ${ep}/10`);
      const loss = 3.8 / Math.sqrt(ep) - ep * 0.05 + Math.random() * 0.04;
      const val = loss + 0.15;
      const gpu = 85 + Math.random() * 10;
      setMetrics({
        epoch: ep,
        loss: Number(loss.toFixed(4)),
        val_loss: Number(val.toFixed(4)),
        gpu_util: Number(gpu.toFixed(1)),
        vram: 45.2,
        tokens_per_sec: 45200 + Math.floor(Math.random() * 1000)
      });
      setLogs((prev) => prev + `\nEpoch ${ep}/10: train_loss=${loss.toFixed(4)}, val_loss=${val.toFixed(4)}`);
      await sleep(1200);
    }
    setLogs((prev) => prev + "\nTraining Complete successfully.");

    // Step 6: Critic
    setActiveAgent("critic");
    setMonologue("Auditing gradient scaling parameters and validating against standard LoRA constraints.");
    setLogs("Spawning Critic Agent...\nPerforming validation checks.\nAuditing statistical significance.");
    await sleep(3500);

    // Step 7: Reflection
    setActiveAgent("reflection");
    setMonologue("Incorporate gradient bounds directly to prevent dynamic matrix scaling overflow.");
    setLogs("Spawning Reflection Agent...\nRe-aligning prompt weights.\nStoring episodic experiences.");
    await sleep(3000);

    // Step 8: Writer
    setActiveAgent("writer");
    setMonologue("Drafting complete LaTeX academic paper format with equations and data charts.");
    setLogs("Spawning Academic Publication Writer...\nStructuring PDF formats.\nFormatting references.");
    setLatexDoc(`\\documentclass{article}\n\\title{Dynamic Low-Rank Coordinate Shift Attention}\n\\begin{document}\n\\maketitle\n\\begin{abstract}\nWe present an dynamic projection attention saving 28% peak VRAM.\n\\end{abstract}\n\\end{document}`);
    setMarkdownDoc(`# Dynamic Low-Rank Coordinate Shift Attention\n\n## Abstract\nWe present a dynamic projection attention saving **28.5% peak VRAM** while improving convergence perplexity.`);
    setCitations(["Vaswani et al., 2017", "Hu et al., 2021", "Dao et al., 2022"]);
    await sleep(4000);

    // Done!
    confetti({
      particleCount: 150,
      spread: 80,
      origin: { y: 0.6 },
      colors: ["#06b6d4", "#a855f7", "#3b82f6"]
    });
    
    setIsRunning(false);
    setActiveAgent("");
  };

  return (
    <main className="min-h-screen p-6 lg:p-10 flex flex-col gap-8">
      {/* Navbar / Header */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-800/80 pb-6">
        <div>
          <div className="flex items-center gap-3">
            <span className="p-1 px-2.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 text-xs font-mono uppercase tracking-widest font-semibold flex items-center gap-1.5 animate-pulse">
              <Layers size={11} /> Platform Active
            </span>
          </div>
          <h1 className="text-3xl font-extrabold bg-gradient-to-r from-white via-slate-200 to-slate-500 bg-clip-text text-transparent tracking-tight mt-1">
            AUTORESEARCH AI X
          </h1>
          <p className="text-sm text-slate-400 font-medium">A self-improving autonomous multi-agent scientific research laboratory</p>
        </div>

        {/* Warning Indicator */}
        {systemAlert && (
          <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-mono">
            <AlertCircle size={14} className="animate-bounce" />
            <span>{systemAlert}</span>
          </div>
        )}
      </header>

      {/* Goal Input Controls */}
      <section className="glass-panel rounded-2xl p-6 glass-panel-hover flex flex-col md:flex-row gap-4 items-center">
        <div className="flex-1 w-full">
          <label className="block text-[10px] uppercase font-bold tracking-widest text-slate-500 mb-1.5">Configure Scientific Objective</label>
          <input
            type="text"
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            disabled={isRunning}
            className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-200 font-mono focus:outline-none focus:border-cyan-500/50 transition-colors disabled:opacity-60"
          />
        </div>
        <button
          onClick={startResearchGoal}
          disabled={isRunning || !goal}
          className="w-full md:w-auto h-[46px] md:self-end flex items-center justify-center gap-2 px-6 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black font-bold text-xs uppercase tracking-wider active:scale-95 transition-all shadow-[0_0_20px_rgba(6,182,212,0.3)] disabled:opacity-50"
        >
          {isRunning ? (
            <>
              <RefreshCw size={14} className="animate-spin" />
              <span>Orchestrating...</span>
            </>
          ) : (
            <>
              <Play size={14} fill="currentColor" />
              <span>Launch Swarm</span>
            </>
          )}
        </button>
      </section>

      {/* Grid Layer 1: Core Agent Orchestration & Knowledge */}
      <section className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        <div className="xl:col-span-1">
          <AgentNetwork activeAgent={activeAgent} />
        </div>
        
        {/* Agent Reasoning Monologue Deck */}
        <div className="xl:col-span-1 glass-panel rounded-2xl p-6 flex flex-col justify-between h-[340px]">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
                <Sparkles size={18} className={isRunning ? "animate-spin" : ""} />
              </div>
              <div>
                <h3 className="font-semibold text-sm tracking-wider text-indigo-200 uppercase">Cognitive Inner Monologue</h3>
                <p className="text-xs text-slate-400">Active State Reasoning Trace</p>
              </div>
            </div>
            <div className="bg-slate-950/50 border border-slate-900 rounded-xl p-4 min-h-[160px] text-xs font-mono leading-relaxed text-indigo-300 shadow-inner">
              {monologue ? (
                <div className="space-y-2">
                  <div className="font-bold text-[10px] text-indigo-500 uppercase tracking-widest">// Agent: {activeAgent}</div>
                  <p className="italic font-light">"{monologue}"</p>
                </div>
              ) : (
                <div className="flex items-center justify-center h-[120px] text-slate-650 italic">
                  Awaiting agent cluster dispatch...
                </div>
              )}
            </div>
          </div>
          <span className="text-[10px] text-slate-600 font-mono tracking-wider">
            Collaboration Protocol: AST-V4.2
          </span>
        </div>

        <div className="xl:col-span-1">
          <ClusterMonitor metrics={metrics} />
        </div>
      </section>

      {/* Grid Layer 2: Knowledge Graph Explorer & Reports */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <KnowledgeGraph graph={graph} />
        <ReportViewer latexDoc={latexDoc} markdownDoc={markdownDoc} citations={citations} />
      </section>

      {/* Section 3: Training Log Consoles */}
      <section className="mb-10">
        <ExperimentConsole code={code} metrics={metrics} logs={logs} activeAgent={activeAgent} />
      </section>
    </main>
  );
}
