"use client";

import React from "react";
import { Terminal, Code, Cpu } from "lucide-react";

interface Metrics {
  epoch: number;
  loss: number;
  val_loss: number;
  gpu_util: number;
  vram: number;
  tokens_per_sec?: number;
}

export default function ExperimentConsole({
  code,
  metrics,
  logs,
  activeAgent
}: {
  code?: string;
  metrics: Metrics;
  logs: string;
  activeAgent: string;
}) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-full">
      {/* Panel 1: Live Logs & Telemetry */}
      <div className="glass-panel rounded-2xl p-6 glass-panel-hover flex flex-col justify-between h-[420px]">
        <div>
          <div className="flex items-center gap-3 mb-5">
            <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400">
              <Terminal size={18} />
            </div>
            <div>
              <h3 className="font-semibold text-sm tracking-wider text-rose-200 uppercase">Live Training Console</h3>
              <p className="text-xs text-slate-400">Execution Sandbox Logs</p>
            </div>
          </div>

          {/* ASCII Log View */}
          <div className="bg-slate-950 border border-slate-900 rounded-xl p-4 font-mono text-[11px] text-emerald-400 overflow-y-auto h-[220px] leading-relaxed shadow-inner">
            <div className="text-slate-500 mb-2">// Platform Sandboxed Terminal Standard Output</div>
            <pre className="whitespace-pre-wrap">{logs || "Initializing runtime sandbox... Awaiting job command dispatch."}</pre>
            
            {activeAgent === "executor" && (
              <div className="flex items-center gap-2 mt-2 text-cyan-400 animate-pulse">
                <span>[system]</span>
                <span className="w-1.5 h-3.5 bg-cyan-400 animate-ping"></span>
                <span>Active epoch training execution ongoing...</span>
              </div>
            )}
          </div>
        </div>

        {/* Telemetry Footer */}
        <div className="border-t border-slate-800/80 pt-4 flex justify-between items-center text-xs">
          <div className="flex gap-6">
            <div>
              <span className="block text-[10px] uppercase text-slate-500 font-semibold mb-0.5">Current Epoch</span>
              <span className="font-mono text-slate-200 font-bold">{metrics.epoch > 0 ? `${metrics.epoch}/10` : "Idle"}</span>
            </div>
            <div>
              <span className="block text-[10px] uppercase text-slate-500 font-semibold mb-0.5">Train Loss</span>
              <span className="font-mono text-emerald-400 font-bold">{metrics.loss > 0 ? metrics.loss.toFixed(4) : "0.0000"}</span>
            </div>
            <div>
              <span className="block text-[10px] uppercase text-slate-500 font-semibold mb-0.5">Val Loss</span>
              <span className="font-mono text-cyan-400 font-bold">{metrics.val_loss > 0 ? metrics.val_loss.toFixed(4) : "0.0000"}</span>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded bg-slate-900 border border-slate-800 text-[10px] text-slate-400 font-semibold uppercase">
            STATUS: {activeAgent === "executor" ? "RUNNING" : "AWAITING"}
          </span>
        </div>
      </div>

      {/* Panel 2: Synthesized ML Code */}
      <div className="glass-panel rounded-2xl p-6 glass-panel-hover flex flex-col h-[420px]">
        <div className="flex items-center gap-3 mb-5">
          <div className="p-2.5 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
            <Code size={18} />
          </div>
          <div>
            <h3 className="font-semibold text-sm tracking-wider text-cyan-200 uppercase">Synthesized ML Model</h3>
            <p className="text-xs text-slate-400">PyTorch Module Compilation</p>
          </div>
        </div>

        {/* Code Editor View */}
        <div className="flex-1 bg-slate-950/60 border border-slate-900 rounded-xl p-4 font-mono text-[11px] text-slate-300 overflow-y-auto leading-relaxed shadow-inner">
          <pre className="whitespace-pre">{code || `# Autonomous Coding Agent awaits planner configurations...
# When triggered, complete PyTorch implementation code compiles here.`}</pre>
        </div>
      </div>
    </div>
  );
}
