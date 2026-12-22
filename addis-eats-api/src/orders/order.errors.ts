export class OrderNotFoundError extends Error {
  constructor(public readonly id: number) {
    super(`Order ${id} not found`);
    this.name = "OrderNotFoundError";
  }
}

export class PaymentDeclinedError extends Error {
  constructor(
    public readonly phone: string,
    public readonly reason: string,
  ) {
    super(`TeleBirr declined ${phone}: ${reason}`);
    this.name = "PaymentDeclinedError";
  }
}

export class InvalidTransitionError extends Error {
  constructor(
    public readonly currentStatus: string,
    public readonly requestedStatus: string,
  ) {
    super(
      `Cannot change order status from ${currentStatus} to ${requestedStatus}.`,
    );
    this.name = "InvalidTransitionError";
  }
}