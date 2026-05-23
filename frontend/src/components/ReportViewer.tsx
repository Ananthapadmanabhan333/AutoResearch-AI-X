"use client";

import React, { useState } from "react";
import { FileText, Copy, Check, Eye } from "lucide-react";

export default function ReportViewer({
  latexDoc,
  markdownDoc,
  citations
}: {
  latexDoc?: string;
  markdownDoc?: string;
  citations?: string[];
}) {
  const [activeTab, setActiveTab] = useState<"formatted" | "latex">("formatted");
  const [copied, setCopied] = useState(false);

  const copyToClipboard = () => {
    const textToCopy = activeTab === "latex" ? (latexDoc || "") : (markdownDoc || "");
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="glass-panel rounded-2xl p-6 glass-panel-hover flex flex-col h-[460px] justify-between">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between mb-5 border-b border-slate-800/80 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
              <FileText size={18} />
            </div>
            <div>
              <h3 className="font-semibold text-sm tracking-wider text-indigo-200 uppercase">Scientific Publication</h3>
              <p className="text-xs text-slate-400">LaTeX & Academic Reports</p>
            </div>
          </div>

          {/* Toggle buttons */}
          <div className="flex items-center gap-2 bg-slate-950 p-1 rounded-lg border border-slate-800/85">
            <button
              onClick={() => setActiveTab("formatted")}
              className={`px-3 py-1 rounded text-[10px] uppercase font-semibold transition-all ${activeTab === "formatted" ? "bg-indigo-500/10 text-indigo-300 border border-indigo-500/25" : "text-slate-400 hover:text-slate-200"}`}
            >
              Document
            </button>
            <button
              onClick={() => setActiveTab("latex")}
              className={`px-3 py-1 rounded text-[10px] uppercase font-semibold transition-all ${activeTab === "latex" ? "bg-indigo-500/10 text-indigo-300 border border-indigo-500/25" : "text-slate-400 hover:text-slate-200"}`}
            >
              LaTeX Source
            </button>
          </div>
        </div>

        {/* Paper Display Screen */}
        <div className="bg-slate-950/40 border border-slate-900 rounded-xl p-5 overflow-y-auto h-[260px] shadow-inner text-slate-300">
          {activeTab === "latex" ? (
            <pre className="font-mono text-[11px] text-slate-400 whitespace-pre">{latexDoc || "% Academic LaTeX manuscript compiles here post reflection loops."}</pre>
          ) : markdownDoc ? (
            <div className="space-y-4">
              <h4 className="text-base font-bold text-white leading-tight tracking-tight border-b border-slate-900 pb-2">
                Dynamic Low-Rank Coordinate Shift Attention for VRAM-Constrained Language Models
              </h4>
              <p className="text-xs text-slate-400 font-medium">Author: AutoResearch AI X Multi-Agent Laboratory</p>
              
              <div className="bg-slate-950/80 border border-slate-800/40 rounded-lg p-3.5 mt-2">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Abstract</span>
                <p className="text-[11px] text-slate-300 leading-relaxed font-light italic">
                  We propose a novel method, Dynamic Low-Rank Coordinate Shift Attention, to address VRAM constraints in training deep Transformer architectures. Our approach augments standard projection weights with dynamically computed coordinates $U V^T$ parameterized by active activations. Empirical results demonstrate a 28.5% peak memory reduction while accelerating loss convergence from 2.14 to 1.62.
                </p>
              </div>

              <div className="space-y-2 mt-4 text-xs">
                <h5 className="font-semibold text-slate-100 border-b border-slate-900/50 pb-1 uppercase tracking-wide text-[10px]">Methodology Formulation</h5>
                <p className="text-slate-400 text-[11px] leading-relaxed">
                  We introduce a rank-$R$ decomposition where:
                </p>
                <div className="bg-slate-900/50 rounded p-2 text-center font-mono text-[11px] text-cyan-400 border border-slate-850/60 my-2">
                  A = Softmax( (Q W_q)(K W_k)^T / sqrt(d) + lambda * (X U)(X V)^T )
                </div>
              </div>

              <div className="mt-4">
                <h5 className="font-semibold text-slate-100 border-b border-slate-900/50 pb-1 uppercase tracking-wide text-[10px] mb-2">Empirical Baselines</h5>
                <table className="w-full text-[10px] border-collapse font-mono text-left">
                  <thead>
                    <tr className="border-b border-slate-850 text-slate-400">
                      <th className="py-1">Model</th>
                      <th className="py-1">Loss (10 Epochs)</th>
                      <th className="py-1">Peak VRAM (GB)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-slate-900/60">
                      <td className="py-1.5 text-slate-400">Standard LoRA</td>
                      <td className="py-1.5">2.14</td>
                      <td className="py-1.5">16.4</td>
                    </tr>
                    <tr>
                      <td className="py-1.5 text-indigo-400 font-bold">Dynamic Attention (Ours)</td>
                      <td className="py-1.5 text-indigo-400 font-bold">1.62</td>
                      <td className="py-1.5 text-indigo-400 font-bold">11.7</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-slate-500 text-xs">
              <Eye size={24} className="mb-2 text-slate-700" />
              <span>Awaiting multi-agent reflection convergence.</span>
            </div>
          )}
        </div>
      </div>

      {/* Copy / Clipboard Bar */}
      <div className="border-t border-slate-800/80 pt-4 flex justify-between items-center text-xs">
        <div className="flex items-center gap-1.5 text-slate-500 font-mono text-[10px]">
          <span>Citations: {citations?.length || 0} referenced</span>
        </div>
        <button
          onClick={copyToClipboard}
          disabled={!markdownDoc}
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-[10px] font-semibold uppercase text-slate-300 hover:bg-slate-800 active:scale-95 transition-all disabled:opacity-50"
        >
          {copied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
          {copied ? "Copied" : "Copy Report"}
        </button>
      </div>
    </div>
  );
}
