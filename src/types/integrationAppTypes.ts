
export interface iGenerateCustomerTokenRequest {
  customerId: string;
}


export interface iGenerateCustomerTokenResponse {
  token: string;
}


export interface iCrmSyncCallbackRequest {
  customer_internal_id: string;
  crm_selection: string;
}


export interface iCrmSyncCallbackResponse {
  job_id: string;
  records: Array<{
    id: string;
    uri: string;
    name: string;
    fields: Record<string, unknown>;
    createdTime: string;
    updatedTime: string;
    unifiedFields: Record<string, unknown>;
  }>;
}


