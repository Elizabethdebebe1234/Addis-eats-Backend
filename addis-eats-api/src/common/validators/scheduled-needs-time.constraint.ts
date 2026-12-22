import {
  type ValidationArguments,
  ValidatorConstraint,
  type ValidatorConstraintInterface,
} from "class-validator";

@ValidatorConstraint({
  name: "scheduledNeedsTime",
  async: false,
})
export class ScheduledNeedsTime
  implements ValidatorConstraintInterface
{
  validate(value: unknown, args: ValidationArguments): boolean {
    const order = args.object as {
      isScheduled?: boolean;
    };

    if (!order.isScheduled) {
      return true;
    }

    if (!(value instanceof Date)) {
      return false;
    }

    return (
      !Number.isNaN(value.getTime()) &&
      value.getTime() > Date.now()
    );
  }

  defaultMessage(): string {
    return "scheduledFor must be a valid future date when isScheduled is true.";
  }
}