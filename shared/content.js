/**
 * RAY BUZZ — static marketing copy shared by the frontend and the chatbot.
 */

export const WHY_CHOOSE_US = [
  {
    icon: 'ShieldCheck',
    title: 'No online payment, ever',
    description:
      'This store never asks for card details. You confirm everything with the owner in a direct chat before any payment happens.',
  },
  {
    icon: 'Banknote',
    title: 'Straightforward BDT pricing',
    description:
      'Every plan is listed in Bangladeshi Taka with its exact duration, so you always know what a subscription costs.',
  },
  {
    icon: 'MessagesSquare',
    title: 'Talk to a real person',
    description:
      'Every order is handled manually over WhatsApp, Messenger or Telegram — no automated checkout, no guesswork.',
  },
  {
    icon: 'Sparkles',
    title: 'Curated premium services',
    description:
      'Streaming, AI tools, design software, education and cloud storage collected in one clean, easy to browse catalog.',
  },
  {
    icon: 'RefreshCcw',
    title: 'Renewals made simple',
    description:
      'Message the owner before your plan expires and the same subscription can usually be renewed without starting over.',
  },
  {
    icon: 'GaugeCircle',
    title: 'Transparent durations',
    description:
      '1, 6, 12 and 18 month plans are clearly labelled, and longer plans show their real per-month value.',
  },
];

export const FAQS = [
  {
    question: 'How do I place an order?',
    answer:
      'Pick the subscription you want and press “Contact to Order”. WhatsApp opens with a message that already contains the product name, duration and price. Send it and the owner confirms availability, payment method and setup steps with you directly.',
  },
  {
    question: 'Can I pay on this website?',
    answer:
      'No. RAY BUZZ has no online checkout and no payment gateway. This site never asks for credit card details. Payment is arranged privately with the owner after your order is confirmed in chat.',
  },
  {
    question: 'Are the prices on the website final?',
    answer:
      'The listed BDT price is what we quote for that exact plan and duration. Because every order is confirmed manually, always reconfirm the price in chat before paying — that confirmation is the final word.',
  },
  {
    question: 'What does the subscription duration mean?',
    answer:
      'The duration is how long the plan stays active once it is set up. A 12 month plan stays active for twelve months from activation. Duration and activation timing are confirmed in chat before you order.',
  },
  {
    question: 'How long does delivery take?',
    answer:
      'Setup time depends on the service you choose. The owner tells you the expected time in chat before any payment is made, so there are no surprises.',
  },
  {
    question: 'What if a product is unavailable?',
    answer:
      'Availability can change. That is why every order starts with a conversation: the owner confirms whether the plan is available before you pay. If it is not, you are told first.',
  },
  {
    question: 'Can you recommend the right plan for me?',
    answer:
      'Yes. Use the AI chat assistant for instant guidance, or message the owner on WhatsApp and describe what you need — streaming, AI tools, design work, study or storage — and you will get a recommendation from the listed catalog.',
  },
  {
    question: 'How do renewals work?',
    answer:
      'Message the owner on any contact channel a few days before your subscription ends. Renewal is arranged manually and the same plan can usually be extended.',
  },
  {
    question: 'Do you support customers outside Bangladesh?',
    answer:
      'Yes. The international WhatsApp format is +880 1758 415139, and Messenger or Telegram work from anywhere. All prices are in BDT.',
  },
];

/** Catalog-derived trust points — no invented customer numbers. */
export function buildStoreHighlights({ productCount, categoryCount }) {
  return [
    { value: String(productCount), label: 'Subscription plans' },
    { value: String(categoryCount), label: 'Curated categories' },
    { value: '3', label: 'Direct contact channels' },
    { value: '0', label: 'Card payment steps' },
  ];
}