import type { ReqParams } from "@/types";
import axiosInstance from "./axiosInstance";

export default class AuthService {
  static async login(params: ReqParams = {}) {
    const response = await axiosInstance.post("/auth/login", params);
    return response.data;
  }

  static async register(params: ReqParams = {}) {
    const response = await axiosInstance.post("/auth/signup", params);
    return response.data;
  }

  static async logout(params: ReqParams = {}) {
    const response = await axiosInstance.post("/auth/logout", params);
    return response.data;
  }

  static async forgotPassword(params: ReqParams = {}) {
    const response = await axiosInstance.post("/auth/forgot-password", params);
    return response.data;
  }
  
  static async resetPassword(params: ReqParams = {}) {
    const response = await axiosInstance.post("/auth/reset-password", params);
    return response.data;
  }

  static async getProfile(params: ReqParams = {}) {
    const response = await axiosInstance.get("/auth/profile", { params });
    return response.data;
  }
}