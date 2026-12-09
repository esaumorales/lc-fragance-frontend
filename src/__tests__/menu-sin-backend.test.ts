import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchCategories } from "@/lib/api";

afterEach(() => {
  vi.unstubAllGlobals();
});

/** Un fetch como el real: no resuelve nunca, pero obedece la senal de corte. */
function fetchQueSeCuelga() {
  const espia = vi.fn((_url: string, init?: RequestInit) => {
    return new Promise<Response>((_, rechazar) => {
      init?.signal?.addEventListener("abort", () => rechazar(new Error("AbortError")));
    });
  });
  vi.stubGlobal("fetch", espia);
  return espia;
}

describe("el menu no cuelga la pagina cuando el backend no contesta", () => {
  // Sin esto el catch de CatalogLayout nunca se alcanza: un backend caido no
  // devuelve error, deja la conexion abierta y el build se quedaba sin salida.
  it("fetchCategories lleva la senal hasta fetch", async () => {
    const espia = fetchQueSeCuelga();
    const senal = AbortSignal.timeout(50);

    const promesa = fetchCategories({ signal: senal }).catch(() => "cortado");

    expect(espia).toHaveBeenCalledOnce();
    expect(espia.mock.calls[0][1]?.signal).toBe(senal);
    await expect(promesa).resolves.toBe("cortado");
  });

  it("corta sola pasado el plazo, sin que nadie la cancele", async () => {
    fetchQueSeCuelga();
    const inicio = Date.now();

    await expect(fetchCategories({ signal: AbortSignal.timeout(50) })).rejects.toThrow();

    expect(Date.now() - inicio).toBeLessThan(2000);
  });

  it("sin senal se queda esperando: por eso hay que pasarla", async () => {
    fetchQueSeCuelga();
    const resuelta = vi.fn();

    void fetchCategories().then(resuelta, resuelta);
    await new Promise((listo) => setTimeout(listo, 100));

    expect(resuelta).not.toHaveBeenCalled();
  });
});
