export class MrzError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MrzError";
  }
}

export class UnsupportedFormatError extends MrzError {
  constructor(detail: string) {
    super(`Unsupported MRZ format: ${detail}`);
    this.name = "UnsupportedFormatError";
  }
}
