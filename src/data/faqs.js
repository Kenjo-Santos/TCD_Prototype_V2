export const DEFAULT_FAQS = [
    {
        id: 'FAQ001',
        question: 'What is divorce mediation?',
        answer: 'Divorce mediation is a voluntary process where a neutral third party (the mediator) helps you and your spouse communicate, negotiate, and reach agreements on divorce-related issues like property division, child custody, and support.',
        status: 'approved',
    },
    {
        id: 'FAQ002',
        question: 'How long does the mediation process take?',
        answer: "Most couples complete mediation in 3-6 sessions over 2-3 months. However, the timeline varies based on the complexity of your situation and how prepared both parties are. Simple cases may resolve in just a few sessions, while more complex situations involving significant assets or custody disputes may take longer. It's typically faster, less expensive, and less adversarial than traditional litigation.",
        status: 'approved',
    },
    {
        id: 'FAQ003',
        question: 'Do I still need a lawyer if I use mediation?',
        answer: "While a lawyer isn't required for mediation, many people choose to consult with one before or during the process. A lawyer can review any agreements before you sign them and ensure your rights are protected. I always encourage clients to seek independent legal advice if they have concerns.",
        status: 'approved',
    },
    {
        id: 'FAQ004',
        question: "What if my spouse won't agree to mediation?",
        answer: 'Mediation is voluntary, and both parties need to be willing to participate. If your spouse is hesitant, I can provide information about the benefits of mediation that you can share with them. Sometimes a brief consultation call can help address their concerns and demonstrate how the process works.',
        status: 'approved',
    },
    {
        id: 'FAQ005',
        question: "Is mediation appropriate if there's been domestic abuse?",
        answer: "Safety is my top priority. If there's a history of domestic violence or abuse, mediation may not be appropriate. During our initial consultation, we'll discuss your situation confidentially to determine if mediation is safe and suitable for you. Alternative arrangements can be made if needed.",
        status: 'approved',
    },
    {
        id: 'FAQ006',
        question: "What happens if we can't reach an agreement?",
        answer: "If you're unable to reach agreement on certain issues, you still have options. You can pursue traditional litigation for the unresolved matters while keeping the agreements you've already made. Nothing discussed in mediation can be used against you in court, so there's no downside to trying.",
        status: 'approved',
    },
    {
        id: 'FAQ007',
        question: 'How much does divorce mediation cost?',
        answer: 'Mediation is typically 40-60% less expensive than traditional divorce litigation. Costs vary based on the complexity of your case and number of sessions needed. I offer a free initial consultation to discuss your situation and provide a clearer estimate of what to expect.',
        status: 'approved',
    },
    {
        id: 'FAQ008',
        question: 'Will the agreements made in mediation be legally binding?',
        answer: "Yes. Once you reach agreements in mediation, they're drafted into a formal settlement agreement or memorandum of understanding. When filed with the court as part of your divorce decree, these agreements become legally binding and enforceable.",
        status: 'approved',
    },
];
export const DEFAULT_THRESHOLDS = {
    minScopeSimilarity: 0.52,
    minFaqCosineScore: 0.48,
    crossEncoderThreshold: 1.0,
    topKCandidates: 6,
    safetyMode: 'context_aware',
};
export const QUICK_QUESTIONS = [
    'What is divorce mediation?',
    'How long does mediation take?',
    'Do I need a lawyer?',
    'What if my spouse refuses mediation?',
];
export const GLOSSARY_TERMS = [
    {
        term: 'memorandum of understanding',
        definition: 'A written summary of the agreements reached in mediation before formal court papers are drafted.',
    },
    {
        term: 'independent legal advice',
        definition: 'Guidance from your own separate lawyer who represents only your personal rights and interests.',
    },
    {
        term: 'settlement agreement',
        definition: 'A written contract recording the final divorce terms both spouses agreed on.',
    },
    {
        term: 'neutral third party',
        definition: 'An impartial person who guides the conversation without taking either spouse’s side.',
    },
    {
        term: 'property division',
        definition: 'How a couple splits shared belongings, savings, real estate, and debts during a divorce.',
    },
    {
        term: 'custody disputes',
        definition: 'Disagreements between parents about where children live or how parenting decisions are made.',
    },
    {
        term: 'divorce decree',
        definition: 'The official final court order that legally ends a marriage and sets out binding terms.',
    },
    {
        term: 'legally binding',
        definition: 'Carrying the force of law, meaning both spouses are required to follow the agreed terms.',
    },
    {
        term: 'child custody',
        definition: 'The arrangement for where children live and how parents share care and decision-making.',
    },
    {
        term: 'adversarial',
        definition: 'Involving opposing sides arguing against each other, as often happens in a court battle.',
    },
    {
        term: 'litigation',
        definition: 'Resolving a dispute through formal court proceedings where a judge makes the final decision.',
    },
    {
        term: 'enforceable',
        definition: 'Able to be upheld and carried out by a court if one person does not follow the agreement.',
    },
    {
        term: 'mediation',
        definition: 'A voluntary process where a neutral mediator helps spouses work out divorce terms outside of court.',
    },
    {
        term: 'mediator',
        definition: 'A trained, impartial professional who helps both spouses communicate and negotiate agreements.',
    },
    {
        term: 'assets',
        definition: 'Property, bank accounts, retirement savings, or other items of value owned by either spouse.',
    },
];
