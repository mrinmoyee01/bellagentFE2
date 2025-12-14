# AI Agent – Node Catalog Reference

This document is the **authoritative reference** for all **Agent Nodes** used in the AI Agent frontend.

It explains:

- What each `nodeCatalogKey` represents
- Which workflow uses it
- What data it stores
- When it is created or updated
- Why it exists

> ⚠️ **Important mental model**
>
> - _Agents do nothing by themselves_
> - **Nodes = behavior**
> - Workflow pages are only **node editors**

---

## 1. What Is an Agent Node?

An **Agent Node** is a persisted configuration unit that defines **one step of agent behavior**.

### Stored via

```
agentNodeApi
```

### Core fields (shared by all nodes)

```ts
{
  agentId: string
  templateId: string
  nodeCatalogKey: string
  nodeOrder: number
  isActive: boolean
  config: {
    ...nodeSpecificData
    nodeData: {
      completedModal?: string[]
      completedNodeId?: number
      selectedChannel?: string
      formData?: any
    }
  }
}
```

---

## 2. Node Lifecycle

Each node follows the same lifecycle:

1. User opens modal / step
2. User submits configuration
3. Frontend:
    - checks if node already exists
    - calls **create** or **update** mutation
4. Node is persisted
5. Workflow UI marks step as completed

---

## 3. Node Catalog

Below is the **complete catalog of nodes currently used**.

---

## 3.1 `select_channel`

**Purpose**

- Defines how the agent receives input

**Used In Workflows**

- Workflow 0 (LeadLens)
- Workflow 5 (Advanced SupportFlow)

**Typical Values**

```json
{
  "selectedChannel": "website_chatbot" | "whatsapp" | "email" | "api"
}
```

**Why It Matters**

- Controls deployment routing
- DeploymentPage3 reads this node

---

## 3.2 `ai_qualify`

**Purpose**

- Core AI prompt logic
- Qualification reasoning

**Used In Workflows**

- Workflow 0
- Workflow 1
- Workflow 2

**Key Config Fields**

```json
{
  "prompt": "string",
  "formData": {
    "qualificationRules": [],
    "scoringThreshold": number
  },
  "knowledgeSourceFile": "s3-url"
}
```

**Special Notes**

- Often uploads files via presigned S3 URL
- Heavy payload node

---

## 3.3 `crm_automation`

**Purpose**

- Push qualified leads to CRM systems

**Used In Workflows**

- Workflow 0
- Workflow 1

**Common CRM Targets**

- HubSpot
- Salesforce
- Zoho
- Pipedrive

**Example Config**

```json
{
	"crmProvider": "hubspot",
	"mapping": {
		"email": "contact.email",
		"name": "contact.firstname"
	}
}
```

---

## 3.4 `calendly_booking`

**Purpose**

- Schedule meetings for qualified leads

**Used In Workflows**

- Workflow 0
- Workflow 1

**Config Fields**

```json
{
	"calendlyLink": "https://calendly.com/...",
	"tailorNoteForICP": "string"
}
```

**UI Behavior**

- Marks lead as fully qualified

---

## 3.5 `agent_style`

**Purpose**

- Defines agent tone and personality

**Used In Workflows**

- Workflow 1
- Workflow 2

**Example Config**

```json
{
	"tone": "professional",
	"verbosity": "concise",
	"persona": "sales assistant"
}
```

---

## 3.6 `customize_chat`

**Purpose**

- Chat UI customization

**Used In Workflows**

- Workflow 1
- Workflow 2

**Config Fields**

```json
{
	"welcomeMessage": "string",
	"fallbackMessage": "string"
}
```

---

## 3.7 `select_knowledge_base`

**Purpose**

- Upload or link documents

**Used In Workflows**

- Workflow 5

**Supported Content**

- PDFs
- Docs
- FAQs

---

## 3.8 `api_tester`

**Purpose**

- Test agent responses via API

**Used In Workflows**

- Workflow 5

**Example Config**

```json
{
	"method": "POST",
	"url": "/incoming-message-reply",
	"body": {}
}
```

**Why It Matters**

- Required before final deployment

---

## 4. Node → Workflow Matrix

| Node Key              | WF0 | WF1 | WF2 | WF3 | WF5 |
| --------------------- | --- | --- | --- | --- | --- |
| select_channel        | ✅  | ❌  | ❌  | ❌  | ✅  |
| ai_qualify            | ✅  | ✅  | ✅  | ❌  | ❌  |
| crm_automation        | ✅  | ✅  | ❌  | ❌  | ❌  |
| calendly_booking      | ✅  | ✅  | ❌  | ❌  | ❌  |
| agent_style           | ❌  | ✅  | ✅  | ❌  | ❌  |
| customize_chat        | ❌  | ✅  | ✅  | ❌  | ❌  |
| select_knowledge_base | ❌  | ❌  | ❌  | ❌  | ✅  |
| api_tester            | ❌  | ❌  | ❌  | ❌  | ✅  |

---

## 5. Critical Rules (DO NOT BREAK)

- ❌ Never skip node persistence
- ❌ Never assume frontend state = backend state
- ❌ Never hardcode behavior outside nodes
- ✅ Always read from `agentNodes`

---

## 6. Adding a New Node (Checklist)

1. Define `nodeCatalogKey`
2. Add backend support
3. Create modal UI
4. Persist via agentNodeApi
5. Update workflow completion logic
6. Document it here

---

## 7. Final Takeaway

> **If it is not in a node, it does not exist.**

Nodes are the **single source of truth** for agent behavior.

This document should be updated whenever a node is added, removed, or changed.
