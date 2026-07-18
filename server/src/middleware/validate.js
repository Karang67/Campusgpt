import { AppError } from "../utils/AppError.js";

/**
 * Joi validation middleware
 * @param {import("joi").Schema} schema - Joi schema to validate req.body against
 */
export const validate = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true,
  });

  if (error) {
    const message = error.details.map((d) => d.message).join(". ");
    return next(new AppError(message, 400));
  }

  req.body = value; // Replace with sanitized/defaulted value
  next();
};
