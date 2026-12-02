import type { AppLanguage } from './types';

export interface Translations {
  appTitle: string;
  nav: {
    dashboard: string;
    reminders: string;
    random: string;
    password: string;
    statuses: string;
    translator: string;
    profile: string;
    settings: string;
    toolsGroup: string;
    accountGroup: string;
  };
  greetings: {
    morning: string;
    afternoon: string;
    evening: string;
  };
  dashboard: {
    subtitle: string;
    dailyStats: string;
    quickAccess: string;
    upcomingReminders: string;
    viewAll: string;
    noUpcoming: string;
    statActiveReminders: string;
    statCompletedTotal: string;
    statSavedStatuses: string;
    statToolsUsed: string;
  };
  reminders: {
    title: string;
    subtitle: string;
    addReminder: string;
    editReminder: string;
    titleLabel: string;
    titlePlaceholder: string;
    dateLabel: string;
    timeLabel: string;
    priorityLabel: string;
    notesLabel: string;
    notesPlaceholder: string;
    save: string;
    cancel: string;
    all: string;
    upcoming: string;
    completed: string;
    empty: string;
  };
  random: {
    title: string;
    subtitle: string;
    numberTab: string;
    nameTab: string;
    choiceTab: string;
    generate: string;
    pickWinner: string;
    chooseOne: string;
  };
  password: {
    title: string;
    subtitle: string;
    length: string;
    generate: string;
    copy: string;
    copied: string;
  };
  statuses: {
    title: string;
    subtitle: string;
    allCategories: string;
    favoritesOnly: string;
    addCustom: string;
  };
  translator: {
    title: string;
    subtitle: string;
    translateBtn: string;
    translating: string;
    copyResult: string;
    clear: string;
  };
  profile: {
    title: string;
    subtitle: string;
    editProfile: string;
    saveProfile: string;
    usageStats: string;
    savedItems: string;
  };
  settings: {
    title: string;
    subtitle: string;
    appearance: string;
    darkMode: string;
    lightMode: string;
    language: string;
    notifications: string;
    enableNotifications: string;
    alertSounds: string;
    dailySummary: string;
    dataControls: string;
    exportBackup: string;
    resetStats: string;
  };
}

