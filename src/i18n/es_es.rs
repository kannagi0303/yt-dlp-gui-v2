pub fn text<'a>(key: &'a str) -> &'a str {
    match key {
        "delivery_conflict.preview_release" => "Finalizando la vista previa del archivo…",
        "delivery_conflict.title" => "Los archivos ya existen",
        "delivery_conflict.body" => "Conserva ambos conjuntos con nombres distintos o cancela la entrega. No se sobrescribirán los archivos existentes.",
        "delivery_conflict.keep_both" => "Renombrar",
        "delivery_conflict.replace" => "Reemplazar",
        "delivery_conflict.source" => "Nueva descarga",
        "delivery_conflict.destination" => "Archivo existente",
        "delivery_conflict.replace_body" => "Reemplaza los archivos indicados, conserva ambos conjuntos con nombres distintos o cancela. Los originales indicados se eliminarán tras guardar correctamente.",
        "delivery_conflict.batch_body" => "Renombrar o reemplazar se aplica a este lote. Los destinos ya seleccionados se protegen mediante el cambio de nombre automático.",
        "delivery_conflict.cancel_retained" => "Cancelar conserva los archivos completados. Pulse Descargar de nuevo para guardarlos.",
        "delivery_conflict.batch_cancel_retained" => "Cancelar conserva los archivos reutilizables en conflicto de este lote; las descargas sin conflicto continúan.",
        "gallery.range.method" => "Método de rango",
        "gallery.range.time" => "Por tiempo",
        "gallery.range.posts" => "Por número de publicaciones",
        "gallery.range.date" => "Fecha inicial (UTC)",
        "gallery.range.count" => "Número de publicaciones (entero positivo)",
        "gallery.range.custom" => "Personalizado",
        "gallery.range.positive" => "Entero positivo",
        "gallery.range.invalid" => "Introduce un rango de descarga válido.",
        "gallery.range.invalid_date" => "Introduce una fecha UTC válida (YYYY-MM-DD).",
        "gallery.range.help" => "Ayuda",
        "gallery.range.title" => "Rango de descarga de la cronología",
        "gallery.range.time_or_all" => "Selecciona un período o todo",
        "gallery.range.latest" => "Últimas {count} publicaciones",
        "gallery.range.recent24h" => "Últimas 24 horas",
        "gallery.range.days" => "Últimos {days} días",
        "gallery.range.since" => "Desde {date} (UTC)",
        "gallery.status.finishing" => "Finalizando",
        "gallery.status.waiting" => "Esperando descarga",
        "gallery.status.analyzing" => "Analizando",
        "gallery.posts_count" => "{count} publicaciones",
        "gallery.media_count" => "{count} archivos multimedia",
        "music.volume" => "Volumen",
        "gallery.folder_pending" => "Pendiente de confirmar",
        "gallery.folder_opened" => "Carpeta abierta.",
        "gallery.choice.downloader" => "Elegir descargador",
        "gallery.choice.content" => "Elegir contenido",
        "gallery.choice.add_title" => "Elegir contenido para añadir",
        "gallery.choice.dual_hint" => {
            "Dos descargadores admiten esta URL. Selecciona al menos uno."
        }
        "gallery.choice.origin_hint" => {
            "Elige contenido para analizar (modo clásico: un tipo a la vez)."
        }
        "gallery.choice.add_hint" => "Elige contenido para añadir",
        "gallery.choice.dual_media" => "Se pueden añadir vídeos e imágenes juntos.",
        "gallery.choice.one_required" => "Selecciona un descargador.",
        "gallery.choice.tool_required" => "Selecciona al menos un descargador.",
        "gallery.choice.content_required" => "Elige contenido para analizar o añadir.",
        "gallery.choice.cancelled" => "Selección cancelada.",
        "gallery.range.help_steps" => {
            "Elige el método y los límites del rango; confirma para aplicarlos."
        }
        "gallery.range.help_multiple" => {
            "Esta fuente contiene varios canales. No se admite un límite total de publicaciones; elige un período o todo."
        }
        "gallery.range.help_order" => {
            "Las publicaciones siguen el orden del sitio y pueden incluir las fijadas. Al reiniciar se recorre desde el principio y se omiten archivos existentes."
        }
        "gallery.range.help_time" => {
            "El período se filtra por las fechas de publicación. Instagram omite las publicaciones fijadas antiguas y se detiene en una publicación normal fuera del rango. Otras fuentes pueden recorrer toda la cronología. La ausencia de fechas válidas produce un error."
        }
        "about.core_tools" => "Herramientas principales",
        "about.extension_tools" => "Herramientas adicionales",
        "about.gallery_dl_description" => {
            "Descarga galerías de imágenes y colecciones de redes sociales."
        }
        "about.aria2_description" => {
            "Descargador externo para yt-dlp; el rendimiento depende del sitio y la conexión."
        }
        "about.required" => "Obligatorio",
        "about.availability.ready" => "Disponible",
        "about.availability.missing" => "No encontrado",
        "advance.use_aria2_external_downloader" => "Usar aria2 como descargador externo",
        "tab.advanced" => "Avanzado",
        "advance.browser_integration" => "Integración con el navegador",
        "advance.browser_connection" => "Conexión del navegador",
        "advance.browser_connection_enabled" => "Activada para {browsers}",
        "advance.browser_connection_disabled" => "Conectar Chrome, Brave y Edge",
        "advance.browser_connection_enabled_message" => "Conexión del navegador activada.",
        "advance.browser_connection_disabled_message" => "Conexión del navegador desactivada.",
        "tab.about" => "About",
        "about.tools" => "Versiones de herramientas",
        "about.current_version" => "Actual",
        "about.latest_version" => "Más reciente",
        "about.author" => "Autor",
        "about.source" => "Fuente",
        "about.status" => "Estado",
        "about.message" => "Mensaje",
        "about.check_updates" => "Buscar actualizaciones",
        "about.update_all" => "Actualizar todo",
        "about.install_dependencies" => "Instalar dependencias",
        "about.restart" => "Reiniciar",
        "about.open_release" => "Abrir Release",
        "about.install" => "Instalar",
        "about.update" => "Actualizar",
        "about.running" => "Comprobando actualizaciones...",
        "about.last_check" => "Última comprobación:",
        "about.relative.minutes" => "{count} min",
        "about.relative.hour" => "1 hora",
        "about.relative.hours" => "{count} horas",
        "about.relative.day" => "1 día",
        "about.relative.days" => "{count} días",
        "about.never_checked" => "Aún no se han buscado actualizaciones",
        "about.no_release_notes_loaded" => {
            "No hay notas de la versión cargadas. Pulsa Buscar actualizaciones primero."
        }
        "about.ownership.managed_portable" => "Gestionado por v2",
        "about.ownership.external" => "Externo",
        "about.ownership.missing" => "Falta",
        "about.ownership.unknown" => "Desconocido",
        "about.status.unknown" => "No comprobado",
        "about.status.checking" => "Comprobando",
        "about.status.up_to_date" => "Al día ✓",
        "about.status.update_available" => "Actualización disponible ↑",
        "about.status.missing" => "Falta +",
        "about.status.downloading" => "Descargando",
        "about.status.downloading_percent" => "Descargando {percent}%",
        "about.status.staged" => "Preparado",
        "about.status.pending_restart" => "Reinicio pendiente",
        "about.status.applying" => "Aplicando",
        "about.status.installed" => "Instalado",
        "about.status.skipped" => "Omitido",
        "about.status.failed" => "Error !",
        "tab.options" => "Opciones",
        "tab.log" => "Registro",
        "main.url_hint" => "URL",
        "action.download" => "Descargar",
        "action.add" => "Añadir",
        "action.analyze" => "Analizar",
        "action.stop" => "Parar",
        "action.stopping" => "Deteniendo",
        "action.cut" => "Cortar",
        "action.copy" => "Copiar",
        "action.paste" => "Pegar",
        "action.clear" => "Borrar",
        "item.thumbnail" => "Miniatura",
        "item.thumbnail_preview" => "Vista previa de miniatura",
        "single.title" => "Título",
        "single.description" => "Descripción",
        "single.info.channel" => "Canal",
        "single.info.date" => "Fecha",
        "single.info.views" => "Vistas",
        "item.download_thumbnail" => "Descargar miniatura",
        "media.video" => "Vídeo",
        "media.audio" => "Audio",
        "media.subtitle" => "Subtítulos",
        "media.section" => "Rango",
        "item.file_name" => "Nombre de archivo",
        "main.target_folder" => "Carpeta de salida",
        "picker.title.video" => "Seleccionar formato de vídeo",
        "picker.title.audio" => "Seleccionar formato de audio",
        "picker.title.subtitle" => "Seleccionar subtítulos",
        "picker.title.section" => "Seleccionar rango",
        "action.back" => "Volver",
        "picker.mode.filter" => "Filtros",
        "picker.mode.table" => "Tabla",
        "action.confirm" => "Confirmar",
        "picker.empty_table" => "No hay formatos para mostrar",
        "picker.header.resolution" => "Resolución",
        "picker.header.range" => "Rango",
        "picker.header.fps" => "FPS",
        "picker.header.format" => "Formato",
        "picker.header.codec" => "Códec",
        "picker.header.size" => "Tamaño",
        "picker.header.sample_rate" => "Frecuencia de muestreo",
        "picker.filter.resolution" => "Resolución",
        "picker.filter.range" => "Rango",
        "picker.filter.fps" => "FPS",
        "picker.filter.codec" => "Códec",
        "picker.filter.sample_rate" => "Frecuencia de muestreo",
        "main.missing_yt_dlp_callout" => "Falta yt-dlp. Instálalo o elige yt-dlp.exe en Acerca de.",
        "advance.source" => "Fuente",
        "advance.analysis" => "Análisis",
        "advance.force_analysis" => "Forzar análisis",
        "advance.config" => "Configuración",
        "advance.none" => "Ninguno",
        "advance.network_access" => "Red y acceso",
        "advance.proxy" => "Proxy",
        "advance.enable_proxy" => "Activar proxy",
        "advance.certificate" => "Certificado",
        "advance.skip_certificate_verification" => "Omitir verificación de certificado",
        "advance.use_cookies" => "Usar cookies",
        "advance.enable_cookies" => "Activar cookies",
        "advance.cookie_source" => "Origen de cookies",
        "advance.cookie_source.auto" => "Automático por sitio web",
        "advance.cookie_source.file" => "Usar archivo (cookies.txt)",
        "advance.cookie_auto" => "Automático",
        "advance.cookie_auto_note" => {
            "Las descargas usan la Cookie guardada que coincide con la URL."
        }
        "advance.cookie_rescue" => "Rescate de Cookie",
        "advance.cookie_file" => "Archivo de cookies",
        "advance.get_cookie" => "Obtener Cookie",
        "advance.cookie" => "Cookie",
        "advance.cookie.off" => "Do not use",
        "advance.cookie.browser" => "Browser",
        "advance.cookie.file" => "File",
        "advance.cookie_file_source" => "File source",
        "advance.cookie_file_custom" => "Custom cookies.txt",
        "advance.cookie_file_auto_select" => "Auto select",
        "advance.cookie_manager_row" => "Management",
        "advance.manage_cookie" => "Manage Cookie",
        "advance.cookie_manager_title" => "Cookie Manager",
        "advance.add_cookie" => "Add Cookie",
        "advance.cookie_manager_empty" => "No Cookie files have been added.",
        "advance.cookie_manager_name" => "Name",
        "advance.cookie_manager_updated" => "Updated",
        "advance.cookie_manager_actions" => "Actions",
        "advance.cookie_manager_refresh" => "Reacquire",
        "advance.cookie_manager_delete" => "Delete",
        "advance.file" => "File",
        "youtube_login_rescue.short_note" => {
            "Abrir una ventana de navegador dedicada para obtener cookies."
        }
        "youtube_login_rescue.title" => "Rescate de Cookie",
        "youtube_login_rescue.confirm_heading" => "Abrir una ventana de inicio de sesión dedicada",
        "youtube_login_rescue.confirm_body" => {
            "Una ventana independiente de {browser} abrirá la URL sin usar tus datos personales del navegador."
        }
        "youtube_login_rescue.target_url_label" => "URL del sitio web",
        "youtube_login_rescue.target_url_hint" => "https://www.youtube.com/",
        "youtube_login_rescue.clipboard_prefilled" => "La URL se completó desde el portapapeles.",
        "youtube_login_rescue.drop_url_note" => {
            "Pega una URL o arrastra un archivo .url / de texto."
        }
        "youtube_login_rescue.paste_clipboard" => "Pegar portapapeles",
        "youtube_login_rescue.cookie_note" => {
            "Inicia sesión allí. Cuando se encuentren cookies, la ventana se cerrará y se aplicarán automáticamente."
        }
        "youtube_login_rescue.no_browser_title" => "No se encontró ningún navegador compatible",
        "youtube_login_rescue.no_browser_body" => {
            "Para obtener cookies se necesita Chrome, Brave o Microsoft Edge. Aun así puedes elegir cookies.txt manualmente."
        }
        "youtube_login_rescue.start" => "Iniciar",
        "youtube_login_rescue.opening" => "Abriendo {browser}...",
        "youtube_login_rescue.waiting_for_cdp" => {
            "Esperando a que se conecte la ventana de inicio de sesión de {browser}..."
        }
        "youtube_login_rescue.waiting_for_cookie" => {
            "La ventana de inicio de sesión está conectada. Esperando cookies del sitio web..."
        }
        "youtube_login_rescue.cookie_exported" => "La Cookie se ha guardado.",
        "youtube_login_rescue.cookie_exported_note" => {
            "Cookie de {site} guardada. Las descargas de ese sitio web la usarán automáticamente."
        }
        "youtube_login_rescue.do_not_close_note" => {
            "Mantén abierto el navegador de inicio de sesión mientras se realiza esta comprobación."
        }
        "youtube_login_rescue.cdp_ready" => "La ventana de inicio de sesión está conectada.",
        "youtube_login_rescue.ready_next_step_note" => {
            "Completa el inicio de sesión en YouTube en el navegador. La exportación de Cookie se añadirá en el siguiente paso."
        }
        "youtube_login_rescue.close_login_window" => "Cerrar ventana de inicio de sesión",
        "youtube_login_rescue.failed" => "Falló el rescate de Cookie",
        "youtube_login_rescue.retry" => "Reintentar",
        "advance.no_cookies_txt_selected" => "No se seleccionó cookies.txt",
        "advance.browse" => "Navegar",
        "advance.select_netscape_cookies_txt" => "Seleccionar cookies.txt de Netscape",
        "advance.clear" => "Borrar",
        "advance.browser" => "Navegador",
        "advance.default" => "Predeterminado",
        "advance.external_downloader" => "Descargador externo",
        "advance.download_control" => "Control de descarga",
        "advance.concurrent_fragments" => "Fragmentos simultáneos",
        "advance.live_streams" => "Emisiones en directo",
        "advance.download_live_streams_from_start_experimental" => {
            "Descargar emisiones en directo desde el inicio (experimental)"
        }
        "advance.1_default" => "1 (predeterminado)",
        "advance.rate_limit" => "Límite de velocidad",
        "advance.e_g_2m_800k_leave_empty_for_unlimited" => {
            "p. ej. 2M, 800K; dejar vacío para ilimitado"
        }
        "advance.chapters" => "Capítulos",
        "advance.download_range" => "Rango de descarga",
        "advance.always_show_download_range" => "Mostrar siempre la selección de rango",
        "advance.chapter_download_compatibility_mode" => {
            "Modo de compatibilidad para descarga de capítulos"
        }
        "advance.file_time" => "Hora del archivo",
        "advance.file_time.none" => "No cambiar",
        "advance.file_time.upload_date" => "Usar fecha de subida del video",
        "advance.file_time.download_time" => "Usar hora de descarga",
        "advance.post_processing" => "Posprocesamiento",
        "advance.thumbnail" => "Miniatura",
        "advance.download" => "Descargar",
        "advance.embed" => "Incrustar",
        "advance.subtitles" => "Subtítulos",
        "advance.download_conversion" => "Convertir después de descargar",
        "advance.enable" => "Activar",
        "advance.settings" => "Configuración",
        "item.save_as" => "Guardar como",
        "item.error" => "Error",
        "item.all" => "Todo",
        "item.queued" => "En cola",
        "item.done" => "Completado",
        "item.failed" => "Falló",
        "item.clear_all" => "Borrar todo",
        "item.add_a_video_url" => "Añade una URL de vídeo",
        "item.add_an_audio_url" => "Añade una URL de audio",
        "item.after_adding_choose_the_video_format_here" => "Elegir formato de vídeo",
        "item.after_adding_choose_the_audio_format_here" => "Elegir formato de audio",
        "item.loading_thumbnail" => "Cargando miniatura",
        "item.file_actions" => "Acciones de archivo",
        "item.open_file" => "Abrir archivo",
        "item.open_folder" => "Abrir carpeta",
        "item.copy_path" => "Copiar ruta",
        "item.file_not_found_opened_the_output_location" => {
            "Archivo no encontrado; se abrió la ubicación de salida."
        }
        "item.opened_output_location" => "Ubicación de salida abierta.",
        "item.copied_output_path" => "Ruta de salida copiada.",
        "prepare.language" => "Idioma",
        "prepare.back" => "Volver",
        "prepare.auto_detect" => "Detectar automáticamente",
        "prepare.install_the_required_tools_now_or_skip_and_h" => {
            "Instala ahora las herramientas necesarias, o sáltalo y configúralas después en Opciones."
        }
        "prepare.optional" => "Opcional",
        "prepare.missing" => "Falta",
        "prepare.install_later" => "Instalar más tarde",
        "prepare.downloading_100" => "Descargando 100%",
        "prepare.extracting_100" => "Extrayendo 100%",
        "prepare.install_failed" => "Instalación fallida",
        "prepare.install_all" => "Instalar todo",
        "prepare.reinstall" => "Reinstalar",
        "prepare.installing" => "Instalando",
        "prepare.skip" => "Omitir",
        "prepare.install" => "Instalar",
        "prepare.another_tool_is_already_being_installed" => {
            "Ya se está instalando otra herramienta."
        }
        "prepare.needs_attention" => "Requiere atención",
        "prepare.req.app_folder.title" => "Carpeta de la app",
        "prepare.req.app_folder.description" => {
            "La carpeta portable debe permitir escritura para guardar ajustes y datos de soporte."
        }
        "prepare.req.tools_folder.title" => "Carpeta de herramientas",
        "prepare.req.tools_folder.description" => {
            "La instalación de dependencias guarda aquí yt-dlp, FFmpeg y Deno."
        }
        "prepare.req.deployment_temp.title" => "Estado de actualización",
        "prepare.req.deployment_temp.description" => "Guarda las actualizaciones pendientes y los registros de componentes instalados.",
        "prepare.req.download_cache.title" => "Caché de descarga",
        "prepare.req.download_cache.description" => {
            "El modo de caché de yt-dlp-gui guarda aquí la caché de yt-dlp."
        }
        "prepare.req.output_folder.title" => "Carpeta de salida",
        "prepare.req.output_folder.description" => {
            "Los vídeos, el audio y los subtítulos se guardan aquí."
        }
        "prepare.req.output_folder.recommendation" => {
            "Elige una carpeta de salida válida desde la pantalla principal u Opciones."
        }
        "prepare.req.config_file.title" => "Archivo de configuración",
        "prepare.req.config_file.description" => {
            "La app debe poder guardar el estado de omisión de Prepare y las rutas de herramientas."
        }
        "prepare.req.generic_writable_recommendation" => {
            "Elige una carpeta con permiso de escritura y revisa los permisos."
        }
        "prepare.req.config_not_folder" => {
            "La ruta de configuración apunta a una carpeta. Elige una ruta de archivo."
        }
        "prepare.req.config_readonly" => "El archivo de configuración es de solo lectura.",
        "prepare.req.config_readonly_recommendation" => {
            "Permite escribir en el archivo de configuración o elige otra carpeta de la app."
        }
        "prepare.req.use_folder_path" => {
            "Elige una ruta de carpeta en lugar de una ruta de archivo."
        }
        "prepare.req.move_portable_folder" => {
            "Mueve la app a una carpeta portable con permiso de escritura."
        }
        "prepare.req.avoid_protected_folder" => {
            "No coloques la app portable en Program Files ni en la carpeta de Windows. Muévela a D:\\Portable o a una carpeta de usuario."
        }
        "prepare.req.move_non_synced_folder" => {
            "Muévela a una carpeta sin sincronización, por ejemplo D:\\Portable\\yt-dlp-gui-v2."
        }
        "prepare.req.drive_parent_exists" => {
            "Asegúrate de que la unidad y la carpeta superior existan."
        }
        "prepare.req.permission_denied" => {
            "Mueve la app a una carpeta portable con escritura. Si Escritorio/Documentos/Descargas siguen fallando, el acceso controlado a carpetas de Defender puede estar bloqueándolo."
        }
        "prepare.req.file_in_use" => {
            "Cierra el programa que pueda estar usando esta carpeta o elige otra carpeta."
        }
        "prepare.req.free_disk_space" => "Libera espacio en disco o elige otro disco.",
        "prepare.req.path_too_long" => {
            "Mueve la app a una ruta más corta, por ejemplo D:\\Portable\\yt-dlp-gui-v2."
        }
        "prepare.req.choose_writable_portable_folder" => {
            "Elige una carpeta portable claramente escribible y vuelve a comprobar."
        }
        "prepare.req.clear_write_test" => {
            "Elimina el archivo de prueba de escritura restante y vuelve a comprobar."
        }
        "options.this_url_contains_both_a_video_and_a_playlis" => {
            "Esta URL contiene un video y una lista de reproducción"
        }
        "options.detected" => "Detectado ",
        "options.playlist_prompt" => "Aviso de lista de reproducción",
        "options.which_one_should_be_loaded" => "¿Qué se debe cargar?",
        "options.both_video_and_playlist_were_detected" => {
            "Se detectaron un video y una lista de reproducción"
        }
        "options.this_playlist_may_contain_many_items" => {
            "Esta lista de reproducción puede contener muchos elementos."
        }
        "options.playlist_risk.kind.channel_generated" => "Lista de canal generada por YouTube",
        "options.playlist_risk.kind.youtube_mix_radio" => "YouTube Mix / Radio",
        "options.playlist_risk.kind.youtube_music_album" => "Álbum/colección de YouTube Music",
        "options.playlist_risk.kind.liked_videos" => "Videos con Me gusta",
        "options.playlist_risk.kind.favorites_legacy" => "Lista antigua de favoritos",
        "options.playlist_risk.note.channel_generated" => {
            "Trata esta lista de canal generada por YouTube con cautela."
        }
        "options.playlist_risk.note.youtube_mix_radio" => {
            "Esta lista Mix / Radio puede contener muchos elementos y cambiar con el tiempo."
        }
        "options.playlist_risk.note.youtube_music_album" => {
            "Normalmente es un álbum o colección de YouTube Music."
        }
        "options.playlist_risk.note.liked_videos" => {
            "Los videos con Me gusta suelen requerir inicio de sesión o cookies."
        }
        "options.playlist_risk.note.favorites_legacy" => {
            "Es un tipo antiguo de lista de favoritos y puede no ser estable actualmente."
        }
        "options.video" => "Vídeo",
        "options.playlist" => "Lista de reproducción",
        "options.cancel" => "Cancelar",
        "options.load" => "Cargar",
        "options.behavior" => "Comportamiento",
        "options.format_list" => "Lista de formatos",
        "options.unknown_filesize_formats" => "Formatos de tamaño desconocido",
        "options.unknown_filesize_formats.off" => "Desactivado",
        "options.unknown_filesize_formats.filter" => "Filtrar",
        "options.add_action" => "Añadir acción",
        "options.download_directly" => "Descargar directamente",
        "options.clipboard_change" => "Cambio del portapapeles",
        "options.dependency_updates" => "Actualizaciones de dependencias",
        "options.auto_update_yt_dlp" => "Actualizar yt-dlp automáticamente",
        "options.run_immediately" => "Ejecutar de inmediato",
        "options.tabs" => "Pestañas",
        "options.log_tab" => "Pestaña de registro",
        "options.show_log_tab" => "Mostrar registro",
        "options.playlist_2" => "Lista de reproducción",
        "options.with_playlist" => "Con lista de reproducción",
        "options.ask" => "Preguntar",
        "options.single_video" => "Vídeo único",
        "options.full_playlist" => "Lista completa",
        "options.high_risk_prompt" => "Aviso de alto riesgo",
        "options.on" => "Activado",
        "options.playlist_count" => "Cantidad de la lista",
        "options.limit" => "Límite",
        "options.max" => "Máx:",
        "options.items" => " elementos",
        "options.language" => "Idioma",
        "options.current_language" => "Idioma actual",
        "options.back" => "Volver",
        "options.choose" => "Elegir",
        "options.auto_detect" => "Detectar automáticamente",
        "options.tool_paths" => "Rutas de herramientas",
        "options.file_actions" => "Acciones de archivo",
        "options.action_button" => "Botón de acción",
        "options.file_action.show_menu" => "Mostrar menú",
        "options.cache" => "Caché",
        "options.cache_location" => "Ubicación de caché",
        "options.cache_location.default" => "Predeterminado",
        "options.cache_usage" => "Uso",
        "options.cache_usage_detail" => "Total: {total} · Audio: {audio} · Caducado: {expired} · Espacios de trabajo: {workspace}",
        "options.cache_cleanup" => "Limpieza",
        "options.cache_refresh" => "Actualizar",
        "options.cache_clear_expired" => "Borrar caducados",
        "options.cache_clear_audio" => "Borrar audio",
        "options.cache_clear_all" => "Borrar todo",
        "options.cache_clear_all_help" => "Borra las cachés regenerables y las descargas cuya entrega se canceló explícitamente. Conserva las entregas inciertas y las copias de los originales.",
        "options.appearance_window" => "Apariencia y ventana",
        "options.notifications" => "Notificaciones",
        "options.enable" => "Activar",
        "options.theme" => "Tema",
        "options.theme_mode.system" => "Seguir sistema",
        "options.render_backend" => "Renderizador (tras reiniciar)",
        "options.wgpu_api" => "API gráfica (tras reiniciar)",
        "options.theme_mode.light" => "Claro",
        "options.theme_mode.dark" => "Oscuro",
        "options.theme_color" => "Color del tema",
        "options.theme_color.off" => "Desactivado",
        "options.theme_color.blue" => "Azul",
        "options.theme_color.soft_blue" => "Azul suave",
        "options.theme_color.purple" => "Morado",
        "options.theme_color.pink" => "Rosa",
        "options.theme_color.green" => "Verde",
        "options.theme_color.orange" => "Naranja",
        "options.theme_color.slate" => "Pizarra",
        "options.ui_scale" => "Escala de interfaz",
        "options.apply" => "Aplicar",
        "options.current" => "Actual",
        "options.always_on_top" => "Siempre arriba",
        "options.window_position" => "Posición de ventana",
        "options.remember" => "Recordar",
        "options.window_size" => "Tamaño de ventana",
        "options.reinstall" => "Reinstalar",
        "options.installing" => "Instalando",
        "options.install" => "Instalar",
        "options.executable" => "ejecutable",
        "main.controlled_by_config" => "Controlado por configuración: ",
        "main.controlled_by_config_2" => "Controlado por configuración",
        "picker.section_tab.chapters" => "Capítulos",
        "picker.section_tab.time_range" => "Rango de tiempo",
        "picker.section_chapter_instructions" => {
            "Selecciona uno o más capítulos. Los capítulos adyacentes forman una sola salida."
        }
        "picker.section_time_instructions" => {
            "Mueve el cabezal, define el inicio y el final y añade el rango."
        }
        "picker.section_time_unavailable" => {
            "La duración del video no está disponible; no se puede crear un rango personalizado."
        }
        "picker.section_select_all" => "Seleccionar todo",
        "picker.section_from_selected_to_end" => "Del primero seleccionado al final",
        "picker.section_set_start" => "Definir inicio",
        "picker.section_set_end" => "Definir final",
        "picker.section_add_range" => "Añadir rango",
        "picker.section_no_custom_ranges" => "No se añadieron rangos de tiempo personalizados.",
        "picker.no_chapters_available" => "No hay capítulos disponibles",
        "picker.choose_the_range_to_download_for_this_item_d" => {
            "Elige el rango de descarga para este elemento. El valor predeterminado es el vídeo completo."
        }
        "picker.chapter_compatibility_mode_is_on_chapter_dow" => {
            "El modo de compatibilidad de capítulos está activado: las descargas de capítulos utilizarán un formato de archivo único más estable."
        }
        "picker.subtitles_will_not_be_downloaded" => "Los subtítulos no se descargarán.",
        "picker.no_subtitles_are_available_for_this_video" => {
            "No hay subtítulos disponibles para este vídeo."
        }
        "picker.no_subtitles_are_available_in_this_tab" => {
            "No hay subtítulos disponibles en esta pestaña."
        }
        "picker.source_language" => "Idioma de origen",
        "picker.translation_target" => "Idioma de destino",
        "picker.tip_youtube_auto_translated_subtitles_are_mo" => {
            "Consejo: los subtítulos traducidos automáticamente de YouTube tienen más probabilidad de sufrir límites de solicitud que los subtítulos originales. Elige “Sin traducción” si solo necesitas el texto de origen."
        }
        "picker.no_subtitles_are_available_for_this_source" => {
            "No hay subtítulos disponibles para este origen."
        }
        "picker.target" => "Destino",
        "picker.available_subtitles" => "Subtítulos disponibles",
        "picker.language" => "Idioma",
        "picker.subtitle_tab.none" => "Sin subtítulos",
        "picker.subtitle_tab.original" => "Subtítulos originales",
        "picker.subtitle_tab.automatic" => "Subtítulos automáticos",
        "picker.waiting_analysis" => "Esperando análisis",
        "picker.audio_from_video" => "Decidido por el formato de video",
        "picker.not_selected" => "No seleccionado",
        "picker.full_video" => "Video completo",
        "picker.section_summary.chapters" => {
            "{chapters} capítulos seleccionados · {outputs} salidas"
        }
        "picker.section_summary.custom" => "{ranges} rangos de tiempo · {outputs} salidas",
        "picker.section_summary.combined" => {
            "{chapters} capítulos + {ranges} rangos · {outputs} salidas"
        }
        "picker.no_translation" => "Sin traducción",
        "picker.until_end" => "fin",
        "prepare.status.ready" => "Listo",
        "prepare.status.missing" => "Falta",
        "prepare.status.warning" => "Requiere atención",
        "prepare.status.failed" => "Falló",
        "tool_install.stage.preparing" => "Preparando",
        "tool_install.stage.downloading" => "Descargando",
        "tool_install.stage.extracting" => "Extrayendo",
        "tool_install.stage.installing" => "Instalando",
        "tool_install.stage.completed" => "Completado",
        "tool_install.stage.failed" => "Falló",
        "item.status.queued" => "En cola",
        "item.status.running" => "Descargando",
        "item.status.finished" => "Hecho",
        "item.status.failed" => "Fallido",
        "item.status.cancelled" => "Cancelado",
        "item.status.awaiting_delivery" => "Pendiente de guardar",
        "processing.transcode" => "Transcodificar",
        "transcode.graph.axis.compatibility" => "Compatibilidad",
        "transcode.graph.axis.capacity" => "Capacidad",
        "transcode.graph.axis.resolution" => "Resolución",
        "transcode.graph.axis.format" => "Formato",
        "transcode.graph.compatibility_scope" => "Ámbito de compatibilidad",
        "transcode.graph.capacity_target" => "Tamaño objetivo",
        "transcode.graph.resolution_limit" => "Límite de resolución",
        "transcode.graph.format_goal" => "Formato objetivo",
        "processing.video" => "Vídeo",
        "processing.audio" => "Audio",
        "processing.container" => "Contenedor",
        "processing.subtitle" => "Subtítulos",
        "processing.choice.source" => "Original",
        "processing.subtitle.preserve" => "Original",
        "processing.subtitle.embed" => "Incrustar",
        "processing.subtitle.burn" => "Incrustar en vídeo",
        "advance.filter_netscape_cookies_txt" => "Netscape cookies.txt",
        "advance.filter_all_files" => "Todos los archivos",
        "options.filter_executable" => "Ejecutable",
        "app_mode.origin" => "Modo Origin",
        "app_mode.standard" => "Modo estándar",
        "app_mode.audio" => "Modo audio",
        "music.status.completed" => "Hecho",
        "music.status.resolving" => "Resolviendo",
        "music.status.buffering" => "Almacenando en búfer",
        "music.status.ready" => "Listo",
        "music.status.caching" => "Guardando en caché",
        "music.status.playing" => "Reproduciendo",
        "music.status.paused" => "Pausado",
        "music.status.failed" => "Fallido",
        "notification.download_complete" => "Descarga completada",
        "notification.download_failed" => "Descarga fallida",
        "notification.completed_file" => "Completado: {file}",
        "notification.download_completed" => "Descarga completada.",
        "notification.no_chapters_saved_full_audio" => {
            "No se detectaron capítulos. Se guardó el audio completo."
        }
        "options.music_download_format" => "Formato de descarga de audio",
        "options.music_download_audio_label" => "Salida de audio",
        "options.music_download_preference_best" => "Mejor",
        "options.music_download_save_label" => "Modo de guardado",
        "options.music_download_full_audio" => "Audio completo",
        "options.music_download_split_chapters" => "Dividir por capítulos",
        _ => key,
    }
}
