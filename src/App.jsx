import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useCallback, useEffect, useRef, useState } from 'react';
import { AssistantView, } from './components/AssistantView.jsx';
import { KnowledgeBaseView } from './components/KnowledgeBaseView.jsx';
import { TestSuiteView } from './components/TestSuiteView.jsx';
import { ThresholdsView } from './components/ThresholdsView.jsx';
import { TopBar } from './components/TopBar.jsx';
import { DEFAULT_FAQS, DEFAULT_THRESHOLDS } from './data/faqs.js';
import { TEST_PROMPTS } from './data/testPrompts.js';
const INITIAL_BOT_MESSAGE = {
    id: 'welcome',
    role: 'bot',
    text: 'Hello! Ask me about divorce mediation, timelines, costs, lawyers, and mediated agreements. Type "help" to see example questions.',
    timestamp: new Date().toISOString(),
};
class MatcherApiError extends Error {
    constructor(message, errorCode, retryAfterSeconds) {
        super(message);
        this.errorCode = errorCode;
        this.retryAfterSeconds = retryAfterSeconds;
    }
}
function evaluateTestPass(testCase, actual) {
    if (actual.trace.decision !== testCase.expectedDecision) {
        return false;
    }
    if (testCase.expectedDecision === 'matched_faq' &&
        testCase.expectedFaqId &&
        actual.trace.selectedFaqId !== testCase.expectedFaqId) {
        return false;
    }
    return true;
}
export default function App() {
    const [activeTab, setActiveTab] = useState('assistant');
    const [faqs, setFaqs] = useState(DEFAULT_FAQS);
    const [thresholds, setThresholds] = useState(DEFAULT_THRESHOLDS);
    const [messages, setMessages] = useState([INITIAL_BOT_MESSAGE]);
    const [isSending, setIsSending] = useState(false);
    const [lastUserQuestion, setLastUserQuestion] = useState(null);
    const [inspectedTrace, setInspectedTrace] = useState(null);
    const [readiness, setReadiness] = useState('loading');
    const [readinessDetail, setReadinessDetail] = useState('Preparing approved FAQ search...');
    const [testResults, setTestResults] = useState({});
    const [isRunningSuite, setIsRunningSuite] = useState(false);
    const [activeTestId, setActiveTestId] = useState(null);
    const stopSuiteRef = useRef(false);
    const approvedFaqCount = faqs.filter((f) => f.status === 'approved').length;
    const checkAssistantReadiness = useCallback(async () => {
        setReadiness('loading');
        setReadinessDetail('Preparing approved FAQ search...');
        try {
            const healthRes = await fetch('/api/health');
            const health = await healthRes.json();
            if (!healthRes.ok || !health?.ok) {
                throw new Error('Assistant service did not respond.');
            }
            if (!health.hasApiKey) {
                setReadiness('error');
                setReadinessDetail('Semantic matching offline — local "help" and safety checks remain available.');
                return;
            }
            const warmupRes = await fetch('/api/embeddings/warmup', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ faqs }),
            });
            if (!warmupRes.ok) {
                const errBody = await warmupRes.json().catch(() => ({}));
                throw new Error(typeof errBody?.error === 'string'
                    ? errBody.error
                    : 'Unable to index approved FAQs.');
            }
            setReadiness('ready');
            setReadinessDetail(`Ready · ${approvedFaqCount} approved mediation FAQs loaded`);
        }
        catch (error) {
            setReadiness('error');
            setReadinessDetail(error instanceof Error
                ? `${error.message} Local "help" and safety checks remain available.`
                : 'Unable to connect to matching service.');
        }
    }, [approvedFaqCount, faqs]);
    useEffect(() => {
        void checkAssistantReadiness();
        // Run initial readiness check on mount
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    const queryMatcher = useCallback(async (question) => {
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                query: question,
                faqs,
                thresholds,
            }),
        });
        const payload = await response.json();
        if (!response.ok) {
            throw new MatcherApiError(typeof payload?.error === 'string'
                ? payload.error
                : 'Semantic matching request failed.', typeof payload?.errorCode === 'string' ? payload.errorCode : undefined, typeof payload?.retryAfterSeconds === 'number'
                ? payload.retryAfterSeconds
                : undefined);
        }
        return payload;
    }, [faqs, thresholds]);
    const handleSendQuestion = useCallback(async (question) => {
        const userMsg = {
            id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            role: 'user',
            text: question,
            timestamp: new Date().toISOString(),
        };
        setLastUserQuestion(question);
        setMessages((prev) => [...prev, userMsg]);
        setIsSending(true);
        try {
            const result = await queryMatcher(question);
            const botMsg = {
                id: `bot-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                role: 'bot',
                text: result.answer,
                timestamp: new Date().toISOString(),
                trace: result.trace,
            };
            setMessages((prev) => [...prev, botMsg]);
            setInspectedTrace(result.trace);
            if (readiness === 'error') {
                setReadiness('ready');
                setReadinessDetail(`Ready · ${approvedFaqCount} approved mediation FAQs loaded`);
            }
        }
        catch (error) {
            const errorText = error instanceof Error
                ? error.message
                : 'The assistant is currently unavailable. Please try again in a moment.';
            if (error instanceof MatcherApiError &&
                (error.errorCode === 'QUOTA_EXHAUSTED_DAY' ||
                    error.errorCode === 'API_KEY_INVALID')) {
                setReadiness('error');
                setReadinessDetail(errorText);
            }
            const errMsg = {
                id: `err-${Date.now()}`,
                role: 'bot',
                text: errorText,
                timestamp: new Date().toISOString(),
                isError: true,
            };
            setMessages((prev) => [...prev, errMsg]);
        }
        finally {
            setIsSending(false);
        }
    }, [approvedFaqCount, queryMatcher, readiness]);
    const handleRetryLastQuestion = useCallback(async () => {
        if (!lastUserQuestion || isSending)
            return;
        await handleSendQuestion(lastUserQuestion);
    }, [handleSendQuestion, isSending, lastUserQuestion]);
    const handleClearChat = () => {
        setMessages([
            {
                ...INITIAL_BOT_MESSAGE,
                id: `welcome-${Date.now()}`,
                timestamp: new Date().toISOString(),
            },
        ]);
        setLastUserQuestion(null);
        setInspectedTrace(null);
    };
    const handleRunPrompts = useCallback(async (cases) => {
        if (isRunningSuite || cases.length === 0)
            return;
        stopSuiteRef.current = false;
        setIsRunningSuite(true);
        for (const tc of cases) {
            if (stopSuiteRef.current)
                break;
            setActiveTestId(tc.id);
            try {
                const res = await queryMatcher(tc.prompt);
                const passed = evaluateTestPass(tc, res);
                const runResult = {
                    testCase: tc,
                    passed,
                    actualDecision: res.trace.decision,
                    selectedFaqId: res.trace.selectedFaqId,
                    topCosineScore: res.trace.topCosineScore,
                    topCrossEncoderScore: res.trace.topCrossEncoderScore,
                    latencyMs: res.trace.latencyMs,
                    answer: res.answer,
                    trace: res.trace,
                };
                setTestResults((prev) => ({ ...prev, [tc.id]: runResult }));
            }
            catch (error) {
                const message = error instanceof Error ? error.message : 'Request failed';
                const errorCode = error instanceof MatcherApiError ? error.errorCode : undefined;
                const fallbackTrace = {
                    query: tc.prompt,
                    normalizedQuery: tc.prompt.toLowerCase(),
                    decision: 'error',
                    selectedFaqId: null,
                    selectedQuestion: null,
                    safetyMatchedTerms: [],
                    topCosineScore: null,
                    topCrossEncoderScore: null,
                    isInScope: false,
                    scopeReason: message,
                    thresholdsUsed: thresholds,
                    candidates: [],
                    stages: [
                        {
                            stage: 'API Request',
                            status: 'stopped',
                            detail: message,
                        },
                    ],
                    latencyMs: 0,
                    models: {
                        embedding: 'gemini-embedding-2',
                        reranker: 'gemini-3.5-flash-lite',
                    },
                };
                setTestResults((prev) => ({
                    ...prev,
                    [tc.id]: {
                        testCase: tc,
                        passed: false,
                        actualDecision: 'error',
                        selectedFaqId: null,
                        topCosineScore: null,
                        topCrossEncoderScore: null,
                        latencyMs: 0,
                        answer: message,
                        trace: fallbackTrace,
                        errorMessage: message,
                    },
                }));
                // Stop batch early instead of spamming repeated 429/403 errors
                if (errorCode === 'QUOTA_EXHAUSTED_DAY' ||
                    errorCode === 'RATE_LIMIT_MINUTE' ||
                    errorCode === 'API_KEY_INVALID') {
                    if (errorCode !== 'RATE_LIMIT_MINUTE') {
                        setReadiness('error');
                        setReadinessDetail(message);
                    }
                    stopSuiteRef.current = true;
                    break;
                }
            }
        }
        setActiveTestId(null);
        setIsRunningSuite(false);
    }, [isRunningSuite, queryMatcher, thresholds]);
    const handleStopSuite = () => {
        stopSuiteRef.current = true;
    };
    const handleRunFullSuiteFromTopBar = () => {
        setActiveTab('test-suite');
        void handleRunPrompts(TEST_PROMPTS);
    };
    const handleReplayInChat = (prompt) => {
        setActiveTab('assistant');
        void handleSendQuestion(prompt);
    };
    const effectiveStatus = isSending ? 'busy' : readiness;
    const effectiveStatusMessage = isSending
        ? 'Searching approved mediation FAQs...'
        : readiness === 'ready'
            ? `Ready · ${approvedFaqCount} approved mediation FAQs loaded`
            : readinessDetail;
    return (_jsxs("div", { className: "min-h-screen overflow-x-hidden bg-[#F7F9F4] text-[#4F2C1D]", children: [_jsx("a", { href: "#main-content", className: "sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-[#1C2B23] focus:px-4 focus:py-2.5 focus:text-sm focus:font-medium focus:text-[#F7F9F4] focus:shadow-lg focus:outline-2 focus:outline-offset-2 focus:outline-[#8FCAB9]", children: "Skip to main content" }), _jsx(TopBar, { activeTab: activeTab, onSelectTab: setActiveTab, onRunFullSuite: handleRunFullSuiteFromTopBar, isRunningSuite: isRunningSuite }), _jsxs("main", { id: "main-content", tabIndex: -1, className: "focus:outline-none", children: [activeTab === 'assistant' && (_jsx(AssistantView, { messages: messages, isSending: isSending, assistantStatus: effectiveStatus, statusMessage: effectiveStatusMessage, onRetryConnection: () => void checkAssistantReadiness(), onSendQuestion: handleSendQuestion, onRetryLastQuestion: handleRetryLastQuestion, canRetryLastQuestion: Boolean(lastUserQuestion), onClearChat: handleClearChat, inspectedTrace: inspectedTrace, onSelectTrace: setInspectedTrace })), activeTab === 'test-suite' && (_jsx(TestSuiteView, { results: testResults, isRunning: isRunningSuite, activeTestId: activeTestId, onRunPrompts: handleRunPrompts, onStopRun: handleStopSuite, onReplayInChat: handleReplayInChat })), activeTab === 'knowledge-base' && (_jsx(KnowledgeBaseView, { faqs: faqs, onUpdateFaqs: setFaqs, onResetFaqs: () => setFaqs(DEFAULT_FAQS) })), activeTab === 'thresholds' && (_jsx(ThresholdsView, { thresholds: thresholds, onChangeThresholds: setThresholds }))] })] }));
}
