// src/types/agentNodeTypes.ts

// Company data field for lead enrichment
export interface ICompanyDataField {
    key: string;
    label: string;
    value: string | null | string[];
}

// Lead data structure including company_data and scores
export interface ILeadData {
    summary: string[] | null;
    company_data: ICompanyDataField[];
    priority_score: number;
    confidence_score: number;
    qualification_status: string;
}

// CRM sync response wrapper
export interface ICrmSyncResponse {
    launchedFlowRunIds: string[];
}

// CRM sync details including status and response
export interface ICrmSync {
    status: string;
    response: ICrmSyncResponse;
}

// AgentNode entity shape
export interface iAgentNode {
    id: string;
    template: { id: string; name: string };
    agent: { id: string; name: string; profilePic: string };
    nodeCatalog: { id: string; key: string; name: string; type: string };
    nodeOrder: number;
    isActive: boolean;
    config: Record<string, any>;
    createdAt: string;
    updatedAt: string;
}

// Payload for creating an AgentNode
export interface iCreateAgentNodeRequest {
    templateId: string;
    agentId: string;
    nodeCatalogId?: string;
    nodeCatalogKey?: string;
    nodeOrder: number;
    isActive?: boolean;
    config?: Record<string, any>;
}

// Payload for updating an AgentNode
export interface iUpdateAgentNodeRequest {
    templateId?: string;
    agentId?: string;
    nodeCatalogId?: string;
    nodeCatalogKey?: string;
    nodeOrder?: number;
    isActive?: boolean;
    config?: Record<string, any>;
}

// Enriched company info returned by CRM-sync nodes
export interface iEnrichedCompany {
    status: string;
    crmSync?: ICrmSync;
    lead_data: ILeadData;
    processed: boolean;
}

// Single input field definition for flow node runs
export interface iInputField {
    key: string;
    label: string;
    value: string;
    ansType: string;
}

// Data payload for a FlowNodeRun
export interface iFlowNodeRunData {
    id: string;
    nodeKey: string;
    status: string;
    inputData: iInputField[][];  // 2D array to match nested inputs
    outputData: any;             // refine type if known
    errorMessage: string | null;
    startedAt: string;
    finishedAt: string | null;
    percentage: number;
    createdAt: string;
    updatedAt: string;
}

// Standard API response wrapper for FlowNodeRun endpoints
export interface iFlowNodeRunResponse {
    success: boolean;
    message: string;
    data: iFlowNodeRunData;
}
