/**
 * FIN DE GIRA 2026 · Apps Script (backend en Google Sheets)
 * Invitación a la fiesta de fin de año de Lucía & Co.
 *
 * QUÉ HACE
 * Recibe las confirmaciones de asistencia que mandan los celulares y las guarda
 * en la hoja "Invitados", una fila por celular. Si alguien cambia su respuesta,
 * se actualiza su misma fila (gana la versión más nueva); nunca se borra ni se
 * reescribe la hoja completa. Con la clave de organizador devuelve la lista
 * para la vista ?admin de la app.
 *
 * VERSIONES
 * 1.0 (dic 2026) · Confirmación (nombre, va / no va, acompañantes, canción),
 *   lista para la organización con clave, respaldo JSONP si el navegador
 *   bloquea la respuesta.
 *
 * INSTALACIÓN (una sola vez)
 * 1. Crea un Google Sheet nuevo y vacío, por ejemplo "Invitados fiesta 2026".
 * 2. Extensiones → Apps Script. Borra lo que haya y pega TODO este archivo.
 * 3. Abajo, en CLAVE_ORGANIZADOR, escribe una clave tuya (4 a 12 caracteres). Guarda.
 * 4. Arriba escoge la función "instalar" y dale Ejecutar. Acepta los permisos.
 *    Se crea la hoja "Invitados" con sus columnas y la clave queda guardada cifrada.
 * 5. Borra la clave de CLAVE_ORGANIZADOR (déjala en '') y guarda.
 * 6. Implementar → Nueva implementación → tipo "Aplicación web".
 *    Ejecutar como: Yo. Quién tiene acceso: Cualquier usuario.
 *    Copia la dirección que termina en /exec.
 * 7. En index.html, en CONFIG.API_URL, pega esa dirección y publica.
 * 8. Prueba: abre la invitación, confirma, y revisa que aparezca la fila en la hoja.
 *    La lista también se ve en la app agregando ?admin al final del link.
 *
 * CADA VEZ QUE CAMBIES ESTE CÓDIGO
 * Implementar → Gestionar implementaciones → lápiz → Versión: Nueva versión → Implementar.
 * (Así la dirección /exec no cambia.)
 *
 * IMPORTANTE: la clave real nunca va al repositorio público.
 */

var CLAVE_ORGANIZADOR = '';   // ← escribe aquí tu clave SOLO para ejecutar instalar(), luego bórrala
var ZONA = 'America/Bogota';
var HOJA = 'Invitados';
var COLS = ['id', 'nombre', 'asiste', 'acompanantes', 'personas', 'cancion', 'creado', 'actualizado', 'cambios'];
var MAX_ACOMPANANTES = 3;     // tope de seguridad; la app decide cuántos ofrece

/* ---------------- instalación ---------------- */
function instalar() {
  var libro = SpreadsheetApp.getActiveSpreadsheet();
  var hoja = libro.getSheetByName(HOJA) || libro.insertSheet(HOJA);
  hoja.getRange(1, 1, 1, COLS.length).setValues([COLS]).setFontWeight('bold');
  hoja.setFrozenRows(1);
  hoja.getRange(1, 1, hoja.getMaxRows(), COLS.length).setNumberFormat('@'); // todo como texto: Sheets no convierte fechas
  var h1 = libro.getSheetByName('Hoja 1') || libro.getSheetByName('Sheet1');
  if (h1 && h1.getLastRow() === 0 && libro.getSheets().length > 1) libro.deleteSheet(h1);
  if (CLAVE_ORGANIZADOR) {
    PropertiesService.getScriptProperties().setProperty('CLAVE_HASH', hash_(CLAVE_ORGANIZADOR));
    Logger.log('Clave guardada. Ahora borra CLAVE_ORGANIZADOR y guarda el archivo.');
  } else if (!PropertiesService.getScriptProperties().getProperty('CLAVE_HASH')) {
    Logger.log('OJO: no hay clave. Escribe CLAVE_ORGANIZADOR y vuelve a ejecutar instalar().');
  }
}

/* ---------------- entradas web ---------------- */
function doPost(e) {
  var datos = {};
  try { datos = JSON.parse(e.postData.contents || '{}'); } catch (err) { return responder_({ ok: false, error: 'Datos ilegibles' }); }
  return responder_(atender_(datos));
}

function doGet(e) {
  var p = (e && e.parameter) || {};
  var datos = {};
  try { datos = p.datos ? JSON.parse(p.datos) : {}; } catch (err) { datos = {}; }
  if (!datos.accion) datos.accion = p.accion;
  var r = datos.accion ? atender_(datos) : { ok: true, mensaje: 'Fin de gira 2026 · backend activo' };
  return responder_(r, p.callback);
}

