export interface iTemplateApp {
    id: string;
    template: {
        id: string;
        userId: string;
        name: string;
        description?: string;
    };
    app: {
        id: string;
        key: string;
        name: string;
        slug: string;
        displayImage: string | null;
        integrationAppId: string
        type: "integration_app" | 'custom'
    };
    createdAt: string;
    updatedAt: string;
}


export interface iCreateTemplateAppRequest {
    templateId: string;
    appId: string;
}


export interface iUpdateTemplateAppRequest {
    templateId?: string;
    appId?: string;
}
