import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface TransformationOutput {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface TransformationInput {
    context: Uint8Array;
    response: http_request_result;
}
export interface Monitor {
    id: string;
    url: string;
    status: Status;
    successChecks: bigint;
    name: string;
    createdAt: bigint;
    totalChecks: bigint;
    uptimePercent: number;
    responseTimeMs: bigint;
    lastChecked: bigint;
}
export interface Incident {
    id: string;
    startTime: bigint;
    resolved: boolean;
    endTime?: bigint;
    monitorId: string;
}
export interface http_header {
    value: string;
    name: string;
}
export interface http_request_result {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export enum Status {
    up = "up",
    down = "down",
    unknown_ = "unknown"
}
export interface backendInterface {
    addMonitor(url: string, name: string): Promise<Monitor>;
    checkAllMonitors(): Promise<Array<Monitor>>;
    checkMonitor(id: string): Promise<Monitor>;
    deleteMonitor(id: string): Promise<boolean>;
    getIncidents(monitorId: string): Promise<Array<Incident>>;
    getMonitors(): Promise<Array<Monitor>>;
    transform(input: TransformationInput): Promise<TransformationOutput>;
}
