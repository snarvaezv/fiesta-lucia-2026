# Fin de gira 2026 · Invitación Lucía & Co.

Invitación digital para la fiesta de fin de año de Lucía & Co. (viernes 18 de diciembre de 2026, Garage 56).
Estilo cartel de rock: logo en neón, pase de acceso, cinta de obra, cuenta regresiva, mapa y confirmación de asistencia.

Link (cuando actives GitHub Pages): `https://snarvaezv.github.io/fiesta-lucia-2026/`

## Qué tiene
- **Invitación**: fecha, hora, lugar, cuenta regresiva, mapa (Google Maps y Waze) y botón para agregar al calendario (aparece cuando la hora esté confirmada).
- **Confirmación**: nombre, si va o no, acompañante y la canción que no puede faltar. Se guarda primero en el celular del invitado; si no hay señal se envía sola después. Si la persona cambia de planes, entra al mismo link y cambia su respuesta (se actualiza su misma fila, no se duplica).
- **Lista de invitados**: `…/fiesta-lucia-2026/?admin` → pides la clave → cifras (confirmados, personas en total, no van), lista, "playlist de la noche" y descarga en CSV.
- **Música**: «Fin de gira», un riff de rock original hecho para esta invitación (sin canciones de terceros; licencia CC0 en `audio/LICENCIA.txt`). Arranca con el primer toque en cualquier parte de la página, porque el iPhone no deja que suene sola, y el botoncito redondo de abajo a la izquierda la silencia. Para quitarla: `CONFIG.MUSICA = ''`.
- **Tarjeta para WhatsApp**: `…/fiesta-lucia-2026/?tarjeta` → dibuja la tarjeta con los datos de CONFIG y deja compartirla o descargarla desde el iPhone.

## Hora
Confirmada: **viernes 18 de diciembre, 8:00 p. m.** (`CONFIG.JORNADA = 'p. m.'`). Con eso se ajustan la invitación, la cuenta regresiva (hora de Bogotá), el botón de calendario y la tarjeta de `?tarjeta`.
`tarjeta-whatsapp.png` ya es la versión de 8 p. m. Si la hora vuelve a cambiar: cambia `JORNADA`/`HORA`, reemplaza esa imagen, cambia el `?v=` del `og:image` y sube `VERSION` en `sw.js`. También cambia `DTSTART`/`DTEND` en `evento.ics` (van en hora UTC: 8:00 p. m. de Colombia = 01:00 del día siguiente).

## Publicar
1. Repo: `snarvaezv/fiesta-lucia-2026`. Debe ser público para que GitHub Pages funcione (Settings → General → Change visibility).
2. Settings → Pages → Branch `main` / carpeta raíz → Save.
   `apps-script/Code.gs` está en el repo sin clave; la clave real solo se escribe en Google.
3. Backend: sigue los pasos que están al inicio de `apps-script/Code.gs` y pega la dirección `/exec` en `CONFIG.API_URL`.
4. Mientras `API_URL` esté vacío, la app funciona en **modo prueba**: guarda la respuesta solo en ese celular y lo avisa en pantalla.

## Instalar en el iPhone (opcional)
Safari → abre el link → Compartir → Agregar a inicio.

## Licencias
- Bebas Neue (Dharma Type) · SIL Open Font License 1.1 · `fonts/OFL-BebasNeue.txt`
- Permanent Marker (Font Diner) · Apache 2.0 · `fonts/LICENSE-PermanentMarker.txt`
- Logo: propiedad de Lucía & Co.

## Agregar al calendario
En el pase confirmado (solo si la persona va) y en "Cómo llegar" hay un botón "Agregar a mi calendario" con dos opciones: Google Calendar (enlace con la fecha, el lugar y el link de la invitación) y iPhone / Outlook (`evento.ics`, con aviso 2 horas antes). El evento va de 8:00 p. m. a 1:00 a. m.
