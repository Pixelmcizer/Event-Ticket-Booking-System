import { api_endpoints } from "./api.endpoints";

export interface ApiResponse<T> {
  result: boolean;
  requestId: string;
  message: string;
  messageLBL?: string;
  statusCode?: number;
  payload: T;
}

export interface ArrayApiResponse<T> {
  result: boolean;
  requestId: string;
  message: string;
  messageLBL?: string;
  payload: {
    data: T[];
  };
}

interface PaginationMeta {
  itemsPerPage: number;
  totalItems: number;
  currentPage: number;
  totalPages: number;
  sortBy?: [string, "ASC" | "DESC" | string][] | string[][];
  filter?: Record<string, unknown>;
}
interface PaginationLinks {
  first?: string;
  previous?: string;
  current?: string;
  next?: string;
  last?: string;
}

interface PaginatedPayload<T> {
  data: T[];
  meta: PaginationMeta;
  links: PaginationLinks;
}

export interface PaginatedApiResponse<T> {
  requestId: string;
  result: boolean;
  statusCode: number;
  message: string;
  messageLBL?: string;
  payload: PaginatedPayload<T>;
}

type ExtractValues<T> = T extends { path: infer P }
  ? P extends (...args: never[]) => infer R
    ? R
    : P
  : T extends object
    ? { [K in keyof T]: ExtractValues<T[K]> }[keyof T]
    : never;

export type EndpointPath = ExtractValues<typeof api_endpoints>;

export interface ApiErrorBody {
  message?: string;
  code?: string;
  email?: string;
}
