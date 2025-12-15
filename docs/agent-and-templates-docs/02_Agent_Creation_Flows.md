# AI Agent Workflows – Frontend Architecture

This document explains **how AI Agent creation works in the frontend**, starting from routing and initialization through workflows, node persistence, and deployment.  
It is intended for **developers and maintainers** who need a complete mental model of the system.

---

## 1. High-Level Agent Creation Flow

1. User opens **My Agents → Create Agent**
2. Selects an available **Template** (subscription-controlled)
3. Completes **Initialization** (agent name, avatar, color)
4. Enters a **Template-Specific Workflow** (steps differ by template)
5. Completes **Deployment** (publish + integration)

Key principle:

> **Initialization creates the agent record. Workflows only create/update agent nodes.**

---

## 2. Core Concepts

### 2.1 Agent Record

Created once during Initialization.

Created via:

- `createAiAgentStepOne`
- `updateAiAgentTemplate`

Contains:

- `id`
- `name`
- `colorCode`
- `profilePic`
- `template`

---

### 2.2 Agent Nodes (Most Important Concept)

All workflow progress is persisted as **Agent Nodes**.

Each node:

- Represents **one logical step** in a workflow
- Is identified by `nodeCatalogKey`
- Stores configuration and completion state

#### Common APIs

- `useGetAllNodesForAgentQuery(agentId)`
- `useCreateAgentNodeMutation()`
- `useUpdateAgentNodeMutation()`

#### Completion Tracking

Stored in:

```ts
config.nodeData = {
  completedModal: string[],
  completedNodeId: number,
  formData: object,
  ...
}
```

The UI **rehydrates state from backend nodes**, not from frontend memory.

---

## 3. Initialization Step

**Routes**

- Add: `/dashboard/ai-agents/add/initialization`
- Edit: `/dashboard/ai-agents/edit/initialization/:id`

### Responsibilities

- Validate agent name
- Upload avatar to S3 (presigned PUT)
- Create or update agent record
- Attach selected template
- Route to correct workflow

### Template → Workflow Mapping

| Template Name                   | Workflow Step |
| ------------------------------- | ------------- |
| LeadLens                        | Workflow 0    |
| Qualification Studio            | Workflow 1    |
| Qualification Studio (Email)    | Workflow 2    |
| Intelligent Meeting Preparation | Workflow 3    |
| Advanced SupportFlow            | Workflow 5    |

---

## 4. Workflow 0 – LeadLens (Inbound Lead Automation)

**Route**

```
/dashboard/ai-agents/add/workflow-0/:agentId
```

### Node Flow

| Node ID | Purpose               | nodeCatalogKey     |
| ------- | --------------------- | ------------------ |
| 1       | Input Channel         | `select_channel`   |
| 2       | AI Analyzer Config    | `ai_qualify`       |
| 3       | CRM Automation        | `crm_automation`   |
| 4       | Qualified Lead Action | `calendly_booking` |
| 5       | Deployment            | —                  |

### Notes

- Deployment node navigates to **Deploy-3**
- Channel selection determines final deployment behavior

---

## 5. Workflow 1 – Qualification Studio (Chat)

**Route**

```
/dashboard/ai-agents/add/workflow-1/:agentId
```

### Node Flow

| Node ID | Purpose            | nodeCatalogKey   |
| ------- | ------------------ | ---------------- |
| 1       | Agent Style        | `agent_style`    |
| 2       | CRM Connection     | `crm_mapping`    |
| 3       | Chat Customization | `customize_chat` |
| 4       | Review → Deploy    | —                |

### Deployment

- Navigates to **Deploy-1**

---

## 6. Workflow 2 – Qualification Studio (Email)

**Route**

```
/dashboard/ai-agents/add/workflow-2/:agentId
```

### Notes

- Structure identical to Workflow 1
- Email-specific prompts and CRM actions
- Ends at **Deploy-1**

---

## 7. Workflow 3 – Intelligent Meeting Preparation

**Route**

```
/dashboard/ai-agents/add/workflow-3/:agentId
```

### Node Flow

| Node ID | Purpose              | nodeCatalogKey    |
| ------- | -------------------- | ----------------- |
| 1       | Data Source          | `profile_source`  |
| 2       | Profile Extraction   | `profile_extract` |
| 3       | Scoring / Enrichment | `profile_score`   |
| 5       | Deploy               | —                 |

### Deployment

- Navigates to **Deploy-3** after node 3 completion

---

## 8. Workflow 5 – Advanced SupportFlow

**Route**

```
/dashboard/ai-agents/add/workflow-5/:agentId
```

### Special Behavior

Supports **both add and edit modes**:

```ts
isAddWorkflow = matchPath(addPath, location.pathname);
isEditWorkflow = matchPath(editPath, location.pathname);
```

Used to control:

- Knowledge base file uploads
- Node editability

### Node Flow

| Node ID | Purpose        | nodeCatalogKey     |
| ------- | -------------- | ------------------ |
| 1       | Knowledge Base | `knowledge_base`   |
| 2       | Prompt Config  | `support_prompt`   |
| 3       | API Tester     | `api_test`         |
| 4       | Validation     | `support_validate` |
| 5       | Launch         | —                  |

### Deployment

- Launch allowed only after API Tester
- Navigates to **Deploy-3**

---

## 9. Deployment Pages

### Deploy-1 – Review & Publish

**Used by**

- Workflow 1
- Workflow 2

**Behavior**

- Publishes agent
- Shows success modal
- No redirect

---

### Deploy-3 – Final Launch Router

**Used by**

- Workflow 0
- Workflow 3
- Workflow 5

**Logic**

1. Publish agent
2. Read `select_channel` node
3. If `website_chatbot` → Deploy-0
4. Else → Agent List with success modal

---

### Deploy-0 – Website Chatbot Integration

**Purpose**

- Display embed script
- Display shareable link

**Generated Assets**

```html
<script src="/embed.js" data-agent-id="..." data-agent-name="..."></script>
```

---

## 10. Critical Architecture Rules

1. Initialization is the **only place** agents are created
2. Workflow state is backend-driven via agent nodes
3. Missing or corrupt nodes break UI progression
4. Deployment routing depends on stored node data
5. Workflow 5 explicitly supports edit mode; others infer from route

---

## 11. Recommended Next Documentation

- Node Catalog Reference (`nodeCatalogKey` list)
- API Payload Contracts
- Sequence Diagrams
- How to Add a New Template or Workflow

---

**End of Document**
