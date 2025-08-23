import 'dotenv/config';

export const CONFIG = {
  PORT: parseInt(process.env.PORT || '4000', 10),
  DISCOUNT_EVERY_N: parseInt(process.env.DISCOUNT_EVERY_N || '3', 10),
  CORS_ORIGIN: process.env.CORS_ORIGIN || '*',
};
