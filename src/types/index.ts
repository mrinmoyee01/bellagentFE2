export type ReqParams = {
  [key: string]: any
}

export interface ApiResponse<T> {
  success: boolean;
  status: number;
  message: string;
  data: T;
  error: any;
}

export interface CustomModalProps {
    open: boolean;
    onClose: () => void;
}