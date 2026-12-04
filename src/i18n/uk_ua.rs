pub fn text<'a>(key: &'a str) -> &'a str {
    match key {
        "delivery_conflict.preview_release" => "Завершення перегляду файлу…",
        "delivery_conflict.title" => "Файли вже існують",
        "delivery_conflict.body" => "Збережіть обидва набори під різними назвами або скасуйте збереження. Наявні файли не буде перезаписано.",
        "delivery_conflict.keep_both" => "Перейменувати",
        "delivery_conflict.replace" => "Замінити",
        "delivery_conflict.source" => "Нове завантаження",
        "delivery_conflict.destination" => "Наявний файл",
        "delivery_conflict.replace_body" => "Замініть перелічені файли, збережіть обидва набори під різними назвами або скасуйте. Після успішного збереження перелічені оригінали буде видалено.",
        "delivery_conflict.batch_body" => "Перейменування або заміна застосовується до цієї партії завантажень. Раніше вибрані шляхи захищені автоматичним перейменуванням.",
        "delivery_conflict.cancel_retained" => "Скасування зберігає готові файли. Натисніть «Завантажити» знову, щоб зберегти їх.",
        "delivery_conflict.batch_cancel_retained" => "Скасування залишає придатні до повторного використання конфліктні файли цієї партії; завантаження без конфліктів тривають.",
        "gallery.range.method" => "Спосіб вибору діапазону",
        "gallery.range.time" => "За часом",
        "gallery.range.posts" => "За кількістю дописів",
        "gallery.range.date" => "Початкова дата (UTC)",
        "gallery.range.count" => "Кількість дописів (додатне ціле)",
        "gallery.range.custom" => "Власний діапазон",
        "gallery.range.positive" => "Додатне ціле",
        "gallery.range.invalid" => "Введіть допустимий діапазон завантаження.",
        "gallery.range.invalid_date" => "Введіть допустиму дату UTC (YYYY-MM-DD).",
        "gallery.range.help" => "Довідка",
        "gallery.range.title" => "Діапазон завантаження стрічки",
        "gallery.range.time_or_all" => "Виберіть період або все",
        "gallery.range.latest" => "Останні {count} дописів",
        "gallery.range.recent24h" => "Останні 24 години",
        "gallery.range.days" => "Останні {days} днів",
        "gallery.range.since" => "Від {date} (UTC)",
        "gallery.status.finishing" => "Завершення",
        "gallery.status.waiting" => "Очікування завантаження",
        "gallery.status.analyzing" => "Аналіз",
        "gallery.posts_count" => "{count} дописів",
        "gallery.media_count" => "{count} медіафайлів",
        "music.volume" => "Гучність",
        "gallery.folder_pending" => "Очікує підтвердження",
        "gallery.folder_opened" => "Папку відкрито.",
        "gallery.choice.downloader" => "Виберіть завантажувач",
        "gallery.choice.content" => "Виберіть вміст",
        "gallery.choice.add_title" => "Виберіть вміст для додавання",
        "gallery.choice.dual_hint" => {
            "Цей URL підтримують два завантажувачі. Виберіть щонайменше один."
        }
        "gallery.choice.origin_hint" => {
            "Виберіть вміст для аналізу (класичний режим: один тип за раз)."
        }
        "gallery.choice.add_hint" => "Виберіть вміст для додавання",
        "gallery.choice.dual_media" => "Відео й зображення можна додавати разом.",
        "gallery.choice.one_required" => "Виберіть один завантажувач.",
        "gallery.choice.tool_required" => "Виберіть щонайменше один завантажувач.",
        "gallery.choice.content_required" => "Виберіть вміст для аналізу або додавання.",
        "gallery.choice.cancelled" => "Вибір скасовано.",
        "gallery.range.help_steps" => "Виберіть спосіб і межі діапазону, потім підтвердьте.",
        "gallery.range.help_multiple" => {
            "Джерело містить кілька стрічок. Загальне обмеження дописів недоступне; виберіть період або все."
        }
        "gallery.range.help_order" => {
            "Дописи відповідають порядку сайту й можуть містити закріплені. Після перезапуску пошук починається спочатку та пропускає наявні файли."
        }
        "gallery.range.help_time" => {
            "Період визначається датами дописів. Instagram пропускає старі закріплені дописи та зупиняється на звичайному дописі поза діапазоном. Інші джерела можуть переглядати всю стрічку. Відсутність допустимих дат спричиняє помилку."
        }
        "about.core_tools" => "Основні інструменти",
        "about.extension_tools" => "Додаткові інструменти",
        "about.gallery_dl_description" => {
            "Завантажує галереї зображень і добірки із соціальних мереж."
        }
        "about.aria2_description" => {
            "Зовнішній завантажувач для yt-dlp; швидкість залежить від сайту та з’єднання."
        }
        "about.required" => "Обов’язково",
        "about.availability.ready" => "Доступно",
        "about.availability.missing" => "Не знайдено",
        "advance.use_aria2_external_downloader" => {
            "Використовувати aria2 як зовнішній завантажувач"
        }
        "tab.advanced" => "Додатково",
        "advance.browser_integration" => "Інтеграція з браузером",
        "advance.browser_connection" => "Підключення браузера",
        "advance.browser_connection_enabled" => "Увімкнено для {browsers}",
        "advance.browser_connection_disabled" => "Підключити Chrome, Brave та Edge",
        "advance.browser_connection_enabled_message" => "Підключення браузера увімкнено.",
        "advance.browser_connection_disabled_message" => "Підключення браузера вимкнено.",
        "tab.about" => "About",
        "about.tools" => "Версії інструментів",
        "about.current_version" => "Поточна",
        "about.latest_version" => "Найновіша",
        "about.author" => "Автор",
        "about.source" => "Джерело",
        "about.status" => "Стан",
        "about.message" => "Повідомлення",
        "about.check_updates" => "Перевірити оновлення",
        "about.update_all" => "Оновити все",
        "about.install_dependencies" => "Встановити залежності",
        "about.restart" => "Перезапустити",
        "about.open_release" => "Відкрити Release",
        "about.install" => "Установити",
        "about.update" => "Оновити",
        "about.running" => "Триває перевірка оновлень...",
        "about.last_check" => "Остання перевірка:",
        "about.relative.minutes" => "{count} хв",
        "about.relative.hour" => "1 год",
        "about.relative.hours" => "{count} год",
        "about.relative.day" => "1 день",
        "about.relative.days" => "{count} дн.",
        "about.never_checked" => "Оновлення ще не перевірялися",
        "about.no_release_notes_loaded" => {
            "Нотатки до випуску не завантажено. Спершу перевірте оновлення."
        }
        "about.ownership.managed_portable" => "Керується v2",
        "about.ownership.external" => "Зовнішній",
        "about.ownership.missing" => "Відсутній",
        "about.ownership.unknown" => "Невідомо",
        "about.status.unknown" => "Не перевірено",
        "about.status.checking" => "Перевірка",
        "about.status.up_to_date" => "Актуально ✓",
        "about.status.update_available" => "Доступне оновлення ↑",
        "about.status.missing" => "Відсутній +",
        "about.status.downloading" => "Завантаження",
        "about.status.downloading_percent" => "Завантаження {percent}%",
        "about.status.staged" => "Підготовлено",
        "about.status.pending_restart" => "Очікує перезапуску",
        "about.status.applying" => "Застосування",
        "about.status.installed" => "Установлено",
        "about.status.skipped" => "Пропущено",
        "about.status.failed" => "Помилка !",
        "tab.options" => "Параметри",
        "tab.log" => "Журнал",
        "main.url_hint" => "URL",
        "action.download" => "Завантажити",
        "action.add" => "Додати",
        "action.analyze" => "Аналізувати",
        "action.stop" => "Зупинити",
        "action.stopping" => "Зупинення",
        "action.cut" => "Вирізати",
        "action.copy" => "Копіювати",
        "action.paste" => "Вставити",
        "action.clear" => "Очистити",
        "item.thumbnail" => "Мініатюра",
        "item.thumbnail_preview" => "Попередній перегляд мініатюри",
        "single.title" => "Назва",
        "single.description" => "Опис",
        "single.info.channel" => "Канал",
        "single.info.date" => "Дата",
        "single.info.views" => "Перегляди",
        "item.download_thumbnail" => "Завантажити мініатюру",
        "media.video" => "Відео",
        "media.audio" => "Аудіо",
        "media.subtitle" => "Субтитри",
        "media.section" => "Діапазон",
        "item.file_name" => "Назва файлу",
        "main.target_folder" => "Папка виводу",
        "picker.title.video" => "Виберіть формат відео",
        "picker.title.audio" => "Виберіть формат аудіо",
        "picker.title.subtitle" => "Виберіть субтитри",
        "picker.title.section" => "Виберіть діапазон",
        "action.back" => "Назад",
        "picker.mode.filter" => "Фільтри",
        "picker.mode.table" => "Таблиця",
        "action.confirm" => "Підтвердити",
        "picker.empty_table" => "Немає форматів для відображення",
        "picker.header.resolution" => "Роздільність",
        "picker.header.range" => "Діапазон",
        "picker.header.fps" => "FPS",
        "picker.header.format" => "Формат",
        "picker.header.codec" => "Кодек",
        "picker.header.size" => "Розмір",
        "picker.header.sample_rate" => "Частота дискретизації",
        "picker.filter.resolution" => "Роздільність",
        "picker.filter.range" => "Діапазон",
        "picker.filter.fps" => "FPS",
        "picker.filter.codec" => "Кодек",
        "picker.filter.sample_rate" => "Частота дискретизації",
        "main.missing_yt_dlp_callout" => {
            "yt-dlp відсутній. Установіть його або виберіть yt-dlp.exe у розділі Про програму."
        }
        "advance.source" => "Джерело",
        "advance.analysis" => "Аналіз",
        "advance.force_analysis" => "Примусовий аналіз",
        "advance.config" => "Конфігурація",
        "advance.none" => "Немає",
        "advance.network_access" => "Мережа та доступ",
        "advance.proxy" => "Проксі",
        "advance.enable_proxy" => "Увімкнути проксі",
        "advance.certificate" => "Сертифікат",
        "advance.skip_certificate_verification" => "Пропустити перевірку сертифіката",
        "advance.use_cookies" => "Використовувати cookies",
        "advance.enable_cookies" => "Увімкнути cookies",
        "advance.cookie_source" => "Джерело cookies",
        "advance.cookie_source.auto" => "Автоматично за сайтом",
        "advance.cookie_source.file" => "Використовувати файл (cookies.txt)",
        "advance.cookie_auto" => "Автоматично",
        "advance.cookie_auto_note" => {
            "Завантаження використовують збережений Cookie, що відповідає URL."
        }
        "advance.cookie_rescue" => "Отримання Cookie",
        "advance.cookie_file" => "Файл cookies",
        "advance.get_cookie" => "Отримати Cookie",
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
            "Відкрити окреме вікно браузера, щоб отримати cookies."
        }
        "youtube_login_rescue.title" => "Отримання Cookie",
        "youtube_login_rescue.confirm_heading" => "Відкрити окреме вікно входу",
        "youtube_login_rescue.confirm_body" => {
            "Окреме вікно {browser} відкриє URL без використання особистих даних браузера."
        }
        "youtube_login_rescue.target_url_label" => "URL сайту",
        "youtube_login_rescue.target_url_hint" => "https://www.youtube.com/",
        "youtube_login_rescue.clipboard_prefilled" => "URL вставлено з буфера обміну.",
        "youtube_login_rescue.drop_url_note" => {
            "Вставте URL або перетягніть файл .url / текстовий файл."
        }
        "youtube_login_rescue.paste_clipboard" => "Вставити з буфера",
        "youtube_login_rescue.cookie_note" => {
            "Увійдіть у систему в цьому вікні. Коли cookies буде знайдено, вікно закриється й вони застосуються автоматично."
        }
        "youtube_login_rescue.no_browser_title" => "Підтримуваний браузер не знайдено",
        "youtube_login_rescue.no_browser_body" => {
            "Для отримання cookies зараз потрібен Chrome, Brave або Microsoft Edge. Ви також можете вибрати cookies.txt вручну."
        }
        "youtube_login_rescue.start" => "Почати",
        "youtube_login_rescue.opening" => "Відкриття {browser}...",
        "youtube_login_rescue.waiting_for_cdp" => "Очікування підключення вікна входу {browser}...",
        "youtube_login_rescue.waiting_for_cookie" => {
            "Вікно входу підключено. Очікування cookies сайту..."
        }
        "youtube_login_rescue.cookie_exported" => "Cookie збережено.",
        "youtube_login_rescue.cookie_exported_note" => {
            "Cookie {site} збережено. Завантаження з цього сайту використовуватимуть його автоматично."
        }
        "youtube_login_rescue.do_not_close_note" => {
            "Не закривайте браузер входу, поки триває ця перевірка."
        }
        "youtube_login_rescue.cdp_ready" => "Вікно входу підключено.",
        "youtube_login_rescue.ready_next_step_note" => {
            "Завершіть вхід у YouTube у браузері. Експорт Cookie буде додано на наступному кроці."
        }
        "youtube_login_rescue.close_login_window" => "Закрити вікно входу",
        "youtube_login_rescue.failed" => "Не вдалося отримати Cookie",
        "youtube_login_rescue.retry" => "Повторити",
        "advance.no_cookies_txt_selected" => "cookies.txt не вибрано",
        "advance.browse" => "Огляд",
        "advance.select_netscape_cookies_txt" => "Вибрати Netscape cookies.txt",
        "advance.clear" => "Очистити",
        "advance.browser" => "Браузер",
        "advance.default" => "За замовчуванням",
        "advance.external_downloader" => "Зовнішній завантажувач",
        "advance.download_control" => "Керування завантаженням",
        "advance.concurrent_fragments" => "Одночасні фрагменти",
        "advance.live_streams" => "Прямі трансляції",
        "advance.download_live_streams_from_start_experimental" => {
            "Завантажувати прямі трансляції від початку (експериментально)"
        }
        "advance.1_default" => "1 (за замовчуванням)",
        "advance.rate_limit" => "Обмеження швидкості",
        "advance.e_g_2m_800k_leave_empty_for_unlimited" => {
            "напр. 2M, 800K; залиште порожнім без обмеження"
        }
        "advance.chapters" => "Розділи",
        "advance.download_range" => "Діапазон завантаження",
        "advance.always_show_download_range" => "Завжди показувати вибір діапазону",
        "advance.chapter_download_compatibility_mode" => "Точне обрізання (перекодування, повільніше)",
        "advance.file_time" => "Час файлу",
        "advance.file_time.none" => "Не змінювати",
        "advance.file_time.upload_date" => "Використовувати дату завантаження відео",
        "advance.file_time.download_time" => "Використовувати час завантаження",
        "advance.post_processing" => "Післяобробка",
        "advance.thumbnail" => "Мініатюра",
        "advance.download" => "Завантажити",
        "advance.embed" => "Вбудувати",
        "advance.subtitles" => "Субтитри",
        "advance.download_conversion" => "Конвертувати після завантаження",
        "advance.enable" => "Увімкнути",
        "advance.settings" => "Налаштування",
        "item.save_as" => "Зберегти як",
        "item.error" => "Помилка",
        "item.all" => "Усі",
        "item.queued" => "У черзі",
        "item.done" => "Готово",
        "item.failed" => "Помилка",
        "item.clear_all" => "Очистити все",
        "item.add_a_video_url" => "Додати URL відео",
        "item.add_an_audio_url" => "Додати URL аудіо",
        "item.after_adding_choose_the_video_format_here" => "Вибрати формат відео",
        "item.after_adding_choose_the_audio_format_here" => "Вибрати формат аудіо",
        "item.loading_thumbnail" => "Завантаження мініатюри",
        "item.file_actions" => "Дії з файлом",
        "item.open_file" => "Відкрити файл",
        "item.open_folder" => "Відкрити папку",
        "item.copy_path" => "Копіювати шлях",
        "item.file_not_found_opened_the_output_location" => {
            "Файл не знайдено; відкрито місце виводу."
        }
        "item.opened_output_location" => "Місце виводу відкрито.",
        "item.copied_output_path" => "Шлях виводу скопійовано.",
        "prepare.language" => "Мова",
        "prepare.back" => "Назад",
        "prepare.auto_detect" => "Автовизначення",
        "prepare.install_the_required_tools_now_or_skip_and_h" => {
            "Установіть потрібні інструменти зараз або пропустіть і налаштуйте їх пізніше в параметрах."
        }
        "prepare.optional" => "Необов’язково",
        "prepare.missing" => "Відсутнє",
        "prepare.install_later" => "Установити пізніше",
        "prepare.downloading_100" => "Завантаження 100%",
        "prepare.extracting_100" => "Розпакування 100%",
        "prepare.install_failed" => "Не вдалося встановити",
        "prepare.install_all" => "Установити все",
        "prepare.reinstall" => "Перевстановити",
        "prepare.installing" => "Установлення",
        "prepare.skip" => "Пропустити",
        "prepare.install" => "Встановити",
        "prepare.another_tool_is_already_being_installed" => "Інший інструмент уже встановлюється.",
        "prepare.needs_attention" => "Потребує уваги",
        "prepare.req.app_folder.title" => "Папка програми",
        "prepare.req.app_folder.description" => {
            "Папка портативної версії має бути доступною для запису налаштувань і службових даних."
        }
        "prepare.req.tools_folder.title" => "Папка інструментів",
        "prepare.req.tools_folder.description" => {
            "Розгортання залежностей зберігає тут yt-dlp, FFmpeg і Deno."
        }
        "prepare.req.deployment_temp.title" => "Стан оновлень",
        "prepare.req.deployment_temp.description" => "Зберігає оновлення програми, що очікують встановлення, та дані встановлених компонентів.",
        "prepare.req.download_cache.title" => "Кеш завантажень",
        "prepare.req.download_cache.description" => {
            "Режим кешу yt-dlp-gui зберігає тут кеш yt-dlp."
        }
        "prepare.req.output_folder.title" => "Папка виводу",
        "prepare.req.output_folder.description" => "Відео, аудіо й субтитри зберігаються тут.",
        "prepare.req.output_folder.recommendation" => {
            "Виберіть дійсну папку виводу на головному екрані або в параметрах."
        }
        "prepare.req.config_file.title" => "Файл налаштувань",
        "prepare.req.config_file.description" => {
            "Програма має зберігати стан пропуску Prepare і шляхи до інструментів."
        }
        "prepare.req.generic_writable_recommendation" => {
            "Виберіть папку з правом запису й перевірте дозволи."
        }
        "prepare.req.config_not_folder" => {
            "Шлях налаштувань указує на папку. Виберіть шлях до файлу."
        }
        "prepare.req.config_readonly" => "Файл налаштувань доступний лише для читання.",
        "prepare.req.config_readonly_recommendation" => {
            "Дозвольте запис у файл налаштувань або виберіть іншу папку програми."
        }
        "prepare.req.use_folder_path" => "Виберіть шлях до папки, а не до файлу.",
        "prepare.req.move_portable_folder" => {
            "Перемістіть програму до портативної папки з правом запису."
        }
        "prepare.req.avoid_protected_folder" => {
            "Не розміщуйте портативну програму в Program Files або папці Windows. Перемістіть її до D:\\Portable або папки користувача."
        }
        "prepare.req.move_non_synced_folder" => {
            "Перемістіть її до несинхронізованої папки, наприклад D:\\Portable\\yt-dlp-gui-v2."
        }
        "prepare.req.drive_parent_exists" => "Переконайтеся, що диск і батьківська папка існують.",
        "prepare.req.permission_denied" => {
            "Перемістіть програму до портативної папки з правом запису. Якщо Робочий стіл/Документи/Завантаження все ще не працюють, можливо, блокує контрольований доступ до папок Defender."
        }
        "prepare.req.file_in_use" => {
            "Закрийте програму, яка може використовувати цю папку, або виберіть іншу папку."
        }
        "prepare.req.free_disk_space" => "Звільніть місце на диску або виберіть інший диск.",
        "prepare.req.path_too_long" => {
            "Перемістіть програму до коротшого шляху, наприклад D:\\Portable\\yt-dlp-gui-v2."
        }
        "prepare.req.choose_writable_portable_folder" => {
            "Виберіть явно доступну для запису портативну папку й перевірте знову."
        }
        "prepare.req.clear_write_test" => {
            "Видаліть залишковий файл перевірки запису й перевірте знову."
        }
        "options.this_url_contains_both_a_video_and_a_playlis" => {
            "Цей URL містить і відео, і список відтворення"
        }
        "options.detected" => "Виявлено ",
        "options.playlist_prompt" => "Запит списку відтворення",
        "options.which_one_should_be_loaded" => "Що завантажити?",
        "options.both_video_and_playlist_were_detected" => "Виявлено відео та список відтворення",
        "options.this_playlist_may_contain_many_items" => {
            "Цей список відтворення може містити багато елементів."
        }
        "options.playlist_risk.kind.channel_generated" => "Список каналу, створений YouTube",
        "options.playlist_risk.kind.youtube_mix_radio" => "YouTube Mix / Radio",
        "options.playlist_risk.kind.youtube_music_album" => "Альбом/колекція YouTube Music",
        "options.playlist_risk.kind.liked_videos" => "Вподобані відео",
        "options.playlist_risk.kind.favorites_legacy" => "Старий список обраного",
        "options.playlist_risk.note.channel_generated" => {
            "Обробляйте цей список каналу, створений YouTube, обережно."
        }
        "options.playlist_risk.note.youtube_mix_radio" => {
            "Цей список Mix / Radio може містити багато елементів і змінюватися з часом."
        }
        "options.playlist_risk.note.youtube_music_album" => {
            "Зазвичай це альбом або колекція YouTube Music."
        }
        "options.playlist_risk.note.liked_videos" => {
            "Вподобані відео зазвичай потребують входу або cookies."
        }
        "options.playlist_risk.note.favorites_legacy" => {
            "Це старий тип списку обраного, зараз він може бути нестабільним."
        }
        "options.video" => "Відео",
        "options.playlist" => "Плейлист",
        "options.cancel" => "Скасувати",
        "options.load" => "Завантажити",
        "options.behavior" => "Поведінка",
        "options.format_list" => "Список форматів",
        "options.unknown_filesize_formats" => "Формати з невідомим розміром",
        "options.unknown_filesize_formats.off" => "Вимкнено",
        "options.unknown_filesize_formats.filter" => "Фільтрувати",
        "options.add_action" => "Дія додавання",
        "options.download_directly" => "Завантажувати напряму",
        "options.clipboard_change" => "Зміна буфера обміну",
        "options.dependency_updates" => "Оновлення залежностей",
        "options.auto_update_yt_dlp" => "Автоматично оновлювати yt-dlp",
        "options.run_immediately" => "Запускати одразу",
        "options.tabs" => "Вкладки",
        "options.log_tab" => "Вкладка журналу",
        "options.show_log_tab" => "Показати журнал",
        "options.playlist_2" => "Плейлист",
        "options.with_playlist" => "Зі списком відтворення",
        "options.ask" => "Запитувати",
        "options.single_video" => "Окреме відео",
        "options.full_playlist" => "Повний список відтворення",
        "options.high_risk_prompt" => "Попередження високого ризику",
        "options.on" => "Увімкнено",
        "options.playlist_count" => "Кількість у списку",
        "options.limit" => "Обмеження",
        "options.max" => "Макс.:",
        "options.items" => " елементів",
        "options.language" => "Мова",
        "options.current_language" => "Поточна мова",
        "options.back" => "Назад",
        "options.choose" => "Вибрати",
        "options.auto_detect" => "Автовизначення",
        "options.tool_paths" => "Шляхи інструментів",
        "options.file_actions" => "Дії з файлом",
        "options.action_button" => "Кнопка дії",
        "options.file_action.show_menu" => "Показати меню",
        "options.cache" => "Кеш",
        "options.cache_location" => "Розташування кешу",
        "options.cache_location.default" => "За замовчуванням",
        "options.cache_usage" => "Використання",
        "options.cache_usage_detail" => "Усього: {total} · Аудіо: {audio} · Прострочено: {expired} · Робочі області: {workspace}",
        "options.cache_cleanup" => "Очищення",
        "options.cache_refresh" => "Оновити",
        "options.cache_clear_expired" => "Очистити прострочені",
        "options.cache_clear_audio" => "Очистити аудіо",
        "options.cache_clear_all" => "Очистити все",
        "options.cache_clear_all_help" => "Видаляє відновлювані кеші та завантаження, передавання яких явно скасовано. Зберігає невизначені результати та резервні копії оригіналів.",
        "options.appearance_window" => "Вигляд і вікно",
        "options.notifications" => "Сповіщення",
        "options.enable" => "Увімкнути",
        "options.theme" => "Тема",
        "options.theme_mode.system" => "За системою",
        "options.render_backend" => "Рендерер (після перезапуску)",
        "options.wgpu_api" => "Графічний API (після перезапуску)",
        "options.theme_mode.light" => "Світла",
        "options.theme_mode.dark" => "Темна",
        "options.theme_color" => "Колір теми",
        "options.theme_color.off" => "Вимкнено",
        "options.theme_color.blue" => "Синій",
        "options.theme_color.soft_blue" => "М’який синій",
        "options.theme_color.purple" => "Фіолетовий",
        "options.theme_color.pink" => "Рожевий",
        "options.theme_color.green" => "Зелений",
        "options.theme_color.orange" => "Помаранчевий",
        "options.theme_color.slate" => "Сланцевий",
        "options.ui_scale" => "Масштаб інтерфейсу",
        "options.apply" => "Застосувати",
        "options.current" => "Поточне",
        "options.always_on_top" => "Завжди зверху",
        "options.window_position" => "Положення вікна",
        "options.remember" => "Запам’ятати",
        "options.window_size" => "Розмір вікна",
        "options.reinstall" => "Перевстановити",
        "options.installing" => "Установлення",
        "options.install" => "Встановити",
        "options.executable" => "виконуваний файл",
        "main.controlled_by_config" => "Керується конфігурацією: ",
        "main.controlled_by_config_2" => "Керується конфігурацією",
        "picker.section_tab.chapters" => "Розділи",
        "picker.section_tab.time_range" => "Діапазон часу",
        "picker.section_chapter_instructions" => {
            "Виберіть один або кілька розділів. Суміжні розділи утворюють один файл."
        }
        "picker.section_time_instructions" => {
            "Перемістіть позицію, задайте початок і кінець, а потім додайте діапазон."
        }
        "picker.section_time_unavailable" => {
            "Тривалість відео недоступна, тому створити власний діапазон неможливо."
        }
        "picker.section_select_all" => "Вибрати все",
        "picker.section_from_selected_to_end" => "Від першого вибраного до кінця",
        "picker.section_set_start" => "Задати початок",
        "picker.section_set_end" => "Задати кінець",
        "picker.section_add_range" => "Додати діапазон",
        "picker.section_no_custom_ranges" => "Власні діапазони часу не додані.",
        "picker.no_chapters_available" => "Немає доступних розділів.",
        "picker.choose_the_range_to_download_for_this_item_d" => {
            "Виберіть діапазон для завантаження цього елемента. За замовчуванням — усе відео."
        }
        "picker.chapter_compatibility_mode_is_on_chapter_dow" => {
            "Режим сумісності розділів увімкнено: для завантаження розділів використовуватиметься стабільніший єдиний формат файлу."
        }
        "picker.subtitles_will_not_be_downloaded" => "Субтитри не буде завантажено.",
        "picker.no_subtitles_are_available_for_this_video" => "Для цього відео немає субтитрів.",
        "picker.no_subtitles_are_available_in_this_tab" => "У цій вкладці немає субтитрів.",
        "picker.source_language" => "Мова джерела",
        "picker.translation_target" => "Ціль перекладу",
        "picker.tip_youtube_auto_translated_subtitles_are_mo" => {
            "Порада: автоматично перекладені субтитри YouTube частіше потрапляють під обмеження, ніж оригінальні субтитри. Виберіть «Без перекладу», якщо потрібен лише вихідний текст."
        }
        "picker.no_subtitles_are_available_for_this_source" => "Для цього джерела немає субтитрів.",
        "picker.target" => "Ціль",
        "picker.available_subtitles" => "Доступні субтитри",
        "picker.language" => "Мова",
        "picker.subtitle_tab.none" => "Без субтитрів",
        "picker.subtitle_tab.original" => "Оригінальні субтитри",
        "picker.subtitle_tab.automatic" => "Автоматичні субтитри",
        "picker.waiting_analysis" => "Очікування аналізу",
        "picker.audio_from_video" => "Визначається форматом відео",
        "picker.not_selected" => "Не вибрано",
        "picker.full_video" => "Повне відео",
        "picker.section_summary.chapters" => "Вибрано розділів: {chapters} · файлів: {outputs}",
        "picker.section_summary.custom" => "Діапазонів: {ranges} · файлів: {outputs}",
        "picker.section_summary.combined" => {
            "Розділів: {chapters} + діапазонів: {ranges} · файлів: {outputs}"
        }
        "picker.no_translation" => "Без перекладу",
        "picker.until_end" => "кінець",
        "prepare.status.ready" => "Готово",
        "prepare.status.missing" => "Відсутнє",
        "prepare.status.warning" => "Потребує уваги",
        "prepare.status.failed" => "Помилка",
        "tool_install.stage.preparing" => "Підготовка",
        "tool_install.stage.downloading" => "Завантаження",
        "tool_install.stage.extracting" => "Розпакування",
        "tool_install.stage.installing" => "Установлення",
        "tool_install.stage.completed" => "Завершено",
        "tool_install.stage.failed" => "Помилка",
        "item.status.queued" => "У черзі",
        "item.status.running" => "Виконується",
        "item.status.finished" => "Готово",
        "item.status.failed" => "Помилка",
        "item.status.cancelled" => "Скасовано",
        "item.status.awaiting_delivery" => "Очікує збереження",
        "processing.transcode" => "Транскодування",
        "transcode.graph.axis.compatibility" => "Сумісність",
        "transcode.graph.axis.capacity" => "Місткість",
        "transcode.graph.axis.resolution" => "Роздільність",
        "transcode.graph.axis.format" => "Формат",
        "transcode.graph.compatibility_scope" => "Область сумісності",
        "transcode.graph.capacity_target" => "Цільовий розмір",
        "transcode.graph.resolution_limit" => "Обмеження роздільності",
        "transcode.graph.format_goal" => "Ціль формату",
        "processing.video" => "Відео",
        "processing.audio" => "Аудіо",
        "processing.container" => "Контейнер",
        "processing.subtitle" => "Субтитри",
        "processing.choice.source" => "Оригінал",
        "processing.subtitle.preserve" => "Оригінал",
        "processing.subtitle.embed" => "Вбудувати",
        "processing.subtitle.burn" => "Вшити у відео",
        "advance.filter_netscape_cookies_txt" => "Netscape cookies.txt",
        "advance.filter_all_files" => "Усі файли",
        "options.filter_executable" => "Виконуваний файл",
        "app_mode.origin" => "Режим Origin",
        "app_mode.standard" => "Стандартний режим",
        "app_mode.audio" => "Аудіорежим",
        "music.status.completed" => "Готово",
        "music.status.resolving" => "Визначення",
        "music.status.buffering" => "Буферизація",
        "music.status.ready" => "Готово",
        "music.status.caching" => "Кешування",
        "music.status.playing" => "Відтворення",
        "music.status.paused" => "Пауза",
        "music.status.failed" => "Помилка",
        "notification.download_complete" => "Завантаження завершено",
        "notification.download_failed" => "Помилка завантаження",
        "notification.completed_file" => "Завершено: {file}",
        "notification.download_completed" => "Завантаження завершено.",
        "notification.no_chapters_saved_full_audio" => {
            "Розділи не виявлено. Збережено повне аудіо."
        }
        "options.music_download_format" => "Music download format",
        "options.music_download_audio_label" => "Аудіовихід",
        "options.music_download_preference_best" => "Найкраще",
        "options.music_download_save_label" => "Спосіб збереження",
        "options.music_download_full_audio" => "Повне аудіо",
        "options.music_download_split_chapters" => "Розділити за розділами",
        _ => key,
    }
}
