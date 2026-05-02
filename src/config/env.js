import dotenv from "dotenv";

dotenv.config();

function required(name) {
  const value = process.env[name];

  if (!value) {
    throw new Error(`❌ Missing environment variable: ${name}`);
  }

  return value;
}

function optional(name, fallback = null) {
  const value = process.env[name];
  return value && value.trim() ? value : fallback;
}

export const env = {
  PORT: Number(process.env.PORT || 3000),
  NODE_ENV: process.env.NODE_ENV || "development",
  DATABASE_URL: required("DATABASE_URL"),
  JWT: {
    ACCESS_SECRET: optional("JWT_ACCESS_SECRET", "dev-access-secret-change-me"),
    REFRESH_SECRET: optional("JWT_REFRESH_SECRET", "dev-refresh-secret-change-me"),
    ACCESS_EXPIRATION: process.env.JWT_ACCESS_EXPIRATION || "15m",
    REFRESH_EXPIRATION: process.env.JWT_REFRESH_EXPIRATION || "7d",
  },
};
