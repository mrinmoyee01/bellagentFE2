# AI Agent Frontend – File Structure & Responsibilities

This document explains **where each frontend file lives**, **why it exists**, and **how it participates in the AI Agent creation lifecycle**.

It is written for:

- New frontend developers onboarding to the project
- Backend developers trying to understand frontend expectations
- Future maintainers who need to safely extend workflows or templates

---

## 1. High-Level Folder Map

```text
src/
├── pages/
│   └── dashboard/
│       └── Subscriber/
│           └── AiAgents/
│               ├── AddAiAgentTemplatePage.tsx
│               ├── AddAiAgentInitializationPage.tsx
│               ├── AddAiAgentWorkFlow0Page.tsx
│               ├── AddAiAgentWorkFlow1Page.tsx
│               ├── AddAiAgentWorkFlow2Page.tsx
│               ├── AddAiAgentWorkFlow3Page.tsx
│               ├── AddAiAgentWorkFlow5Page.tsx
│               ├── AddAiAgentDeploymentPage0.tsx
│               ├── AddAiAgentDeploymentPage1.tsx
│               ├── AddAiAgentDeploymentPage3.tsx
│               └── components/
│
├── store/
│   └── api/
│       ├── aiAgentApi.ts
│       ├── agentNodeApi.ts
│       ├── templateApi.ts
│       ├── subscriptionApi.ts
│       ├── integrationAppApi.ts
│       ├── masterDataApi.ts
│       └── aiApisViaBackend.ts
│
├── configs/
│   └── pagePaths.ts
│
├── hooks/
│   └── useAgentCreationAllowance.ts
│
└── components/
    ├── ai/
    │   └── AgentAvatar.tsx
    ├── ui/
    └── dialogs/
```

---

## 2. Page-Level Responsibilities (Routes)

### 2.1 Template Selection

**File**

```
src/pages/dashboard/Subscriber/AiAgents/AddAiAgentTemplatePage.tsx
```

**Purpose**

- Entry point for agent creation
- Displays templates allowed by the user’s subscription

**Key Responsibilities**

- Fetch all templates
- Fetch templates enabled for current subscription
- Enforce agent creation limits
- Navigate to Initialization page

**Key APIs Used**

- `useGetTemplatesQuery`
- `useGetSelectedTemplatesQuery`
- `useAgentCreationAllowance`

**Navigation**

```
pagePaths.aiAgent.initialization(templateId)
```

---

### 2.2 Agent Initialization (Step 1)

**File**

```
src/pages/dashboard/Subscriber/AiAgents/AddAiAgentInitializationPage.tsx
```

**Purpose**

- Creates the base AI Agent record
- Collects agent name, avatar, color
- Maps selected template → workflow entry point

**Key Responsibilities**

- Create agent (Step One)
- Upload avatar to S3 (presigned URL)
- Attach template to agent
- Route to correct workflow based on template

**Template → Workflow Mapping**

```ts
const TEMPLATE_WORKFLOW_STEPS = {
	LeadLens: 0,
	"Qualification Studio": 1,
	"Qualification Studio (Email)": 2,
	"Intelligent Meeting Preparation": 3,
	"Advanced SupportFlow": 5,
};
```

**Key APIs Used**

- `useCreateAiAgentStepOneMutation`
- `useUpdateAiAgentTemplateMutation`
- `useGetPresignedS3UrlMutation`

---

## 3. Workflow Pages (Agent Logic Configuration)

> Each workflow page is **template-specific** and controls agent behavior through **Agent Nodes**.

---

### 3.1 Workflow 0 – LeadLens

**File**

```
AddAiAgentWorkFlow0Page.tsx
```

**Use Case**
Inbound lead qualification + CRM automation

**Key Nodes**
| Order | Node Key | Purpose |
|------|---------|---------|
| 1 | select_channel | Choose inbound source |
| 2 | ai_qualify | AI prompt + knowledge |
| 3 | crm_automation | Push to CRM |
| 4 | calendly_booking | Qualified lead booking |
| 5 | deployment | Launch |

**Navigation Target**

```
pagePaths.aiAgent.deploy("add", 3, agentId)
```

---

### 3.2 Workflow 1 – Qualification Studio (Chat)

**File**

```
AddAiAgentWorkFlow1Page.tsx
```

**Use Case**
Conversational qualification with CRM sync

**Distinct Features**

- Agent personality configuration
- CRM integration
- Chat customization

**Deployment Route**

```
pagePaths.aiAgent.deploy("add", 1, agentId)
```

---

### 3.3 Workflow 2 – Qualification Studio (Email)

**File**

```
AddAiAgentWorkFlow2Page.tsx
```

**Use Case**
Email-based qualification flows

**Differences from Workflow 1**

- Email-specific prompts
- Email payload structures
- Similar node lifecycle and deployment

---

### 3.4 Workflow 3 – Intelligent Meeting Preparation

**File**

```
AddAiAgentWorkFlow3Page.tsx
```

**Use Case**
Pre-meeting research and briefing automation

**Outcome**

- Skips traditional chatbot deployment
- Routes to Profile Pilot success UI

**Deployment Target**

```
pagePaths.aiAgent.deploy("add", 3, agentId)
```

---

### 3.5 Workflow 5 – Advanced SupportFlow

**File**

```
AddAiAgentWorkFlow5Page.tsx
```

**Use Case**
Document-driven support agent

**Key Features**

- Knowledge base upload
- API testing node
- Advanced evaluation checks

**Deployment Target**

```
pagePaths.aiAgent.deploy("add", 3, agentId)
```

---

## 4. Deployment Pages

### 4.1 Deployment 0 – Website Chatbot Embed

**File**

```
AddAiAgentDeploymentPage0.tsx
```

**Purpose**

- Generate embed snippet
- Provide shareable chatbot link

**Key Logic**

- Reads published agent
- Builds script tag dynamically
- Clipboard copy actions

---

### 4.2 Deployment 1 – Review & Publish

**File**

```
AddAiAgentDeploymentPage1.tsx
```

**Purpose**

- Review agent
- Publish agent
- Show success modal

**Key API**

- `usePublishAiAgentMutation`

---

### 4.3 Deployment 3 – Final Launch Router

**File**

```
AddAiAgentDeploymentPage3.tsx
```

**Purpose**

- Decide post-publish destination

**Routing Logic**

```ts
if (selectedChannel === "website_chatbot") {
	navigate(DeploymentPage0);
} else {
	navigate(MyAgentsList + SuccessModal);
}
```

---

## 5. Shared Infrastructure

### Routing

```
src/configs/pagePaths.ts
```

- Central authority for all AI Agent routes

### API Layer

```
src/store/api/
```

- RTK Query based
- Strong separation of agent vs node vs template

### Agent Nodes (Core Concept)

**File**

```
src/store/api/agentNodeApi.ts
```

Agent behavior is **entirely driven** by nodes.
Workflow pages only:

- Create
- Update
- Validate

They do NOT execute logic.

---

## 6. Mental Model Summary

- **Agent** = identity + metadata
- **Template** = workflow entry point
- **Workflow page** = UI for building nodes
- **Node** = real behavior
- **Deployment** = publishing + exposure

---

## 7. Safe Extension Rules

When adding a new workflow:

1. Create a new `AddAiAgentWorkFlowXPage.tsx`
2. Add template → workflow mapping
3. Define nodeCatalog keys
4. Route to deployment
5. Do NOT bypass node persistence

---

This document should be kept alongside the main README and updated whenever workflows or templates change.
