# AUTORESEARCH AI X 🧬🚀
### *“A self-improving autonomous multi-agent scientific research laboratory.”*

AUTORESEARCH AI X is a state-of-the-art cognitive operating system designed for fully autonomous scientific discovery. Using a network of highly sophisticated cooperative AI agents, the platform ingests academic papers, generates novel hypotheses, structures experimental pipelines, compiles execution modules, runs evaluations in a sandboxed environment, analyzes results statistically, and recursively refines its prompts based on critiques.

---

## 🏗️ Core System Architecture

The platform operates as a modular, distributed AI system:

1. **Multi-Agent Cognitive Layer:** Eight intelligent agents coordinating via an event-driven orchestrator:
   - **Research Intelligence Agent (`researcher`):** Scans existing academic literature, builds concept mappings, and identifies baseline schemas.
   - **Hypothesis Generation Agent (`hypothesizer`):** Analyzes knowledge gaps and proposes novel formulations with novelty scoring.
   - **Experiment Planning Agent (`planner`):** Designs baseline comparison methodologies, parameters, and ablation strategies.
   - **Autonomous Coding Agent (`coder`):** Synthesizes optimized deep learning layers (PyTorch/TensorFlow).
   - **Experiment Execution Agent (`executor`):** Executes models in sandboxes, generating real-time loss tracks and cluster telemetry streams.
   - **Critic Agent (`critic`):** Conducts adversarial methodology audits, statistical checks, and verification.
   - **Reflection Agent (`reflection`):** Optimizes prompts based on failures and registers experience memories.
   - **Scientific Writer Agent (`writer`):** Formats complete research reports and compiles academic LaTeX drafts.
2. **Scientific Knowledge Layer:** Custom graph structures tracking concepts, citations, and experimental lineages.
3. **Autonomous Experimentation Layer:** Automated resource schedules, loss metrics, and hyperparameter logs.
4. **Real-Time Research Cockpit:** Futuristic, glassmorphic dark-mode interface with canvas-based agent connection meshes, interactive physics graphs, logs consoles, and report viewers.

---

## ⚡ Setup & Run Instructions

You can launch the entire ecosystem locally using either standard execution or containerized Docker orchestration.

### Option A: Standard Execution (Local Run)

#### 1. Launch the Backend Server
```bash
# Navigate to workspace root
cd "AutoResearch AI X"

# Run main FastAPI application server
python -m backend.app.main
```
*The API is now active at `http://localhost:8000` with the real-time WebSocket connection listening at `ws://localhost:8000/ws`.*

#### 2. Run the Next.js Frontend
```bash
# Navigate to the frontend folder
cd frontend

# Install Node dependencies
npm install

# Start Next.js development server
npm run dev
```
*Open your browser and navigate to `http://localhost:3000` to interact with the research laboratory dashboard!*

---

### Option B: Containerized Orchestration (Docker Compose)

Launch all microservices with a single command:
```bash
docker-compose up --build
```

---

## 📡 REST API & WebSocket Specifications

### HTTP REST Endpoints

* **`GET /api/graph`:** Retrieves the entire current Scientific Knowledge Graph (node vertices & edge relationships).
* **`GET /api/study`:** Returns the current active research study metadata and progress steps.
* **`POST /api/research/start`:** Triggers a new background multi-agent research loop for a given query objective:
  ```json
  {
    "goal": "Optimize Transformer Attention for Low-VRAM Devices"
  }
  ```

### WebSocket Streaming Channels

* **`WS /ws`:** Handles streaming payload broadcasts. Streams active agents, training epoch metrics, console standard output logs, and compiled report documents.
