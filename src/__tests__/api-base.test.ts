import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Las constantes se resuelven al importar, asi que cada caso reimporta el modulo.
async function cargar() {
  vi.resetModules();
  return import("@/lib/api-base");
}

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_API_URL", "https://api.ejemplo.com");
  vi.stubEnv("BACKEND_INTERNAL_URL", "http://backend:4001");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("api-base", () => {
  // Con la URL interna el socket del navegador apuntaria a un host de Docker inalcanzable.
  it("el socket usa siempre el dominio publico", async () => {
    const { SOCKET_URL } = await cargar();

    expect(SOCKET_URL).toBe("https://api.ejemplo.com");
  });

  it("API_BASE queda vacio en el navegador", async () => {
    const { API_BASE } = await cargar();

    expect(API_BASE).toBe("");
  });

  // En el navegador el empaquetador no define la variable: no esta vacia, no existe.
  it("en el navegador sin BACKEND_INTERNAL_URL el socket sigue en el dominio publico", async () => {
    vi.stubEnv("BACKEND_INTERNAL_URL", undefined);
    expect("BACKEND_INTERNAL_URL" in process.env).toBe(false);
    const { API_BASE, SOCKET_URL } = await cargar();

    expect(SOCKET_URL).toBe("https://api.ejemplo.com");
    expect(API_BASE).toBe("");
  });

  it("en el servidor API_BASE usa la URL interna", async () => {
    vi.stubGlobal("window", undefined);
    const { API_BASE } = await cargar();

    expect(API_BASE).toBe("http://backend:4001");
  });

  it("en el servidor sin URL interna usa el dominio publico", async () => {
    vi.stubGlobal("window", undefined);
    vi.stubEnv("BACKEND_INTERNAL_URL", undefined);
    const { API_BASE, SOCKET_URL } = await cargar();

    expect(API_BASE).toBe("https://api.ejemplo.com");
    expect(SOCKET_URL).toBe("https://api.ejemplo.com");
  });
});
