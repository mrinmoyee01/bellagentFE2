# AI Agent Workflows – Add vs Edit Mode (Critical)

This document explains **one of the most fragile and misunderstood parts** of the AI Agent frontend:

> **Why `workflow("add")` and `workflow("edit")` are NOT the same**

Misunderstanding this difference causes:

- Silent data overwrites
- Lost agent configurations
- Nodes being recreated incorrectly
- Production-only bugs that are hard to trace

This document exists to **prevent those failures**.

---

## 1. Mental Model (Read This First)

### Add Mode

```
workflow("add", step, agentId)
```

Means:

- The agent is **being created for the first time**
- Nodes may **not exist yet**
- Frontend is allowed to:
    - Create nodes
    - Initialize defaults
    - Assume empty state

---

### Edit Mode

```
workflow("edit", step, agentId)
```

Means:

- The agent **already exists**
- Nodes **may already be persisted**
- Frontend must:
    - Read existing nodes
    - Merge changes carefully
    - Never reset completed steps

---

## 2. Where Add vs Edit Is Determined

### Route-Level Detection

In workflow pages (example from Workflow 5):

```ts
const addWorkflow5Path = pagePaths.aiAgent.workflow("add", 5, ":id");
const editWorkflow5Path = pagePaths.aiAgent.workflow("edit", 5, ":id");

const isAddWorkflow = Boolean(matchPath({ path: addWorkflow5Path, end: true }, location.pathname));
const isEditWorkflow = Boolean(matchPath({ path: editWorkflow5Path, end: true }, location.pathname));
```

This flag **controls everything downstream**.

---

## 3. Core Behavioral Differences

| Area             | Add Mode     | Edit Mode                  |
| ---------------- | ------------ | -------------------------- |
| Node creation    | ✅ Allowed   | ⚠️ Conditional             |
| Default values   | ✅ Applied   | ❌ Must not override       |
| File uploads     | ✅ Fresh     | ⚠️ Replace only if changed |
| Modal completion | Starts empty | Must reflect backend       |
| Navigation       | Linear       | Non-linear                 |

---

## 4. Node Persistence Rules (MOST IMPORTANT)

### Add Mode Behavior

```ts
if (!existingNode) {
	createAgentNode(payload);
}
```

Safe because:

- No prior data exists
- No risk of overwriting

---

### Edit Mode Behavior (Correct)

```ts
if (existingNode) {
	updateAgentNode({ id: existing.id, changes: payload });
} else {
	createAgentNode(payload);
}
```

⚠️ **Never assume a node does not exist in edit mode**

---

## 5. Hidden Bugs Caused by Ignoring Edit Mode

### Bug 1 – Node Duplication

**Cause**

- Calling `createAgentNode` blindly in edit mode

**Result**

- Multiple nodes with same `nodeCatalogKey`
- Backend ambiguity

---

### Bug 2 – Knowledge Base Loss

**Cause**

- Resetting file upload state on page load

**Result**

- S3 files orphaned
- User loses uploaded documents

---

### Bug 3 – Prompt Reset

**Cause**

- Re-initializing prompt form with defaults

**Result**

- Carefully tuned AI prompts overwritten

---

### Bug 4 – Completion State Drift

**Cause**

- Relying on local state instead of `agentNodes`

**Result**

- UI shows completed
- Backend says incomplete

---

## 6. Correct Initialization Pattern

### Step 1: Always Load Nodes

```ts
const { data: agentNodes } = useGetAllNodesForAgentQuery(agentId);
```

---

### Step 2: Derive UI State from Nodes

```ts
const completedSteps = agentNodes.map((n) => n.config.nodeData.completedNodeId);
```

---

### Step 3: Lock Defaults in Edit Mode

```ts
if (isEditWorkflow) {
	disableDefaultInitialization();
}
```

---

## 7. Navigation Rules

### Add Mode

- Enforced linear flow
- Cannot skip steps

### Edit Mode

- User may:
    - Jump directly to deployment
    - Edit a single node
    - Exit without saving

Never block navigation in edit mode unless:

- A save operation is in progress

---

## 8. File Upload Rules (S3)

| Scenario        | Correct Behavior                |
| --------------- | ------------------------------- |
| Add mode        | Upload new file                 |
| Edit, no change | Keep existing URL               |
| Edit, replaced  | Upload new, overwrite reference |

❌ Never auto-delete old files

---

## 9. Deployment Pages Behavior

Deployment pages **must not care** about add vs edit.

They rely only on:

- `agent.isPublished`
- `agentNodes`

This separation is intentional.

---

## 10. Safety Checklist (Print This)

Before changing any workflow code, verify:

- [ ] Is this add or edit mode?
- [ ] Am I reading existing nodes first?
- [ ] Am I accidentally resetting defaults?
- [ ] Could this overwrite user data?
- [ ] Does backend remain source of truth?

---

## 11. One-Line Rule (Remember This)

> **Add mode creates behavior. Edit mode preserves behavior.**

If you remember only one thing from this document, remember that.

---

This document must be reviewed whenever:

- A new workflow is added
- A node schema changes
- Edit functionality is extended
