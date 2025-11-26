export const translations = {
  en: {
    title: 'Reduce Food Loss in Bangladesh',
    getStarted: 'Get Started',
    register: 'Register',
    login: 'Login'
  },
  bn: {
    title: 'বাংলাদেশে খাদ্য ক্ষতি কমানো',
    getStarted: 'শুরু করুন',
    register: 'রেজিস্টার',
    login: 'লগইন'
  }
}
export function t(lang='bn', key){ return translations[lang] && translations[lang][key] ? translations[lang][key] : translations['bn'][key] }
