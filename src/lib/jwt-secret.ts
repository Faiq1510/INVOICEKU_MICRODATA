export function getJwtSecret(secret: string | undefined): Uint8Array {
  if (!secret?.trim()) {
    throw new Error("JWT_SECRET belum dikonfigurasi");
  }

  const encodedSecret = new TextEncoder().encode(secret);
  if (encodedSecret.byteLength < 32) {
    throw new Error("JWT_SECRET harus memiliki minimal 32 byte");
  }

  return encodedSecret;
}
