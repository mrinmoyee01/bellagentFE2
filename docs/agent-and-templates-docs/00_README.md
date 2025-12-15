# Documentation

This directory contains **authoritative project documentation** for complex, high-impact frontend systems.

The goal of these documents is to:

- Eliminate tribal knowledge
- Make onboarding fast and safe
- Prevent silent production bugs
- Provide clear extension guidelines for future work

All documentation here is **living documentation** and must be updated whenever related behavior changes.

---

## 📂 Directory Overview

```text
docs/
├── agent-and-templates-docs/
│   ├── 01_File_Structure_And_Responsibilities.md
│   ├── 02_Agent_Creation_Flows.md
│   ├── 03_Node_Catalog_Reference.md
│   ├── 04_Add_Vs_Edit_Mode_Critical.md
│   └── 05_Add_A_New_Template_Or_Workflow_Step_By_Step.md
│
└── guide/
    └── (general guides and references)
```

---

## 🤖 AI Agent & Templates Documentation

All documentation related to **AI Agents, Templates, and Workflows** lives in:

```
docs/agent-and-templates-docs/
```

These documents describe **how AI agents are created, configured, persisted, deployed, and safely extended**.

### 📘 Reading Order (Strongly Recommended)

#### 1️⃣ File Structure & Responsibilities

📄 `01_File_Structure_And_Responsibilities.md`

Explains:

- Where important frontend files live
- Why they exist
- What responsibility each page, API, and folder owns

👉 Read this first to understand the codebase layout.

---

#### 2️⃣ Agent Creation Flows

📄 `02_Agent_Creation_Flows.md`

Explains:

- End-to-end agent creation lifecycle
- Template → Initialization → Workflow → Deployment
- Route guards, permissions, and navigation logic

👉 Answers: **“How does agent creation actually work?”**

---

#### 3️⃣ Node Catalog Reference

📄 `03_Node_Catalog_Reference.md`

Explains:

- Every `nodeCatalogKey`
- Which workflow uses which node
- What data each node stores
- Why nodes are the single source of truth

👉 This is the **behavior contract** of the system.

---

#### 4️⃣ Add vs Edit Mode (Critical)

📄 `04_Add_Vs_Edit_Mode_Critical.md`

Explains:

- Why `workflow("add")` ≠ `workflow("edit")`
- Hidden data-loss and overwrite bugs
- Safe persistence rules

⚠️ **Required reading before modifying any workflow code.**

---

#### 5️⃣ How to Add a New Template or Workflow

📄 `05_Add_A_New_Template_Or_Workflow_Step_By_Step.md`

Explains:

- Step-by-step checklist for adding new templates
- Required backend + frontend changes
- Correct node persistence patterns
- Deployment routing rules

👉 Use this when **extending the system**.

---

## 🧠 Core Mental Model (TL;DR)

- **Agent** → identity and metadata
- **Template** → entry point into a workflow
- **Workflow page** → UI for editing behavior
- **Agent Nodes** → persisted behavior (most important)
- **Deployment pages** → publish and expose agent

> If a behavior is not stored in an **Agent Node**, it does not exist.

---

## 🚨 Rules for Contributors

Before changing anything related to AI Agents:

- ✅ Understand add vs edit mode
- ✅ Always read existing agent nodes first
- ❌ Do not reset defaults in edit mode
- ❌ Do not bypass node persistence
- ✅ Update documentation when behavior changes

Undocumented behavior is considered **incomplete work**.

---

## 🏁 Final Note

This documentation is intentionally detailed.

It exists to ensure that complex systems remain:

- Understandable
- Safe to modify
- Easy to extend
- Maintainable long-term

If you are unsure about a change, **start by reading these docs**.
