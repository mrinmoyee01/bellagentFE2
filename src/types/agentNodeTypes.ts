export interface iAgentNode {
    id: string;
    template: { id: string; name: string };
    agent: { id: string; name: string };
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


export interface iEnrichedCompany {
    company_name: string;
    link: string;
    enrichedData?: Record<string, any>;
    crmSync?: {
        status: string;
        response: any;
    };
    error?: string;
}