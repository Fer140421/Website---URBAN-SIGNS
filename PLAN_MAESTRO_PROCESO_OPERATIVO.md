# Plan Maestro: Flujo Comercial y Operativo Integral - Urban Signs SRL

> **Propósito del Documento:** Guía viva de desarrollo y control de avance para alinear la arquitectura técnica (Backend, Frontend y Futura App Móvil) con el proceso real de la empresa: desde la solicitud del cliente hasta la entrega física con evidencia fotográfica.

---

## 1. Mapeo del Flujo Real de la Empresa

```
[ 1. CLIENTE & SOLICITUD ]
       │ Registra requerimiento (dimensiones, tipo de trabajo). Validez máx: 15 días.
       ▼
[ 2. COTIZACIÓN ]
       │ Costeo de materiales y mano de obra → Generación de presupuesto formal PDF.
       ▼
[ 3. APROBACIÓN & PEDIDO ]
       │ Cliente acepta → Paga anticipo (30-50%) → Se genera PEDIDO (Estado: EN_PROCESO).
       ▼
[ 4. ORDEN DE IMPRESIÓN ] ── (Si requiere artes/plotter)
       │ Carga de archivo listo para producción → Recepción en taller de impresión.
       ▼
[ 5. ORDEN DE TRABAJO (Taller de Armado / Estructuras) ]
       ├─ Ficha técnica con especificaciones de armado y montaje.
       └─ PRÉSTAMO DE HERRAMIENTAS: Vinculado al id_pedido específico y al operario responsable.
       ▼
[ 6. PLANNER / PLANIFICACIÓN SEMANAL ]
       │ Asignación de fecha/hora y empleado real responsable.
       │ Taller finaliza fabricación → Trabajo pasa a COMPLETADO.
       │ Pedido cambia automáticamente a: FINALIZADO (Listo para entrega).
       ▼
[ 7. LOGÍSTICA / ENTREGA & INSTALACIÓN (App Móvil / Web) ]
       │ Instaladores consultan pedidos en estado FINALIZADO.
       │ Traslado al lugar del cliente e instalación física.
       │ Captura de FOTO DE EVIDENCIA y registro de fecha/hora/ubicación.
       │ Cobro de saldo pendiente (si aplica).
       │ Pedido cambia a: ENTREGADO (Ciclo cerrado con éxito ✓).
```

---

## 2. Estado de Ejecución por Fases

- [x] **Fase 1: Base de Datos & Backend Central (Préstamos, Entrega, Evidencia y Planner)**
  - *Estado:* Completada ✓ (19/09/2026)
- [x] **Fase 2: Conexión Frontend Planner ➔ Pedido (Operario Real y Estados en UI)**
  - *Estado:* Completada ✓ (19/09/2026)
- [x] **Fase 3: Préstamos de Herramientas Vinculados a Pedidos en Frontend**
  - *Estado:* Completada ✓ (19/09/2026)
- [x] **Fase 4: Orden de Trabajo Real en Frontend (Reemplazo del Dashboard Mock)**
  - *Estado:* Completada ✓ (19/09/2026)
- [x] **Fase 5: Flujo de Entrega con Foto de Evidencia y Stepper de Trazabilidad**
  - *Estado:* Completada ✓ (19/09/2026)

---

## 3. Desglose Detallado de Fases

### ✅ FASE 1: Base de Datos & Backend (Préstamo, Entrega y Evidencia) — COMPLETADA ✓
*Objetivo:* Dotar al Backend de Spring Boot y a PostgreSQL de los modelos, campos y servicios necesarios sin alterar ni romper datos existentes.

- [x] **1.1 Base de datos:** Script SQL de actualización no destructivo creado en `migracion_fase1_flujo_operativo.sql`:
  - `prestamos_material_trabajo`: Columna `id_pedido BIGINT NULL REFERENCES pedidos(id_pedido)`.
  - `pedidos`: Columnas `fecha_entrega_real TIMESTAMP`, `foto_evidencia VARCHAR(500)`, `observacion_entrega TEXT`, `entregado_por BIGINT REFERENCES employees(id_employee)`, `latitud_entrega DECIMAL(10,8)`, `longitud_entrega DECIMAL(11,8)`.
  - `trabajo_programado`: Columnas `id_trabajador_asignado BIGINT REFERENCES employees(id_employee)` y `trabajador VARCHAR(255)`.
