import asyncio
import json
import logging
from typing import Dict, Any, List, Callable
from backend.app.knowledge.graph_engine import graph_engine

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("Orchestrator")

class ResearchOrchestrator:
    def __init__(self):
        self.active_study: Dict[str, Any] = {}
        self.agent_callbacks: List[Callable[[Dict[str, Any]], asyncio.Future]] = []
        self.log_callbacks: List[Callable[[str], None]] = []

    def register_agent_callback(self, callback: Callable[[Dict[str, Any]], None]):
        self.agent_callbacks.append(callback)

    def register_log_callback(self, callback: Callable[[str], None]):
        self.log_callbacks.append(callback)

    def broadcast_state(self, agent_name: str, status: str, payload: Dict[str, Any]):
        state_update = {
            "agent": agent_name,
            "status": status,
            "payload": payload,
            "study_id": self.active_study.get("id", "study-001")
        }
        for cb in self.agent_callbacks:
            try:
                cb(state_update)
            except Exception as e:
                logger.error(f"Callback error: {e}")

    def log(self, message: str):
        logger.info(message)
        for cb in self.log_callbacks:
            try:
                cb(message)
            except Exception as e:
                pass

    async def start_autonomous_loop(self, goal: str):
        self.active_study = {
            "id": f"study-{int(asyncio.get_event_loop().time())}",
            "goal": goal,
            "current_step": "Ingesting knowledge base",
            "nodes_added": [],
            "edges_added": []
        }
        
        self.log(f"Initializing Autonomous Research Pipeline for goal: '{goal}'")
        
        # Step 1: Research Intelligence Agent
        self.broadcast_state("researcher", "running", {"message": "Reading literature and mapping concept schemas..."})
        await asyncio.sleep(3.5)
        
        from backend.app.agents.researcher import research_agent
        research_result = await research_agent.run(goal)
        self.broadcast_state("researcher", "completed", research_result)
        
        # Step 2: Hypothesis Generation Agent
        self.broadcast_state("hypothesizer", "running", {"message": "Analyzing gaps and generating scientific hypotheses..."})
        await asyncio.sleep(4)
        
        from backend.app.agents.hypothesizer import hypothesis_agent
        hypothesis_result = await hypothesis_agent.run(goal, research_result)
        self.broadcast_state("hypothesizer", "completed", hypothesis_result)
        
        # Step 3: Experiment Planning Agent
        self.broadcast_state("planner", "running", {"message": "Designing experimental pipelines and baselines..."})
        await asyncio.sleep(3.5)
        
        from backend.app.agents.planner import planner_agent
        planning_result = await planner_agent.run(goal, hypothesis_result)
        self.broadcast_state("planner", "completed", planning_result)
        
        # Step 4: Autonomous Coding Agent
        self.broadcast_state("coder", "running", {"message": "Synthesizing high-performance deep learning layers and training scripts..."})
        await asyncio.sleep(4.5)
        
        from backend.app.agents.coder import coder_agent
        coding_result = await coder_agent.run(goal, planning_result)
        self.broadcast_state("coder", "completed", coding_result)
        
        # Step 5: Experiment Execution Agent
        self.broadcast_state("executor", "running", {"message": "Spawning training sandbox. Allocating Ray distributed cluster resources..."})
        await asyncio.sleep(2)
        
        from backend.app.agents.executor import executor_agent
        execution_result = await executor_agent.run(goal, coding_result, self.broadcast_state)
        self.broadcast_state("executor", "completed", execution_result)
        
        # Step 6: Critic Agent
        self.broadcast_state("critic", "running", {"message": "Auditing experimental methodologies and validating statistical metrics..."})
        await asyncio.sleep(3.5)
        
        from backend.app.agents.critic import critic_agent
        critic_result = await critic_agent.run(goal, execution_result)
        self.broadcast_state("critic", "completed", critic_result)
        
        # Step 7: Reflection Agent
        self.broadcast_state("reflection", "running", {"message": "Performing self-reflection and updating operational memory weights..."})
        await asyncio.sleep(3)
        
        from backend.app.agents.reflection import reflection_agent
        reflection_result = await reflection_agent.run(goal, critic_result)
        self.broadcast_state("reflection", "completed", reflection_result)
        
        # Step 8: Scientific Writer Agent
        self.broadcast_state("writer", "running", {"message": "Compiling LaTeX scientific publication paper..."})
        await asyncio.sleep(4)
        
        from backend.app.agents.writer import writer_agent
        writer_result = await writer_agent.run(goal, reflection_result)
        self.broadcast_state("writer", "completed", writer_result)
        
        self.log(f"Autonomous Research Loop Successfully Completed! Academic Paper and Artifacts synthesized.")

orchestrator = ResearchOrchestrator()
