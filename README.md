# 🛒 Servidor con Roles + JWT + Zod + MongoDB

Backend RESTful construido con **Express**, **MongoDB**, **JWT** y **Zod**, implementando autenticación, control de roles y validación robusta de datos.

---

## 📁 Estructura del Proyecto

```
src/
├── config/
│   └── db.js               # Conexión a MongoDB
├── controllers/
│   ├── auth.controller.js  # Lógica de autenticación
│   └── product.controller.js # Lógica de productos
├── middlewares/
│   ├── auth.middleware.js  # Autenticación JWT y autorización por rol
│   ├── validate.middleware.js # Validación con Zod (body y query params)
│   └── error.middleware.js # Manejador centralizado de errores
├── models/
│   ├── user.model.js       # Modelo de Usuario
│   └── product.model.js    # Modelo de Producto
├── routes/
│   ├── auth.routes.js      # Rutas de autenticación
│   └── product.routes.js   # Rutas de productos
├── schemas/
│   └── index.js            # Schemas Zod para validación
├── utils/
│   ├── jwt.js              # Generación y verificación de tokens
│   └── errors.js           # AppError y catchAsync
├── app.js                  # Configuración de Express
└── index.js                # Entry point del servidor
```

---

## ⚙️ Instalación y Ejecución

### 1. Clonar el repositorio

```bash
git clone <url-del-repo>
cd servidor-roles-jwt
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Configurar variables de entorno

```bash
cp .env.example .env
```

Editar `.env` con tus credenciales:

```env
PORT=3000
MONGODB_URI=mongodb+srv://<usuario>:<password>@cluster.mongodb.net/servidor_roles
JWT_SECRET=mi_secreto_super_seguro
JWT_EXPIRES_IN=7d
```

### 4. Iniciar el servidor

```bash
# Desarrollo (con hot reload)
npm run dev

