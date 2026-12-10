# 🌱 AgroFresh

Plataforma que conecta **pequeños productores agrícolas** directamente con **compradores**: gestiona pedidos y registra la **trazabilidad** de cada producto (siembra → cosecha → entrega).

> Proyecto final — *Gestión del proceso de software*.

## Problemática
Los pequeños productores venden a intermediarios que se quedan con gran parte de la ganancia, y los compradores no conocen el origen de lo que consumen. AgroFresh elimina al intermediario y hace visible el origen del producto.

## Stack
| Capa | Tecnología |
|---|---|
| Backend | Spring Boot 3 · Java 17 · Maven · Spring Security + JWT · Spring Data JPA · Validation · Lombok · springdoc-openapi (Swagger) |
| Frontend | React · Vite · React Router · Axios (interceptor JWT) · Recharts · Tailwind CSS |
| Base de datos | MySQL 8 |
| Despliegue | Docker Compose (backend · frontend con Nginx → proxy `/api`) detrás de un proxy HTTPS compartido, MySQL compartida |
| CI/CD | Jenkins (Jenkinsfile) en instancia Ubuntu de AWS |

## Arquitectura
```
 Internet ──► https://elias-mb.duckdns.org/agrofresh[-test]/ (Nginx compartido)
                 └── agrofresh-<entorno>-frontend:80  Nginx
                        ├── /        → SPA React (archivos estáticos)
                        ├── /api/*   → backend:8080 (Spring Boot, red privada "app")
                        └── /swagger-ui.html, /v3/api-docs → backend:8080
                                          └── mysql-compartida:3306 (red db-net)
```
Ningún contenedor de AgroFresh publica puertos en el host: solo el proxy inverso (80/443) es accesible desde fuera. El proxy comparte el dominio raíz y elimina el prefijo `/agrofresh/` o `/agrofresh-test/` antes de enviar cada solicitud al frontend; el build ajusta recursos, rutas y API al prefijo de su entorno.

| Entorno | URL |
|---|---|
| Test | `https://elias-mb.duckdns.org/agrofresh-test/` |
| Producción | `https://elias-mb.duckdns.org/agrofresh/` |

## Flujo de ramas y despliegue
`main` (subida inicial, ya no se modifica) → `develop` ──[PR]──► `test` ──[PR]──► `prod`

Jenkins (job Multibranch) despliega solo `test` y `prod`, cada una con su `.env` guardado como credencial (`agrofresh-env-test`, `agrofresh-env-prod`) y su propia base de datos (`agrofresh_test`, `agrofresh_prod`). El pipeline corre los tests del backend y, si fallan, no despliega.

## Estructura del monorepo
```
.
├── docker-compose.yml                  # test/prod: sin puertos publicados
├── docker-compose.override.example.yml # solo local: publica 3000 y 8080
├── Jenkinsfile                         # pipeline test/prod
├── .env.example                        # plantilla de variables de entorno
├── db/init.sql                         # esquema + admin + categorías
├── backend/                            # proyecto Maven (abrir con IntelliJ IDEA)
└── frontend/                           # proyecto Vite (abrir con VS Code)
```

## Roles
- **ADMIN**: usuarios (aprobar/bloquear productores), categorías, dashboard global, bitácora.
- **PRODUCTOR**: CRUD de productos, lotes de cosecha, gestión de pedidos, dashboard propio.
- **COMPRADOR**: catálogo con filtros, carrito y pedidos, trazabilidad, calificar al productor.

Flujo de pedidos: `PENDIENTE → ACEPTADO → EN_CAMINO → ENTREGADO` (o `CANCELADO`). Al aceptar se descuenta stock; al cancelar se repone.

## Puesta en marcha con Docker
```bash
docker network create proxy-net
docker network create db-net
cp .env.example .env          # APP_ENV, datos de la BD, JWT_SECRET...
docker compose up -d --build
```
La base de datos no se crea sola: en la MySQL compartida crea la base del entorno y carga el esquema:
```bash
mysql -u root -p -e "CREATE DATABASE agrofresh_test CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
mysql -u root -p agrofresh_test < db/init.sql
```
- Swagger: `https://elias-mb.duckdns.org/agrofresh/swagger-ui.html` (prod) o `https://elias-mb.duckdns.org/agrofresh-test/swagger-ui.html` (test).

### Credenciales iniciales
| Rol | Email | Password |
|---|---|---|
| ADMIN | admin@agrofresh.com | `Admin123*` |

⚠️ Cámbiala tras el primer inicio de sesión.

### Desarrollo local
```bash
cp docker-compose.override.example.yml docker-compose.override.yml
docker compose up -d --build  # frontend en :3000, backend en :8080
```
O sin Docker: ejecuta el backend desde IntelliJ y el frontend con `npm run dev` (ver `backend/README.md` y `frontend/README.md`).

## Fases del proyecto
- [x] Fase 0 — Estructura, docker-compose, init.sql
- [x] Fase 1 — Backend base + autenticación JWT + tests
- [x] Fase 2 — Frontend base + login/registro + rutas por rol
- [x] Fase 3 — Catálogo público de productos (búsqueda, filtro, paginación e imagen) y categorías
- [x] Fase 4 — Pedidos, carrito y estados
- [x] Fase 5 — Trazabilidad y calificaciones
- [x] Fase 6 — Dashboards y exportación CSV
- [ ] Fase 7 — Dockerfiles, Jenkinsfile y despliegue en AWS
