import {
  registerDecorator,
  type ValidationOptions,
} from "class-validator";

export function IsTeleBirrNumber(
  validationOptions?: ValidationOptions,
) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: "isTeleBirrNumber",
      target: object.constructor,
      propertyName,
      options: validationOptions,
      validator: {
        validate(value: unknown) {
          return (
            typeof value === "string" &&
            /^(?:\+251|0)9\d{8}$/.test(value)
          );
        },
        defaultMessage() {
          return "Enter a valid TeleBirr number: 09xxxxxxxx or +2519xxxxxxxx.";
        },
      },
    });
  };
}