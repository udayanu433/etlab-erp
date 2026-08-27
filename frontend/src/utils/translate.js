/**
 * Multi-language translation utility for KTU queries.
 * Supports: English, Malayalam, Hindi, Tamil
 */

const TRANSLATIONS = {
  en: {
    // UI Elements
    'dashboard': 'Dashboard',
    'attendance': 'Attendance',
    'results': 'Results',
    'timetable': 'Timetable',
    'assignments': 'Assignments',
    'materials': 'Study Materials',
    'profile': 'My Profile',
    'settings': 'Settings',
    'logout': 'Sign Out',
    'search': 'Search',
    'send': 'Send',
    'cancel': 'Cancel',
    'confirm': 'Confirm',
    'loading': 'Loading...',
    'error': 'Error',
    'success': 'Success',
    'no_results': 'No results found',

    // AI Chat
    'ai_greeting': 'Hello! I\'m the ETLab AI Assistant.',
    'ai_thinking': 'Thinking...',
    'ai_listening': 'Listening...',
    'ai_error': 'Sorry, I encountered an error.',
    'ai_no_connection': 'Could not connect to the AI server.',
    'ai_ask_anything': 'Ask me anything about KTU, courses, policies...',
    'ai_quick_actions': 'Quick Actions',
    'ai_voice_input': 'Voice Input',
    'ai_stop_speaking': 'Stop Speaking',
    'ai_speak_response': 'Read Aloud',

    // KTU Policies
    'attendance_policy': 'Attendance Policy',
    'grading_system': 'Grading System',
    'exam_rules': 'Examination Rules',
    'revaluation': 'Revaluation',
    'backlog': 'Backlog/Arrear',
    'internal_assessment': 'Internal Assessment',
    'minimum_attendance': 'Minimum 75% attendance required',
    'passing_criteria': 'Passing Criteria',
    'fee_structure': 'Fee Structure',

    // Common phrases
    'welcome': 'Welcome',
    'thank_you': 'Thank you',
    'please_wait': 'Please wait',
    'try_again': 'Try Again',
    'learn_more': 'Learn More',
    'view_details': 'View Details',
  },

  ml: {
    // UI Elements (Malayalam)
    'dashboard': 'ഡാഷ്\u200Cബോർഡ്',
    'attendance': 'ഹാജർ',
    'results': 'ഫലങ്ങൾ',
    'timetable': 'ടൈംടേബിൾ',
    'assignments': 'അസൈൻമെന്റുകൾ',
    'materials': 'പഠന സാമഗ്രികൾ',
    'profile': 'എൻ്റെ പ്രൊഫൈൽ',
    'settings': 'ക്രമീകരണങ്ങൾ',
    'logout': 'പുറത്തുകടക്കുക',
    'search': 'തിരയുക',
    'send': 'അയയ്ക്കുക',
    'cancel': 'റദ്ദാക്കുക',
    'confirm': 'സ്ഥിരീകരിക്കുക',
    'loading': 'ലോഡ് ചെയ്യുന്നു...',
    'error': 'പിശക്',
    'success': 'വിജയം',
    'no_results': 'ഫലങ്ങൾ കണ്ടെത്തിയില്ല',

    // AI Chat (Malayalam)
    'ai_greeting': 'നമസ്കാരം! ഞാൻ ETLab AI അസിസ്റ്റൻറ് ആണ്.',
    'ai_thinking': 'ചിന്തിക്കുന്നു...',
    'ai_listening': 'കേൾക്കുന്നു...',
    'ai_error': 'ക്ഷമിക്കണം, ഒരു പിശക് സംഭവിച്ചു.',
    'ai_no_connection': 'AI സെർവറുമായി ബന്ധിപ്പിക്കാൻ കഴിഞ്ഞില്ല.',
    'ai_ask_anything': 'KTU, കോഴ്സുകൾ, നയങ്ങൾ എന്നിവയെ കുറിച്ച് എന്നോട് ചോദിക്കൂ...',
    'ai_quick_actions': 'ദ്രുത പ്രവർത്തനങ്ങൾ',
    'ai_voice_input': 'വോയിസ് ഇൻപുട്ട്',
    'ai_stop_speaking': 'സംസാരിക്കുന്നത് നിർത്തുക',
    'ai_speak_response': 'ഉത്തരം വായിക്കുക',

    // KTU Policies (Malayalam)
    'attendance_policy': 'ഹാജർ നയം',
    'grading_system': 'ഗ്രേഡിംഗ് സമ്പ്രദായം',
    'exam_rules': 'പരീക്ഷ നിയമങ്ങൾ',
    'revaluation': 'പുനഃമൂല്യനിർണ്ണയം',
    'backlog': 'ബാക്ക്\u200Cലോഗ്',
    'internal_assessment': 'ഇന്റേൺണൽ അസസ്മെന്റ്',
    'minimum_attendance': 'കുറഞ്ഞത് 75% ഹാജർ ആവശ്യമാണ്',
    'passing_criteria': 'പാസ് മാനദണ്ഡം',
    'fee_structure': 'ഫീസ് ഘടന',

    // Common phrases (Malayalam)
    'welcome': 'സ്വാഗതം',
    'thank_you': 'നന്ദി',
    'please_wait': 'ദയവായി കാത്തിരിക്കുക',
    'try_again': 'വീണ്ടും ശ്രമിക്കുക',
    'learn_more': 'കൂടുതൽ അറിയുക',
    'view_details': 'വിശദാംശങ്ങൾ കാണുക',
  },

  hi: {
    // UI Elements (Hindi)
    'dashboard': 'डैशबोर्ड',
    'attendance': 'उपस्थिति',
    'results': 'परिणाम',
    'timetable': 'समय सारणी',
    'assignments': 'असाइनमेंट',
    'materials': 'अध्ययन सामग्री',
    'profile': 'मेरी प्रोफ़ाइल',
    'settings': 'सेटिंग्स',
    'logout': 'लॉग आउट',
    'search': 'खोजें',
    'send': 'भेजें',
    'cancel': 'रद्द करें',
    'confirm': 'पुष्टि करें',
    'loading': 'लोड हो रहा है...',
    'error': 'त्रुटि',
    'success': 'सफल',
    'no_results': 'कोई परिणाम नहीं मिला',

    // AI Chat (Hindi)
    'ai_greeting': 'नमस्ते! मैं ETLab AI सहायक हूँ।',
    'ai_thinking': 'सोच रहा हूँ...',
    'ai_listening': 'सुन रहा हूँ...',
    'ai_error': 'क्षमा करें, एक त्रुटि हुई।',
    'ai_no_connection': 'AI सर्वर से कनेक्ट नहीं हो सका।',
    'ai_ask_anything': 'KTU, पाठ्यक्रम, नीतियों के बारे में कुछ भी पूछें...',
    'ai_quick_actions': 'त्वरित क्रियाएँ',
    'ai_voice_input': 'वॉयस इनपुट',
    'ai_stop_speaking': 'बोलना बंद करें',
    'ai_speak_response': 'उत्तर पढ़ें',

    // KTU Policies (Hindi)
    'attendance_policy': 'उपस्थिति नीति',
    'grading_system': 'ग्रेडिंग सिस्टम',
    'exam_rules': 'परीक्षा नियम',
    'revaluation': 'पुनर्मूल्यांकन',
    'backlog': 'बैकलॉग',
    'internal_assessment': 'आंतरिक मूल्यांकन',
    'minimum_attendance': 'कम से कम 75% उपस्थिति आवश्यक',
    'passing_criteria': 'पासिंग मानदंड',
    'fee_structure': 'शुल्क संरचना',

    // Common phrases (Hindi)
    'welcome': 'स्वागत है',
    'thank_you': 'धन्यवाद',
    'please_wait': 'कृपया प्रतीक्षा करें',
    'try_again': 'पुनः प्रयास करें',
    'learn_more': 'और जानें',
    'view_details': 'विवरण देखें',
  },

  ta: {
    // UI Elements (Tamil)
    'dashboard': 'டாஷ்போர்டு',
    'attendance': 'வருகை',
    'results': 'முடிவுகள்',
    'timetable': 'நேர அட்டவணை',
    'assignments': 'பணிகள்',
    'materials': 'படிப்பு பொருட்கள்',
    'profile': 'என் சுயவிவரம்',
    'settings': 'அமைப்புகள்',
    'logout': 'வெளியேறு',
    'search': 'தேடு',
    'send': 'அனுப்பு',
    'cancel': 'ரத்து செய்',
    'confirm': 'உறுதிப்படுத்து',
    'loading': 'ஏற்றுகிறது...',
    'error': 'பிழை',
    'success': 'வெற்றி',
    'no_results': 'முடிவுகள் இல்லை',

    // AI Chat (Tamil)
    'ai_greeting': 'வணக்கம்! நான் ETLab AI உதவியாளர்.',
    'ai_thinking': 'யோசிக்கிறேன்...',
    'ai_listening': 'கேட்கிறேன்...',
    'ai_error': 'மன்னிக்கவும், பிழை ஏற்பட்டது.',
    'ai_no_connection': 'AI சேவையகத்துடன் இணைக்க முடியவில்லை.',
    'ai_ask_anything': 'KTU, பாடங்கள், கொள்கைகள் பற்றி எதையும் கேளுங்கள்...',
    'ai_quick_actions': 'விரைவு செயல்கள்',
    'ai_voice_input': 'குரல் உள்ளீடு',
    'ai_stop_speaking': 'பேசுவதை நிறுத்து',
    'ai_speak_response': 'பதிலை படியுங்கள்',

    // KTU Policies (Tamil)
    'attendance_policy': 'வருகைக் கொள்கை',
    'grading_system': 'தர முறை',
    'exam_rules': 'தேர்வு விதிகள்',
    'revaluation': 'மறுமதிப்பீடு',
    'backlog': 'பின்னடைவு',
    'internal_assessment': 'உள்ளார்ந்த மதிப்பீடு',
    'minimum_attendance': 'குறைந்தது 75% வருகை தேவை',
    'passing_criteria': 'தேர்ச்சி அளவுகோல்',
    'fee_structure': 'கட்டண அமைப்பு',

    // Common phrases (Tamil)
    'welcome': 'வரவேற்கிறோம்',
    'thank_you': 'நன்றி',
    'please_wait': 'தயவுசெய்து காத்திருங்கள்',
    'try_again': 'மீண்டும் முயற்சிக்கவும்',
    'learn_more': 'மேலும் அறிய',
    'view_details': 'விவரங்களைக் காண',
  },
};

