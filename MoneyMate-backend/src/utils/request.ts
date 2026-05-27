import type { Request } from "express";

export const getUserId = (request: Request) => request.userId ?? "";

export const getRouteParam = (request: Request, key: string) =>
  String(request.params[key] ?? "");

export const getQueryString = (value: unknown) =>
  typeof value === "string" ? value : undefined;
