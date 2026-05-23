import sqlite3
import json
import os
from typing import Dict, List, Any, Optional

class ScientificGraphEngine:
    def __init__(self, db_path: str = "scientific_graph.db"):
        self.db_path = db_path
        self._init_db()
        self._seed_initial_data()

    def _init_db(self):
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        # Create Nodes Table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS nodes (
                id TEXT PRIMARY KEY,
                label TEXT NOT NULL,
                type TEXT NOT NULL,
                properties TEXT NOT NULL
            )
        """)
        
        # Create Edges Table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS edges (
                id TEXT PRIMARY KEY,
                source TEXT NOT NULL,
                target TEXT NOT NULL,
                type TEXT NOT NULL,
                properties TEXT NOT NULL,
                FOREIGN KEY (source) REFERENCES nodes(id),
                FOREIGN KEY (target) REFERENCES nodes(id)
            )
        """)
        conn.commit()
        conn.close()

    def add_node(self, node_id: str, label: str, node_type: str, properties: Dict[str, Any] = None) -> Dict[str, Any]:
        properties = properties or {}
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute(
            "INSERT OR REPLACE INTO nodes (id, label, type, properties) VALUES (?, ?, ?, ?)",
            (node_id, label, node_type, json.dumps(properties))
        )
        conn.commit()
        conn.close()
        return {"id": node_id, "label": label, "type": node_type, "properties": properties}

    def add_edge(self, source_id: str, target_id: str, edge_type: str, properties: Dict[str, Any] = None) -> Dict[str, Any]:
        properties = properties or {}
        edge_id = f"{source_id}->{target_id}:{edge_type}"
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute(
            "INSERT OR REPLACE INTO edges (id, source, target, type, properties) VALUES (?, ?, ?, ?, ?)",
            (edge_id, source_id, target_id, edge_type, json.dumps(properties))
        )
        conn.commit()
        conn.close()
        return {"id": edge_id, "source": source_id, "target": target_id, "type": edge_type, "properties": properties}

    def get_graph(self) -> Dict[str, List[Dict[str, Any]]]:
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        cursor.execute("SELECT id, label, type, properties FROM nodes")
        nodes_rows = cursor.fetchall()
        nodes = []
        for r in nodes_rows:
            nodes.append({
                "id": r[0],
                "label": r[1],
                "type": r[2],
                "properties": json.loads(r[3])
            })
            
        cursor.execute("SELECT id, source, target, type, properties FROM edges")
        edges_rows = cursor.fetchall()
        edges = []
        for r in edges_rows:
            edges.append({
                "id": r[0],
                "source": r[1],
                "target": r[2],
                "type": r[3],
                "properties": json.loads(r[4])
            })
            
        conn.close()
        return {"nodes": nodes, "edges": edges}

    def query_subgraph(self, central_node_id: str, depth: int = 1) -> Dict[str, Any]:
        # Simple BFS subgraph extraction
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        visited_nodes = {central_node_id}
        frontier = {central_node_id}
        all_edges = []
        
        for _ in range(depth):
            if not frontier:
                break
            placeholders = ",".join(["?"] * len(frontier))
            cursor.execute(
                f"SELECT id, source, target, type, properties FROM edges WHERE source IN ({placeholders}) OR target IN ({placeholders})",
                list(frontier) + list(frontier)
            )
            edges_rows = cursor.fetchall()
            next_frontier = set()
            for r in edges_rows:
                all_edges.append({
                    "id": r[0],
                    "source": r[1],
                    "target": r[2],
                    "type": r[3],
                    "properties": json.loads(r[4])
                })
                for node in (r[1], r[2]):
                    if node not in visited_nodes:
                        visited_nodes.add(node)
                        next_frontier.add(node)
            frontier = next_frontier
            
        # Get nodes
        nodes = []
        if visited_nodes:
            placeholders = ",".join(["?"] * len(visited_nodes))
            cursor.execute(
                f"SELECT id, label, type, properties FROM nodes WHERE id IN ({placeholders})",
                list(visited_nodes)
            )
            nodes_rows = cursor.fetchall()
            for r in nodes_rows:
                nodes.append({
                    "id": r[0],
                    "label": r[1],
                    "type": r[2],
                    "properties": json.loads(r[3])
                })
        conn.close()
        return {"nodes": nodes, "edges": all_edges}

    def _seed_initial_data(self):
        # Seed the scientific graph with premium academic concepts
        graph_data = self.get_graph()
        if len(graph_data["nodes"]) > 0:
            return # already seeded
            
        # Add basic concepts
        self.add_node("concept:transformer", "Transformer Architecture", "Concept", {"complexity": "High", "impact": "Revolutionary"})
        self.add_node("concept:self_attention", "Self-Attention Mechanism", "Concept", {"complexity": "Medium", "impact": "High"})
        self.add_node("concept:flash_attention", "FlashAttention (IO-Aware)", "Concept", {"complexity": "High", "impact": "Very High"})
        self.add_node("concept:low_rank_adaptation", "Low-Rank Adaptation (LoRA)", "Concept", {"complexity": "Medium", "impact": "High"})
        self.add_node("concept:qlora", "Quantized LoRA (QLoRA)", "Concept", {"complexity": "High", "impact": "High"})
        self.add_node("concept:moe", "Mixture of Experts (MoE)", "Concept", {"complexity": "Very High", "impact": "High"})
        
        # Add citations & relationships
        self.add_edge("concept:transformer", "concept:self_attention", "PREREQUISITE_FOR")
        self.add_edge("concept:flash_attention", "concept:self_attention", "OPTIMIZES")
        self.add_edge("concept:low_rank_adaptation", "concept:transformer", "APPLIES_TO")
        self.add_edge("concept:qlora", "concept:low_rank_adaptation", "EXTENDS")
        self.add_edge("concept:moe", "concept:transformer", "SCALES")

        # Seed initial papers
        self.add_node("paper:attention_is_all_you_need", "Attention Is All You Need", "Paper", {"author": "Vaswani et al.", "year": 2017})
        self.add_node("paper:lora_paper", "LoRA: Low-Rank Adaptation of Large Language Models", "Paper", {"author": "Hu et al.", "year": 2021})
        self.add_node("paper:flash_attention_paper", "FlashAttention: Fast and Memory-Efficient Exact Attention", "Paper", {"author": "Dao et al.", "year": 2022})
        
        self.add_edge("paper:attention_is_all_you_need", "concept:transformer", "PROPOSES")
        self.add_edge("paper:lora_paper", "concept:low_rank_adaptation", "PROPOSES")
        self.add_edge("paper:flash_attention_paper", "concept:flash_attention", "PROPOSES")
        self.add_edge("paper:lora_paper", "paper:attention_is_all_you_need", "CITES")
        self.add_edge("paper:flash_attention_paper", "paper:attention_is_all_you_need", "CITES")

# Singleton instance
graph_engine = ScientificGraphEngine()
