# Guía de Despliegue

La app se aloja en **AWS Amplify (Gen 3)**: la API Express y el export estático de Next.js se sirven desde un único dominio (`/api` va a la API; el resto, al sitio estático).

## Cómo se despliega

- **Fuente de verdad:** GitHub (`main`). El repositorio está conectado a Amplify: cada push a `main` compila y despliega en `production`; las demás ramas despliegan en `preview`.
- **Ajustes de build:** están en [`amplify.jsonc`](../amplify.jsonc) (`deploy.install`, `deploy.build`, `deploy.output_directory`) y tienen prioridad sobre los guardados en la app de Amplify.
- **Rutas por página:** se declaran en `amplify.jsonc` (`routes`), porque el web es un export estático.
- **CI:** GitHub Actions (`.github/workflows/ci.yml`) y un pipeline espejo en GitLab (`.gitlab-ci.yml`) ejecutan type-check, lint, build y tests. El despliegue no se dispara desde GitLab.

## Configuración

Las variables y secretos se definen por entorno de Amplify (no se commitean):

```bash
aws amplifygen3 var set NOMBRE VALOR --env production
aws amplifygen3 var set NOMBRE --secret --env production   # para secretos
```

Consulta `packages/api/.env.example` para ver las variables que espera la API.

## Despliegue manual (opcional)

```bash
npm run build
aws amplifygen3 deploy -e production
```

## Conectar el repositorio (primera vez)

```bash
aws amplifygen3 app edit --git https://github.com/<owner>/<repo> --git-branch main
```

Requiere instalar el GitHub App *AWS Amplify Gen 3* en la cuenta dueña del repositorio. Ese paso se hace en el navegador, con el enlace que imprime la CLI; no se puede completar desde la línea de comandos.

## Rollback

Vuelve a desplegar un deployment anterior desde la consola de Amplify o con `aws amplifygen3 deployment promote`. Un rollback del web no revierte cambios en la base de datos.
