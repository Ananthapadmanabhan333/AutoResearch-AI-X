import os
import re
from typing import Dict, Any, List
from backend.app.knowledge.graph_engine import graph_engine

class ScientificIngestionPipeline:
    def ingest_paper_text(self, filename: str, content: str) -> Dict[str, Any]:
        """
        Parses text content of an academic paper and injects metadata, concepts,
        and citation links into the central scientific knowledge graph.
        """
        # Extract title (first line or similar)
        lines = [l.strip() for l in content.split("\n") if l.strip()]
        title = lines[0] if lines else filename
        
        # Simple heuristic to extract a year
        year_match = re.search(r"\b(20\d{2}|19\d{2})\b", content)
        year = int(year_match.group(1)) if year_match else 2026
        
        # Extract key concept candidates
        concepts_extracted = []
        possible_concepts = {
            "attention": ("concept:self_attention", "Self-Attention"),
            "quantization": ("concept:qlora", "Quantization"),
            "low-rank": ("concept:low_rank_adaptation", "Low-Rank Adaptation"),
            "mixture of experts": ("concept:moe", "Mixture of Experts"),
            "sparsity": ("concept:sparse_attention", "Sparse Attention"),
            "kd-tree": ("concept:kdtree", "KD-Tree Indexing"),
            "gradient": ("concept:gradient_descent", "Gradient Descent Optimization")
        }
        
        for keyword, (cid, label) in possible_concepts.items():
            if keyword in content.lower():
                concepts_extracted.append((cid, label))
                
        # Register Paper Node
        paper_id = f"paper:{filename.lower().replace('.', '_').replace(' ', '_')}"
        paper_node = graph_engine.add_node(
            paper_id,
            title,
            "Paper",
            {"filename": filename, "year": year, "word_count": len(content.split())}
        )
        
        # Link concepts to paper
        for cid, label in concepts_extracted:
            graph_engine.add_node(cid, label, "Concept")
            graph_engine.add_edge(paper_id, cid, "EXPLAINS")
            
        return {
            "paper_id": paper_id,
            "title": title,
            "year": year,
            "concepts_extracted": [c[1] for c in concepts_extracted]
        }

ingestion_pipeline = ScientificIngestionPipeline()
