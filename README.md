# Objetivo Himalaya 🏔️

Aplicación web de seguimiento de hábitos con estética negra y dorada.

## Archivos
- `index.html`: estructura de la aplicación.
- `styles.css`: diseño adaptable a móvil y ordenador.
- `app.js`: hábitos, calendario, porcentajes y notas.
- `logo.svg`: logo original de la montaña.
- `manifest.json` y `sw.js`: soporte básico para instalarla como aplicación web.

## Cómo publicarla con GitHub Pages
1. Descomprime este ZIP.
2. En GitHub, crea un repositorio nuevo (por ejemplo, `objetivo-himalaya`).
3. Sube **todos los archivos que están dentro de esta carpeta**, no el ZIP.
4. En el repositorio, entra en **Settings → Pages**.
5. En **Build and deployment**, elige **Deploy from a branch**.
6. Selecciona la rama `main` y la carpeta `/ (root)`, y pulsa **Save**.
7. Espera a que GitHub Pages publique la web y abre la dirección que te muestre.

## Datos
Los hábitos y las notas se guardan automáticamente en el almacenamiento local del navegador del dispositivo. Si borras los datos del navegador o cambias de dispositivo, esos datos no se sincronizan automáticamente.

## Comportamiento de los hábitos
- Añadidos desde la pantalla principal: empiezan hoy y aparecen en los días siguientes, nunca en días anteriores.
- Añadidos desde un día: aparecen solo en ese día.
- Cada hábito admite un símbolo y cada fecha tiene su propio estado: pendiente, ✓ o ×.
- Los porcentajes cuentan los hábitos activos de ese día y consideran completados únicamente los marcados con ✓.
