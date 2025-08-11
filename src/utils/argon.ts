import * as argon2 from 'argon2';

import { config } from '../config/env.ts';

export const hashPassword = async (password: string): Promise<string> => {
  return await argon2.hash(password, {
    type: argon2.argon2id,
    memoryCost: config.argon.memoryCost,
    timeCost: config.argon.timeCost,
    parallelism: config.argon.parallelism,
  });
};

export const comparePassword = async (
  password: string,
  hashedPassword: string
): Promise<boolean> => {
  return await argon2.verify(hashedPassword, password);
};
