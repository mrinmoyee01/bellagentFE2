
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
  token: string;
}