# Producción
npm start
```

---

## 🔐 Autenticación

El sistema usa **JWT Bearer Token**. Luego de registrarse o iniciar sesión, incluir el token en el header:

```
Authorization: Bearer <token>
```

### Roles disponibles
| Rol     | Permisos |
|---------|----------|
| `user`  | CRUD sobre sus propios productos |
| `admin` | CRUD sobre todos los productos |

---

## 📡 Endpoints

### 🔓 Autenticación (públicos)

#### POST `/api/auth/register`
Registra un nuevo usuario y devuelve un token JWT.

**Body:**
```json
{
  "name": "Juan Pérez",
  "email": "juan@example.com",
  "password": "123456",
  "role": "user"
}
```

**Respuesta exitosa (201):**
```json
{
  "status": "success",
  "message": "Usuario registrado exitosamente",
  "data": {
    "user": {
      "_id": "665f1a...",
      "name": "Juan Pérez",
      "email": "juan@example.com",
      "role": "user",
      "createdAt": "2024-06-04T12:00:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

---

#### POST `/api/auth/login`
Inicia sesión y devuelve un token JWT.

**Body:**
```json
{
  "email": "juan@example.com",
  "password": "123456"
}
```

**Respuesta exitosa (200):**
```json
{
  "status": "success",
  "message": "Inicio de sesión exitoso",
  "data": {
    "user": { "_id": "...", "name": "Juan Pérez", "role": "user" },
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

---

#### GET `/api/auth/me` 🔒
Devuelve el perfil del usuario autenticado.

**Headers:** `Authorization: Bearer <token>`

---

### 🛒 Productos (privados)

#### GET `/api/products` 🔒 (rol: user)
Lista los productos del usuario autenticado. Soporta query params opcionales.

**Query Params opcionales:**
| Param    | Descripción | Ejemplo |
|----------|-------------|---------|
| `page`   | Número de página (default: 1) | `?page=2` |
| `limit`  | Resultados por página (default: 10, max: 100) | `?limit=5` |
| `sort`   | Ordenamiento: `asc` o `desc` (default: desc) | `?sort=asc` |
| `filter` | Filtrar por campo: `campo:valor` | `?filter=category:food` |

**Ejemplos de uso:**
```
GET /api/products
GET /api/products?page=1&limit=5
GET /api/products?sort=asc
GET /api/products?filter=category:food
GET /api/products?page=1&limit=5&sort=asc&filter=category:food
```

**Respuesta exitosa (200):**
```json
{
  "status": "success",
  "data": {
    "products": [
      {
        "_id": "665f1b...",
        "name": "Hamburguesa Clásica",
        "description": "Hamburguesa con cheddar y papas",
        "price": 1500,
        "category": "food",
        "stock": 20,
        "owner": { "_id": "...", "name": "Juan Pérez", "email": "juan@example.com" },
        "createdAt": "2024-06-04T12:00:00.000Z"
      }
    ],
    "pagination": {
      "total": 25,
      "page": 1,
      "limit": 10,
      "totalPages": 3,
      "hasNextPage": true,
      "hasPrevPage": false
    }
  }
}
```

---

#### GET `/api/products/all` 🔒 (rol: admin)
Lista **todos** los productos del sistema. Soporta los mismos query params.

```
GET /api/products/all
GET /api/products/all?page=1&limit=20&sort=asc&filter=category:electronics
```

---

#### GET `/api/products/:id` 🔒
Obtiene un producto por su ID. Los usuarios solo pueden ver los suyos; los admins pueden ver cualquiera.

```
GET /api/products/665f1b2c3d4e5f6a7b8c9d0e
```

---

#### POST `/api/products` 🔒 (rol: user)
Crea un nuevo producto asociado al usuario autenticado.

**Body:**
```json
{
  "name": "Hamburguesa Clásica",
  "description": "Hamburguesa con cheddar y papas fritas incluidas",
  "price": 1500,
  "category": "food",
  "stock": 20
}
```

**Respuesta exitosa (201):**
```json
{
  "status": "success",
  "message": "Producto creado exitosamente",
  "data": {
    "product": {
      "_id": "665f1b...",
      "name": "Hamburguesa Clásica",
      "price": 1500,
      "category": "food",
      "owner": "665f1a..."
    }
  }
}
```

---

#### PATCH `/api/products/:id` 🔒 (rol: user)
Actualiza un producto. Solo el dueño puede modificarlo (campos opcionales).

**Body (todos opcionales):**
```json
{
  "price": 1800,
  "stock": 15
}
```

---

#### DELETE `/api/products/:id` 🔒
- **user**: elimina solo sus propios productos.
- **admin**: puede eliminar cualquier producto.

---

## ❌ Manejo de Errores

Todas las respuestas de error siguen el mismo formato:

```json
{
  "status": "error",
  "message": "Descripción del error"
}
```

**Errores de validación (400):**
```json
{
  "status": "error",
  "message": "Error de validación",
  "errors": [
    { "field": "price", "message": "El precio no puede ser negativo" },
    { "field": "name", "message": "El nombre debe tener al menos 2 caracteres" }
  ]
}
```

| Código | Descripción |
|--------|-------------|
| 400    | Datos inválidos o ID mal formado |
| 401    | Token ausente, inválido o expirado |
| 403    | Sin permisos para esa acción |
| 404    | Recurso no encontrado |
| 409    | Conflicto (email duplicado) |
| 500    | Error interno del servidor |

---

## 🧪 Colección de Pruebas

Importar el archivo `tests/thunder-client.json` en **Thunder Client** (VS Code) o **Postman**.

### Flujo de prueba sugerido

1. **Registrar un user** → guardar el token como `{{userToken}}`
2. **Registrar un admin** → guardar el token como `{{adminToken}}`
3. **Crear productos** con el user
4. **Listar mis productos** con paginación y filtros
5. **Actualizar un producto** (dueño)
6. **Intentar actualizar** el producto de otro user → debe devolver 404
7. **Ver todos los productos** como admin (`/api/products/all`)
8. **Eliminar cualquier producto** como admin

---

## 🚀 Deploy (opcional)

### Render

1. Crear nuevo **Web Service** en [render.com](https://render.com)
2. Conectar el repositorio de GitHub
3. Configurar:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
4. Agregar las variables de entorno en el panel de Render

---

## 🛠 Tecnologías

| Tecnología | Uso |
|------------|-----|
| Express 4  | Framework HTTP |
| MongoDB Atlas + Mongoose | Base de datos |
| JWT (jsonwebtoken) | Autenticación |
| Zod | Validación de schemas |
| bcryptjs | Hash de contraseñas |
| morgan | Logger de requests |
| cors | Manejo de CORS |
| dotenv | Variables de entorno |
