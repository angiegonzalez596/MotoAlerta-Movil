# MotoAlerta

MotoAlerta es una aplicación web desarrollada con Ionic + Angular en el frontend y NestJS + Prisma en el backend.
Permite registrar motocicletas, administrar documentos, registrar mantenimientos y visualizar alertas de vencimientos.

## Tecnologías utilizadas

### Frontend

* Ionic
* Angular
* TypeScript

### Backend

* NestJS
* Prisma ORM
* PostgreSQL
* JWT Authentication

---

# Estructura del proyecto

```txt
Moto_Alerta_
│
├── backend/
│
├── frontend/
│
├── README.md
└── .gitignore
```

---

# Requisitos

Antes de ejecutar el proyecto debes tener instalado:

* Node.js 20+
* npm
* PostgreSQL
* Angular CLI
* Ionic CLI

Instalar Angular e Ionic CLI:

```bash
npm install -g @angular/cli
npm install -g @ionic/cli
```

---

# Configuración Backend

## 1. Entrar al backend

```bash
cd backend
```

## 2. Instalar dependencias

```bash
npm install
```

## 3. Configurar variables de entorno

Crear archivo:

```txt
.env
```

Ejemplo:

```env
DATABASE_URL="postgresql://usuario:password@localhost:5432/motoalerta"
JWT_SECRET="motoalerta_secret"
JWT_EXPIRES_IN="1d"
PORT=3000
```

---

## 4. Generar Prisma Client

```bash
npx prisma generate
```

---

## 5. Ejecutar migraciones

```bash
npx prisma migrate dev
```

---

## 6. Ejecutar backend

```bash
npm run start:dev
```

Backend disponible en:

```txt
http://localhost:3000
```

---

# Configuración Frontend

## 1. Entrar al frontend

```bash
cd frontend
```

---

## 2. Instalar dependencias

```bash
npm install
```

---

## 3. Configurar environment

Editar:

```txt
src/environments/environment.ts
```

Ejemplo:

```ts
export const environment = {
  production: false,
  apiBaseUrl: 'http://localhost:3000'
};
```

---

## 4. Ejecutar frontend

```bash
npx ng serve --host 0.0.0.0
```

Frontend disponible en:

```txt
http://localhost:4200
```

---

# Funcionalidades

## Autenticación

* Registro de usuarios
* Inicio de sesión
* Persistencia de sesión
* Cierre de sesión

## Motocicletas

* Registrar motocicleta
* Editar motocicleta
* Eliminar motocicleta
* Gestión de múltiples motos

## Documentos

* Registrar documentos
* Editar documentos
* Eliminar documentos
* Estados automáticos:

  * Vigente
  * Próximo a vencer
  * Vencido

## Mantenimientos

* Registrar mantenimientos
* Editar mantenimientos
* Eliminar mantenimientos
* Alertas de próximos mantenimientos

## Alertas

* Alertas globales
* Timeline de vencimientos
* Navegación desde alertas
* Resumen general de vehículos

---

# Scripts útiles

## Backend

```bash
npm run start:dev
npm run build
npm run start:prod
```

## Frontend

```bash
npx ng serve
```