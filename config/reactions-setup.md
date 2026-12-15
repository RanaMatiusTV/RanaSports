# Reacciones a noticias — propuesta en pruebas

No está desplegada. El sitio principal es estático. Se reutiliza el proyecto Firebase existente mediante una instancia nombrada para no interferir con el inicio de sesión de comentarios.

- Cuatro reacciones, una por cuenta anónima y artículo, con cambio y retirada. Contadores públicos, votos individuales privados. Las cuentas anónimas pueden recrearse si se borra almacenamiento; no equivale a una persona única.
- Los contadores no se inventan. La transacción mantiene voto y totales juntos.
- Por defecto, votos independientes por dominio y clave de artículo. Verificar la equivalencia entre URLs amigables y antiguas de cada portal antes de publicar.
- Habilitar Anonymous Authentication en Firebase, comprobar los dominios autorizados y fusionar el fragmento `reaction-rules.txt` dentro de las reglas existentes (no sustituirlas). Probar reglas con emulador, varias sesiones, cambio, retiro, aislamiento, permisos, errores, temas claro/oscuro y móviles.
- RanaSports: el script recomendado carga el módulo en la rama de prueba.
- RanaRojo: copiar el módulo y cargarlo como type=module en las vistas individuales de noticia, verificar sus rutas dinámicas y amigables.
- RanaF1: copiar el módulo y cargarlo como type=module en index.html; el módulo espera el encabezado del detalle. Verificar la ruta canónica y la navegación.
- Verificar cuota gratuita y abuso; activar controles de abuso adecuados si fuera necesario. No desplegar antes de probar Firebase.
