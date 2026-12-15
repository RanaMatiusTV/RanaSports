# Reacciones a noticias
Integración frontend en main, ranarojo-pwa y ranaf1-pwa. La función queda oculta hasta que el administrador configure Firebase y active explícitamente reactionConfig/public.enabled (booleano true). No se crean cuentas anónimas hasta que un visitante elija una reacción. No se muestran datos simulados.
1. Habilitar Anonymous Authentication en Firebase Authentication, revisar dominios autorizados y cuotas.
2. Fusionar config/reaction-rules.txt en las reglas vigentes (no reemplazar las reglas de comentarios). Comprobar que ninguna regla superpuesta otorgue acceso adicional. Probar en el emulador los incrementos, cambios, retirada, accesos de terceros, abuso y permisos.
3. Crear reactionConfig/public con enabled: true mediante consola de administrador SOLO después de probar el backend. Para desactivar, cambiar a false.
4. Comprobar las tres webs, dos navegadores, modo claro/oscuro, enlaces antiguos y amigables. Confirmar que el mismo artículo en el mismo portal conserva su identificador. Los contadores son separados por portal. La identidad anónima es por navegador/almacenamiento, no una persona única; aplicar protección contra abuso y revisar uso/cuota.
5. Revisar política de privacidad para reflejar Firebase y la identidad anónima antes de habilitar.