- [x] **1.2 Entidad `PedidoModel`:**
  - Atributos agregados y mapeados (`fechaEntregaReal`, `fotoEvidencia`, `observacionEntrega`, `entregadoPor`, `latitudEntrega`, `longitudEntrega`).
- [x] **1.3 Entidad `PrestamoMaterialTrabajoModel`:**
  - Relación `@ManyToOne PedidoModel pedido` agregada.
- [x] **1.4 Entidad `TrabajoProgramadoModel`:**
  - Relación `@ManyToOne EmployeeModel trabajadorAsignado` y campo `trabajador` activados.
- [x] **1.5 Cloudinary:**
  - Carpeta `EVIDENCIAS_ENTREGA("evidencias_entrega")` añadida a `CloudinaryFolder.java`.
  - Sobrecarga de método `uploadFile(file, folder)` en `CloudinaryService.java`.
- [x] **1.6 DTOs & Endpoints:**
  - DTO `PedidoListoEntregaDTO` creado.
  - Endpoint `GET /pedidos/listos-para-entrega` implementado en `PedidosController`.
  - Endpoint `POST /pedidos/{id}/registrar-entrega` (multipart/form-data) implementado en `PedidosController`.
  - Endpoint `GET /prestamos/por-pedido/{idPedido}` implementado en `PrestamoMaterialTrabajoController`.
  - Automatización en `PlanificacionSemanalServiceImpl`: al programar trabajo se pasa pedido a `EN_TALLER`, y al completar todos los trabajos del pedido se pasa automáticamente a `FINALIZADO`.
  - Interfaces y métodos agregados en `pedidos.service.ts` y `planificacion.service.ts` en el Frontend.
  - Compilación verificada: Backend (`BUILD SUCCESS`) y Frontend (`Build complete: 0 errors`).

---

### ✅ FASE 2: Conexión Frontend Planner ➔ Pedido (Operarios Reales y Estados en UI) — COMPLETADA ✓
*Objetivo:* Que el modal y la tabla del Planner permitan seleccionar operarios reales de la empresa y reflejen los estados en tiempo real.

- [x] **2.1 Modal "Nuevo Trabajo" (`seguimiento.component.ts` y `.html`):**
  - Consumo reactivo de `EmployeeService.obtenerEmpleadosActivos()` en select de asignación.
  - Enlace de `idTrabajador` y snapshot del nombre `trabajador` en `CrearTrabajoRequest`.
- [x] **2.2 Modal "Editar Trabajo" (`seguimiento.component.ts` y `.html`):**
  - Reasignación de operario real mediante dropdown sincronizado con la lista activa de empleados.
- [x] **2.3 Feedback visual de cambio de estado y refresco de pedidos:**
  - Al completar un trabajo en el Planner, se actualiza la lista de pedidos pendientes y se notifica al usuario si el pedido completó todo el proceso y pasó a estado "Listo para Entrega".
- [x] **2.4 Compilación frontend verificada con éxito:**
  - `npm run build` completado sin errores.

---

### ✅ FASE 3: Préstamos de Herramientas Vinculados a Pedidos — COMPLETADA ✓
*Objetivo:* Registrar qué herramientas salen de almacén para un pedido específico y quién las tiene.

- [x] **3.1 Backend & DTOs de Préstamos:**
  - `idPedido` agregado a `PrestamoDTO`, `PrestamoProjection` y consulta nativa de préstamos.
  - `listarPorPedido(idPedido)` añadido en `prestamo.service.ts`.
- [x] **3.2 Frontend (`registro-prestamo.component`):**
  - Selector reactivo para vincular el préstamo a un Pedido activo (`idPedido`).
  - Preselección automática de pedido y operario mediante `queryParams` (`?idPedido=...&idEmpleado=...`).
  - Campo de observaciones técnicas del préstamo.
- [x] **3.3 Botón de acceso rápido desde la vista de Pedido (`ver-detalles.component`):**
  - Botón "Prestar Herramientas para este Pedido" que abre el formulario con el pedido ya seleccionado.
- [x] **3.4 Trazabilidad en Listado de Préstamos (`list-prestamos.component`):**
  - Badge visual `Pedido #X` en la tabla de préstamos y en las tarjetas.
  - Detalle completo del pedido asociado en el modal de detalles del préstamo.

---

