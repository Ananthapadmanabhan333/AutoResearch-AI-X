"use client";

import React, { useEffect, useRef } from "react";
import { Cpu } from "lucide-react";

interface Agent {
  name: string;
  label: string;
  role: string;
  color: string;
  x?: number;
  y?: number;
}

const AGENTS: Agent[] = [
  { name: "researcher", label: "Research Intel", role: "Lit Scanning", color: "#06b6d4" },
  { name: "hypothesizer", label: "Hypothesis Gen", role: "Gap Discovery", color: "#3b82f6" },
  { name: "planner", label: "Exp Planner", role: "Pipeline Structuring", color: "#8b5cf6" },
  { name: "coder", label: "Auto Coder", role: "PyTorch Compiler", color: "#ec4899" },
  { name: "executor", label: "Executor", role: "Sandbox execution", color: "#f43f5e" },
  { name: "critic", label: "Critic Auditor", role: "Methodology critique", color: "#eab308" },
  { name: "reflection", label: "Self Reflection", role: "Prompt refinement", color: "#10b981" },
  { name: "writer", label: "Sci Writer", role: "LaTeX Publication", color: "#6366f1" }
];

export default function AgentNetwork({ activeAgent }: { activeAgent: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = canvas.offsetWidth;
    let height = canvas.offsetHeight;
    
    // Adjust for high DPI
    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    // Calculate layout coordinates along a beautiful ellipsis orbit
    const cx = width / 2;
    const cy = height / 2;
    const rx = width * 0.38;
    const ry = height * 0.35;

    AGENTS.forEach((agent, i) => {
      const angle = (i * 2 * Math.PI) / AGENTS.length - Math.PI / 2;
      agent.x = cx + rx * Math.cos(angle);
      agent.y = cy + ry * Math.sin(angle);
    });

    let pulseTime = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      pulseTime += 0.05;

      // Draw mesh connection wires
      ctx.lineWidth = 1;
      for (let i = 0; i < AGENTS.length; i++) {
        const source = AGENTS[i];
        const target = AGENTS[(i + 1) % AGENTS.length];
        if (source.x && source.y && target.x && target.y) {
          const gradient = ctx.createLinearGradient(source.x, source.y, target.x, target.y);
          const isWireActive = source.name === activeAgent || target.name === activeAgent;
          
          gradient.addColorStop(0, isWireActive ? "rgba(6, 182, 212, 0.4)" : "rgba(255, 255, 255, 0.04)");
          gradient.addColorStop(1, isWireActive ? "rgba(168, 85, 247, 0.4)" : "rgba(255, 255, 255, 0.04)");
          
          ctx.beginPath();
          ctx.strokeStyle = gradient;
          ctx.moveTo(source.x, source.y);
          ctx.lineTo(target.x, target.y);
          ctx.stroke();

          // If wire is active, draw a flowing data packet dot
          if (isWireActive) {
            const flowOffset = (pulseTime % 1);
            const dx = target.x - source.x;
            const dy = target.y - source.y;
            const px = source.x + dx * flowOffset;
            const py = source.y + dy * flowOffset;

            ctx.beginPath();
            ctx.fillStyle = "#22d3ee";
            ctx.arc(px, py, 3.5, 0, 2 * Math.PI);
            ctx.shadowBlur = 8;
            ctx.shadowColor = "#22d3ee";
            ctx.fill();
            ctx.shadowBlur = 0;
          }
        }
      }

      // Draw nodes
      AGENTS.forEach((agent) => {
        if (!agent.x || !agent.y) return;
        const isActive = agent.name === activeAgent;
        const radius = isActive ? 22 : 16;
        
        // Node outer ring glow
        if (isActive) {
          ctx.beginPath();
          ctx.arc(agent.x, agent.y, radius + 8 + Math.sin(pulseTime) * 3, 0, 2 * Math.PI);
          ctx.fillStyle = `${agent.color}15`;
          ctx.strokeStyle = `${agent.color}40`;
          ctx.lineWidth = 1.5;
          ctx.fill();
          ctx.stroke();
        }

        // Inner solid circle
        ctx.beginPath();
        ctx.arc(agent.x, agent.y, radius, 0, 2 * Math.PI);
        ctx.fillStyle = isActive ? agent.color : "rgba(13, 18, 35, 0.9)";
        ctx.strokeStyle = isActive ? "#ffffff" : "rgba(255, 255, 255, 0.12)";
        ctx.lineWidth = isActive ? 2 : 1.2;
        ctx.fill();
        ctx.stroke();

        // Node labels
        ctx.font = isActive ? "bold 11px Inter" : "500 10px Inter";
        ctx.fillStyle = isActive ? "#ffffff" : "rgba(255, 255, 255, 0.75)";
        ctx.textAlign = "center";
        ctx.fillText(agent.label, agent.x, agent.y + radius + 15);
        
        ctx.font = "9px Inter";
        ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
        ctx.fillText(agent.role, agent.x, agent.y + radius + 26);
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.offsetWidth;
      height = canvas.offsetHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.scale(dpr, dpr);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
    };
  }, [activeAgent]);

  return (
    <div className="glass-panel rounded-2xl p-6 glass-panel-hover flex flex-col h-[340px] relative overflow-hidden">
      <div className="flex items-center gap-3 mb-4 z-10">
        <div className="p-2.5 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
          <Cpu size={18} className={activeAgent ? "animate-pulse" : ""} />
        </div>
        <div>
          <h3 className="font-semibold text-sm tracking-wider text-cyan-200 uppercase">Agent Orchestration Mesh</h3>
          <p className="text-xs text-slate-400">Autonomous Collaborative States</p>
        </div>
      </div>
      <div className="flex-1 w-full relative">
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
      </div>
    </div>
  );
}
