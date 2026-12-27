/**
 * Sometimes we need to check the ambiguity response
 */
export const fetchPropFromUnknown = <T>(obj: unknown, prop: string, defaultVal: T): T => {
  // @ts-expect-error Sometimes we need this JS spice
  const res = obj && typeof obj === "object" && prop in obj ? obj[prop] : defaultVal;
  return res ?? defaultVal;
};

export const unknownHasMessage = (obj: unknown): obj is { message: string } => {
  return (
    typeof obj === "object" && obj !== null && "message" in obj && typeof obj.message === "string"
  );
};

export const unknownHasText = (obj: unknown): obj is { text: string } => {
  return typeof obj === "object" && obj !== null && "text" in obj && typeof obj.text === "string";
};

/**
 * Checks if the error (or any error in its cause chain) is a timeout,
 * e.g. produced by AbortSignal.timeout and wrapped by upper layers
 */
export const isTimeoutError = (err: unknown): boolean => {
  let current: unknown = err;
  while (typeof current === "object" && current !== null) {
    if ("name" in current && current.name === "TimeoutError") {
      return true;
    }
    current = "cause" in current ? current.cause : undefined;
  }
  return false;
};
