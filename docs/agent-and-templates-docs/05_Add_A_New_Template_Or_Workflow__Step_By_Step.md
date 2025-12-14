# AI Agent – How to Add a New Template & Workflow (Step-by-Step)

This document is a **hands-on, procedural guide** for adding a **new AI Agent Template and its Workflow** safely.

It is written to prevent:

- Broken routing
- Incomplete agent behavior
- Data loss in edit mode
- Inconsistent deployment behavior

If you follow this document **exactly**, your new template will work end-to-end.

---

## 0. Before You Start (Hard Requirements)

You must understand:

- Agent ≠ Behavior
- **Nodes = behavior**
- Workflow pages are **node editors only**

If the behavior is not saved in a node, **it does not exist**.

---

## 1. High-Level Checklist (Print This)

To add a new template, you must:

1. Create a backend template
2. Decide the workflow number (step)
3. Add template → workflow mapping
4. Create workflow page file
5. Define required agent nodes
6. Persist nodes correctly (add & edit)
7. Route to deployment
8. Update documentation

Skipping any step will break the system.

---

## 2. Step 1 – Create the Template (Backend Dependency)

A template **must exist in backend** before frontend work.

**Required backend fields** (minimum):

- `id`
- `name` (used for mapping!)
- `description`

⚠️ The `name` string is **case-sensitive** in frontend mapping.

---

## 3. Step 2 – Choose a Workflow Step Number

Workflow steps are numeric and **must be unique**.

Existing steps:

| Workflow                        | Step |
| ------------------------------- | ---- |
| LeadLens                        | 0    |
| Qualification Studio (Chat)     | 1    |
| Qualification Studio (Email)    | 2    |
| Intelligent Meeting Preparation | 3    |
| Advanced SupportFlow            | 5    |

➡️ Choose the **next available integer** (example: `6`).

---

## 4. Step 3 – Map Template → Workflow

**File**

```
src/pages/dashboard/Subscriber/AiAgents/AddAiAgentInitializationPage.tsx
```

Add your template name to the map:

```ts
const TEMPLATE_WORKFLOW_STEPS: Record<string, WorkflowStep> = {
  ...,
  "Your New Template Name": 6,
}
```

❌ If this mapping is missing, navigation will silently fail.

---

## 5. Step 4 – Create the Workflow Page File

Create a new file:

```
src/pages/dashboard/Subscriber/AiAgents/AddAiAgentWorkFlow6Page.tsx
```

### Naming Rules

- File name **must match** workflow number
- Component name must match file

```ts
const AddAiAgentWorkFlow6Page = () => {};
export default AddAiAgentWorkFlow6Page;
```

---

## 6. Step 5 – Detect Add vs Edit Mode (MANDATORY)

Inside the workflow page:

```ts
const addPath = pagePaths.aiAgent.workflow("add", 6, ":id");
const editPath = pagePaths.aiAgent.workflow("edit", 6, ":id");

const isAddWorkflow = Boolean(matchPath({ path: addPath, end: true }, location.pathname));
const isEditWorkflow = Boolean(matchPath({ path: editPath, end: true }, location.pathname));
```

You **must** branch behavior based on these flags.

---

## 7. Step 6 – Define Required Nodes

List the behavior your agent needs and map each to a node.

Example:

| Order | Node Key        | Purpose        |
| ----- | --------------- | -------------- |
| 1     | select_channel  | Input source   |
| 2     | ai_reason       | Core reasoning |
| 3     | action_executor | Perform action |
| 4     | deployment      | Launch         |

If a behavior does not fit an existing node → **create a new node**.

---

## 8. Step 7 – Persist Nodes Correctly

### Always fetch existing nodes

```ts
const { data: agentNodes } = useGetAllNodesForAgentQuery(agentId);
```

### Correct save logic

```ts
const existing = agentNodes?.find((n) => n.nodeCatalog.key === NODE_KEY);

if (existing) {
	await updateAgentNode({ id: existing.id, changes: payload });
} else {
	await createAgentNode(payload);
}
```

❌ Never blindly call `createAgentNode`.

---

## 9. Step 8 – Completion State Must Come From Backend

Do NOT rely on React state.

```ts
const completed = agentNodes.map((n) => n.config.nodeData.completedNodeId);
```

Use this to:

- Lock steps
- Enable navigation
- Show completion

---

## 10. Step 9 – Route to Deployment

Choose correct deployment target:

| Use Case            | Deployment      |
| ------------------- | --------------- |
| Chatbot             | DeploymentPage0 |
| Review & Publish    | DeploymentPage1 |
| Conditional routing | DeploymentPage3 |

Example:

```ts
navigate(pagePaths.aiAgent.deploy("add", 3, agentId));
```

---

## 11. Step 10 – Edit Mode Safety Rules

In edit mode:

- ❌ Do not reset defaults
- ❌ Do not clear files
- ❌ Do not recreate nodes
- ✅ Always merge changes

If unsure, **do nothing**.

---

## 12. Step 11 – Update Documentation (REQUIRED)

You must update:

1. Node Catalog Reference
2. Workflow Architecture doc
3. Add vs Edit notes (if special cases exist)

Undocumented workflows are considered incomplete.

---

## 13. Common Failure Patterns (Avoid These)

| Mistake               | Result          |
| --------------------- | --------------- |
| Missing mapping       | Blank page      |
| Wrong workflow number | Wrong UI        |
| Blind node creation   | Duplicate nodes |
| Resetting defaults    | Data loss       |
| Skipping deployment   | Agent unusable  |

---

## 14. Final Rule (Remember This)

> **Adding a template means adding a behavior contract.**

If behavior is not fully defined, persisted, and documented — the template is broken.

---

Follow this guide and your template will work reliably in **add mode**, **edit mode**, and **deployment**.
