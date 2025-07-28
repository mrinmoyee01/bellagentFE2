import type { iTemplate } from "./templateTypes";

export interface iAiAgent {
    id: string;
    userId: string;
    name: string;
    description: string;
    personaDescription?: string;
    persona?: string;
    inboundLeadTemplate?: { id: string; name: string };
    connectorChannel?: { id: string; name: string };
    integrationCustomerId: string
    crmMailId?: string;
    crmPayload?: Record<string, any>;
    calendyLink?: string;
    profilePic?: string;
    // profilePicUrl?: string;
    calendyNote?: string;
    isPublish: boolean;
    createdAt: string;
    updatedAt: string;
    template: iTemplate
}

export interface iCreateAiAgentStepOneRequest {
    name: string;
    description: string;
    profilePic?: string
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

export const supportedFileTypes = [
  '.pdf',
  '.xls',
  '.xlsx',
  '.csv',
  '.jpg',
  '.jpeg',
  '.doc',
  '.docx',
  '.txt'
] as const;
