import { randomBytes, randomUUID } from "node:crypto";

export function newId(): string {
  return randomUUID();
}

export function newGuestCode(): string {
  return randomBytes(8).toString("hex");
}

export function newHostKey(): string {
  return randomBytes(16).toString("hex");
}

export function isGeneratedGuestCode(value: string): boolean {
  return /^[a-f0-9]{16}$/.test(value);
}

export function isGeneratedHostKey(value: string): boolean {
  return /^[a-f0-9]{32}$/.test(value);
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
