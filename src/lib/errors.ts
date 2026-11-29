import { t } from "../i18n";


export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export class AuthRequiredError extends Error {
  constructor() {
    super(t("auth.required"));
    this.name = "AuthRequiredError";
  }
}

export class NotImplementedError extends Error {
  readonly endpoint: string;

  constructor(endpoint: string) {
    super(t("common.unavailable.body"));
    this.name = "NotImplementedError";
    this.endpoint = endpoint;
  }
}

export function errorMessage(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  return t("common.errorFallback");
}
