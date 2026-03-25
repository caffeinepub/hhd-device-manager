import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  Condition,
  Device,
  DeviceStatus,
  Employee,
  HandoverRecord,
  Shift,
} from "../backend";
import { useActor } from "./useActor";

export function useAllHandovers() {
  const { actor, isFetching } = useActor();
  return useQuery<HandoverRecord[]>({
    queryKey: ["allHandovers"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllHandovers();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useActiveHandovers() {
  const { actor, isFetching } = useActor();
  return useQuery<HandoverRecord[]>({
    queryKey: ["activeHandovers"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getActiveHandovers();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useDevicesByStatus(status: DeviceStatus) {
  const { actor, isFetching } = useActor();
  return useQuery<Device[]>({
    queryKey: ["devices", status],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getDevicesByStatus(status);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAllDevices() {
  const { actor, isFetching } = useActor();
  return useQuery<Device[]>({
    queryKey: ["allDevices"],
    queryFn: async () => {
      if (!actor) return [];
      const [available, handedOut, damaged] = await Promise.all([
        actor.getDevicesByStatus("available" as DeviceStatus),
        actor.getDevicesByStatus("handedOut" as DeviceStatus),
        actor.getDevicesByStatus("damaged" as DeviceStatus),
      ]);
      return [...available, ...handedOut, ...damaged];
    },
    enabled: !!actor && !isFetching,
  });
}

export function useEmployeesByDepartment(department: string) {
  const { actor, isFetching } = useActor();
  return useQuery<Employee[]>({
    queryKey: ["employees", department],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getEmployeesByDepartment(department);
    },
    enabled: !!actor && !isFetching && !!department,
  });
}

export function useIsAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useRecordHandover() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (record: HandoverRecord) => {
      if (!actor) throw new Error("Not connected");
      return actor.recordHandover(record);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allHandovers"] });
      queryClient.invalidateQueries({ queryKey: ["activeHandovers"] });
      queryClient.invalidateQueries({ queryKey: ["allDevices"] });
    },
  });
}

export function useMarkReturn() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      handoverId,
      condition,
      returnNotes,
      returnedAt,
    }: {
      handoverId: bigint;
      condition: Condition;
      returnNotes: string | null;
      returnedAt: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.markReturn(handoverId, condition, returnNotes, returnedAt);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allHandovers"] });
      queryClient.invalidateQueries({ queryKey: ["activeHandovers"] });
      queryClient.invalidateQueries({ queryKey: ["allDevices"] });
    },
  });
}

export function useAddDevice() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      serialNumber,
      department,
    }: { serialNumber: string; department: string }) => {
      if (!actor) throw new Error("Not connected");
      return actor.addDevice(serialNumber, department);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allDevices"] });
    },
  });
}

export function useAddEmployee() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (employee: Employee) => {
      if (!actor) throw new Error("Not connected");
      return actor.addEmployee(employee);
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({
        queryKey: ["employees", vars.department],
      });
    },
  });
}

export function useHandoversByShift(shift: Shift | "") {
  const { actor, isFetching } = useActor();
  return useQuery<HandoverRecord[]>({
    queryKey: ["handoversByShift", shift],
    queryFn: async () => {
      if (!actor || !shift) return [];
      return actor.getHandoversByShift(shift as Shift);
    },
    enabled: !!actor && !isFetching && !!shift,
  });
}

export function useHandoversByDepartment(department: string) {
  const { actor, isFetching } = useActor();
  return useQuery<HandoverRecord[]>({
    queryKey: ["handoversByDept", department],
    queryFn: async () => {
      if (!actor || !department) return [];
      return actor.getHandoversByDepartment(department);
    },
    enabled: !!actor && !isFetching && !!department,
  });
}
