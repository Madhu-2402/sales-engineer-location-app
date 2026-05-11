const { z } = require('zod');

const registerBodySchema = z
  .object({
    username: z
      .string({ required_error: 'username is required' })
      .trim()
      .min(1, 'username cannot be empty')
      .max(64, 'username too long'),
    email: z
      .string({ required_error: 'email is required' })
      .trim()
      .email('invalid email')
      .transform((v) => v.toLowerCase()),
    password: z
      .string({ required_error: 'password is required' })
      .min(8, 'password must be at least 8 characters')
      .max(128, 'password too long'),
  })
  .strict();

const loginBodySchema = z
  .object({
    username: z
      .string({ required_error: 'username is required' })
      .trim()
      .min(1, 'username cannot be empty')
      .max(64, 'username too long'),
    password: z
      .string({ required_error: 'password is required' })
      .min(1, 'password cannot be empty')
      .max(128, 'password too long'),
  })
  .strict();

const verifyHeadersSchema = z
  .object({
    authorization: z
      .string({ required_error: 'Authorization header is required' })
      .min(1, 'Authorization header is required'),
  })
  .strict();

module.exports = {
  registerBodySchema,
  loginBodySchema,
  verifyHeadersSchema,
};
