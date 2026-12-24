import * as Joi from 'joi';

export const configSchema = Joi.object({
  MYSQL_HOST: Joi.string().required(),
  MYSQL_PORT: Joi.number().required(),
  MYSQL_USER: Joi.string().required(),
  MYSQL_PASSWORD: Joi.string().allow('').required(),
  MYSQL_DATABASE: Joi.string().required(),
  // Clé partagée par la gateway et tous les services
  SERVICE_API_KEY: Joi.string().min(16).required(),
});
