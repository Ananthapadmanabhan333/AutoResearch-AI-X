"use client";

import React, { useEffect, useState } from "react";
import { Server, Cpu, Database, Network } from "lucide-react";

interface Metrics {
  gpu_util: number;
  vram: number;
  tokens_per_sec?: number;
}

export default function ClusterMonitor({ metrics }: { metrics: Metrics }) {
  const [cpuUsage, setCpuUsage] = useState(24.5);
  const [activeTasks, setActiveTasks] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      // Small fluctuate to make dashboard look dynamic
      setCpuUsage((prev) => {
        const delta = Math.random() * 8 - 4;
        return Math.max(12, Math.min(94, prev + delta));
      });
      setActiveTasks((prev) => {
        if (metrics.gpu_util > 0) {
          return Math.floor(Math.random() * 3 + 4);
        }
        return 0;
      });
    }, 1500);

    return () => clearInterval(interval);
  }, [metrics]);

  return (
    <div className="glass-panel rounded-2xl p-6 glass-panel-hover flex flex-col h-full justify-between">
      <div>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-purple-500/10 border border-purple-500/20 text-purple-400">
              <Server size={18} />
            </div>
            <div>
              <h3 className="font-semibold text-sm tracking-wider text-purple-200 uppercase">Cluster Infrastructure</h3>
              <p className="text-xs text-slate-400">Ray Engine & K8s Telemetry</p>
            </div>
          </div>
          <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-semibold ${metrics.gpu_util > 0 ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-slate-500/10 text-slate-400 border border-slate-500/20"}`}>
            {metrics.gpu_util > 0 ? "Active Load" : "Standby"}
          </span>
        </div>

        {/* System Grid */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          {/* Card 1: GPU */}
          <div className="bg-slate-950/40 border border-slate-800/60 rounded-xl p-3.5">
            <div className="flex justify-between items-center text-xs text-slate-400 mb-2">
              <span className="flex items-center gap-1.5"><Cpu size={12} className="text-cyan-400" /> GPU A100_80G</span>
              <span className="font-mono text-cyan-300 font-semibold">{metrics.gpu_util > 0 ? `${metrics.gpu_util}%` : "0%"}</span>
            </div>
            <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-gradient-to-r from-cyan-500 to-blue-500 h-1.5 rounded-full transition-all duration-700"
                style={{ width: `${metrics.gpu_util > 0 ? metrics.gpu_util : 0}%` }}
              ></div>
            </div>
          </div>

          {/* Card 2: VRAM */}
          <div className="bg-slate-950/40 border border-slate-800/60 rounded-xl p-3.5">
            <div className="flex justify-between items-center text-xs text-slate-400 mb-2">
              <span className="flex items-center gap-1.5"><Database size={12} className="text-fuchsia-400" /> VRAM Util</span>
              <span className="font-mono text-fuchsia-300 font-semibold">{metrics.gpu_util > 0 ? `${metrics.vram} GB` : "0 GB"}</span>
            </div>
            <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-gradient-to-r from-fuchsia-500 to-pink-500 h-1.5 rounded-full transition-all duration-700"
                style={{ width: `${metrics.gpu_util > 0 ? (metrics.vram / 80) * 100 : 0}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Progress List */}
        <div className="space-y-3.5">
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-400">Total CPU Allocation (128 Cores)</span>
              <span className="font-mono text-slate-300">{cpuUsage.toFixed(1)}%</span>
            </div>
            <div className="w-full bg-slate-900 h-1 rounded-full overflow-hidden">
              <div className="bg-slate-500 h-1 rounded-full transition-all duration-1000" style={{ width: `${cpuUsage}%` }}></div>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs pt-1">
            <span className="text-slate-400">Active Ray Task Queue</span>
            <span className="font-mono text-slate-300 flex items-center gap-1.5">
              <Network size={12} className={metrics.gpu_util > 0 ? "animate-spin text-cyan-400" : "text-slate-500"} />
              {activeTasks} processes
            </span>
          </div>

          <div className="flex items-center justify-between text-xs pt-1">
            <span className="text-slate-400">Throughput Velocity</span>
            <span className="font-mono text-slate-300 font-semibold">
              {metrics.gpu_util > 0 ? `${metrics.tokens_per_sec?.toLocaleString() || "45,210"} tok/s` : "0 tok/s"}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-6 border-t border-slate-800/60 pt-4 flex items-center justify-between text-[11px] text-slate-500">
        <span>Node: cluster-us-east-1a</span>
        <span>Driver: CUDA 12.4</span>
      </div>
    </div>
  );
}
