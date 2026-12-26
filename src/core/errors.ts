import type { ZodIssue } from "zod";

export class SatuSehatError extends Error {
  public override readonly cause?: unknown;

  public constructor(message: string, options?: { cause?: unknown }) {
    super(message);
    this.name = "SatuSehatError";
    this.cause = options?.cause;
  }
}

export class SatuSehatConfigError extends SatuSehatError {
  public constructor(message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = "SatuSehatConfigError";
  }
}

/** A builder cannot build a resource because a link or a part of its input is missing. */
export class SatuSehatBuilderError extends SatuSehatError {
  public constructor(message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = "SatuSehatBuilderError";
  }
}

export class SatuSehatValidationError extends SatuSehatError {
  public readonly issues: ZodIssue[];
  /**
   * The answer of SATUSEHAT when it could not be validated. The request itself succeeded, so after
   * a create the resource is already stored: read its id here instead of sending it again.
   */
  public readonly response?: unknown;

  public constructor(
    message: string,
    issues: ZodIssue[],
    options?: { cause?: unknown; response?: unknown },
  ) {
    super(message, options);
    this.name = "SatuSehatValidationError";
    this.issues = issues;
    this.response = options?.response;
  }
}

export class SatuSehatApiError extends SatuSehatError {
  public readonly status: number;
  public readonly response: unknown;

  public constructor(
    message: string,
    status: number,
    response: unknown,
    options?: { cause?: unknown },
  ) {
    super(message, options);
    this.name = "SatuSehatApiError";
    this.status = status;
    this.response = response;
  }
}
