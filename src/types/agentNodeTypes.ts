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
    status: string; // "success" | "failed" | etc
    crmSync?: {
        status: string; // "success" | "failed" | etc
        response: any;
    };
    lead_data: {
        summary: string[];
        company_data: {
            industry?: string;
            company_name: string;
            company_size?: string;
        };
        priority_score: number;
        confidence_score: number;
        qualification_status: string; // "Qualified" | "Unqualified" | etc
    };
    processed: boolean;
}