function atender_(d) {
  try {
    if (d.accion === 'rsvp') return guardarRsvp_(d);
    if (d.accion === 'lista') return lista_(d);
    return { ok: false, error: 'Acción desconocida' };
  } catch (err) {
    return { ok: false, error: 'Error en la hoja: ' + err.message };
  }
}

/* ---------------- confirmaciones ---------------- */
function guardarRsvp_(d) {
  if (d.web) return { ok: true };                       // campo trampa lleno: es un robot, se ignora en silencio
  var id = limpiar_(d.id, 40);
  var nombre = limpiar_(d.nombre, 60);
  if (!/^g[a-z0-9]{6,40}$/.test(id)) return { ok: false, error: 'Identificador inválido' };
  if (nombre.length < 3) return { ok: false, error: 'Falta el nombre' };
  var asiste = d.asiste === 'No' ? 'No' : 'Sí';
  var acomp = asiste === 'Sí' ? Math.max(0, Math.min(MAX_ACOMPANANTES, parseInt(d.acompanantes, 10) || 0)) : 0;
  var cancion = asiste === 'Sí' ? limpiar_(d.cancion, 80) : '';
  var actualizado = limpiar_(d.actualizado, 19) || ahora_();

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var hoja = hoja_();
    var n = hoja.getLastRow();
    var ids = n > 1 ? hoja.getRange(2, 1, n - 1, 1).getValues().map(function (f) { return String(f[0]); }) : [];
    var pos = ids.indexOf(id);
    var fila;
    if (pos >= 0) {
      var actual = hoja.getRange(pos + 2, 1, 1, COLS.length).getValues()[0];
      if (String(actual[7]) > actualizado) return { ok: true, nota: 'Ya había una respuesta más nueva' }; // gana la más nueva
      fila = [id, nombre, asiste, String(acomp), String(asiste === 'Sí' ? 1 + acomp : 0), cancion, String(actual[6]), actualizado, String((parseInt(actual[8], 10) || 0) + 1)];
      hoja.getRange(pos + 2, 1, 1, COLS.length).setNumberFormat('@').setValues([fila]);
    } else {
      fila = [id, nombre, asiste, String(acomp), String(asiste === 'Sí' ? 1 + acomp : 0), cancion, ahora_(), actualizado, '0'];
      hoja.getRange(n + 1, 1, 1, COLS.length).setNumberFormat('@').setValues([fila]);
    }
    return { ok: true };
  } finally {
    lock.releaseLock();
  }
}

function lista_(d) {
  var guardada = PropertiesService.getScriptProperties().getProperty('CLAVE_HASH');
  if (!guardada) return { ok: false, error: 'Falta configurar la clave (ejecuta instalar)' };
  if (hash_(String(d.clave || '')) !== guardada) { Utilities.sleep(800); return { ok: false, error: 'Clave incorrecta' }; }
  var hoja = hoja_();
  var n = hoja.getLastRow();
  var filas = n > 1 ? hoja.getRange(2, 1, n - 1, COLS.length).getValues() : [];
  var invitados = filas.map(function (f) {
    return { nombre: String(f[1]), asiste: String(f[2]), acompanantes: Number(f[3]) || 0, cancion: String(f[5]), actualizado: String(f[7]) };
  });
  return { ok: true, invitados: invitados };
}

/* ---------------- utilidades ---------------- */
function hoja_() {
  var libro = SpreadsheetApp.getActiveSpreadsheet();
  var h = libro.getSheetByName(HOJA);
  if (!h) { instalar(); h = libro.getSheetByName(HOJA); }
  return h;
}
function limpiar_(v, max) {
  var t = String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
  if (/^[=+\-@]/.test(t)) t = "'" + t;   // evita que Sheets lo tome como fórmula
  return t;
}
function ahora_() { return Utilities.formatDate(new Date(), ZONA, 'yyyy-MM-dd HH:mm:ss'); }
function hash_(t) {
  var b = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, 'fiesta2026|' + t, Utilities.Charset.UTF_8);
  return b.map(function (x) { return ('0' + (x & 255).toString(16)).slice(-2); }).join('');
}
function responder_(obj, callback) {
  var txt = JSON.stringify(obj);
  if (callback && /^[A-Za-z_$][\w$]{0,40}$/.test(callback)) {
    return ContentService.createTextOutput(callback + '(' + txt + ')').setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(txt).setMimeType(ContentService.MimeType.JSON);
}
