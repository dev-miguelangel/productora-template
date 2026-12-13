# Especificaciones (Spec-Driven Development)

Toda funcionalidad nueva empieza aquí, como un archivo
`FEAT-NNN-descripcion-corta.md` creado a partir de [`_template.md`](_template.md).
La spec es el contrato: los tests se escriben contra sus criterios de
aceptación y el código se escribe para que esos tests pasen.

## Estados

| Estado | Significa | Qué exige `npm run check:specs` |
|---|---|---|
| `draft` | En redacción o en revisión. Todavía no se escribe código | Metadatos válidos y sección de criterios |
| `approved` | Aprobada por una persona. Se pueden escribir tests y código | Al menos un criterio. Los criterios sin test generan **avisos** |
| `implemented` | Terminada y verificada | Cada criterio automático tiene al menos un test, o **falla** |

Solo una persona pasa una spec de `draft` a `approved`.

## Flujo

0. **Explorar la idea** (skill `idea-explore`, opcional): iterarla contra el marco
   del proyecto antes de especificar. Termina en un brief privado en
   `iadocs/ideas/` con las funcionalidades candidatas.
1. **Refinar y especificar** (skill `spec-new`): analizar el código, hacer de 3 a
   5 preguntas si falta información y crear la spec en `draft`.
2. **Aprobar**: una persona revisa la spec y cambia `status: approved`.
3. **Tests en rojo** (skill `spec-tests`): un test por criterio, que falla.
4. **Implementar** (skill `spec-implement`): el código mínimo para que los tests
   pasen, de los datos hacia la interfaz, y luego refactor. Si toca datos, seguir
   también la skill `firestore-change`; si toca `app/api/`, la skill `api-route`.
5. **Revisar**: el subagente `spec-reviewer` compara el cambio con la spec.
6. **Cerrar y entregar**: `status: implemented`, `npm run verify` en verde y un
   resumen con desviaciones e instrucciones para probarlo a mano.

## Criterios de aceptación y trazabilidad

Cada criterio se escribe en la sección `## Criterios de aceptación` con este
formato exacto, porque el verificador lo lee:

```markdown
- **AC-1**: Dado <contexto>, cuando <acción>, entonces <resultado observable>.
- **AC-2** (manual): <criterio que no se puede probar con un test unitario>.
```

Los tests citan el criterio en su nombre, con la spec y el criterio entre
corchetes. Un test puede cubrir varios:

```ts
it("[FEAT-001/AC-2] el público solo ve los visibles", async () => { … });
```

El verificador busca las citas en los tests de `lib/`, `tests/`, `app/` y
`components/`. Marca `(manual)` solo lo que de verdad no se puede automatizar
(por ejemplo, un detalle visual) y explica en la spec cómo se comprueba.

## Verificación

```bash
npm run check:specs   # solo la trazabilidad de las specs, nombres y skills
npm run verify        # lint + tipos + tests unitarios + check:specs
npm run test:rules    # además, si la spec toca firestore.rules (requiere Java)
```

`npm run verify` corre en cada commit (hook de git) y en CI. Una tarea no está
terminada hasta que pasa.