### ✅ FASE 4: Orden de Trabajo Real en Frontend (Reemplazo de Mock) — COMPLETADA ✓
*Objetivo:* Eliminar el dashboard ficticio con gráficos de prueba y construir la verdadera Orden de Trabajo para taller/almacén.

- [x] **4.1 Limpieza:**
  - Desacoplado `PruebaService` y librerías de gráficos Chart.js de `orden-trabajo.component.ts`.
- [x] **4.2 Vista Hoja de Ruta / Orden de Trabajo:**
  - Lista de órdenes de trabajo generadas a partir de pedidos en curso (`EN_PROCESO`, `EN_TALLER`, `FINALIZADO`).
  - Filtros por estado operativo y buscador por cliente, código de OT y cotización.
  - Ficha técnica completa de taller:
    - Cliente, fecha requerida, especificaciones técnicas de armado.
    - Medidas, cantidades y materiales requeridos por trabajo.
    - Herramientas prestadas para esta orden con botón de préstamo directo.
  - Hoja de Ruta imprimible para taller con área de firmas de Responsable, Operario y Control de Calidad.

---

### ✅ FASE 5: Entrega con Foto de Evidencia y Stepper de Trazabilidad — COMPLETADA ✓
*Objetivo:* Cerrar el ciclo con la confirmación de entrega física, fotografía y saldo pagado.

- [x] **5.1 Stepper de Trazabilidad en Pedido (`ver-detalles.component.ts` y `.html`):**
  - Línea de tiempo interactiva de 5 etapas: `1. Anticipo` ➔ `2. Impresión` ➔ `3. Taller` ➔ `4. Finalizado` ➔ `5. Entregado`.
  - Tarjeta de evidencia fotográfica permanente en el modal de detalles para pedidos entregados (muestra la foto, operario responsable, fecha y observaciones).
- [x] **5.2 Frontend Web (`completar-pedido.component.ts` y `.html`):**
  - Carga de fotografía de evidencia física con previsualización en vivo.
  - Selector de operario responsable de la entrega.
  - Campo de observaciones de la entrega/instalación.
  - Registro de pago de saldo pendiente integrado en una sola transacción multipart.
- [x] **5.3 Integración en `pedidos.component.ts`:**
  - Consumo del endpoint `POST /pedidos/{id}/registrar-entrega` enviando foto a Cloudinary y marcando el pedido como `ENTREGADO`.

---

## 4. Guía de Endpoints para la Futura App Móvil (Instaladores / Entregadores)

Para el equipo o módulo de la App Móvil, los siguientes endpoints listos y testeados deben consumirse:

### 1. Listar Pedidos Listos para Entrega
- **URL:** `GET /pedidos/listos-para-entrega`
- **Autenticación:** Bearer Token (Rol Operario / Gerente / Conductor)
- **Respuesta JSON:**
```json
[
  {
    "idPedido": 102,
    "codCotizacion": "COT-2026-0045",
    "nombreCliente": "Banco Unión",
    "telefonoCliente": "70012345",
    "direccionCliente": "Av. San Martín #450, Equipetrol",
    "estadoPedido": "FINALIZADO",
    "saldoPendiente": 450.00,
    "totalPedido": 1500.00,
    "fechaPedido": "2026-09-18"
  }
]
```

### 2. Registrar Entrega con Foto de Evidencia en Sitio
- **URL:** `POST /pedidos/{idPedido}/registrar-entrega`
- **Content-Type:** `multipart/form-data`
- **Parámetros Form-Data:**
  - `foto`: Archivo de imagen de la cámara del celular (JPG/PNG).
  - `idEmpleado`: ID del operario autenticado en la app.
  - `monto`: Monto del saldo cobrado al cliente (ej: `450.00`).
  - `metodoPago`: `EFECTIVO`, `QR`, `TRANSFERENCIA`, etc.
  - `observacion`: Texto (ej: `"Instalado letrero luminoso en fachada principal, recibido conforme."`).
  - `latitud` (Opcional): Coordenada GPS de entrega (ej: `-17.7833`).
  - `longitud` (Opcional): Coordenada GPS de entrega (ej: `-63.1821`).
- **Respuesta JSON:**
```json
{
  "success": true,
  "message": "Entrega física registrada exitosamente",
  "idPedido": 102,
  "estadoPedido": "ENTREGADO",
  "fotoEvidencia": "https://res.cloudinary.com/.../evidencias_entrega/evidencia_102_1726715000.jpg"
}
```
