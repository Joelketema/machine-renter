import { useMutation, useQueryClient } from "@tanstack/react-query";
import { accountService } from "@/services/account/accountService";
import {
  CreateStaffPayload,
  CreateRenterPayload,
  CreateOwnerPayload,
} from "@/types";

export const useApproveRenterMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number | string) => accountService.approveRenter(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["account", "renter"] });
    },
  });
};

export const useApproveOwnerMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number | string) => accountService.approveOwner(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["account", "owner"] });
    },
  });
};

export const useUpdateRenterPropertyMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      property,
      newValue,
    }: {
      id: number | string;
      property: string;
      newValue: string;
    }) => accountService.updateRenterProperty(id, property, newValue),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["account", "renter"] });
    },
  });
};

export const useUpdateOwnerPropertyMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      property,
      newValue,
    }: {
      id: number | string;
      property: string;
      newValue: string;
    }) => accountService.updateOwnerProperty(id, property, newValue),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["account", "owner"] });
    },
  });
};

export const useUpdateRenterPasswordMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      newPassword,
    }: {
      id: number | string;
      newPassword: string;
    }) => accountService.updateRenterPassword(id, newPassword),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["account", "renter"] });
    },
  });
};

export const useUpdateOwnerPasswordMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      newPassword,
    }: {
      id: number | string;
      newPassword: string;
    }) => accountService.updateOwnerPassword(id, newPassword),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["account", "owner"] });
    },
  });
};

export const useCreateStaffMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateStaffPayload) => accountService.createStaff(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["account", "staff"] });
    },
  });
};

export const useCreateRenterMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateRenterPayload) => accountService.createRenter(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["account", "renter"] });
    },
  });
};

export const useCreateOwnerMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateOwnerPayload) => accountService.createOwner(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["account", "owner"] });
    },
  });
};

export const useUpdateMyAccountPropertyMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ property, newValue }: { property: string; newValue: string }) =>
      accountService.updateMyAccountProperty(property, newValue),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["account", "myAccount"] });
    },
  });
};

export const useUpdateMyAccountPasswordMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (newValue: string) => accountService.updateMyAccountPassword(newValue),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["account", "myAccount"] });
    },
  });
};
