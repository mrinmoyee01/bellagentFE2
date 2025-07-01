export interface iTemplateQuestion {
    id: string;
    template_id: string;
    agent_id: string;
    question: string;
    template: { id: string; name: string; description: string };
    agent: { id: string; name: string; description: string };
    created_at: string;
    updated_at: string;
}

export interface iCreateTemplateQuestionRequest {
    template_id: string;
    agent_id: string;
    question: string;
}

export interface iUpdateTemplateQuestionRequest {
    template_id?: string;
    agent_id?: string;
    question?: string;
}
