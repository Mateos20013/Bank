# 🏦 Sistema de Banca Web Simulada - Microservicios

Un sistema completo de banca digital simulada construido con arquitectura de microservicios, React, Node.js, MongoDB, RabbitMQ y Docker.

## 🧩 Arquitectura del Sistema

```
.
├── backend/                     # API principal - Autenticación y gestión de cuentas
├── frontend/                    # Aplicación React con Vite + TailwindCSS + ShadCN
├── microservices/
│   ├── transfer_service/        # Microservicio para procesar transferencias (RabbitMQ Consumer)
│   └── report_service/          # Microservicio para generar reportes PDF
├── docker-compose.yml          # Configuración de todos los servicios
└── .env                        # Variables de entorno
```

## 🚀 Características Principales

### 🔐 Autenticación y Usuarios
- ✅ Registro de usuarios con validación
- ✅ Login seguro con JWT
- ✅ Creación automática de cuenta con $100 USD de saldo inicial
- ✅ Hash de contraseñas con bcrypt

### 🏦 Funcionalidades Bancarias
- ✅ Consultar saldo en tiempo real
- ✅ Historial completo de transacciones
- ✅ Transferencias entre usuarios
- ✅ Validaciones de saldo y usuarios
- ✅ Estados de transacciones (pending, completed, failed)

### 💸 Sistema de Transferencias
- ✅ Transferencias asíncronas via RabbitMQ
- ✅ Procesamiento transaccional seguro
- ✅ Validaciones de saldos y usuarios existentes
- ✅ Creación automática de transacciones de entrada y salida

### 📄 Reportes PDF
- ✅ Generación de reportes PDF con historial completo
- ✅ Diseño profesional con información detallada
- ✅ Descarga directa desde el frontend
- ✅ Estadísticas de ingresos y egresos

### 🎨 Interfaz de Usuario
- ✅ React + Vite + TypeScript
- ✅ TailwindCSS para styling
- ✅ Componentes ShadCN UI
- ✅ Animaciones con Framer Motion
- ✅ Diseño responsive y moderno
- ✅ Toast notifications

## 🛠️ Tecnologías Utilizadas

### Backend
- **Node.js** + Express.js
- **MongoDB Atlas** (Base de datos)
- **RabbitMQ** (Mensajería asíncrona)
- **JWT** (Autenticación)
- **Bcrypt** (Hash de contraseñas)
- **Joi** (Validaciones)

### Frontend
- **React 18** + TypeScript
- **Vite** (Build tool)
- **TailwindCSS** (Styling)
- **ShadCN UI** (Componentes)
- **Framer Motion** (Animaciones)
- **React Router** (Navegación)

### Microservicios
- **Transfer Service**: Node.js + MongoDB + RabbitMQ
- **Report Service**: Node.js + Puppeteer (PDF generation)

### Infraestructura
- **Docker** + Docker Compose
- **MongoDB Atlas** (Nube)
- **RabbitMQ** (Con management UI)

## 🚀 Instalación y Ejecución

### Prerrequisitos
- Docker y Docker Compose instalados
- Puerto 3000, 5000, 5002, 5672, 15672 disponibles

### 1. Clonar y preparar el proyecto
```bash
# Clonar el repositorio
git clone <repository-url>
cd project

# Verificar que existe el archivo .env
cat .env
```

### 2. Levantar todos los servicios
```bash
# Construir y levantar toda la infraestructura
docker-compose up --build

# O en modo detached (en segundo plano)
docker-compose up --build -d
```

### 3. Verificar que los servicios están funcionando

Una vez que todos los contenedores estén corriendo, verifica:

#### Frontend
- 🌐 **Aplicación React**: http://localhost:3000

#### Backend API
- 🔧 **API Principal**: http://localhost:5000/health
- 📊 **Report Service**: http://localhost:5002/health

#### RabbitMQ Management
- 🐰 **RabbitMQ UI**: http://localhost:15672
  - Usuario: `admin`
  - Contraseña: `admin123`

#### Base de Datos
- 🍃 **MongoDB Atlas**: Conectado automáticamente
- 🗃️ Base de datos: `bancoDigital`
- 📊 Colecciones: `users`, `accounts`, `transactions`

## 🎯 Uso del Sistema

### 1. Registro de Usuario
1. Ir a http://localhost:3000
2. Hacer clic en "Registrarse"
3. Completar el formulario con:
   - Nombre y apellido
   - Usuario único
   - Email válido
   - Contraseña (mínimo 6 caracteres)
4. Al registrarse, se crea automáticamente una cuenta con $100.00 USD

### 2. Dashboard Principal
- Ver saldo actual
- Botones de acción rápida
- Historial de transferencias recientes
- Botón para descargar reporte PDF

### 3. Realizar Transferencias
1. Ir a "Transferir Dinero"
2. Ingresar el usuario destinatario
3. Especificar el monto
4. Agregar descripción (opcional)
5. Confirmar transferencia

