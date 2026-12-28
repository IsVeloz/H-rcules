# Componentes de terceros

La [licencia de Hércules](LICENSE) cubre el código y el diseño propios. Los componentes siguientes se incluyen en el repositorio bajo sus propias licencias, que esa licencia no modifica.

## Incluidos en `design/vendor/`

### React y React DOM 18.3.1

`react.production.min.js`, `react-dom.production.min.js`

Licencia MIT. Copyright (c) Facebook, Inc. and its affiliates.

```
Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### three.js

`three.min.js`

Licencia MIT (mismo texto de arriba). Copyright 2010-2023 Three.js Authors.

### Modelo anatómico (BodyParts3D)

`hercules-anatomia.js`

BodyParts3D, © The Database Center for Life Science (DBCLS), bajo licencia [Creative Commons Atribución 4.0 Internacional](https://creativecommons.org/licenses/by/4.0/).

- Fuente: https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html (versiones 4.0 y 3.0).
- Licencia de la base: https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html
- Publicación: Mitsuhashi N. et al. (2009). BodyParts3D: 3D structure database for anatomical concepts. *Nucleic Acids Research*, 37, D782–D785. https://doi.org/10.1093/nar/gkn613

**Cambios realizados:** mallas simplificadas, unidas y agrupadas en 14 grupos musculares más huesos; el recto abdominal y el dorsal ancho provienen de la versión 3.0 porque faltan en la 4.0; coordenadas convertidas y geometría empaquetada para el navegador. El modelo adaptado mantiene la licencia CC BY 4.0 y esta atribución. DBCLS no respalda a Hércules.

## Referenciados, no incluidos

- **Inter** y **Cinzel** (fuentes): se cargan desde Google Fonts bajo SIL Open Font License 1.1.
- **Dependencias npm y pub** de `services/api` y `packages/hercules_ui`: se instalan desde sus registros con sus propias licencias (ver `package-lock.json` y `pubspec.yaml`).
