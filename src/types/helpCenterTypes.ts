export interface iHelp {
    id: string;
    subject: string;
    message: string;
    status: 'pending' | 'resolved' | 'closed' | 'open' | 'inprogress';
    createdAt: Date;
    updatedAt?: Date;
    messages?: iHelpMessage[]; // ✅ Add this if your API includes it
}

export interface iCreateHelpRequest {
    subject: string;
    message: string;
}

export interface iUpdateHelpRequest {
    subject?: string;
    message?: string;
     status: 'pending' | 'resolved' | 'closed' | 'open' | 'inprogress';
}

export interface iHelpMessage {
  id: string;
  sender: 'admin' | 'user';
  content: string;
  createdAt: Date;
}
