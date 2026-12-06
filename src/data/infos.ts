// Informations pratiques de Double Sestry. Un seul endroit à modifier.
import type { T } from '../i18n/ui';

export const marque = {
  nom: 'Double Sestry',
  /** La signature, écrite en français dans les deux langues (c'est un nom de marque). */
  signature: 'la maison des Douceurs',
  /** Le nom complet du site. */
  nomComplet: 'Double Sestry, la maison des Douceurs',
  /** La signature manuscrite (Caveat), avec parcimonie. */
  devise: { fr: 'Fait maison, fait pour toi', ru: 'Сделано дома, сделано для тебя' } as T,
  ville: { fr: 'Briansk', ru: 'Брянск' } as T,
  slogan: {
    fr: 'Cuisiné par deux sœurs. Le week-end, sur commande.',
    ru: 'Готовят две сестры. По выходным, под заказ.',
  } as T,
};

export const contact = {
  /** Affiché tel quel sur le site. */
  telephone: '+7 910 337-22-64',
  /** Pour les liens : uniquement des chiffres, avec l'indicatif. */
  whatsapp: '79103372264',
  messageParDefaut: { fr: 'Bonjour Double Sestry', ru: 'Здравствуйте, Double Sestry' } as T,
};

export function lienWhatsApp(texte: string): string {
  return `https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(texte)}`;
}

/** La semaine type. `type` sert au design : commandes, préparation ou cuisine. */
export const semaine: { jour: T; quoi: T; type: 'commande' | 'prepa' | 'cuisine' }[] = [
  { jour: { fr: 'Lun', ru: 'Пн' }, quoi: { fr: 'Le menu est publié', ru: 'Публикуем меню' }, type: 'commande' },
  { jour: { fr: 'Mar', ru: 'Вт' }, quoi: { fr: 'Vous commandez', ru: 'Вы заказываете' }, type: 'commande' },
  { jour: { fr: 'Mer', ru: 'Ср' }, quoi: { fr: 'Vous commandez', ru: 'Вы заказываете' }, type: 'commande' },
  { jour: { fr: 'Jeu', ru: 'Чт' }, quoi: { fr: 'Vous commandez', ru: 'Вы заказываете' }, type: 'commande' },
  { jour: { fr: 'Ven', ru: 'Пт' }, quoi: { fr: 'Dernier jour, jusqu’à 20 h 30', ru: 'Последний день, до 20:30' }, type: 'commande' },
  { jour: { fr: 'Sam', ru: 'Сб' }, quoi: { fr: 'On cuisine · retrait dès 12 h', ru: 'Готовим · выдача с 12:00' }, type: 'cuisine' },
  { jour: { fr: 'Dim', ru: 'Вс' }, quoi: { fr: 'Retrait dès 9 h', ru: 'Выдача с 9:00' }, type: 'cuisine' },
];

export const retrait = {
  creneaux: [
    { jour: { fr: 'Samedi', ru: 'Суббота' } as T, heures: ['dès 12:00'] },
    { jour: { fr: 'Dimanche', ru: 'Воскресенье' } as T, heures: ['dès 9:00'] },
  ],
  lieu: {
    fr: 'Devant notre cité étudiante : Bezhitskaya 16 b, Briansk.',
    ru: 'У входа в наше общежитие: ул. Бежицкая, 16Б, Брянск.',
  } as T,
  adresse: 'Bezhitskaya 16 b',
  prevenir: {
    fr: 'Prévenez-nous 10 minutes avant d’arriver : on descend devant la cité.',
    ru: 'Напишите за 10 минут до приезда — мы спустимся ко входу.',
  } as T,
  finCommandes: { fr: 'vendredi 20 h 30', ru: 'пятницы, 20:30' } as T,
};

export const paiement: T = {
  fr: 'Par СБП (virement par numéro de téléphone) vers Sber ou Alfa-Bank, au moment de la confirmation : c’est le paiement qui valide la commande.',
  ru: 'Через СБП (перевод по номеру телефона) на Сбербанк или Альфа-Банк при подтверждении заказа: заказ считается принятым после оплаты.',
};

export const livraison: T = {
  fr: 'Vous commandez un coursier (Yandex Go) qui passe devant la cité. Paiement par СБП avant l’envoi.',
  ru: 'Вы вызываете курьера (Яндекс Go) к общежитию. Оплата через СБП до отправки.',
};

/** Message pré-rempli pour composer une box anniversaire sur WhatsApp. */
export const messageBox: T = {
  fr: 'Bonjour Double Sestry ! Je voudrais composer une box anniversaire.\nDate : \nNombre de personnes : \nProduits souhaités : \nPrénom et message à écrire : \nGâteau (marbré, citron, yaourt ou sans) : ',
  ru: 'Здравствуйте, Double Sestry! Хочу собрать праздничный бокс.\nДата: \nКоличество гостей: \nКакие блюда: \nИмя и надпись: \nКекс (мраморный, лимонный, йогуртовый или без): ',
};

/** Délai de réponse promis sur WhatsApp. */
export const reponse: T = { fr: 'On vous répond sous 2 h, entre 9 h et 22 h.', ru: 'Отвечаем в течение 2 часов, с 9:00 до 22:00.' };

/** Le parcours client en 4 étapes : le même sur le site, les statuts, le catalogue et les PDF. */
export const parcours: { titre: T; texte: T }[] = [
  {
    titre: { fr: 'Vous choisissez', ru: 'Вы выбираете' },
    texte: {
      fr: 'Ajoutez vos douceurs au panier, puis envoyez la commande sur WhatsApp en un clic, jusqu’au vendredi 20 h 30.',
      ru: 'Добавьте вкусное в корзину и отправьте заказ в WhatsApp одним нажатием — до пятницы, 20:30.',
    },
  },
  {
    titre: { fr: 'On confirme, vous payez', ru: 'Мы подтверждаем, вы оплачиваете' },
    texte: {
      fr: 'On vous répond sous 2 h avec le total. Vous payez par СБП : votre commande est validée.',
      ru: 'В течение 2 часов присылаем сумму. Вы оплачиваете через СБП — заказ принят.',
    },
  },
  {
    titre: { fr: 'Samedi, on cuisine', ru: 'В субботу мы готовим' },
    texte: {
      fr: 'Ria et Emma préparent seulement ce qui a été commandé, et chaque commande part dans un sac personnalisé.',
      ru: 'Рия и Эмма готовят только то, что заказано, и каждый заказ уходит в персональном пакете.',
    },
  },
  {
    titre: { fr: 'Vous récupérez', ru: 'Вы забираете' },
    texte: {
      fr: 'Devant la cité, Bezhitskaya 16 b : samedi dès 12 h, dimanche dès 9 h. Prévenez 10 min avant, ou envoyez un Yandex Go.',
      ru: 'У общежития, ул. Бежицкая, 16Б: в субботу с 12:00, в воскресенье с 9:00. Напишите за 10 минут или вызовите Яндекс Go.',
    },
  },
];

/** Le formulaire de commande Google Forms (une porte d'entrée parmi d'autres). */
export const formulaire = 'https://docs.google.com/forms/d/e/1FAIpQLSdBIybD6_8LSrrKEScxXgXDdsmGT2hsc83HN-eclBhAnc8oQg/viewform';
