"use client";

import React, { useEffect, useRef, useState } from "react";
import { Network } from "lucide-react";

interface Node {
  id: string;
  label: string;
  type: string;
  properties: any;
  x?: number;
  y?: number;
  vx?: number;
  vy?: number;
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

export default function KnowledgeGraph({ graph }: { graph: GraphData }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hoveredNode, setHoveredNode] = useState<Node | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = canvas.offsetWidth;
    let height = canvas.offsetHeight;
    
    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    // Deep copy nodes for simulation
    let nodes: Node[] = graph.nodes.map((n) => ({
      ...n,
      x: n.x ?? width / 2 + (Math.random() - 0.5) * 150,
      y: n.y ?? height / 2 + (Math.random() - 0.5) * 150,
      vx: 0,
      vy: 0
    }));

    let animationFrameId: number;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Simple Force-Directed Physics Simulation Step
      // 1. Repulsion force between all node pairs
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const n1 = nodes[i];
          const n2 = nodes[j];
          if (n1.x === undefined || n1.y === undefined || n2.x === undefined || n2.y === undefined) continue;

          const dx = n2.x - n1.x;
          const dy = n2.y - n1.y;
          const dist = Math.hypot(dx, dy) || 1;
          
          // Repulsion radius threshold
          if (dist < 180) {
            const force = (180 - dist) * 0.015;
            const fx = (dx / dist) * force;
            const fy = (dy / dist) * force;
            
            n1.vx = (n1.vx ?? 0) - fx;
            n1.vy = (n1.vy ?? 0) - fy;
            n2.vx = (n2.vx ?? 0) + fx;
            n2.vy = (n2.vy ?? 0) + fy;
          }
        }
      }

      // 2. Attraction force along edges
      graph.edges.forEach((edge) => {
        const sourceNode = nodes.find((n) => n.id === edge.source);
        const targetNode = nodes.find((n) => n.id === edge.target);
        
        if (sourceNode && targetNode && sourceNode.x !== undefined && sourceNode.y !== undefined && targetNode.x !== undefined && targetNode.y !== undefined) {
          const dx = targetNode.x - sourceNode.x;
          const dy = targetNode.y - sourceNode.y;
          const dist = Math.hypot(dx, dy) || 1;
          
          // Pull together towards rest length
          const restLength = 110;
          const k = 0.005; // Spring constant
          const force = (dist - restLength) * k;
          const fx = (dx / dist) * force;
          const fy = (dy / dist) * force;
          
          sourceNode.vx = (sourceNode.vx ?? 0) + fx;
          sourceNode.vy = (sourceNode.vy ?? 0) + fy;
          targetNode.vx = (targetNode.vx ?? 0) - fx;
          targetNode.vy = (targetNode.vy ?? 0) - fy;
        }
      });

      // 3. Gravity pulling towards center & update positions
      const cx = width / 2;
      const cy = height / 2;
      nodes.forEach((node) => {
        if (node.x === undefined || node.y === undefined) return;
        const dx = cx - node.x;
        const dy = cy - node.y;
        
        node.vx = (node.vx ?? 0) + dx * 0.001;
        node.vy = (node.vy ?? 0) + dy * 0.001;
        
        // Dampen velocity (friction)
        node.vx *= 0.88;
        node.vy *= 0.88;
        
        node.x += node.vx;
        node.y += node.vy;

        // Contain in viewport
        node.x = Math.max(20, Math.min(width - 20, node.x));
        node.y = Math.max(20, Math.min(height - 20, node.y));
      });

      // Draw edges
      ctx.lineWidth = 1.2;
      graph.edges.forEach((edge) => {
        const sourceNode = nodes.find((n) => n.id === edge.source);
        const targetNode = nodes.find((n) => n.id === edge.target);
        if (sourceNode?.x && sourceNode?.y && targetNode?.x && targetNode?.y) {
          ctx.beginPath();
          ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
          ctx.moveTo(sourceNode.x, sourceNode.y);
          ctx.lineTo(targetNode.x, targetNode.y);
          ctx.stroke();
        }
      });

      // Draw nodes
      nodes.forEach((node) => {
        if (!node.x || !node.y) return;
        
        let color = "#06b6d4"; // Concept
        if (node.type === "Paper") color = "#3b82f6";
        if (node.type === "Hypothesis") color = "#a855f7";

        // Circle outer ring
        ctx.beginPath();
        ctx.arc(node.x, node.y, 8, 0, 2 * Math.PI);
        ctx.fillStyle = color;
        ctx.fill();

        // Glowing border for nodes
        ctx.beginPath();
        ctx.arc(node.x, node.y, 12, 0, 2 * Math.PI);
        ctx.strokeStyle = `${color}40`;
        ctx.stroke();

        // Node label
        ctx.font = "600 10px Inter";
        ctx.fillStyle = "#ffffff";
        ctx.textAlign = "center";
        ctx.fillText(node.label, node.x, node.y - 16);
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    // Mouse hover checks
    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;
      
      let foundNode = null;
      for (const node of nodes) {
        if (node.x && node.y) {
          if (Math.hypot(node.x - mouseX, node.y - mouseY) < 16) {
            foundNode = node;
            break;
          }
        }
      }
      setHoveredNode(foundNode);
    };

    canvas.addEventListener("mousemove", handleMouseMove);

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
      canvas.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("resize", handleResize);
    };
  }, [graph]);

  return (
    <div className="glass-panel rounded-2xl p-6 glass-panel-hover flex flex-col h-[400px] relative overflow-hidden">
      <div className="flex items-center justify-between mb-4 z-10">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
            <Network size={18} />
          </div>
          <div>
            <h3 className="font-semibold text-sm tracking-wider text-emerald-200 uppercase">Scientific Knowledge Graph</h3>
            <p className="text-xs text-slate-400">Force-Directed Node relationships</p>
          </div>
        </div>
        {/* Node Legends */}
        <div className="flex gap-4 text-[10px] uppercase font-semibold text-slate-400">
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-cyan-500"></span> Concept</span>
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-blue-500"></span> Paper</span>
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-purple-500"></span> Hypothesis</span>
        </div>
      </div>

      <div className="flex-1 w-full relative">
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full cursor-crosshair" />
        
        {/* Node Hover Inspector */}
        {hoveredNode && (
          <div className="absolute bottom-4 left-4 right-4 bg-slate-950/90 border border-slate-800/80 rounded-xl p-3.5 backdrop-blur-md shadow-2xl transition-all duration-300">
            <h4 className="font-semibold text-xs text-cyan-300 tracking-wide uppercase mb-1">{hoveredNode.label}</h4>
            <p className="text-[11px] text-slate-400 leading-relaxed font-mono">
              Type: {hoveredNode.type} | Info: {JSON.stringify(hoveredNode.properties)}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
