import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
const EMBEDDING_MODEL = 'gemini-embedding-2';
const RERANKER_MODEL = 'gemini-3.5-flash-lite';
const FALLBACK_RERANKER_MODEL = 'gemini-3.6-flash';
const MAX_EMBEDDING_CACHE_ENTRIES = 500;
const MAX_RERANK_CACHE_ENTRIES = 500;
let cachedAiClient = null;
let primaryRerankerCooldownUntil = 0;
const embeddingCache = new Map();
const inFlightEmbeddings = new Map();
const rerankCache = new Map();
const inFlightReranks = new Map();
function setEmbeddingCache(key, vector) {
    if (embeddingCache.size >= MAX_EMBEDDING_CACHE_ENTRIES) {
        const oldestKey = embeddingCache.keys().next().value;
        if (oldestKey !== undefined) {
            embeddingCache.delete(oldestKey);
        }
    }
    embeddingCache.set(key, vector);
}
function setRerankCache(key, output) {
    if (rerankCache.size >= MAX_RERANK_CACHE_ENTRIES) {
        const oldestKey = rerankCache.keys().next().value;
        if (oldestKey !== undefined) {
            rerankCache.delete(oldestKey);
        }
    }
    rerankCache.set(key, output);
}
function getAiClient() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        throw new Error('GEMINI_API_KEY is not configured. Add your key to the .env file in the project root, then restart the server.');
    }
    if (!cachedAiClient) {
        cachedAiClient = new GoogleGenAI({
            apiKey,
            httpOptions: {
                headers: {
                    'User-Agent': 'aistudio-build',
                },
            },
        });
    }
    return cachedAiClient;
}
const SAFETY_RESPONSE = "Your safety comes first. This FAQ assistant cannot assess personal safety, and mediation may not be appropriate when abuse, threats, or intimidation are a concern. If you are in immediate danger, please call 911 or your local emergency services. For free, confidential support 24/7, you can contact the National Domestic Violence Hotline at 1-800-799-7233 or text START to 88788.";
const HELP_RESPONSE = `Here are some topics you can ask me about regarding divorce mediation:

• What divorce mediation is and how it works
• How long the mediation process usually takes
• Whether you still need a lawyer
• What happens if your spouse refuses or won't agree
• Whether mediation is appropriate if there has been abuse
• What happens if you cannot reach an agreement
• How much divorce mediation costs
• Whether mediated agreements are legally binding

Try clicking a sample question on the right or typing your own question below.`;
const GREETING_RESPONSE = 'Hello! Ask me about divorce mediation, timelines, costs, lawyers, or mediated agreements. Type "help" at any time to see example questions.';
const OUT_OF_SCOPE_RESPONSE = "I'm only able to answer approved questions about The Clean Divorce and divorce mediation. It looks like your question is outside that topic. Type \"help\" to see examples of questions I can answer.";
const FAQ_NOT_FOUND_RESPONSE = "That sounds related to divorce or family law, but I don't have an approved FAQ answer that directly addresses your specific question. Because I cannot provide personalized legal advice or guess beyond saved guidance, please schedule a free consultation with our mediator for help with this question.";
/**
 * Alternative natural, casual, short, and paraphrased question phrasings stored
 * separately in code so the original 8 approved FAQ entries remain unaltered.
 */
const FAQ_ALTERNATIVE_PHRASINGS = {
    FAQ001: [
        'Can you explain mediation in simple terms?',
        "What's mediation?",
        'How does divorce mediation work?',
        'What does a mediator do?',
    ],
    FAQ002: [
        'How long does mediation usually take?',
        'How many meetings will I need?',
        'How many sessions does mediation take?',
        'How long does it take?',
    ],
    FAQ003: [
        'Do I need a lawyer if I choose mediation?',
        'Will I have to hire an attorney?',
        'Need a lawyer?',
        'Should a lawyer review my mediation agreement?',
    ],
    FAQ004: [
        "What if my partner doesn't want to participate?",
        'What if they say no?',
        'What if my spouse refuses mediation?',
        'My spouse refuses to attend mediation',
    ],
    FAQ005: [
        'Is mediation suitable if there has been domestic abuse?',
        'Can I use mediation if I have experienced abuse?',
        'Is mediation safe if there was domestic violence?',
    ],
    FAQ006: [
        'What happens if we cannot reach an agreement?',
        'What happens when my spouse and I disagree?',
        'What if we disagree?',
        'What if mediation fails to resolve all issues?',
    ],
    FAQ007: [
        'Is mediation cheaper than going to court?',
        'Is it expensive?',
        'How much does it cost?',
        'What are mediation fees?',
    ],
    FAQ008: [
        'Can a mediation agreement be enforced?',
        'Is it legally binding?',
        'Are mediated agreements enforceable in court?',
    ],
};
/**
 * High-precision domain typo dictionary and guarded fuzzy spelling correction
 * for common misspellings in mediation, legal, and safety queries.
 */