**Proceso interno:**
- El backend crea las transacciones (entrada y salida)
- Publica mensaje en RabbitMQ
- Transfer Service procesa la transferencia
- Actualiza saldos y estados de transacciones

### 4. Ver Historial
- **Enviadas**: Transferencias que has enviado
- **Recibidas**: Dinero que has recibido
- **Todas**: Historial completo con filtros

### 5. Generar Reportes PDF
1. Hacer clic en "Descargar Reporte PDF" en el dashboard
2. El sistema genera un PDF profesional con:
   - Información de la cuenta
   - Resumen de transacciones
   - Historial detallado
   - Estadísticas

## 🔧 Configuración de Servicios

### Variables de Entorno
```bash
# MongoDB
MONGO_URI=mongodb+srv://mateo:mateo@clusterudla01.ppkkfmd.mongodb.net/
DB_NAME=bancoDigital

# RabbitMQ
RABBITMQ_URL=amqp://localhost:5672
RABBITMQ_USER=admin
RABBITMQ_PASS=admin123

# JWT
JWT_SECRET=your-super-secret-jwt-key-2024

# Puertos
BACKEND_PORT=5000
REPORT_SERVICE_PORT=5002
FRONTEND_PORT=3000
```

### Estructura de la Base de Datos

#### Colección `users`
```javascript
{
  username: String,        // Único
  email: String,          // Único
  firstName: String,
  lastName: String,
  password: String,       // Hash con bcrypt
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

#### Colección `accounts`
```javascript
{
  userId: ObjectId,       // Referencia a users
  accountNumber: String,  // Generado automáticamente
  balance: Number,        // Saldo actual
  accountType: String,    // 'savings' | 'checking'
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

#### Colección `transactions`
```javascript
{
  fromAccountId: ObjectId,
  toAccountId: ObjectId,
  fromUserId: ObjectId,
  toUserId: ObjectId,
  amount: Number,
  type: String,           // 'transferencia_entrada' | 'transferencia_salida' | 'depósito'
  description: String,
  status: String,         // 'pending' | 'completed' | 'failed'
  transactionId: String,  // ID único de transacción
  createdAt: Date,
  updatedAt: Date
}
```

## 🐰 RabbitMQ - Mensajería

### Queue: `transfers`
Procesa las transferencias de manera asíncrona.

**Mensaje publicado por Backend:**
```javascript
{
  transactionId: "TXN1640995200000001",
  incomingTransactionId: "TXN1640995200000001_IN",
  fromAccountId: "account_id_1",
  toAccountId: "account_id_2", 
  fromUserId: "user_id_1",
  toUserId: "user_id_2",
  amount: 50.00,
  description: "Transfer from user1 to user2",
  timestamp: "2024-01-01T12:00:00.000Z"
}
```

**Proceso del Transfer Service:**
1. Consume mensaje de la cola
2. Inicia transacción MongoDB
3. Valida cuentas y saldos
4. Actualiza balances
5. Marca transacciones como 'completed'
6. En caso de error, marca como 'failed'

## 📊 Monitoreo y Logs

### Logs de Servicios
```bash
# Ver logs de todos los servicios
docker-compose logs

# Logs específicos
docker-compose logs backend
docker-compose logs transfer_service
docker-compose logs report_service
docker-compose logs frontend
```

### Estados de Salud
- **Backend**: GET http://localhost:5000/health
- **Report Service**: GET http://localhost:5002/health
- **Frontend**: Visible en http://localhost:3000
- **RabbitMQ**: UI en http://localhost:15672

## 🛑 Detener el Sistema

```bash
# Detener todos los servicios
docker-compose down

# Detener y eliminar volúmenes
docker-compose down -v

# Limpiar contenedores e imágenes
docker-compose down --rmi all -v
```

## 🔍 Troubleshooting

### Problemas Comunes

1. **Puerto ocupado**
   ```bash
   # Verificar puertos en uso
   netstat -tulpn | grep :3000
   netstat -tulpn | grep :5000
   ```

2. **MongoDB conexión fallida**
   - Verificar la URI de MongoDB Atlas
   - Comprobar conectividad a internet
   - Revisar credenciales en `.env`

3. **RabbitMQ no conecta**
   ```bash
   # Verificar estado del contenedor
   docker-compose ps rabbitmq
   
   # Logs de RabbitMQ
   docker-compose logs rabbitmq
   ```

4. **Frontend no carga**
   - Verificar que el backend esté corriendo
   - Comprobar variables de entorno en `.env.local`
   - Revisar logs del frontend

### Reiniciar Servicios Específicos
```bash
# Solo el backend
docker-compose restart backend

# Solo el transfer service
docker-compose restart transfer_service

# Solo RabbitMQ
docker-compose restart rabbitmq
```

## 🤝 Contribuir

1. Fork el proyecto
2. Crear una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abrir un Pull Request

## 📝 Licencia

Este proyecto es de propósito educativo y está disponible bajo la licencia MIT.

---

🏦 **BankCore** - Sistema de Banca Digital Simulada con Microservicios
