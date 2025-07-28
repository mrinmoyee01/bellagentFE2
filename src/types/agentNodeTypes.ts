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
    nodeCatalogKey?: string;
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

export interface iInputField {
  key: string;
  label: string;
  value: string;
  ansType: string;
}

export interface iFlowNodeRunData {
  id: string;
  nodeKey: string;
  status: string;
  inputData: iInputField[][];
  outputData: any; // Use a more specific type if known
  errorMessage: string | null;
  startedAt: string;
  finishedAt: string | null;
  percentage: number;
  createdAt: string;
  updatedAt: string;
}

export interface iFlowNodeRunResponse {
  success: boolean;
  message: string;
  data: iFlowNodeRunData;
}