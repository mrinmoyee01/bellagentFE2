export interface iAgentNode {
    id: string;
    template: { id: string; name: string };
    agent: { id: string; name: string, profilePic : string };
    nodeCatalog: { id: string; key: string; name: string; type: string };
    nodeOrder: number;
    isActive: boolean;
    config: Record<string, any>;
    createdAt: string;
    updatedAt: string;
}

export interface iCreateAgentNodeRequest {
    templateId: string;
    agentId: string;
    nodeCatalogId?: string;
    nodeCatalogKey?: string;
    nodeOrder: number;
    isActive?: boolean;
    config?: Record<string, any>;
}

export interface iUpdateAgentNodeRequest {
    templateId?: string;
    agentId?: string;
    nodeCatalogId?: string;
    nodeOrder?: number;
    isActive?: boolean;
    config?: Record<string, any>;
}


export interface ICompanyDataField {
    key: string;
    label: string;
    value: string | null | string[];
}

export interface ILeadData {
    summary: string[] | null;
    company_data: ICompanyDataField[];
    priority_score: number;
    confidence_score: number;
    qualification_status: string;
}

export interface ICrmSyncResponse {
    launchedFlowRunIds: string[];
}

export interface ICrmSync {
    status: string;
    response: ICrmSyncResponse;
}

export interface iEnrichedCompany {
    status: string;
    crmSync?: ICrmSync;
    lead_data: ILeadData;
    processed: boolean;
}
