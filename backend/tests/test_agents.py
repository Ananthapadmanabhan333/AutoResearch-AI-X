import asyncio
import pytest
from backend.app.knowledge.graph_engine import graph_engine
from backend.app.agents.researcher import research_agent
from backend.app.agents.hypothesizer import hypothesis_agent
from backend.app.agents.planner import planner_agent
from backend.app.agents.coder import coder_agent

def test_knowledge_graph_addition():
    # Test adding a concept node
    node = graph_engine.add_node("concept:test_lora", "Test LoRA Concept", "Concept", {"rank": 4})
    assert node["id"] == "concept:test_lora"
    assert node["type"] == "Concept"
    assert node["properties"]["rank"] == 4

    # Test adding citation edge
    edge = graph_engine.add_edge("concept:test_lora", "concept:transformer", "CITES")
    assert edge["source"] == "concept:test_lora"
    assert edge["target"] == "concept:transformer"
    assert edge["type"] == "CITES"

@pytest.mark.asyncio
async def test_agent_reasoning_flow():
    # Run researcher
    research_res = await research_agent.run("test optimization")
    assert "monologue" in research_res
    assert len(research_res["literature_analyzed"]) > 0

    # Run hypothesizer
    hypothesis_res = await hypothesis_agent.run("test optimization", research_res)
    assert "hypothesis" in hypothesis_res
    assert hypothesis_res["hypothesis"]["novelty_score"] > 0.5

    # Run planner
    planning_res = await planner_agent.run("test optimization", hypothesis_res)
    assert "experiment_design" in planning_res

    # Run coder
    coding_res = await coder_agent.run("test optimization", planning_res)
    assert "dynamic_attention.py" in coding_res["generated_files"]
