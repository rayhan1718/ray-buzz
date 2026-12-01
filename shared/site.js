/**
 * RAY BUZZ — central site configuration.
 *
 * Shared by the React frontend and the Express backend so contact details and
 * ordering copy can never drift apart. No secrets live here.
 */

export const BRAND = {
  name: 'RAY BUZZ',
  tagline: 'Premium Digital Subscriptions',
  heading: 'Your Trusted Store for Premium Digital Subscriptions',
  subtitle: 'Explore premium digital services at affordable prices.',
  currency: 'BDT',
  currencySymbol: '৳',
  supportNote:
    'Contact us to confirm availability and order details. Your subscription will be arranged after direct communication and confirmation.',
};

export const CONTACT = {
  whatsapp: {
    label: 'WhatsApp',
    phoneDisplay: '01758415139',
    phoneInternational: '8801758415139',
    link: 'https://wa.me/8801758415139',
  },
  messenger: {
    label: 'Messenger',
    profile: 'Rayhan173646',
    link: 'https://www.facebook.com/Rayhan173646',
  },
  telegram: {
    label: 'Telegram',
    username: 'rayhan1713',
    handle: '@rayhan1713',
    link: 'https://t.me/rayhan1713',
  },
  owner: {
    role: 'Store Owner',
    name: 'Rayhan',
  },
};

/** Every channel the site can hand a customer over to. */
export const CONTACT_CHANNELS = [
  {
    id: 'whatsapp',
    label: 'Order via WhatsApp',
    shortLabel: 'WhatsApp',
    value: CONTACT.whatsapp.phoneDisplay,
    secondaryValue: `+${CONTACT.whatsapp.phoneInternational}`,
    href: CONTACT.whatsapp.link,
    note: 'Fastest way to confirm an order. Opens a pre-filled product message.',
    icon: 'MessageCircle',
  },
  {
    id: 'messenger',
    label: 'Contact via Messenger',
    shortLabel: 'Messenger',
    value: CONTACT.messenger.profile,
    secondaryValue: 'Facebook Messenger',
    href: CONTACT.messenger.link,
    note: 'Chat with the owner on Facebook if Messenger is easier for you.',
    icon: 'MessageSquare',
  },
  {
    id: 'telegram',
    label: 'Contact via Telegram',
    shortLabel: 'Telegram',
    value: CONTACT.telegram.handle,
    secondaryValue: 'Telegram',
    href: CONTACT.telegram.link,
    note: 'Send a message on Telegram for availability and plan questions.',
    icon: 'Send',
  },
];