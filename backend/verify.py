import asyncio
from backend.app.knowledge.graph_engine import graph_engine
from backend.app.agents.researcher import research_agent
from backend.app.agents.hypothesizer import hypothesis_agent
from backend.app.agents.planner import planner_agent
from backend.app.agents.coder import coder_agent

async def main():
    print("--------------------------------------------------")
    print("AUTORESEARCH AI X: Initializing Self-Diagnostic Tests...")
    print("--------------------------------------------------")

    # 1. Test Graph addition
    print("[1/4] Testing Scientific Knowledge Graph Addition...")
    node = graph_engine.add_node("concept:diagnostic", "Diagnostic Concept", "Concept", {"status": "Verified"})
    assert node["id"] == "concept:diagnostic"
    print("  -> Scientific Graph Database connection verified!")

    # 2. Test Ingestion
    print("[2/4] Testing Literature parsing...")
    from backend.app.knowledge.ingestion import ingestion_pipeline
    ingest_res = ingestion_pipeline.ingest_paper_text("DeepMind_AlphaResearch.txt", "Attention mechanisms benefit from low-rank coordinate projection techniques.")
    assert "paper_id" in ingest_res
    print(f"  -> Literature ingestion verified! Parsed Title: '{ingest_res['title']}'")

    # 3. Test Agent Flow
    print("[3/4] Testing Researcher -> Coder pipeline compilation...")
    res = await research_agent.run("Optimize attention VRAM limits")
    hyp = await hypothesis_agent.run("Optimize attention VRAM limits", res)
    plan = await planner_agent.run("Optimize attention VRAM limits", hyp)
    code = await coder_agent.run("Optimize attention VRAM limits", plan)
    assert "dynamic_attention.py" in code["generated_files"]
    print("  -> AI Core cognitive layers compiling successfully!")

    # 4. Test Sandbox Execution
    print("[4/4] Testing Sandbox Executor simulations...")
    from backend.app.agents.executor import executor_agent
    
    def mock_cb(agent, status, payload):
        if status == "running" and "Step Loss" in payload.get("message", ""):
            print(f"     [Sandbox Monitor] {payload['message']}")
            
    exec_res = await executor_agent.run("Optimize attention VRAM limits", code, mock_cb)
    assert exec_res["success"] is True
    print("  -> Experiment Execution Sandbox telemetry verified!")

    print("--------------------------------------------------")
    print("DIAGNOSTIC STATUS: 100% HEALTHY. ALL CORE COMPILING SUCCESSFULLY!")
    print("--------------------------------------------------")

if __name__ == '__main__':
    asyncio.run(main())
