import * as Joi from 'joi';

export const envValidationSchema = Joi.object({
  NODE_ENV: Joi.string()
    .valid('development', 'staging', 'production', 'test')
    .default('development'),
  PORT: Joi.number().port().default(3001),
  DATABASE_URL: Joi.string().required(),
  JWT_SECRET: Joi.string().min(16).required(),
  JWT_EXPIRES_IN: Joi.string().default('1d'),
  CORS_ORIGIN: Joi.string().default('*'),
  ENABLE_SWAGGER: Joi.string().valid('true', 'false').default('true'),
  APP_TIMEZONE: Joi.string().default('Asia/Jakarta'),
  DEFAULT_CURRENCY: Joi.string().default('IDR'),
  DEFAULT_TAX_RATE: Joi.number().min(0).max(100).default(11),
  DEFAULT_PRICE_TAX_INCLUDED: Joi.string().valid('true', 'false').default('false'),
  ALLOW_NEGATIVE_STOCK: Joi.string().valid('true', 'false').default('true'),
});
