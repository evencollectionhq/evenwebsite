export type FaqItem = { q: string; a: string };
export type FaqGroup = { title: string; items: FaqItem[] };

export const FAQS: FaqGroup[] = [
  {
    title: "Stays",
    items: [
      {
        q: "Can you help me choose the right property?",
        a: "Yes. Tell us where you are travelling, who you are travelling with and what matters most to you. We will recommend the properties that best fit your plans, whether that is a private chalet, villa, apartment or hotel.",
      },
      {
        q: "How far in advance should I book?",
        a: "It depends on the destination and time of year. For peak periods such as Christmas, New Year, February ski weeks and the European summer, we recommend planning as early as possible. We can also assist with last-minute requests when availability allows.",
      },
      {
        q: "What is included with my stay?",
        a: "Every property is different. Depending on the residence, your stay may include housekeeping, private chef services, butler service, drivers or other staff. We will always confirm exactly what is included before you book and can arrange additional services around your stay.",
      },
    ],
  },
  {
    title: "Experiences",
    items: [
      {
        q: "What types of experiences can you arrange?",
        a: "From ski instructors, private guides and yacht days to restaurants, wellness, nightlife, cultural experiences and private events. What we arrange depends on the destination, the season and how you want to spend your time.",
      },
      {
        q: "Can you plan experiences for families and groups?",
        a: "Yes. We can plan around different ages, interests and schedules, including families travelling with children, multi-generational groups and groups of friends. Not everyone needs to follow the same itinerary.",
      },
    ],
  },
  {
    title: "Transport",
    items: [
      {
        q: "Can you arrange my travel from arrival to departure?",
        a: "Yes. We can coordinate the different parts of your journey, including airport transfers, chauffeurs, helicopters, private aviation and local transportation, so they work around the rest of your plans.",
      },
      {
        q: "Do you arrange private jets and helicopters?",
        a: "Yes. Private aviation and helicopter transfers can be arranged according to your route, schedule, passenger requirements and aircraft availability.",
      },
    ],
  },
  {
    title: "Reservations",
    items: [
      {
        q: "Can you manage restaurant reservations throughout my stay?",
        a: "Yes. We can plan and manage your restaurant reservations around your itinerary, including lunches, dinners and changes during your stay. Where deposits, card guarantees or cancellation policies apply, we will let you know before confirming.",
      },
      {
        q: "What happens if I need to change my plans?",
        a: "Contact your concierge and we will handle the changes wherever possible. Availability, cancellation terms and additional costs depend on the individual property, restaurant, experience or service provider.",
      },
    ],
  },
  {
    title: "Membership",
    items: [
      {
        q: "What does EVEN membership include?",
        a: "Membership gives you an ongoing relationship with EVEN rather than starting from the beginning each time you travel. Depending on your membership level, we can manage your trips throughout the year, coordinate concierge requests and provide access to member benefits and preferred arrangements with selected partners.",
      },
      {
        q: "Do I need to be a member to use EVEN?",
        a: "No. You can book stays, transport and experiences with EVEN without becoming a member. Membership is designed for clients who travel regularly and want an ongoing team managing their travel and requests throughout the year.",
      },
      {
        q: "Which membership level is right for me?",
        a: "It depends on how frequently you travel and how much you would like EVEN to manage. We will recommend the most appropriate level after understanding your travel habits, preferences and the type of support you need.",
      },
    ],
  },
  {
    title: "Concierge",
    items: [
      {
        q: "What can your concierge team manage?",
        a: "Accommodation, transport, restaurants, activities, private experiences, events and the day-to-day details surrounding your trip. You can use EVEN for a specific request or have us coordinate the complete stay.",
      },
      {
        q: "Can EVEN manage my entire trip?",
        a: "Yes. We can manage your trip from the initial planning through to your return, coordinating your stay, transportation, reservations, experiences and requests through one point of contact.",
      },
      {
        q: "Is your concierge available during my stay?",
        a: "Yes. Our support continues throughout your trip, so if plans change or you need something while you are there, you can contact your concierge directly.",
      },
    ],
  },
];

export function faqJsonLd() {
  const entities = FAQS.flatMap((g) =>
    g.items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  );
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: entities,
  };
}
