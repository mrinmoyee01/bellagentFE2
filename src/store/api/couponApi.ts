import { apiSlice } from "@/store/slices/apiSlice";

/* ===============================
   Interfaces
=================================*/

export interface Coupon {
	id: string;
	couponName: string;
	couponDuration: "once" | "repeating" | "forever";
	discountType: number; //  1 = percentage, 2 = fixed
	couponAmount: number;
	isEligibleForFirstTime: boolean;
	isEligibleFirstTime?: boolean;
	createdAt: string;
	updatedAt: string;
}

export interface CouponFormData {
	couponName: string;
	couponDuration: "once" | "repeating" | "forever";
	discountType: number;
	couponAmount: number;
	isEligibleForFirstTime: boolean;
}

export interface CouponListResponse {
	success: boolean;
	message: string;
	data: Coupon[];
	limit: number;
	page: number;
	total: number;
}

export interface CouponResponse {
	success: boolean;
	message: string;
	data: Coupon;
}

/* ===============================
   API Injection
=================================*/

export const couponApi = apiSlice.injectEndpoints({
	endpoints: (builder) => ({
		// 🔹 Get All Coupons
		getCoupons: builder.query<CouponListResponse, { page: number; limit: number }>({
			query: ({ page, limit }) => `/subscription/prom-code?page=${page}&limit=${limit}`,
			providesTags: ["Coupon"],
		}),

		// 🔹 Create Coupon
		createCoupon: builder.mutation<CouponResponse, CouponFormData>({
			query: (couponData) => ({
				url: `/subscription/prom-code`,
				method: "POST",
				body: couponData,
			}),
			invalidatesTags: ["Coupon"],
		}),

		// 🔹 Delete Coupon
		deleteCoupon: builder.mutation<{ success: boolean; message: string }, string>({
			query: (id) => ({
				url: `/subscription/prom-code/${id}`,
				method: "DELETE",
			}),
			invalidatesTags: ["Coupon"],
		}),
	}),
});

export const { useGetCouponsQuery, useCreateCouponMutation, useDeleteCouponMutation } = couponApi;
