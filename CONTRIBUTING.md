# Guía de Contribución

Gracias por tu interés en contribuir a Ferretería POS. Este documento proporciona directrices para contribuir al proyecto.

## Código de Conducta

Mantén un comportamiento respetuoso y profesional en todas las interacciones.

## Cómo Reportar Bugs

1. Verifica que el bug no ha sido reportado en Issues
2. Abre un nuevo issue con un título descriptivo
3. Proporciona:
   - Descripción clara del problema
   - Pasos para reproducir
   - Comportamiento esperado
   - Comportamiento actual
   - Navegador y versión usados
   - Screenshots si es relevante

## Cómo Sugerir Mejoras

1. Abre un issue con el label "enhancement"
2. Describe la mejora propuesta
3. Explica el caso de uso
4. Proporciona ejemplos si es posible

## Proceso de Desarrollo

### 1. Fork del Repositorio

```bash
git clone https://github.com/tu-usuario/TIENDA-DE-ABARROTES.git
cd TIENDA-DE-ABARROTES
```

### 2. Crear una Rama

```bash
git checkout -b feature/nombre-de-la-feature
```

Usa nombres descriptivos:
- `feature/` para nuevas funcionalidades
- `fix/` para correcciones de bugs
- `docs/` para cambios de documentación

### 3. Realizar Cambios

Sigue estas pautas:

- **Código JavaScript**
  - Usa `const` y `let`, evita `var`
  - Escribe funciones pequeñas y enfocadas
  - Agrega comentarios JSDoc a todas las funciones públicas
  - Mantén la indentación consistente (2 espacios)

- **Estilos CSS**
  - Usa las variables CSS definidas en `:root`
  - Mantén la especificidad baja
  - Usa nombres de clases descriptivos

- **HTML**
  - Mantén la estructura semántica
  - Incluye atributos ARIA donde sea apropiado
  - Usa comentarios HTML para secciones grandes

### 4. Commits

Realiza commits atómicos y descriptivos:

```bash
# Bien
git commit -m "Agregar validación de email en formulario de registro"

# Evitar
git commit -m "Cambios varios"
```

### 5. Push a tu Fork

```bash
git push origin feature/nombre-de-la-feature
```

### 6. Crear Pull Request

En GitHub:
1. Compara tu rama con `main`
2. Proporciona descripción detallada
3. Referencia cualquier issue relacionado (#numero)
4. Describe los cambios realizados

Formato de PR:

```
## Descripción
[Explicación clara de qué hace este PR]

## Tipo de Cambio
- [x] Corrección de bug
- [ ] Nueva funcionalidad
- [ ] Cambio de documentación

## Cambios Realizados
- Cambio 1
- Cambio 2

## Cómo Probar
1. Pasos para probar
2. Resultados esperados

## Checklist
- [x] Mi código sigue los estándares del proyecto
- [x] He actualizado la documentación si es necesario
- [x] He probado los cambios
- [x] No hay nuevas warnings
```

## Estándares de Código

### JavaScript

```javascript
/**
 * Description of function
 * @param {type} paramName - Description
 * @returns {type} Description
 */
function myFunction(paramName) {
  // Implementation
}
```

### Estructura de Archivos

Mantén la estructura existente:

```
src/
├── js/
│   ├── core/           # Módulos fundamentales
│   ├── modules/        # Funcionalidades específicas
│   └── app.js          # Punto de entrada
├── css/
└── styles.css
```

## Testing

Antes de hacer push:

1. Abre la aplicación en tu navegador
2. Prueba la funcionalidad modificada
3. Verifica que no hay errores en consola
4. Prueba en múltiples navegadores si es posible

## Documentación

- Actualiza README.md si añades nuevas funcionalidades
- Agrega comentarios JSDoc a funciones nuevas
- Mantén la consistencia con la documentación existente

## Revisión del Código

Los cambios serán revisados considerando:

- Calidad del código
- Compatibilidad con navegadores
- Mantenibilidad
- Alineación con los objetivos del proyecto
- Cobertura de documentación

## Preguntas

Abre un Discussion o Issue si tienes preguntas sobre cómo contribuir.

---

**Gracias por contribuir a Ferretería POS!**
