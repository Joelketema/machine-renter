import { useMutation } from "@tanstack/react-query";
import { authService } from "@/services/auth/authService";
import { LoginPayload } from "@/types";
import { RenterRegisterPayload } from "@/types/account";

export const useLoginMutation = () => {
  return useMutation({
    mutationFn: (payload: LoginPayload) => authService.login(payload),
  });
};

export const useConfirmOtpMutation = () => {
  return useMutation({
    mutationFn: ({ otp, jwtToken }: { otp: string; jwtToken: string }) =>
      authService.confirmOtp(otp, jwtToken),
  });
};

// Alias so OtpPage.tsx doesn't break
export const useOtpMutation = useConfirmOtpMutation;

export const useRenterRegisterMutation = () => {
  return useMutation({
    mutationFn: (payload: RenterRegisterPayload) => authService.register(payload),
  });
};

export const useConfirmMobileMutation = () => {
  return useMutation({
    mutationFn: ({ mobile, otp }: { mobile: string; otp: string }) =>
      authService.confirmMobile(mobile, otp),
  });
};

export const useGenerateMobileOtpMutation = () => {
  return useMutation({
    mutationFn: (mobile: string) => authService.generateMobileOtp(mobile),
  });
};
