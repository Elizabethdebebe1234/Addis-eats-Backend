
import * as Joi from 'joi';

export const envValidationSchema = Joi.object({
  NODE_ENV: Joi.string()
    .valid('development', 'production', 'test')
    .default('development'),

  PORT: Joi.number().port().default(3000),

  JWT_ACCESS_SECRET: Joi.string().min(32).required(),
  JWT_REFRESH_SECRET: Joi.string().min(32).required(),

  WEB_ORIGIN: Joi.string()
    .uri()
    .default('http://localhost:3000'),

  REDIS_URL: Joi.string().uri().required(),

  UPLOAD_DIR: Joi.string().default('./uploads'),

  OPENAI_API_KEY: Joi.string().allow('').optional(),
  OPENAI_MODEL: Joi.string().default('gpt-4o-mini'),

  API_KEY: Joi.string().allow('').optional(),

  SMTP_HOST: Joi.string().allow('').optional(),
  SMTP_PORT: Joi.number().default(587),
  SMTP_USER: Joi.string().allow('').optional(),
  SMTP_PASS: Joi.string().allow('').optional(),
  MAIL_FROM: Joi.string().allow('').optional(),

  CORS_ORIGINS: Joi.string().allow('').optional(),
  LOG_LEVEL: Joi.string().default('info'),

  OBSERVE_APP_KEY: Joi.string().allow('').optional(),
  OBSERVE_APP_SECRET: Joi.string().allow('').optional(),

  EXPORT_OPENAPI: Joi.string().valid('0', '1').default('0'),
}).unknown(true);
