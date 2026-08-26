import { OperacionCola } from './operacion-cola.enum';

export interface ElementoCola {
  id?: number;
  usuarioUuid: string;
  tareaUuid: string;
  operacion: OperacionCola;
  payloadJson: string;
  intentos: number;
  ultimoError?: string | null;
  creadoEn: string;
}
