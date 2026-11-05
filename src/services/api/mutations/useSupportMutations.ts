import { useMutation } from "@tanstack/react-query";
import {
  supportService,
  SendSupportMessagePayload,
} from "@/services/support/supportService";

export const useSendSupportMessageMutation = () => {
  return useMutation({
    mutationFn: (payload: SendSupportMessagePayload) =>
      supportService.sendMessage(payload),
  });
};
