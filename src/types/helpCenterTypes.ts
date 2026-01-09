export interface iHelp {
	id: string;
	subject: string;
	message: string;
	status: "resolved" | "open" | "inprogress";
	unreadForAdmin: number;
	unreadForUser: number;
	createdAt: Date;
	updatedAt?: Date;
	userId: string;
	messages?: iHelpMessage[]; // ✅ Add this if your API includes it
}

export interface iCreateHelpRequest {
	subject: string;
	message: string;
}

export interface iUpdateHelpRequest {
	subject?: string;
	message?: string;
	status: "resolved" | "open" | "inprogress";
}

export interface iHelpMessage {
	id: string;
	sender: "admin" | "user";
	content: string;
	createdAt: Date;
}
