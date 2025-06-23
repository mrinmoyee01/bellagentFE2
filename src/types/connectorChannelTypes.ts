
export interface iConnectorChannel {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface iCreateConnectorChannelRequest {
  name: string;
}

export interface iUpdateConnectorChannelRequest {
  name?: string;
}
