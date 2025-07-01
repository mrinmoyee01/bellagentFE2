
export interface iConnectorChannel {
  id: string;
  template: {
    id: string;
    name: string;
    description: string;
    createdAt: string;
    updatedAt: string;
  };
  app: {
    id: string;
    key: string;
    name: string;
    slug: string;
    displayImage: string;
    type: string;
    integrationAppId: string;
    createdAt: string;
    updatedAt: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface iCreateConnectorChannelRequest {
  name: string;
}

export interface iUpdateConnectorChannelRequest {
  name?: string;
}
