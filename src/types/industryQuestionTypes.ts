export interface iIndustryQuestion {
    id: string;
    industry_id: string;
    question: string;
    industry: {
        id: string;
        name: string;
    };
    createdAt: string;
    updatedAt: string;
}

export interface iCreateIndustryQuestionRequest {
    industry_id: string;
    question: string;
}

export interface iUpdateIndustryQuestionRequest {
    industry_id?: string;
    question?: string;
}
