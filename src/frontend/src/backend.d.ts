import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface HandoverRecord {
    id: bigint;
    date: string;
    isReturned: boolean;
    shift: Shift;
    employeeId: string;
    returnNotes?: string;
    department: string;
    deviceSerial: string;
    conditionAtHandover: Condition;
    conditionAtReturn?: Condition;
    returnedAt?: string;
}
export interface Employee {
    name: string;
    employeeId: string;
    department: string;
}
export interface Device {
    status: DeviceStatus;
    serialNumber: string;
    department: string;
}
export interface UserProfile {
    name: string;
    department?: string;
}
export enum Condition {
    damaged = "damaged",
    fair = "fair",
    good = "good"
}
export enum DeviceStatus {
    damaged = "damaged",
    available = "available",
    handedOut = "handedOut"
}
export enum Shift {
    morning = "morning",
    night = "night",
    afternoon = "afternoon"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addDevice(serialNumber: string, department: string): Promise<void>;
    addEmployee(employee: Employee): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    getActiveHandovers(): Promise<Array<HandoverRecord>>;
    getAllHandovers(): Promise<Array<HandoverRecord>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getDevicesByStatus(status: DeviceStatus): Promise<Array<Device>>;
    getEmployeesByDepartment(department: string): Promise<Array<Employee>>;
    getHandoversByDepartment(department: string): Promise<Array<HandoverRecord>>;
    getHandoversByShift(shift: Shift): Promise<Array<HandoverRecord>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    markDeviceDamaged(serialNumber: string): Promise<void>;
    markReturn(handoverId: bigint, condition: Condition, returnNotes: string | null, returnedAt: string): Promise<void>;
    recordHandover(record: HandoverRecord): Promise<bigint>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
}
