import { useStore, type Lang } from './store';
import { D2 } from './dict';

export const LANGS: { id: Lang; label: string; flag: string }[] = [
  { id: 'fa', label: 'فارسی', flag: '🇮🇷' },
  { id: 'en', label: 'English', flag: '🇬🇧' },
  { id: 'fr', label: 'Français', flag: '🇫🇷' },
];

// [Persian (key), English, French]
const D: [string, string, string][] = [
  ['خانه', 'Home', 'Accueil'], ['درخواست‌ها', 'Requests', 'Demandes'], ['پیام‌ها', 'Messages', 'Messages'], ['پروفایل', 'Profile', 'Profil'], ['دستیار', 'Assistant', 'Assistant'],
  ['سلام 👋', 'Hello 👋', 'Bonjour 👋'], ['اعلان تازه‌ای ندارید', 'No new notifications', 'Aucune nouvelle notification'],
  ['درآمد', 'Earnings', 'Revenus'], ['هفته', 'Week', 'Semaine'], ['ماه', 'Month', 'Mois'], ['سال', 'Year', 'Année'],
  ['کیف پول', 'Wallet', 'Portefeuille'], ['موجودی قابل برداشت', 'Available balance', 'Solde disponible'], ['برداشت', 'Withdraw', 'Retirer'],
  ['آماده برای مأموریت', 'Ready for missions', 'Disponible'], ['در حالت توقف', 'Paused', 'En pause'], ['درخواست‌های نزدیک شما را دریافت می‌کنید.', 'You receive nearby requests.', 'Vous recevez les demandes proches.'],
  ['شما در دسترس هستید', 'You are available', 'Vous êtes disponible'], ['دریافت درخواست متوقف شد', 'Requests paused', 'Demandes en pause'],
  ['تکمیل بررسی پروفایل', 'Complete profile verification', 'Compléter la vérification'], ['برنامهٔ این هفته', 'This week', 'Cette semaine'], ['این روز آزاد است.', 'This day is free.', 'Journée libre.'],
  ['درخواست‌های تازه', 'New requests', 'Nouvelles demandes'], ['دیدن همه', 'See all', 'Tout voir'],
  ['ابزارهای من', 'My tools', 'Mes outils'], ['آکادمی', 'Academy', 'Académie'], ['خدمات و قیمت', 'Services & pricing', 'Services & tarifs'], ['تبلیغات', 'Promotion', 'Promotion'], ['پشتیبانی', 'Support', 'Support'],
  ['جزئیات قرار', 'Appointment details', 'Détails du rendez-vous'], ['مشتری', 'Client', 'Client'], ['زمان', 'Time', 'Horaire'], ['آدرس', 'Address', 'Adresse'], ['مبلغ', 'Amount', 'Montant'], ['توضیحات', 'Notes', 'Notes'],
  ['مسیریابی', 'Directions', 'Itinéraire'], ['پیام به مشتری', 'Message client', 'Écrire au client'], ['شروع مأموریت', 'Open mission', 'Ouvrir la mission'], ['قرار پیدا نشد', 'Appointment not found', 'Rendez-vous introuvable'],
  ['حساب کاربری', 'Account', 'Compte'], ['ویرایش', 'Edit', 'Modifier'], ['نام', 'First name', 'Prénom'], ['نام خانوادگی', 'Last name', 'Nom'], ['ایمیل', 'Email', 'E-mail'], ['شماره تلفن', 'Phone', 'Téléphone'],
  ['ذخیره', 'Save', 'Enregistrer'], ['تغییرات ذخیره شد', 'Changes saved', 'Modifications enregistrées'], ['ویرایش حساب', 'Edit account', 'Modifier le compte'],
  ['زبان', 'Language', 'Langue'], ['حالت تیره', 'Dark mode', 'Mode sombre'], ['شعاع فعالیت', 'Service radius', "Rayon d'action"], ['کیلومتر', 'km', 'km'], ['خروج', 'Log out', 'Déconnexion'],
  ['بررسی مدارک', 'Identity verification', "Vérification d'identité"], ['ناموجود', 'Missing', 'Manquant'], ['در بررسی', 'In review', 'En cours'], ['تأیید شد', 'Approved', 'Validé'],
  ['چرا لازم است؟', 'Why is it needed?', 'Pourquoi ?'], ['چه چیزی قبول است', 'What is accepted', 'Ce qui est accepté'], ['ارسال فایل', 'Upload file', 'Envoyer le fichier'], ['سند ارسال شد · در حال بررسی', 'Sent · in review', 'Envoyé · en vérification'],
  ['این مدرک تأیید شده است.', 'This document is approved.', 'Ce document est validé.'], ['مدرک در حال بررسی توسط تیم است (معمولاً ۲۴ ساعت).', 'Our team is reviewing it (usually 24h).', "En cours d'examen (24 h en général)."],
  ['شبیه‌سازی تأیید مشاور', 'Simulate approval', 'Simuler la validation'],
  ['پروفایل تأییدشده', 'Verified profile', 'Profil vérifié'], ['بررسی در جریان است', 'Verification in progress', 'Vérification en cours'],
  ['آکادمی Vimos', 'Vimos Academy', 'Académie Vimos'], ['درس', 'Lesson', 'Leçon'], ['آزمون', 'Quiz', 'Quiz'], ['قبول شد', 'Passed', 'Réussi'], ['شروع آزمون', 'Start quiz', 'Commencer le quiz'],
  ['ثبت پاسخ‌ها', 'Submit answers', 'Valider'], ['تلاش دوباره', 'Try again', 'Réessayer'], ['عالی! آزمون را قبول شدید', 'Great! You passed', 'Bravo ! Quiz réussi'], ['چند پاسخ نادرست است', 'Some answers are wrong', 'Certaines réponses sont fausses'],
  ['گالری', 'Gallery', 'Galerie'], ['ویدیو', 'Video', 'Vidéo'], ['از ۴ درس', 'of 4 lessons', 'sur 4 leçons'], ['درس پیدا نشد', 'Lesson not found', 'Leçon introuvable'],
  ['خدمات من', 'My services', 'Mes services'], ['افزودن خدمت', 'Add service', 'Ajouter un service'], ['نام خدمت', 'Service name', 'Nom du service'], ['قیمت (€)', 'Price (€)', 'Prix (€)'],
  ['ساعتی', 'per hour', 'par heure'], ['هر کار', 'per job', 'par mission'], ['هر متر مربع', 'per m²', 'par m²'], ['فعال', 'Active', 'Actif'], ['غیرفعال', 'Inactive', 'Inactif'], ['حذف', 'Delete', 'Supprimer'],
  ['خدمتی ندارید', 'No services yet', 'Aucun service'], ['اولین خدمت خود را اضافه کنید.', 'Add your first service.', 'Ajoutez votre premier service.'], ['نام و قیمت را وارد کنید', 'Enter a name and price', 'Saisissez un nom et un prix'],
  ['میانگین قیمت در رن', 'Average in Rennes', 'Moyenne à Rennes'], ['خدمت حذف شد', 'Service deleted', 'Service supprimé'], ['خدمت ذخیره شد', 'Service saved', 'Service enregistré'],
  ['دیده شوید', 'Get seen', 'Soyez visible'], ['با تبلیغات، پروفایل شما بالاتر نمایش داده می‌شود.', 'Promotions show your profile higher.', 'La promotion place votre profil plus haut.'],
  ['ستاره طلایی', 'Gold star', 'Étoile dorée'], ['نشان ستاره کنار نام شما در نتایج.', 'A star next to your name in results.', 'Une étoile à côté de votre nom.'],
  ['صدر نتایج', 'Top of results', 'En tête des résultats'], ['پروفایل شما در بالای جستجوی منطقه.', 'Your profile at the top of local search.', 'Votre profil en tête des recherches locales.'],
  ['بنر ویژه', 'Featured banner', 'Bannière'], ['بنر شما در صفحهٔ اول مشتری‌ها.', 'Your banner on clients’ home screen.', "Votre bannière sur l'accueil des clients."],
  ['خرید', 'Buy', 'Acheter'], ['۷ روز', '7 days', '7 jours'], ['۳۰ روز', '30 days', '30 jours'], ['تبلیغات فعال', 'Active promotions', 'Promotions actives'], ['تا', 'until', "jusqu'au"],
  ['موجودی کافی نیست', 'Insufficient balance', 'Solde insuffisant'], ['خرید انجام شد', 'Purchase complete', 'Achat effectué'], ['پرداخت از کیف پول', 'Paid from wallet', 'Payé via le portefeuille'],
  ['پیش‌نمایش بنر', 'Banner preview', 'Aperçu'], ['متن بنر', 'Banner text', 'Texte de la bannière'], ['بازدید', 'Views', 'Vues'], ['کلیک', 'Clicks', 'Clics'],
  ['پیام به پشتیبانی', 'Message support', 'Écrire au support'], ['پیامتان را بنویسید…', 'Write your message…', 'Votre message…'], ['معمولاً در کمتر از یک ساعت پاسخ می‌دهیم.', 'We usually reply within an hour.', 'Réponse en général sous une heure.'],
  ['سؤالات رایج', 'FAQ', 'FAQ'], ['تیم Vimos', 'Vimos team', 'Équipe Vimos'],
  ['سؤالتان را بپرسید…', 'Ask anything…', 'Posez votre question…'], ['دستیار هوشمند', 'Smart assistant', 'Assistant intelligent'],
  ['درخواست', 'Request', 'Demande'], ['مأموریت', 'Mission', 'Mission'], ['دستیار مأموریت', 'Mission assistant', 'Assistant mission'], ['گفتگو', 'Chat', 'Discussion'],
  ['مأموریت پیدا نشد', 'Mission not found', 'Mission introuvable'], ['گفتگو پیدا نشد', 'Chat not found', 'Discussion introuvable'], ['ممکن است حذف شده باشد.', 'It may have been removed.', 'Elle a peut-être été supprimée.'],
  ['تراکنش‌ها', 'Transactions', 'Transactions'], ['مبلغ را وارد کنید', 'Enter an amount', 'Saisissez un montant'], ['درخواست برداشت ثبت شد', 'Withdrawal requested', 'Retrait demandé'], ['تأیید برداشت', 'Confirm', 'Confirmer'], ['برداشت از کیف پول', 'Withdraw', 'Retrait'],
  ['موجودی', 'Balance', 'Solde'], ['ورودی این ماه', 'In this month', 'Entrées ce mois'], ['خروجی این ماه', 'Out this month', 'Sorties ce mois'],
];

const MAP = new Map([...D, ...D2].map(([fa, en, fr]) => [fa, { en, fr }]));

export function useT() {
  const { s } = useStore();
  return (k: string) => (s.lang === 'fa' ? k : MAP.get(k)?.[s.lang] ?? k);
}

/** For sentences with variables: L('سلام ' + n, 'Hi ' + n, 'Salut ' + n) */
export function useL() {
  const { s } = useStore();
  return (fa: string, en: string, fr: string) => ({ fa, en, fr })[s.lang];
}