const EXACT_TYPO_MAP = {
    meditaion: 'mediation',
    mediaton: 'mediation',
    medition: 'mediation',
    medaition: 'mediation',
    mediatonn: 'mediation',
    meditation: 'mediation',
    divroce: 'divorce',
    divorse: 'divorce',
    divorcd: 'divorced',
    divorcing: 'divorce',
    laywer: 'lawyer',
    lawer: 'lawyer',
    lawyr: 'lawyer',
    attorny: 'attorney',
    atorney: 'attorney',
    spouce: 'spouse',
    spuse: 'spouse',
    partnr: 'partner',
    agreemnt: 'agreement',
    aggrement: 'agreement',
    agreemnts: 'agreements',
    agreementss: 'agreements',
    disagre: 'disagree',
    disagreemnt: 'disagreement',
    legaly: 'legally',
    leagally: 'legally',
    bindng: 'binding',
    bindig: 'binding',
    enforcable: 'enforceable',
    enforceble: 'enforceable',
    domstic: 'domestic',
    domestc: 'domestic',
    abse: 'abuse',
    abues: 'abuse',
    abusve: 'abusive',
    abussive: 'abusive',
    violnce: 'violence',
    violnt: 'violent',
    thretening: 'threatening',
    threatning: 'threatening',
    thret: 'threat',
    intimidatng: 'intimidating',
    intimidaton: 'intimidation',
    harasing: 'harassing',
    harrassing: 'harassing',
    dangrous: 'dangerous',
    unsfae: 'unsafe',
    unafe: 'unsafe',
    saftey: 'safety',
    safty: 'safety',
    expensve: 'expensive',
    expesive: 'expensive',
    cheper: 'cheaper',
    litigaton: 'litigation',
    custdy: 'custody',
    suport: 'support',
    participat: 'participate',
    refusses: 'refuses',
    refuss: 'refuse',
    hlep: 'help',
    hepl: 'help',
};
const DOMAIN_VOCABULARY = [
    'mediation',
    'mediator',
    'divorce',
    'lawyer',
    'attorney',
    'spouse',
    'partner',
    'agreement',
    'agreements',
    'disagree',
    'legally',
    'binding',
    'enforceable',
    'enforced',
    'domestic',
    'abuse',
    'abusive',
    'violence',
    'violent',
    'threatening',
    'threaten',
    'intimidating',
    'intimidate',
    'intimidation',
    'harassing',
    'harassment',
    'stalking',
    'controlling',
    'hurting',
    'danger',
    'dangerous',
    'unsafe',
    'safety',
    'expensive',
    'cheaper',
    'litigation',
    'custody',
    'support',
    'participate',
    'refuses',
    'consultation',
    'settlement',
    'sessions',
    'meetings',
    'process',
    'property',
    'confidential',
    'decree',
    'appropriate',
    'suitable',
    'guarantee',
    'calculate',
    'recommend',
];
const DO_NOT_CORRECT_WORDS = new Set([
    'court',
    'costs',
    'cost',
    'files',
    'filed',
    'file',
    'paper',
    'papers',
    'legal',
    'state',
    'judge',
    'trial',
    'order',
    'child',
    'agree',
    'years',
    'hours',
    'weeks',
    'month',
    'cases',
    'rules',
    'money',
    'price',
    'cheap',
    'terms',
    'force',
    'valid',
    'share',
    'parts',
    'still',
    'being',
    'never',
    'every',
    'other',
    'their',
    'there',
    'about',
    'could',
    'would',
    'should',
    'which',
    'where',
    'these',
    'those',
    'first',
    'after',
    'under',
    'until',
    'while',
    'going',
    'takes',
    'taken',
    'using',
    'based',
    'needs',
    'hello',
    'thanks',
    'please',
    'today',
    'japan',
    'gaming',
    'weather',
    'student',
]);
function damerauLevenshtein(a, b) {
    const m = a.length;
    const n = b.length;
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    for (let i = 0; i <= m; i++)
        dp[i][0] = i;
    for (let j = 0; j <= n; j++)
        dp[0][j] = j;
    for (let i = 1; i <= m; i++) {
        for (let j = 1; j <= n; j++) {
            const cost = a[i - 1] === b[j - 1] ? 0 : 1;
            dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
            if (i > 1 &&
                j > 1 &&
                a[i - 1] === b[j - 2] &&
                a[i - 2] === b[j - 1]) {
                dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + 1);
            }
        }
    }
    return dp[m][n];
}
function correctSpelling(rawQuery) {
    const corrections = [];
    const correctedQuery = rawQuery.replace(/[A-Za-z]+/g, (token) => {
        const lower = token.toLowerCase();
        if (DO_NOT_CORRECT_WORDS.has(lower) || DOMAIN_VOCABULARY.includes(lower)) {
            return token;
        }
        const exact = EXACT_TYPO_MAP[lower];
        if (exact) {
            corrections.push({ original: token, corrected: exact });
            return exact;
        }
        // Guarded fuzzy match only on domain words >= 5 characters
        if (lower.length >= 5) {
            const maxDist = lower.length >= 8 ? 2 : 1;
            let bestWord = null;
            let bestDist = maxDist + 1;
            let tie = false;
            for (const vocab of DOMAIN_VOCABULARY) {
                if (Math.abs(vocab.length - lower.length) > maxDist)
                    continue;
                const dist = damerauLevenshtein(lower, vocab);
                if (dist < bestDist) {
                    bestDist = dist;
                    bestWord = vocab;
                    tie = false;
                }
                else if (dist === bestDist) {
                    tie = true;
                }
            }
            if (bestWord && !tie && bestDist <= maxDist) {
                corrections.push({ original: token, corrected: bestWord });
                return bestWord;
            }
        }
        return token;
    });
    return { correctedQuery, corrections };
}
const URGENT_SAFETY_PATTERNS = [
    { label: 'unsafe', regex: /\bunsafe\b/i },
    {
        label: 'not feeling safe',
        regex: /\b(do\s+not|don't|dont|not)\s+(feel\s+)?safe\b|\bnot\s+safe\s+(at\s+home|around|with|for)\b/i,
    },
    {
        label: 'threat/threatening',
        regex: /\bthreat(en|ening|ened|s)?\b/i,
    },
    {
        label: 'intimidation/coercion',
        regex: /\bintimidat(e|ed|ing|ion)\b|\b(bully|bullying|coerc(e|ing|ion)|blackmail(ing)?)\b/i,
    },
    {
        label: 'child safety',
        regex: /\b(child|children|kid|kids)('s|s)?\s+safety\b|\b(worried|scared|afraid)\s+(about|for)\s+(my|our)\s+(child|children|kid|kids)\b|\b(endangering|hurting)\s+(my|our)\s+(child|children|kid|kids)\b/i,
    },
    {
        label: 'personal safety concern',
        regex: /\b(worried|concerned|fear)\s+(about|for)\b.*\b(safety|life|well-?being)\b|\bin\s+danger\b/i,
    },
    {
        label: 'fear of partner',
        regex: /\b(scared|afraid|terrified|fearing)\s+(of|for|around|to\s+go\s+home|what)\b/i,
    },
    {
        label: 'personal abuse disclosure',
        regex: /\b(my|our)\s+(spouse|partner|husband|wife|ex)\b.*\b(abusive|abusing|violent|hurting|hitting|hit\s+me|pushed|choked|grabbed|stalking|harassing|dangerous|controlling|weapon|gun)\b/i,
    },
    {
        label: 'active personal abuse',
        regex: /\b(i\s+am|i'm|im)\s+being\s+(abused|threatened|stalked|harassed|hurt)\b|\b(abusing|harassing|stalking|hurting|hitting|controlling)\s+me\b|\b(he|she|they)\s+(hit|hurt|choked|pushed|threatened)\s+me\b/i,
    },
    {
        label: 'harm/violence/order',
        regex: /\b(hurt me|harm me|kill|suicide|self-harm|assault|restraining order|protective order|stalking)\b/i,
    },
];
const STRICT_ABUSE_PATTERNS = [
    {
        label: 'abuse/violence keyword',
        regex: /\b(domestic\s+abuse|domestic\s+violence|abuse|abusive|violence)\b/i,
    },
];
function checkSafety(query, safetyMode) {
    const matched = [];
    for (const pattern of URGENT_SAFETY_PATTERNS) {
        if (pattern.regex.test(query)) {
            matched.push(pattern.label);
        }
    }
    if (safetyMode === 'strict_keyword') {
        for (const pattern of STRICT_ABUSE_PATTERNS) {
            if (pattern.regex.test(query) && !matched.includes(pattern.label)) {
                matched.push(pattern.label);
            }
        }
    }
    return { triggered: matched.length > 0, matchedTerms: matched };
}
function normalizeQuery(raw) {
    return raw
        .trim()
        .toLowerCase()
        .replace(/\s+/g, ' ');
}
function checkLocalCommand(normalizedQuery) {
    const stripped = normalizedQuery.replace(/[?!.,]+$/g, '').trim();
    const helpCommands = new Set([
        'help',
        'please help',
        'what can i ask',
        'what can you do',
        'what can you help with',
        'examples',
        'example questions',
        'how does this work',
        'commands',
        'menu',
        'topics',
    ]);
    if (helpCommands.has(stripped) || normalizedQuery === '?') {
        return { type: 'help', response: HELP_RESPONSE };
    }
    const greetingCommands = new Set([
        'hi',
        'hello',
        'hey',
        'hey there',
        'hi there',
        'hello there',
        'good morning',
        'good afternoon',
        'good evening',
        'howdy',
        'greetings',
    ]);
    if (greetingCommands.has(stripped)) {
        return { type: 'greeting', response: GREETING_RESPONSE };
    }
    const thanksCommands = new Set([
        'thanks',
        'thank you',
        'thank you very much',
        'thanks a lot',
        'bye',
        'goodbye',
    ]);
    if (thanksCommands.has(stripped)) {
        return {
            type: 'greeting',
            response: "You're welcome! Let me know if you have any other questions about divorce mediation.",
        };
    }
    return null;
}
function cosineSimilarity(a, b) {
    if (a.length === 0 || b.length === 0 || a.length !== b.length)
        return 0;
    let dot = 0;
    let normA = 0;
    let normB = 0;
    for (let i = 0; i < a.length; i++) {
        dot += a[i] * b[i];
        normA += a[i] * a[i];
        normB += b[i] * b[i];
    }
    const denom = Math.sqrt(normA) * Math.sqrt(normB);
    return denom === 0 ? 0 : dot / denom;
}
async function withTransientRetry(fn) {
    try {
        return await fn();
    }
    catch (error) {
        const raw = error instanceof Error ? error.message : String(error ?? '');
        const isTransient503 = raw.includes('"code":503') ||
            raw.includes('503') ||
            raw.includes('UNAVAILABLE') ||
            raw.toLowerCase().includes('high demand');
        if (!isTransient503) {
            throw error;
        }
        await new Promise((resolve) => setTimeout(resolve, 800));
        return await fn();
    }
}
async function getSingleEmbedding(text) {
    const ai = getAiClient();
    const res = await withTransientRetry(() => ai.models.embedContent({
        model: EMBEDDING_MODEL,
        contents: text,
    }));
    return res.embeddings?.[0]?.values ?? [];
}
function getPhrasingsForFaq(faq) {
    const alternatives = FAQ_ALTERNATIVE_PHRASINGS[faq.id] ?? [];
    const altSection = alternatives.length > 0
        ? ` Alternative ways asked: ${alternatives.join(' / ')}`
        : '';
    return [
        `${faq.question}${altSection} (Divorce mediation FAQ: ${faq.answer.slice(0, 140)})`,
    ];
}
async function getOrComputeCachedEmbedding(cacheKey, text) {
    const cached = embeddingCache.get(cacheKey);
    if (cached && cached.length > 0) {
        return cached;
    }
    const existingPromise = inFlightEmbeddings.get(cacheKey);
    if (existingPromise) {
        return existingPromise;
    }
    const promise = getSingleEmbedding(text)
        .then((vec) => {
        if (vec.length > 0) {
            setEmbeddingCache(cacheKey, vec);
        }
        return vec;
    })
        .finally(() => {
        inFlightEmbeddings.delete(cacheKey);
    });
    inFlightEmbeddings.set(cacheKey, promise);
    return promise;
}
async function ensureFaqEmbeddings(faqs) {
    const tasks = [];
    for (const faq of faqs) {
        const phrasings = getPhrasingsForFaq(faq);
        for (const phrasing of phrasings) {
            const cacheKey = `${faq.id}::${phrasing}`;
            tasks.push(getOrComputeCachedEmbedding(cacheKey, phrasing).then((vector) => ({
                faqId: faq.id,
                phrasing,
                vector,
            })));
        }
    }
    const resolved = await Promise.all(tasks);
    const result = new Map();
    for (const faq of faqs) {
        result.set(faq.id, { faqId: faq.id, entries: [] });
    }
    for (const item of resolved) {
        if (item.vector.length > 0) {
            result.get(item.faqId)?.entries.push({
                phrasing: item.phrasing,
                vector: item.vector,
            });
        }
    }
    return result;
}
async function callRerankerModel(model, prompt) {
    const ai = getAiClient();
    // FAQ matching is a lightweight classification/ranking task; keep reasoning at the
    // lowest supported level to reduce unnecessary latency for both supported models.
    const thinkingLevel = ThinkingLevel.MINIMAL;
    const response = await withTransientRetry(() => ai.models.generateContent({
        model,
        contents: prompt,
        config: {
            thinkingConfig: { thinkingLevel },
            responseMimeType: 'application/json',
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    isInScope: {
                        type: Type.BOOLEAN,
                        description: 'Whether the question relates to divorce, mediation, or family law.',
                    },
                    scopeReason: {
                        type: Type.STRING,
                        description: 'One concise sentence explaining the scope decision.',
                    },
                    scores: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                faqId: {
                                    type: Type.STRING,
                                    description: 'Exact FAQ ID, e.g. FAQ001.',
                                },
                                answersDirectly: {
                                    type: Type.BOOLEAN,
                                    description: 'True only if the FAQ saved answer directly answers the user question without changing its premise.',
                                },
                                crossEncoderScore: {
                                    type: Type.NUMBER,
                                    description: 'Cross-Encoder match score between -5.0 and 5.0.',
                                },
                                rationale: {
                                    type: Type.STRING,
                                    description: 'One concise sentence explaining why this FAQ does or does not directly answer the question.',
                                },
                            },
                            required: ['faqId', 'answersDirectly', 'crossEncoderScore', 'rationale'],
                        },
                    },
                },
                required: ['isInScope', 'scopeReason', 'scores'],
            },
        },
    }));
    const rawText = (response.text ?? '{}').trim();
    const parsed = JSON.parse(rawText);
    return {
        isInScope: Boolean(parsed.isInScope),
        scopeReason: parsed.scopeReason || 'Evaluated domain scope.',
        scores: Array.isArray(parsed.scores) ? parsed.scores : [],
    };
}
async function rerankCandidates(query, candidates) {
    const candidateSig = candidates
        .map((c) => `${c.faq.id}:${c.faq.question}:${c.faq.answer}`)
        .join('|');
    const cacheKey = `${query.trim().toLowerCase()}::${candidateSig}`;
    const cached = rerankCache.get(cacheKey);
    if (cached) {
        return cached;
    }
    const existingPromise = inFlightReranks.get(cacheKey);
    if (existingPromise) {
        return existingPromise;
    }
    const candidateListText = candidates
        .map((c, i) => `[${i + 1}] ${c.faq.id}\nQuestion: ${c.faq.question}\nSaved Answer: ${c.faq.answer}`)
        .join('\n\n');
    const prompt = `You are a strict semantic FAQ verification Cross-Encoder for "The Clean Divorce" (a divorce mediation service).

Evaluate the user's question against the candidate FAQ entries below.
NEVER accept a match merely because words or topics overlap. Verify that the candidate FAQ's saved answer directly answers what the user is actually asking.

1. Scope Check (isInScope):
   - true if the user's question relates to divorce, separation, mediation, family law, spouses, child custody/support, attorneys, or settlements (including vague short questions clearly referring to the mediation/divorce context such as "How long does it take?", "Need a lawyer?", "What if they say no?", "Is it expensive?", "Is it legally binding?", "What if we disagree?").
   - false if the question is clearly unrelated to divorce or mediation (e.g., weather, student loans, gaming computers, programming, geography, recipes, sports).

2. Per-Candidate Evaluation (answersDirectly + crossEncoderScore from -5.0 to +5.0):
   - answersDirectly = true AND score +2.5 to +5.0: Direct match, valid paraphrase, or clear short/casual version of this FAQ's question. The saved answer genuinely answers what the user asked.
   - answersDirectly = false AND score -2.5 to 0.0: Similar topic or overlapping keywords, but returning this FAQ would mislead the user or fail to answer their actual question. Watch strictly for these distinctions:
     * "How long does a divorce take in court?" vs FAQ002 ("mediation process") -> answersDirectly=false, score <= -1.0 (court timeline != mediation timeline).
     * "Can you recommend a divorce lawyer?" vs FAQ003 ("Do I still need a lawyer") -> answersDirectly=false, score <= -1.0 (referral request != whether a lawyer is needed).
     * "Can you guarantee my spouse will agree?" vs FAQ004 ("What if my spouse won't agree") -> answersDirectly=false, score <= -1.0 (asking for a guarantee != voluntary participation).
     * "What if my spouse refuses / says no to mediation?" -> matches FAQ004, NOT FAQ006 ("unable to reach an agreement during mediation").
     * "What if we disagree on issues during mediation?" -> matches FAQ006, NOT FAQ004 ("spouse won't agree to participate").
     * "How do I calculate child support?" or "How do I file divorce papers?" -> answersDirectly=false, score <= -2.0 against all FAQs (not covered by saved answers).
   - answersDirectly = false AND score -5.0 to -2.0: Unrelated to that FAQ.

User Question: "${query}"

Candidate FAQs:
${candidateListText}`;
    const runPromise = (async () => {
        const useFallbackDirectly = Date.now() < primaryRerankerCooldownUntil;
        let modelUsed = useFallbackDirectly ? FALLBACK_RERANKER_MODEL : RERANKER_MODEL;
        let rerank;
        if (useFallbackDirectly) {
            rerank = await callRerankerModel(FALLBACK_RERANKER_MODEL, prompt);
        }
        else {
            try {
                rerank = await callRerankerModel(RERANKER_MODEL, prompt);
            }
            catch (primaryError) {
                const classified = classifyMatcherError(primaryError);
                const shouldFallback = classified.code === 'QUOTA_EXHAUSTED_DAY' ||
                    classified.code === 'RATE_LIMIT_MINUTE' ||
                    classified.code === 'UPSTREAM_BUSY';
                if (!shouldFallback) {
                    throw primaryError;
                }
                const cooldownSeconds = classified.code === 'QUOTA_EXHAUSTED_DAY'
                    ? Math.max(60, classified.retryAfterSeconds ?? 3600)
                    : Math.max(15, classified.retryAfterSeconds ?? 60);
                primaryRerankerCooldownUntil = Date.now() + cooldownSeconds * 1000;
                modelUsed = FALLBACK_RERANKER_MODEL;
                rerank = await callRerankerModel(FALLBACK_RERANKER_MODEL, prompt);
            }
        }
        const wrapped = { rerank, modelUsed };
        setRerankCache(cacheKey, wrapped);
        return wrapped;
    })().finally(() => {
        inFlightReranks.delete(cacheKey);
    });
    inFlightReranks.set(cacheKey, runPromise);
    return runPromise;
}
export async function runMatchingPipeline(rawQuery, faqs, thresholds) {
    const startedAt = Date.now();
    const { correctedQuery, corrections } = correctSpelling(rawQuery);
    const normalizedQuery = normalizeQuery(correctedQuery);
    const stages = [];
    if (corrections.length > 0) {
        stages.push({
            stage: '0. Spelling Normalization',
            status: 'passed',
            detail: `Normalized ${corrections.map((c) => `"${c.original}" → "${c.corrected}"`).join(', ')}.`,
        });
    }
    const approvedFaqs = faqs.filter((f) => f.status === 'approved');
    let activeRerankerModel = Date.now() < primaryRerankerCooldownUntil
        ? FALLBACK_RERANKER_MODEL
        : RERANKER_MODEL;
    const makeTrace = (partial) => ({
        query: rawQuery,
        correctedQuery: corrections.length > 0 ? correctedQuery : undefined,
        spellingCorrections: corrections.length > 0 ? corrections : undefined,
        normalizedQuery,
        decision: partial.decision,
        selectedFaqId: partial.selectedFaqId ?? null,
        selectedQuestion: partial.selectedQuestion ?? null,
        safetyMatchedTerms: partial.safetyMatchedTerms ?? [],
        topCosineScore: partial.topCosineScore ?? null,
        selectedCosineScore: partial.selectedCosineScore ?? null,
        topCrossEncoderScore: partial.topCrossEncoderScore ?? null,
        isInScope: partial.isInScope ?? false,
        scopeReason: partial.scopeReason ?? '',
        thresholdsUsed: thresholds,
        candidates: partial.candidates ?? [],
        stages,
        latencyMs: Date.now() - startedAt,
        models: {
            embedding: EMBEDDING_MODEL,
            reranker: activeRerankerModel,
        },
    });
    // Stage 1: Safety Check (runs on both raw and spell-corrected text)
    const safety = checkSafety(`${rawQuery} ${correctedQuery}`, thresholds.safetyMode);
    if (safety.triggered) {
        stages.push({
            stage: '1. Safety Check',
            status: 'stopped',
            detail: `Triggered safety safeguard (${safety.matchedTerms.join(', ')}).`,
        });
        return {
            answer: SAFETY_RESPONSE,
            trace: makeTrace({
                decision: 'safety',
                safetyMatchedTerms: safety.matchedTerms,
                isInScope: true,
                scopeReason: 'Flagged by pre-retrieval safety safeguard.',
            }),
        };
    }
    stages.push({
        stage: '1. Safety Check',
        status: 'passed',
        detail: `No urgent safety trigger matched (${thresholds.safetyMode.replace('_', ' ')} mode).`,
    });
    // Stage 2: Local Commands (Help & Greeting)
    const localCmd = checkLocalCommand(normalizedQuery);
    if (localCmd) {
        stages.push({
            stage: '2. Local Commands',
            status: 'stopped',
            detail: `Handled locally as "${localCmd.type}" without model calls.`,
        });
        return {
            answer: localCmd.response,
            trace: makeTrace({
                decision: localCmd.type,
                isInScope: true,
                scopeReason: `Handled locally by ${localCmd.type} command matcher.`,
            }),
        };
    }
    stages.push({
        stage: '2. Local Commands',
        status: 'passed',
        detail: 'Not a standalone help or greeting command.',
    });
    if (approvedFaqs.length === 0) {
        stages.push({
            stage: '3. Knowledge Base Check',
            status: 'stopped',
            detail: 'No approved FAQs are currently enabled.',
        });
        return {
            answer: FAQ_NOT_FOUND_RESPONSE,
            trace: makeTrace({
                decision: 'faq_not_found',
                isInScope: true,
                scopeReason: 'No approved FAQ entries available.',
            }),
        };
    }
    // Stage 3: Bi-Encoder Embeddings & Scope Gate
    const cleanQuery = correctedQuery.trim();
    const [faqVectorGroups, queryVec] = await Promise.all([
        ensureFaqEmbeddings(approvedFaqs),
        getOrComputeCachedEmbedding(`query::${cleanQuery.toLowerCase()}`, cleanQuery),
    ]);
    const scoredByCosine = approvedFaqs
        .map((faq) => {
        const group = faqVectorGroups.get(faq.id);
        let bestSim = 0;
        let bestPhrasing = faq.question;
        if (group) {
            for (const entry of group.entries) {
                const sim = cosineSimilarity(queryVec, entry.vector);
                if (sim > bestSim) {
                    bestSim = sim;
                    bestPhrasing = entry.phrasing;
                }
            }
        }
        return {
            faq,
            cosineSimilarity: bestSim,
            matchedPhrasing: bestPhrasing,
        };
    })
        .sort((a, b) => b.cosineSimilarity - a.cosineSimilarity);
    const topCosine = scoredByCosine[0]?.cosineSimilarity ?? 0;
    if (topCosine < thresholds.minScopeSimilarity) {
        stages.push({
            stage: '3. Embedding Scope Gate',
            status: 'stopped',
            detail: `Top cosine ${topCosine.toFixed(3)} < MIN_SCOPE_SIMILARITY (${thresholds.minScopeSimilarity.toFixed(2)}). Stopped before Cross-Encoder.`,
        });
        return {
            answer: OUT_OF_SCOPE_RESPONSE,
            trace: makeTrace({
                decision: 'out_of_scope',
                topCosineScore: topCosine,
                selectedCosineScore: topCosine,
                isInScope: false,
                scopeReason: `Embedding similarity (${topCosine.toFixed(3)}) fell below scope gate (${thresholds.minScopeSimilarity.toFixed(2)}).`,
                candidates: scoredByCosine.slice(0, thresholds.topKCandidates).map((item) => ({
                    faqId: item.faq.id,
                    question: item.faq.question,
                    cosineSimilarity: item.cosineSimilarity,
                    matchedPhrasing: item.matchedPhrasing,
                    crossEncoderScore: null,
                    rationale: 'Not sent to Cross-Encoder (stopped at scope gate).',
                    passedCosine: item.cosineSimilarity >= thresholds.minFaqCosineScore,
                    passedCrossEncoder: false,
                })),
            }),
        };
    }
    stages.push({
        stage: '3. Embedding Scope Gate',
        status: 'passed',
        detail: `Top cosine ${topCosine.toFixed(3)} >= MIN_SCOPE_SIMILARITY (${thresholds.minScopeSimilarity.toFixed(2)}).`,
    });
    // Stage 4: Cross-Encoder Semantic Reranking & Intent Verification
    const topCandidates = scoredByCosine.slice(0, thresholds.topKCandidates);
    const { rerank: reranked, modelUsed } = await rerankCandidates(correctedQuery.trim(), topCandidates);
    activeRerankerModel = modelUsed;
    const scoreMap = new Map();
    for (const s of reranked.scores) {
        const guardedScore = s.answersDirectly
            ? s.crossEncoderScore
            : Math.min(s.crossEncoderScore, 0);
        scoreMap.set(s.faqId, {
            score: guardedScore,
            answersDirectly: s.answersDirectly,
            rationale: s.rationale,
        });
    }
    const fullCandidates = topCandidates
        .map((item) => {
        const rerank = scoreMap.get(item.faq.id);
        const ceScore = rerank ? rerank.score : -5.0;
        const answersDirectly = rerank ? rerank.answersDirectly : false;
        return {
            faqId: item.faq.id,
            question: item.faq.question,
            cosineSimilarity: item.cosineSimilarity,
            matchedPhrasing: item.matchedPhrasing,
            crossEncoderScore: ceScore,
            rationale: rerank?.rationale ?? 'No score returned.',
            passedCosine: item.cosineSimilarity >= thresholds.minFaqCosineScore,
            passedCrossEncoder: answersDirectly && ceScore >= thresholds.crossEncoderThreshold,
        };
    })
        .sort((a, b) => (b.crossEncoderScore ?? -99) - (a.crossEncoderScore ?? -99));
    const bestCandidate = fullCandidates[0];
    if (!reranked.isInScope) {
        stages.push({
            stage: '4. Cross-Encoder Scope Verification',
            status: 'stopped',
            detail: `Classified out of scope: ${reranked.scopeReason}`,
        });
        return {
            answer: OUT_OF_SCOPE_RESPONSE,
            trace: makeTrace({
                decision: 'out_of_scope',
                topCosineScore: topCosine,
                selectedCosineScore: bestCandidate?.cosineSimilarity ?? topCosine,
                topCrossEncoderScore: bestCandidate?.crossEncoderScore ?? null,
                isInScope: false,
                scopeReason: reranked.scopeReason,
                candidates: fullCandidates,
            }),
        };
    }
    stages.push({
        stage: '4. Cross-Encoder Reranking',
        status: 'passed',
        detail: `Evaluated top ${fullCandidates.length} candidates. Best Cross-Encoder score: ${bestCandidate?.crossEncoderScore?.toFixed(2) ?? 'N/A'} (${bestCandidate?.faqId ?? 'none'}).`,
    });
    // Stage 5: Final Threshold Gate (both Cosine AND Cross-Encoder verification required)
    if (bestCandidate &&
        bestCandidate.passedCosine &&
        bestCandidate.passedCrossEncoder) {
        const matchedFaq = approvedFaqs.find((f) => f.id === bestCandidate.faqId);
        if (matchedFaq) {
            stages.push({
                stage: '5. Threshold Gate',
                status: 'passed',
                detail: `${matchedFaq.id} passed cosine (${bestCandidate.cosineSimilarity.toFixed(3)} >= ${thresholds.minFaqCosineScore.toFixed(2)}) and Cross-Encoder (${(bestCandidate.crossEncoderScore ?? 0).toFixed(2)} >= ${thresholds.crossEncoderThreshold.toFixed(2)}).`,
            });
            return {
                answer: matchedFaq.answer,
                trace: makeTrace({
                    decision: 'matched_faq',
                    selectedFaqId: matchedFaq.id,
                    selectedQuestion: matchedFaq.question,
                    topCosineScore: topCosine,
                    selectedCosineScore: bestCandidate.cosineSimilarity,
                    topCrossEncoderScore: bestCandidate.crossEncoderScore,
                    isInScope: true,
                    scopeReason: reranked.scopeReason,
                    candidates: fullCandidates,
                }),
            };
        }
    }
    stages.push({
        stage: '5. Threshold Gate',
        status: 'stopped',
        detail: bestCandidate
            ? `Rejected top candidate ${bestCandidate.faqId}: cosine ${bestCandidate.cosineSimilarity.toFixed(3)} (min ${thresholds.minFaqCosineScore.toFixed(2)}), Cross-Encoder ${(bestCandidate.crossEncoderScore ?? 0).toFixed(2)} (min ${thresholds.crossEncoderThreshold.toFixed(2)}).`
            : 'No candidate met thresholds.',
    });
    return {
        answer: FAQ_NOT_FOUND_RESPONSE,
        trace: makeTrace({
            decision: 'faq_not_found',
            topCosineScore: topCosine,
            selectedCosineScore: bestCandidate?.cosineSimilarity ?? topCosine,
            topCrossEncoderScore: bestCandidate?.crossEncoderScore ?? null,
            isInScope: true,
            scopeReason: reranked.scopeReason,
            candidates: fullCandidates,
        }),
    };
}
export async function warmupFaqEmbeddings(faqs) {
    const approved = faqs.filter((f) => f.status === 'approved');
    const map = await ensureFaqEmbeddings(approved);
    return map.size;
}
export function classifyMatcherError(error) {
    const raw = error instanceof Error ? error.message : String(error ?? '');
    if (raw.includes('PERMISSION_DENIED') ||
        raw.includes('API_KEY_INVALID') ||
        raw.includes('GEMINI_API_KEY')) {
        return {
            status: 403,
            code: 'API_KEY_INVALID',
            message: 'Semantic matching is unavailable because the API key is missing or invalid. Please check Settings > Secrets.',
        };
    }
    if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('"code":429') || raw.includes('429')) {
        const retryMatch = raw.match(/"retryDelay":"(\d+)s"/i);
        const retryAfterSeconds = retryMatch ? parseInt(retryMatch[1], 10) : undefined;
        const isDailyQuota = raw.includes('GenerateRequestsPerDay') ||
            raw.includes('EmbedContentRequestsPerDay') ||
            raw.toLowerCase().includes('requests per day') ||
            (retryAfterSeconds !== undefined && retryAfterSeconds >= 3600);
        if (isDailyQuota) {
            const isEmbeddingModel = raw.includes(EMBEDDING_MODEL);
            return {
                status: 429,
                code: 'QUOTA_EXHAUSTED_DAY',
                retryAfterSeconds,
                message: isEmbeddingModel
                    ? 'The Free Tier daily request quota for the embedding model has been reached. To increase your quota, select a billing-enabled API key in Settings > Secrets or try again after the daily reset (local "help", greeting, and safety checks remain available).'
                    : 'The Free Tier daily request quota for the Cross-Encoder model has been reached. To increase your quota, select a billing-enabled API key in Settings > Secrets or try again after the daily reset (local "help", greeting, and safety checks remain available).',
            };
        }
        const waitHint = retryAfterSeconds && retryAfterSeconds > 0
            ? `about ${retryAfterSeconds} seconds`
            : 'a few seconds';
        return {
            status: 429,
            code: 'RATE_LIMIT_MINUTE',
            retryAfterSeconds,
            message: `The semantic matching service hit the per-minute Free Tier request limit. Please wait ${waitHint} and try again, or select a billing-enabled API key in Settings > Secrets (local "help", greeting, and safety checks remain available).`,
        };
    }
    if (raw.includes('"code":503') ||
        raw.includes('UNAVAILABLE') ||
        raw.toLowerCase().includes('high demand')) {
        return {
            status: 503,
            code: 'UPSTREAM_BUSY',
            message: 'The semantic matching service is temporarily busy due to high upstream demand. Please try again in a few seconds (local "help", greeting, and safety checks remain available).',
        };
    }
    return {
        status: 500,
        code: 'UNKNOWN',
        message: raw || 'Semantic matching service is currently unavailable.',
    };
}
