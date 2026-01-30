export type ReqParams = {
	[key: string]: any;
};

interface ApiMeta {
	pagination: {
		page: number;
		limit: number;
		total: number;
		totalPages: number;
	};
}

export interface ApiResponse<T> {
	success: boolean;
	status: number;
	message: string;
	data: T;
	error: any;
	meta?: ApiMeta;
}

export interface CustomModalProps {
	open: boolean;
	onClose: () => void;
}
