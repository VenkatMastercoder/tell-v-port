import { useMutation } from "@tanstack/react-query";
import {
  verifyOtpApi,
  resendOtpApi,
  loginUserApi,
  validateReferralIdApi,
  sendOtpApi,
} from "./queries";
import { LoginUserValues, OtpResendValues, OtpVerificationValues } from "../../../types/auth/types";
import useUserStore from "../../../store/useStore";

// Mutation for verifying OTP
export function useVerifyOtpMutation() {

  const setUser = useUserStore((state: any) => state.setUser);
  const setTokens = useUserStore((state: any) => state.setTokens);

  return useMutation<any, Error, OtpVerificationValues>({
    mutationFn: (data: OtpVerificationValues) => verifyOtpApi(data),
    onSuccess: (data) => {
      setUser({
        s_no: data.data.s_no,
        user_id: data.data.user_id,
        name: data.data.name,
        age: data.data.age,
        mobile_number: data.data.mobile_number,
        email: data.data.email,
        address: data.data.address,
        role: data.data.role,
        createdAt: data.data.createdAt,
        updatedAt: data.data.updatedAt,
        dummyIdCount: data.data.dummyIdCount,
      });
      setTokens({ tokens: data.data.tokenData });
    },
    onError: (error: Error) => {},
  });
}

// Mutation for resending OTP
export function useResendOtpMutation() {
  return useMutation<any, Error, OtpResendValues>({
    mutationFn: (data: OtpResendValues) => resendOtpApi(data),
    onSuccess: (data) => {},
    onError: (error: Error) => {},
  });
}

// Mutation for Login
export function useLoginUserMutation() {
  return useMutation<any, Error, LoginUserValues>({
    mutationFn: (data: LoginUserValues) => loginUserApi(data.mobile_number),
    onSuccess: (data) => {},
    onError: (error: Error) => {},
  });
}

export const useValidateReferralIdMutation = () => {
  return useMutation({
    mutationFn: (referralId: string) => validateReferralIdApi(referralId),
    onSuccess: (data) => {},
    onError: (error: Error) => {},
  });
};

// Mutation to send OTP
export const useSendOtpMutation = () => {
  return useMutation({
    mutationFn:(data:any) => sendOtpApi(data),
    onSuccess: (data) => {},
    onError: (error: Error) => {},
  });
};