// Language detection patterns
const LANGUAGE_PATTERNS = {
  ml: /[\u0D00-\u0D7F]/,  // Malayalam Unicode range
  hi: /[\u0900-\u097F]/,  // Devanagari (Hindi)
  ta: /[\u0B80-\u0BFF]/,  // Tamil Unicode range
  en: /^[a-zA-Z0-9\s.,!?;:'"()-]+$/,
};

/**
 * Detect the language of input text
 */
export function detectLanguage(text) {
  if (!text) return 'en';

  for (const [lang, pattern] of Object.entries(LANGUAGE_PATTERNS)) {
    if (pattern.test(text)) {
      return lang;
    }
  }

  return 'en';
}

/**
 * Translate a key to the specified language
 */
export function t(key, lang = 'en') {
  return TRANSLATIONS[lang]?.[key] || TRANSLATIONS.en[key] || key;
}

/**
 * Get all translations for a language
 */
export function getTranslations(lang = 'en') {
  return TRANSLATIONS[lang] || TRANSLATIONS.en;
}

/**
 * Get available languages
 */
export function getAvailableLanguages() {
  return [
    { code: 'en', name: 'English', nativeName: 'English', dir: 'ltr' },
    { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം', dir: 'ltr' },
    { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', dir: 'ltr' },
    { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', dir: 'ltr' },
  ];
}

/**
 * Get voice name for a language (for speech synthesis)
 */
export function getVoiceLang(lang) {
  const voiceMap = {
    en: 'en-US',
    ml: 'ml-IN',
    hi: 'hi-IN',
    ta: 'ta-IN',
  };
  return voiceMap[lang] || 'en-US';
}

/**
 * Translate a query for better retrieval
 * Adds English equivalents for non-English queries
 */
export function translateQueryForRetrieval(query, sourceLang) {
  if (sourceLang === 'en') return query;

  // Common KTU terms that should be searched in English
  const termTranslations = {
    ml: {
      'ഹാജർ': 'attendance',
      'ഫലം': 'results',
      'ഗ്രേഡ്': 'grade',
      'പരീക്ഷ': 'exam',
      'നയം': 'policy',
      'റീവലുവേഷൻ': 'revaluation',
      'ബാക്ക്\u200Cലോഗ്': 'backlog',
      'ഫീസ്': 'fee',
    },
    hi: {
      'उपस्थिति': 'attendance',
      'परिणाम': 'results',
      'ग्रेड': 'grade',
      'परीक्षा': 'exam',
      'नीति': 'policy',
      'पुनर्मूल्यांकन': 'revaluation',
      'बैकलॉग': 'backlog',
      'शुल्क': 'fee',
    },
    ta: {
      'வருகை': 'attendance',
      'முடிவுகள்': 'results',
      'தரம்': 'grade',
      'தேர்வு': 'exam',
      'கொள்கை': 'policy',
      'மறுமதிப்பீடு': 'revaluation',
      'பின்னடைவு': 'backlog',
      'கட்டணம்': 'fee',
    },
  };

  const translations = termTranslations[sourceLang] || {};
  let translatedQuery = query;

  for (const [term, english] of Object.entries(translations)) {
    if (query.includes(term)) {
      translatedQuery += ` ${english}`;
    }
  }

  return translatedQuery;
}

export default {
  detectLanguage,
  t,
  getTranslations,
  getAvailableLanguages,
  getVoiceLang,
  translateQueryForRetrieval,
  TRANSLATIONS,
};
