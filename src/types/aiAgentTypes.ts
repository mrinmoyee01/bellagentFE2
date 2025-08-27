import type { iTemplate } from "./templateTypes";

export interface iAiAgent {
    id: string;
    userId: string;
    name: string;
    description: string;
    personaDescription?: string;
    persona?: string;
    isPublished?: boolean;
    inboundLeadTemplate?: { id: string; name: string };
    connectorChannel?: { id: string; name: string };
    integrationCustomerId: string;
    crmMailId?: string;
    crmPayload?: Record<string, any>;
    calendyLink?: string;
    profilePic?: string;
    // profilePicUrl?: string;
    calendyNote?: string;
    isPublish: boolean;
    createdAt: string;
    updatedAt: string;
    template: iTemplate;
}

export interface iCreateAiAgentStepOneRequest {
    name: string;
    description: string;
    profilePic?: string;
}

export interface iUpdatePersonaRequest {
    agentId: string;
    persona: string;
}

export interface iUpdateTemplateRequest {
    agentId: string;
    templateId: string;
}

export interface iUpdateFinalStepRequest {
    connectorChannel: string;
    crmMailId: string;
    crmPayload?: Record<string, any>;
    calendyLink?: string;
    calendyNote?: string;
}

export interface iUpdateAiAgentRequest {
    name?: string;
    description?: string;
    profilePic?: string;
    persona?: string;
    inboundLeadTemplate?: string;
    connectorChannel?: string;
    crmMailId?: string;
    crmPayload?: Record<string, any>;
    calendyLink?: string;
    calendyNote?: string;
}

export const supportedFileTypes = [".pdf", ".xls", ".xlsx", ".csv", ".doc", ".docx", ".txt"] as const;

// Main flow run structure
export interface iFlowRun {
    id: string;
    message: string | null;
    template: iTemplates;
    agent: iAgent;
    status: "success" | "failed" | "running" | "pending";
    startedAt: string;
    finishedAt: string;
    createdAt: string;
    updatedAt: string;
    nodeRuns: iNodeRun[];
}

// Template structure
export interface iTemplates {
    id: string;
    name: string;
    description: string;
    createdAt: string;
    updatedAt: string;
}

// Agent structure
export interface iAgent {
    id: string;
    userId: string;
    template: iTemplates;
    name: string;
    description: string;
    profilePic: string;
    integrationCustomerId: string;
    persona: string;
    isPublished: boolean;
    createdAt: string;
    updatedAt: string;
}

// Node run structure
export interface iNodeRun {
    id: string;
    nodeKey: string;
    status: "success" | "failed" | "running" | "pending";
    inputData: any; // Can be various types depending on the node
    outputData: any; // Can be various types depending on the node
    errorMessage: string | null;
    startedAt: string;
    finishedAt: string;
    percentage: number;
    createdAt: string;
    updatedAt: string;
}

// Company enrichment specific types
export interface iCompanyEnrichmentInput {
    prompt: string;
    messageData: iCompanyMessageData[];
    selectedField: string[];
}

export interface iCompanyMessageData {
    link: string;
    name: string;
    enrichedData: iCompanyEnrichedData;
}

export interface iCompanyEnrichedData {
    id: string;
    url: string;
    logo: iLogoImage[];
    name: string;
    type: CompanyType;
    funding?: iFundingInfo;
    tagline: string;
    website: string;
    claimable: boolean;
    locations: iLocation[];
    public_id: string;
    founded_on: number | null;
    industries: string[];
    description: string;
    headquarter: iHeadquarter;
    staff_count: number;
    specialities: string[];
    crunchbase_url: string | null;
    followers_count: number;
    background_cover: iLogoImage[];
    staff_count_range: iStaffCountRange;
}

export interface iLogoImage {
    url: string;
    width: number;
    height: number;
    expires_at: number;
}

export type CompanyType = "PUBLIC_COMPANY" | "PRIVATELY_HELD" | "SELF_OWNED" | "SELF_EMPLOYED";

export interface iFundingInfo {
    rounds: number;
    last_round: iFundingRound;
    updated_at: number;
}

export interface iFundingRound {
    type: string;
    raised: {
        amount: string | null;
        currency: string | null;
    };
    announced_on: {
        day: number;
        year: number;
        month: number;
    };
    lead_investors: iInvestor[];
    num_other_investors: number;
    round_crunchbase_url: string;
    investors_crunchbase_url: string;
}

export interface iInvestor {
    name: {
        text: string;
    };
    image: {
        attributes: Array<{
            imageUrl: string;
            sourceType: string;
        }>;
    };
    investorCrunchbaseUrl: string;
}

export interface iLocation {
    city: string;
    country: string;
    first_line: string | null;
    headquarter: boolean;
    postal_code: string | null;
    geographic_area: string | null;
}

export interface iHeadquarter {
    city: string | null;
    country: string | null;
    first_line: string | null;
    postal_code: string | null;
    geographic_area: string | null;
}

export interface iStaffCountRange {
    from?: number;
    to?: number;
}

// Company enrichment output types
export interface iCompanyEnrichmentOutput {
    status: "success" | "failed";
    examples: Record<string, any>;
    enriched_companies: iEnrichedCompanyResult[];
}

export interface iEnrichedCompanyResult {
    status: "success" | "failed";
    lead_data: iLeadData;
}

export interface iLeadData {
    company_data: iCompanyDataField[];
    qualification_status: boolean;
}

export interface iCompanyDataField {
    key: string;
    label: string;
    value: any; // Can be string, number, array, object
    ansType: "string" | "integer" | "boolean" | "array" | "object";
}

// Input data for company enrichment
export interface iCompanyInput {
    key: string;
    label: string;
    value: string;
    ansType: "string";
}

// Enriched companies output for first node run
export interface iEnrichedCompaniesOutput {
    enrichedCompanies: (iEnrichedCompanyData | iEnrichedCompanyError)[];
}

export interface iEnrichedCompanyData {
    link: string;
    name: string;
    enrichedData: iCompanyEnrichedData;
}

export interface iEnrichedCompanyError {
    link: string;
    name: string;
    error: string;
}
