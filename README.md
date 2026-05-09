# Ferretería POS Pro

**Sistema Profesional de Gestión de Inventario y Ventas**  
Una solución ligera, segura y eficiente diseñada para el control total de ferreterías y negocios de abarrotes.

---

## Inicio Rápido (Para Usuarios)

Si desea usar el sistema de inmediato:

1. Descargue el proyecto o clónelo en su computadora.
2. Abra el archivo `login.html` en cualquier navegador (Chrome, Edge, Firefox).
3. Ingrese con las credenciales maestras:
   - **Usuario:** admin
   - **Contraseña:** admin123
4. Comience a registrar sus productos y ventas.

---

## Características Principales

- **Gestión de Inventario:** Control de stock inicial, entradas de mercancía y alertas de stock bajo.
- **Control de Capital:** Seguimiento estático del capital invertido (basado en precio de compra) que no disminuye con las ventas.
- **Dashboard en Tiempo Real:** Visualización de ventas diarias, ganancias netas y valorización del inventario.
- **Seguridad:** Separación de Login y Dashboard, encriptación de contraseñas (SHA-256) y políticas de seguridad (CSP).
- **Portabilidad:** Ejecución local en el navegador sin necesidad de servidores o bases de datos externas.
- **Exportación:** Generación de archivos CSV compatibles con Microsoft Excel.

---

## Asistente IA (Fase de Prueba / Beta)

El sistema integra un Asistente de IA Analítico en la pestaña de Ventas.

**Nota:** Esta funcionalidad se encuentra en fase beta. Está diseñada para analizar datos locales (ventas, stock, inversión) y responder consultas sobre la gestión del negocio. Su capacidad de respuesta está limitada a los datos internos del sistema.

---

## Detalles Técnicos (Para Desarrolladores)

El sistema está construido con **Vanilla JavaScript (ES6+)**, lo que garantiza máxima compatibilidad y velocidad sin depender de librerías pesadas.

### Estructura Esencial

```text
TIENDA-DE-ABARROTES/
├── login.html              # Módulo de autenticación
├── index.html              # Dashboard principal
├── src/
│   ├── css/
│   │   └── styles.css      # Estilos globales
│   └── js/
│       ├── app.js          # Orquestador y seguridad
│       ├── core/           # Lógica central (Auth, Storage)
│       └── modules/        # Funcionalidades (Inventory, Sales, AI, Reports)
```

### Seguridad Aplicada

*   **CSP (Content Security Policy):** Bloquea la ejecución de scripts no autorizados.
*   **X-Frame-Options:** Previene ataques de Clickjacking.
*   **Sesiones Protegidas:** Redirección automática al login si se intenta acceder al dashboard sin permiso.

---

## Requisitos

Cualquier navegador moderno (Chrome 90+, Firefox 88+, Edge 90+, Safari 14+). **No requiere internet para funcionar una vez descargado.**

---

**Desarrollado por Jesús Dorian**  
*Optimizando la gestión de pequeños negocios con tecnología de vanguardia.*
