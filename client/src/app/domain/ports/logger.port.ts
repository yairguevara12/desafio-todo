export abstract class LoggerPort {
  abstract info(mensaje: string, contexto?: Record<string, unknown>): void;
  abstract warning(mensaje: string, contexto?: Record<string, unknown>): void;
  abstract warn(mensaje: string, contexto?: Record<string, unknown>): void;
  abstract error(mensaje: string, contexto?: Record<string, unknown>): void;
}
