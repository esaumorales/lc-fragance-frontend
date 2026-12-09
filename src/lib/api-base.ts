// Dominio publico del backend: es el que ve el navegador.
const PUBLICO = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4001";

// Esto sirve para que el servidor use la red interna de Docker y el navegador, donde no existe, el dominio publico.
const INTERNO = process.env.BACKEND_INTERNAL_URL ?? PUBLICO;

/**
 * Base para las llamadas a la API.
 *
 * En el navegador queda vacía a propósito: las peticiones van al mismo origen
 * y Next las reenvía al backend (ver rewrites en next.config.ts). Eso hace que
 * la cookie de sesión sea de primera parte; cuando iba directo al dominio del
 * backend era de tercera parte y el navegador la descartaba al navegar, así que
 * cualquier recarga cerraba la sesión.
 *
 * En el servidor no hay origen al que apuntar, así que va directo al backend.
 */
export const API_BASE = typeof window === "undefined" ? INTERNO : "";

// El socket no pasa por el rewrite de Next porque este no reenvia WebSocket.
export const SOCKET_URL = PUBLICO;
