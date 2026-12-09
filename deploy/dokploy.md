# Despliegue del frontend en Dokploy

Dokploy corre en un VPS propio y Traefik se encarga del TLS. El frontend se despliega desde su `Dockerfile` (Next.js en modo standalone). Primero hay que tener listos la base y el backend; ver `deploy/dokploy.md` del repositorio del backend.

## Aplicacion frontend

1. Crear una Application desde el repositorio `esaumorales/lc-fragance-frontend`, rama `production`.
2. Build type: Dockerfile (ruta `./Dockerfile`).
3. Puerto del contenedor: `3000`.
4. Dominio: `DOMINIO`, puerto `3000`, HTTPS activado con Let's Encrypt.
5. Cargar el build arg y la variable de entorno de la tabla siguiente y desplegar.

### Variables

| Nombre | Donde va | Valor |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Build Args | `https://api.DOMINIO` |
| `BACKEND_INTERNAL_URL` | Build Args y Environment | `http://<HOST_INTERNO_BACKEND>:4001` |

- `NEXT_PUBLIC_API_URL` se incrusta en el bundle del navegador al compilar y es el dominio que usa el socket. Si cambia, hay que reconstruir la imagen.
- `BACKEND_INTERNAL_URL` va como build arg porque el rewrite de `/api` de `next.config.ts` se hornea en `routes-manifest.json` durante el build y no se lee al arrancar. Con ella, el reenvio de `/api` va por la red interna de Docker y no sale a internet para volver al mismo VPS.
- `BACKEND_INTERNAL_URL` tambien va como variable de runtime porque `src/lib/api-base.ts` la lee al arrancar para las llamadas del lado servidor.
- Sin `BACKEND_INTERNAL_URL` todo cae al dominio publico, y en muchos VPS un contenedor no alcanza la IP publica de su propio host.

## Memoria durante el build

El build ocurre en el VPS y el frontend necesita al menos 2 GiB libres mientras compila (con 1 GiB el proceso muere), ademas de lo que ya consuman Postgres, el backend y Dokploy. Si el VPS es chico, agregar swap o construir la imagen en CI y que Dokploy solo despliegue la imagen.

## Verificacion

- `https://DOMINIO` carga la tienda y el catalogo.
- Iniciar sesion y recargar la pagina mantiene la sesion.
- El backend tiene `CLIENT_URL=https://DOMINIO`.
