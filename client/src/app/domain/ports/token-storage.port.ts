export abstract class TokenStoragePort {
  abstract obtenerToken(): Promise<string | null>;
  abstract guardarToken(token: string): Promise<void>;
  abstract eliminarToken(): Promise<void>;
  abstract obtenerUsuarioUuid(): Promise<string | null>;
  abstract obtenerExpiracion(): Promise<number | null>;
  abstract esTokenValido(): Promise<boolean>;
}