const DICTIONARY: Record<AppLanguage, Translations> = {
  en: {
    appTitle: 'LIFE APP',
    nav: {
      dashboard: 'Dashboard',
      reminders: 'Reminders',
      random: 'Random Tools',
      password: 'Password Gen',
      statuses: 'Statuses',
      translator: 'Translator',
      profile: 'Profile',
      settings: 'Settings',
      toolsGroup: 'Tools',
      accountGroup: 'Account',
    },
    greetings: {
      morning: 'Good morning',
      afternoon: 'Good afternoon',
      evening: 'Good evening',
    },
    dashboard: {
      subtitle: 'Your daily command center for focus, utilities, and calm routines.',
      dailyStats: 'Daily Statistics',
      quickAccess: 'Quick Access',
      upcomingReminders: 'Upcoming Reminders',
      viewAll: 'Open Reminders',
      noUpcoming: 'Everything is clear for today. Add a reminder anytime.',
      statActiveReminders: 'Active Reminders',
      statCompletedTotal: 'Completed Tasks',
      statSavedStatuses: 'Saved Statuses',
      statToolsUsed: 'Tool Actions',
    },
    reminders: {
      title: 'Reminders',
      subtitle: 'Schedule tasks, set priorities, and stay on top of your day.',
      addReminder: 'New Reminder',
      editReminder: 'Edit Reminder',
      titleLabel: 'Reminder Title',
      titlePlaceholder: 'e.g., Call architect about floor plan',
      dateLabel: 'Date',
      timeLabel: 'Time',
      priorityLabel: 'Priority',
      notesLabel: 'Notes (Optional)',
      notesPlaceholder: 'Add helpful context or links...',
      save: 'Save Reminder',
      cancel: 'Cancel',
      all: 'All',
      upcoming: 'Upcoming',
      completed: 'Completed',
      empty: 'No reminders match this view yet.',
    },
    random: {
      title: 'Random Tools',
      subtitle: 'Fair number draws, instant name picking, and decision helpers.',
      numberTab: 'Numbers',
      nameTab: 'Name Picker',
      choiceTab: 'Choice Selector',
      generate: 'Generate Numbers',
      pickWinner: 'Pick Random Name',
      chooseOne: 'Select Random Choice',
    },
    password: {
      title: 'Password Generator',
      subtitle: 'Cryptographically strong credentials generated locally on your device.',
      length: 'Password Length',
      generate: 'Regenerate',
      copy: 'Copy Password',
      copied: 'Copied',
    },
    statuses: {
      title: 'Status Collection',
      subtitle: 'Curated thoughts, daily affirmations, and personal lines to save or share.',
      allCategories: 'All',
      favoritesOnly: 'Favorites',
      addCustom: 'Add Status',
    },
    translator: {
      title: 'Translator',
      subtitle: 'Instant context-aware language translation across global languages.',
      translateBtn: 'Translate Text',
      translating: 'Translating...',
      copyResult: 'Copy Translation',
      clear: 'Clear',
    },
    profile: {
      title: 'User Profile',
      subtitle: 'Manage your identity, track activity, and revisit saved items.',
      editProfile: 'Edit Profile',
      saveProfile: 'Save Changes',
      usageStats: 'Usage Statistics',
      savedItems: 'Saved Items',
    },
    settings: {
      title: 'Settings',
      subtitle: 'Customize appearance, language, alerts, and workspace data.',
      appearance: 'Theme',
      darkMode: 'Dark Mode',
      lightMode: 'Light Mode',
      language: 'App Language',
      notifications: 'Notifications',
      enableNotifications: 'Desktop & Browser Alerts',
      alertSounds: 'Interactive Sound Chimes',
      dailySummary: 'Daily Focus Summary',
      dataControls: 'Workspace Data',
      exportBackup: 'Export JSON Backup',
      resetStats: 'Reset Usage Counters',
    },
  },
  uz: {
    appTitle: 'LIFE APP',
    nav: {
      dashboard: 'Bosh sahifa',
      reminders: 'Eslatmalar',
      random: 'Tasodifiy',
      password: 'Parol yaratish',
      statuses: 'Statuslar',
      translator: 'Tarjimon',
      profile: 'Profil',
      settings: 'Sozlamalar',
      toolsGroup: 'Vositalar',
      accountGroup: 'Hisob',
    },
    greetings: {
      morning: 'Xayrli tong',
      afternoon: 'Xayrli kun',
      evening: 'Xayrli kech',
    },
    dashboard: {
      subtitle: 'Kundalik vazifalar, foydali vositalar va tartibli kun markazi.',
      dailyStats: 'Kunlik statistika',
      quickAccess: 'Tezkor kirish',
      upcomingReminders: 'Yaqin eslatmalar',
      viewAll: 'Barchasini ochish',
      noUpcoming: 'Bugun uchun barcha vazifalar bajarilgan.',
      statActiveReminders: 'Faol eslatmalar',
      statCompletedTotal: 'Bajarilganlar',
      statSavedStatuses: 'Saqlangan statuslar',
      statToolsUsed: 'Vosita amallari',
    },
    reminders: {
      title: 'Eslatmalar',
      subtitle: 'Vazifalarni rejalashtiring, vaqtni belgilang va kuzating.',
      addReminder: 'Yangi eslatma',
      editReminder: 'Eslatmani tahrirlash',
      titleLabel: 'Sarlavha',
      titlePlaceholder: 'Masalan: Loyiha uchrashuviga tayyorlanish',
      dateLabel: 'Sana',
      timeLabel: 'Vaqt',
      priorityLabel: 'Muhimlik',
      notesLabel: 'Izoh (Ixtiyoriy)',
      notesPlaceholder: 'Qo‘shimcha ma’lumot yozing...',
      save: 'Saqlash',
      cancel: 'Bekor qilish',
      all: 'Barchasi',
      upcoming: 'Kutilmoqda',
      completed: 'Bajarildi',
      empty: 'Bu bo‘limda hozircha eslatmalar yo‘q.',
    },
    random: {
      title: 'Tasodifiy vositalar',
      subtitle: 'Sonlar generatori, ism tanlovchi va qaror qabul qilish yordamchisi.',
      numberTab: 'Sonlar',
      nameTab: 'Ism tanlash',
      choiceTab: 'Tanlov',
      generate: 'Son yaratish',
      pickWinner: 'Ism tanlash',
      chooseOne: 'Tasodifiy tanlash',
    },
    password: {
      title: 'Parol generatori',
      subtitle: 'Qurilmangizda yaratiladigan kuchli va xavfsiz parollar.',
      length: 'Parol uzunligi',
      generate: 'Yangilash',
      copy: 'Nusxalash',
      copied: 'Nusxalandi',
    },
    statuses: {
      title: 'Statuslar to‘plami',
      subtitle: 'Ilhomlantiruvchi iqtiboslar va statuslarni saqlang yoki ulashing.',
      allCategories: 'Barchasi',
      favoritesOnly: 'Saralanganlar',
      addCustom: 'Status qo‘shish',
    },
    translator: {
      title: 'Tarjimon',
      subtitle: 'Matnlarni turli tillarga tezkor va aniq tarjima qilish.',
      translateBtn: 'Tarjima qilish',
      translating: 'Tarjima qilinmoqda...',
      copyResult: 'Natijani nusxalash',
      clear: 'Tozalash',
    },
    profile: {
      title: 'Foydalanuvchi profili',
      subtitle: 'Shaxsiy ma’lumotlar, statistika va saqlangan elementlar.',
      editProfile: 'Profilni tahrirlash',
      saveProfile: 'Saqlash',
      usageStats: 'Foydalanish statistikasi',
      savedItems: 'Saqlanganlar',
    },
    settings: {
      title: 'Sozlamalar',
      subtitle: 'Mavzu, til, bildirishnomalar va ma’lumotlarni boshqarish.',
      appearance: 'Ko‘rinish',
      darkMode: 'Tungi rejim',
      lightMode: 'Kunduzgi rejim',
      language: 'Ilova tili',
      notifications: 'Bildirishnomalar',
      enableNotifications: 'Brauzer bildirishnomalari',
      alertSounds: 'Tovushli ishoralar',
      dailySummary: 'Kunlik xulosa',
      dataControls: 'Ma’lumotlar boshqaruvi',
      exportBackup: 'JSON nusxani yuklash',
      resetStats: 'Statistikani tozalash',
    },
  },
  es: {
    appTitle: 'LIFE APP',
    nav: {
      dashboard: 'Inicio',
      reminders: 'Recordatorios',
      random: 'Aleatorio',
      password: 'Claves',
      statuses: 'Estados',
      translator: 'Traductor',
      profile: 'Perfil',
      settings: 'Ajustes',
      toolsGroup: 'Herramientas',
      accountGroup: 'Cuenta',
    },
    greetings: {
      morning: 'Buenos días',
      afternoon: 'Buenas tardes',
      evening: 'Buenas noches',
    },
    dashboard: {
      subtitle: 'Tu centro diario de enfoque, utilidades y rutinas claras.',
      dailyStats: 'Estadísticas diarias',
      quickAccess: 'Acceso rápido',
      upcomingReminders: 'Próximos recordatorios',
      viewAll: 'Ver todos',
      noUpcoming: 'Todo despejado por hoy. Agrega un recordatorio cuando quieras.',
      statActiveReminders: 'Activos',
      statCompletedTotal: 'Completados',
      statSavedStatuses: 'Guardados',
      statToolsUsed: 'Usos de tools',
    },
    reminders: {
      title: 'Recordatorios',
      subtitle: 'Programa tareas, prioridades y controla tu jornada.',
      addReminder: 'Nuevo recordatorio',
      editReminder: 'Editar recordatorio',
      titleLabel: 'Título',
      titlePlaceholder: 'Ej., Revisar presupuesto mensual',
      dateLabel: 'Fecha',
      timeLabel: 'Hora',
      priorityLabel: 'Prioridad',
      notesLabel: 'Notas (Opcional)',
      notesPlaceholder: 'Detalles adicionales...',
      save: 'Guardar',
      cancel: 'Cancelar',
      all: 'Todos',
      upcoming: 'Pendientes',
      completed: 'Completados',
      empty: 'No hay recordatorios en esta vista.',
    },
    random: {
      title: 'Herramientas aleatorias',
      subtitle: 'Números aleatorios, selector de nombres y decisiones rápidas.',
      numberTab: 'Números',
      nameTab: 'Nombres',
      choiceTab: 'Opciones',
      generate: 'Generar números',
      pickWinner: 'Elegir nombre',
      chooseOne: 'Elegir opción',
    },
    password: {
      title: 'Generador de contraseñas',
      subtitle: 'Claves criptográficas seguras creadas localmente.',
      length: 'Longitud',
      generate: 'Regenerar',
      copy: 'Copiar clave',
      copied: 'Copiada',
    },
    statuses: {
      title: 'Colección de estados',
      subtitle: 'Frases y estados curados para copiar o guardar en favoritos.',
      allCategories: 'Todos',
      favoritesOnly: 'Favoritos',
      addCustom: 'Crear estado',
    },
    translator: {
      title: 'Traductor',
      subtitle: 'Traducción contextual instantánea entre idiomas.',
      translateBtn: 'Traducir texto',
      translating: 'Traduciendo...',
      copyResult: 'Copiar traducción',
      clear: 'Limpiar',
    },
    profile: {
      title: 'Perfil de usuario',
      subtitle: 'Tu identidad, estadísticas reales y elementos guardados.',
      editProfile: 'Editar perfil',
      saveProfile: 'Guardar cambios',
      usageStats: 'Estadísticas de uso',
      savedItems: 'Elementos guardados',
    },
    settings: {
      title: 'Ajustes',
      subtitle: 'Personaliza tema, idioma, notificaciones y datos.',
      appearance: 'Tema',
      darkMode: 'Modo oscuro',
      lightMode: 'Modo claro',
      language: 'Idioma de la app',
      notifications: 'Notificaciones',
      enableNotifications: 'Alertas del navegador',
      alertSounds: 'Sonidos interactivos',
      dailySummary: 'Resumen diario',
      dataControls: 'Datos',
      exportBackup: 'Exportar copia JSON',
      resetStats: 'Reiniciar contadores',
    },
  },
  fr: {
    appTitle: 'LIFE APP',
    nav: {
      dashboard: 'Accueil',
      reminders: 'Rappels',
      random: 'Aléatoire',
      password: 'Mots de passe',
      statuses: 'Statuts',
      translator: 'Traducteur',
      profile: 'Profil',
      settings: 'Paramètres',
      toolsGroup: 'Outils',
      accountGroup: 'Compte',
    },
    greetings: {
      morning: 'Bonjour',
      afternoon: 'Bon après-midi',
      evening: 'Bonsoir',
    },
    dashboard: {
      subtitle: 'Votre espace quotidien pour rester organisé et efficace.',
      dailyStats: 'Statistiques du jour',
      quickAccess: 'Accès rapide',
      upcomingReminders: 'Prochains rappels',
      viewAll: 'Tout voir',
      noUpcoming: 'Aucun rappel en attente pour aujourd’hui.',
      statActiveReminders: 'Rappels actifs',
      statCompletedTotal: 'Tâches finies',
      statSavedStatuses: 'Statuts sauvés',
      statToolsUsed: 'Actions outils',
    },
    reminders: {
      title: 'Rappels',
      subtitle: 'Planifiez vos tâches avec date, heure et priorité.',
      addReminder: 'Nouveau rappel',
      editReminder: 'Modifier le rappel',
      titleLabel: 'Titre',
      titlePlaceholder: 'Ex., Préparer la présentation',
      dateLabel: 'Date',
      timeLabel: 'Heure',
      priorityLabel: 'Priorité',
      notesLabel: 'Notes (Optionnel)',
      notesPlaceholder: 'Ajoutez du contexte...',
      save: 'Enregistrer',
      cancel: 'Annuler',
      all: 'Tous',
      upcoming: 'À venir',
      completed: 'Terminés',
      empty: 'Aucun rappel dans cette catégorie.',
    },
    random: {
      title: 'Outils aléatoires',
      subtitle: 'Tirage de nombres, sélection de noms et choix rapides.',
      numberTab: 'Nombres',
      nameTab: 'Noms',
      choiceTab: 'Choix',
      generate: 'Générer',
      pickWinner: 'Tirer un nom',
      chooseOne: 'Choisir au hasard',
    },
    password: {
      title: 'Générateur de mots de passe',
      subtitle: 'Mots de passe robustes générés localement sur votre appareil.',
      length: 'Longueur',
      generate: 'Régénérer',
      copy: 'Copier',
      copied: 'Copié',
    },
    statuses: {
      title: 'Collection de statuts',
      subtitle: 'Citations et statuts choisis à copier ou enregistrer.',
      allCategories: 'Tous',
      favoritesOnly: 'Favoris',
      addCustom: 'Ajouter',
    },
    translator: {
      title: 'Traducteur',
      subtitle: 'Traduction fluide et contextuelle en plusieurs langues.',
      translateBtn: 'Traduire',
      translating: 'Traduction...',
      copyResult: 'Copier le résultat',
      clear: 'Effacer',
    },
    profile: {
      title: 'Profil utilisateur',
      subtitle: 'Identité, statistiques d’usage et favoris enregistrés.',
      editProfile: 'Modifier le profil',
      saveProfile: 'Enregistrer',
      usageStats: 'Statistiques',
      savedItems: 'Éléments favoris',
    },
    settings: {
      title: 'Paramètres',
      subtitle: 'Thème, langue, notifications et sauvegarde des données.',
      appearance: 'Thème',
      darkMode: 'Mode sombre',
      lightMode: 'Mode clair',
      language: 'Langue de l’app',
      notifications: 'Notifications',
      enableNotifications: 'Alertes navigateur',
      alertSounds: 'Sons interactifs',
      dailySummary: 'Résumé quotidien',
      dataControls: 'Données',
      exportBackup: 'Exporter JSON',
      resetStats: 'Réinitialiser',
    },
  },
};

export function getTranslations(lang: AppLanguage): Translations {
  return DICTIONARY[lang] ?? DICTIONARY.en;
}
