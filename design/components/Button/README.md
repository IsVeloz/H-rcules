# Button

Botón de acción. `primary` (bronce) es la acción principal de cada pantalla; `brand` (pátina) se usa en marketing; `secondary` para alternativas; `ghost` para enlaces.

## Uso

- Una sola acción `primary` por pantalla; en móvil va al pie, `size="lg"` y `fullWidth`.
- Texto en verbo: «Ingresar», «Empezar sesión», «Guardar y notificar».
- Con `href` se dibuja como enlace; dentro de un enlace no pongas otro botón.
- Alto mínimo 44 px (52 px en `lg`).

Props en `components/index.d.ts` (`ButtonProps`). Equivalente Flutter: `HxButton` en el paquete `hercules_ui`.
