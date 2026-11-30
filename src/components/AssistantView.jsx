import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, ArrowRight, CheckCircle2, ChevronDown, ChevronUp, HelpCircle, Info, Loader2, RotateCcw, Send, ShieldAlert, SlidersHorizontal, X, } from 'lucide-react';
import { QUICK_QUESTIONS } from '../data/faqs.js';
import { GlossaryAnswerText } from './GlossaryAnswerText.jsx';
import { formatDecisionLabel, MatchInspector } from './MatchInspector.jsx';
const OTHER_SAMPLE_PROMPTS = [
    'How long does a divorce take in court?',
    'Can you recommend a divorce lawyer?',
    'help',
];
const MIN_CHAT_WIDTH = 460;
const MAX_CHAT_WIDTH = 1280;
const MIN_CHAT_HEIGHT = 420;
const MAX_CHAT_HEIGHT = 860;
function formatTimeLabel(isoTimestamp) {
    const date = new Date(isoTimestamp);
    if (Number.isNaN(date.getTime()))
        return '';
    return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}
export const AssistantView = ({ messages, isSending, assistantStatus, statusMessage, onRetryConnection, onSendQuestion, onRetryLastQuestion, canRetryLastQuestion, onClearChat, inspectedTrace, onSelectTrace, }) => {
    const [inputValue, setInputValue] = useState('');
    // Technical matching/debugging details are collapsed and hidden by default
    const [showDebug, setShowDebug] = useState(false);
    const [sizePreset, setSizePreset] = useState('default');
    const [customSize, setCustomSize] = useState({
        width: 780,
        height: 620,
    });
    const [isDraggingResize, setIsDraggingResize] = useState(false);
    const chatPanelRef = useRef(null);
    const dragStateRef = useRef(null);
    const messagesEndRef = useRef(null);
    const inputRef = useRef(null);
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isSending]);
    useEffect(() => {
        const panel = chatPanelRef.current;
        if (!panel)
            return;
        if (sizePreset === 'custom') {
            panel.style.setProperty('--chat-w', `${customSize.width}px`);
            panel.style.setProperty('--chat-h', `${customSize.height}px`);
        }
        else {
            panel.style.removeProperty('--chat-w');
            panel.style.removeProperty('--chat-h');
        }
    }, [sizePreset, customSize]);
    const handleResizePointerDown = useCallback((e) => {
        const panel = chatPanelRef.current;
        if (!panel)
            return;
        e.preventDefault();
        const rect = panel.getBoundingClientRect();
        dragStateRef.current = {
            startX: e.clientX,
            startY: e.clientY,
            startWidth: rect.width,
            startHeight: rect.height,
        };
        setIsDraggingResize(true);
    }, []);
    useEffect(() => {
        if (!isDraggingResize)
            return;
        const handlePointerMove = (e) => {
            const drag = dragStateRef.current;
            if (!drag)
                return;
            const maxAllowedWidth = Math.min(MAX_CHAT_WIDTH, Math.max(MIN_CHAT_WIDTH, window.innerWidth - 48));
            const nextWidth = Math.round(Math.min(maxAllowedWidth, Math.max(MIN_CHAT_WIDTH, drag.startWidth + (e.clientX - drag.startX))));
            const nextHeight = Math.round(Math.min(MAX_CHAT_HEIGHT, Math.max(MIN_CHAT_HEIGHT, drag.startHeight + (e.clientY - drag.startY))));
            setSizePreset('custom');
            setCustomSize({ width: nextWidth, height: nextHeight });
        };
        const handlePointerUp = () => {
            dragStateRef.current = null;
            setIsDraggingResize(false);
        };
        window.addEventListener('pointermove', handlePointerMove);
        window.addEventListener('pointerup', handlePointerUp);
        return () => {
            window.removeEventListener('pointermove', handlePointerMove);
            window.removeEventListener('pointerup', handlePointerUp);
        };
    }, [isDraggingResize]);
    const handleResizeKeyDown = (e) => {
        const step = 32;
        if (e.key !== 'ArrowRight' &&
            e.key !== 'ArrowLeft' &&
            e.key !== 'ArrowUp' &&
            e.key !== 'ArrowDown') {
            return;
        }
        e.preventDefault();
        const rect = chatPanelRef.current?.getBoundingClientRect();
        const baseW = sizePreset === 'custom'
            ? customSize.width
            : Math.round(rect?.width ?? 760);
        const baseH = sizePreset === 'custom'
            ? customSize.height
            : Math.round(rect?.height ?? 620);
        const maxAllowedWidth = Math.min(MAX_CHAT_WIDTH, Math.max(MIN_CHAT_WIDTH, window.innerWidth - 48));
        let nextW = baseW;
        let nextH = baseH;
        if (e.key === 'ArrowRight')
            nextW += step;
        if (e.key === 'ArrowLeft')
            nextW -= step;
        if (e.key === 'ArrowDown')
            nextH += step;
        if (e.key === 'ArrowUp')
            nextH -= step;
        setSizePreset('custom');
        setCustomSize({
            width: Math.min(maxAllowedWidth, Math.max(MIN_CHAT_WIDTH, nextW)),
            height: Math.min(MAX_CHAT_HEIGHT, Math.max(MIN_CHAT_HEIGHT, nextH)),
        });
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        const trimmed = inputValue.trim();
        if (!trimmed || isSending)
            return;
        setInputValue('');
        await onSendQuestion(trimmed);
        inputRef.current?.focus();
    };
    const handleQuickPrompt = async (prompt) => {
        if (isSending)
            return;
        await onSendQuestion(prompt);
        inputRef.current?.focus();
    };
    const showWelcomeStarters = messages.length === 1 && !isSending;
    const isWideLayout = sizePreset === 'large' ||
        (sizePreset === 'custom' && customSize.width > 860);
    let panelDimensionClasses = 'w-full min-h-[440px] h-[68dvh] max-h-[680px] md:h-[600px] md:max-h-none lg:flex-1 lg:min-w-[460px] lg:h-[620px]';
    if (sizePreset === 'compact') {
        panelDimensionClasses =
            'w-full min-h-[440px] h-[62dvh] max-h-[620px] md:w-[560px] md:mx-auto md:h-[490px] md:max-h-none lg:mx-0 lg:w-[560px] lg:shrink-0 lg:h-[490px]';
    }
    else if (sizePreset === 'large') {
        panelDimensionClasses =
            'w-full min-h-[500px] h-[74dvh] max-h-[760px] md:h-[740px] md:max-h-none lg:w-full lg:h-[760px]';
    }
    else if (sizePreset === 'custom') {
        panelDimensionClasses =
            'w-full min-h-[440px] h-[68dvh] max-h-[680px] md:w-[var(--chat-w)] md:max-w-full md:mx-auto md:h-[var(--chat-h)] md:max-h-none lg:mx-0 lg:shrink-0';
    }
    return (_jsx("div", { className: "mx-auto max-w-[1360px] px-4 py-5 sm:px-6 sm:py-8", children: _jsxs("div", { className: "flex flex-col lg:flex-row lg:flex-wrap gap-6 items-start", children: [_jsxs("section", { ref: chatPanelRef, "aria-label": "FAQ chatbot", className: `min-w-0 flex flex-col bg-white border border-[#DCE3D3] rounded-3xl overflow-hidden tcd-shadow-soft transition-[width,height] duration-150 ${isDraggingResize ? 'transition-none select-none' : ''} ${panelDimensionClasses}`, children: [_jsxs("div", { className: "flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 border-b border-[#E8EDE0] bg-white px-5 py-4 sm:px-7 sm:py-5 shrink-0", children: [_jsxs("div", { className: "min-w-0", children: [_jsxs("h1", { className: "font-display text-2xl sm:text-[28px] font-normal leading-tight text-[#1E3D2E]", children: ["How can we ", _jsx("span", { className: "italic text-[#4F2C1D]", children: "help?" })] }), _jsxs("p", { className: "mt-1.5 text-sm text-[#5C463B] leading-relaxed max-w-xl", children: ["Ask a question about divorce mediation. Answers come only from approved FAQ entries. Type", ' ', _jsx("strong", { className: "font-semibold text-[#4F2C1D]", children: "help" }), " for covered topics."] })] }), _jsxs("div", { className: "flex flex-wrap items-center gap-2 shrink-0", children: [_jsxs("div", { role: "group", "aria-label": "Adjust chat window size", className: "hidden md:inline-flex items-center rounded-full border border-[#DCE3D3] bg-[#F7F9F4] p-0.5", children: [[
                                                    { id: 'compact', label: 'Compact' },
                                                    { id: 'default', label: 'Default' },
                                                    { id: 'large', label: 'Large' },
                                                ].map((opt) => {
                                                    const active = sizePreset === opt.id;
                                                    return (_jsx("button", { type: "button", "aria-pressed": active, onClick: () => setSizePreset(opt.id), className: `min-h-[32px] rounded-full px-3 py-1 text-xs transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3D2E] ${active
                                                            ? 'bg-[#DDF0BD] text-[#1E3D2E] font-semibold'
                                                            : 'text-[#5C463B] font-medium hover:text-[#1E3D2E]'}`, children: opt.label }, opt.id));
                                                }), sizePreset === 'custom' && (_jsxs("span", { className: "px-2.5 text-[11px] font-medium text-[#5C463B] tabular-nums whitespace-nowrap", children: [customSize.width, "\u00D7", customSize.height] }))] }), _jsxs("button", { type: "button", onClick: onClearChat, className: "inline-flex min-h-[44px] sm:min-h-[36px] items-center gap-1.5 rounded-full border border-[#DCE3D3] bg-white px-3.5 py-2 sm:py-1.5 text-xs font-medium text-[#4F2C1D] hover:border-[#8FCAB9] hover:bg-[#F3FAF7] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3D2E]", children: [_jsx(RotateCcw, { className: "h-3.5 w-3.5 text-[#5C463B]", "aria-hidden": "true" }), "Clear chat"] })] })] }), _jsxs("div", { role: "status", "aria-live": "polite", className: `flex flex-wrap items-center justify-between gap-2 border-b px-5 py-2 sm:px-7 text-xs shrink-0 ${assistantStatus === 'error'
                                ? 'border-[#D66965]/40 bg-[#FDF3F2] text-[#4F2C1D]'
                                : assistantStatus === 'busy' || assistantStatus === 'loading'
                                    ? 'border-[#E8927C]/45 bg-[#FDF7F4] text-[#4F2C1D]'
                                    : 'border-[#E8EDE0] bg-[#F4FAF8] text-[#1E3D2E]'}`, children: [_jsxs("div", { className: "flex items-center gap-2 min-w-0", children: [assistantStatus === 'ready' && (_jsx(CheckCircle2, { className: "h-4 w-4 shrink-0 text-[#225947]", "aria-hidden": "true" })), (assistantStatus === 'loading' || assistantStatus === 'busy') && (_jsx(Loader2, { className: "h-4 w-4 shrink-0 animate-spin text-[#D66965]", "aria-hidden": "true" })), assistantStatus === 'error' && (_jsx(AlertCircle, { className: "h-4 w-4 shrink-0 text-[#993D39]", "aria-hidden": "true" })), _jsx("span", { className: "font-medium break-words", children: statusMessage })] }), assistantStatus === 'error' && (_jsx("button", { type: "button", onClick: onRetryConnection, className: "inline-flex min-h-[44px] sm:min-h-0 items-center rounded px-2 py-1 sm:px-1 sm:py-0.5 font-semibold text-[#993D39] underline underline-offset-2 hover:text-[#4F2C1D] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3D2E]", children: "Recheck status" }))] }), _jsxs("div", { role: "log", "aria-label": "Conversation transcript", "aria-live": "polite", "aria-relevant": "additions", "aria-busy": isSending, className: "flex-1 min-h-[220px] flex flex-col gap-5 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6 bg-white", children: [messages.map((msg) => {
                                    const isUser = msg.role === 'user';
                                    const decision = msg.trace?.decision;
                                    const isSafety = !isUser && decision === 'safety';
                                    const isOutOfScope = !isUser && decision === 'out_of_scope';
                                    const isNotFound = !isUser && decision === 'faq_not_found';
                                    const timeLabel = formatTimeLabel(msg.timestamp);
                                    const senderLabel = isUser ? 'You' : 'Clean Divorce Assistant';
                                    let outcomePrefix = '';
                                    if (!isUser) {
                                        if (msg.isError)
                                            outcomePrefix = 'Error: ';
                                        else if (isSafety)
                                            outcomePrefix = 'Safety Safeguard: ';
                                        else if (isNotFound)
                                            outcomePrefix = 'No Direct Approved FAQ Match: ';
                                        else if (isOutOfScope)
                                            outcomePrefix = 'Outside Mediation FAQ Topics: ';
                                        else if (decision === 'matched_faq')
                                            outcomePrefix = 'Approved FAQ Answer: ';
                                    }
                                    let bubbleClasses = 'border border-[#8FCAB9]/65 bg-[#F4FAF8] text-[#4F2C1D] rounded-bl-sm';
                                    if (isUser) {
                                        bubbleClasses =
                                            'border border-[#E8927C]/70 bg-[#FDF6F3] text-[#4F2C1D] rounded-br-sm';
                                    }
                                    else if (msg.isError) {
                                        bubbleClasses =
                                            'border border-[#D66965]/75 bg-[#FDF3F2] text-[#4F2C1D] rounded-bl-sm';
                                    }
                                    else if (isSafety) {
                                        bubbleClasses =
                                            'border border-[#D66965]/70 bg-[#FDF4F2] text-[#4F2C1D] rounded-bl-sm';
                                    }
                                    else if (isNotFound) {
                                        bubbleClasses =
                                            'border border-[#E8927C]/65 bg-[#FCF8F5] text-[#4F2C1D] rounded-bl-sm';
                                    }
                                    else if (isOutOfScope) {
                                        bubbleClasses =
                                            'border border-[#DCE3D3] bg-[#F7F9F4] text-[#4F2C1D] rounded-bl-sm';
                                    }
                                    return (_jsxs("article", { "aria-label": `${senderLabel}${timeLabel ? ` at ${timeLabel}` : ''}`, className: `animate-message-enter flex flex-col ${isUser ? 'items-end' : 'items-start'}`, children: [_jsxs("div", { className: `mb-1.5 flex items-center gap-1.5 text-xs font-medium text-[#5C463B] ${isUser ? 'justify-end' : 'justify-start'}`, children: [_jsx("span", { children: senderLabel }), timeLabel && (_jsxs(_Fragment, { children: [_jsx("span", { "aria-hidden": "true", children: "\u00B7" }), _jsx("span", { className: "tabular-nums", children: timeLabel })] }))] }), _jsxs("div", { className: `max-w-[92%] sm:max-w-[80%] rounded-2xl px-4.5 py-3.5 text-[15px] sm:text-sm leading-[1.68] whitespace-pre-wrap break-words ${bubbleClasses}`, children: [outcomePrefix && (_jsx("span", { className: "sr-only", children: outcomePrefix })), msg.isError && (_jsxs("div", { className: "mb-2 flex items-center gap-1.5 text-xs font-semibold text-[#993D39]", children: [_jsx(AlertCircle, { className: "h-4 w-4 shrink-0", "aria-hidden": "true" }), _jsx("span", { children: "Unable to Process Question" })] })), isSafety && (_jsxs("div", { className: "mb-2 flex items-center gap-1.5 text-xs font-semibold text-[#993D39]", children: [_jsx(ShieldAlert, { className: "h-4 w-4 shrink-0", "aria-hidden": "true" }), _jsx("span", { children: "Safety Support & Resources" })] })), isNotFound && (_jsxs("div", { className: "mb-2 flex items-center gap-1.5 text-xs font-semibold text-[#993D39]", children: [_jsx(HelpCircle, { className: "h-4 w-4 shrink-0", "aria-hidden": "true" }), _jsx("span", { children: "No Direct Approved FAQ Match" })] })), isOutOfScope && (_jsxs("div", { className: "mb-2 flex items-center gap-1.5 text-xs font-semibold text-[#1E3D2E]", children: [_jsx(Info, { className: "h-4 w-4 shrink-0 text-[#5C463B]", "aria-hidden": "true" }), _jsx("span", { children: "Outside Mediation FAQ Topics" })] })), _jsx("div", { children: !isUser && decision === 'matched_faq' ? (_jsx(GlossaryAnswerText, { text: msg.text })) : (msg.text) }), isOutOfScope && (_jsx("div", { className: "mt-3 pt-2.5 border-t border-[#DCE3D3] flex flex-wrap items-center gap-3", children: _jsx("button", { type: "button", disabled: isSending, onClick: () => handleQuickPrompt('help'), className: "inline-flex min-h-[44px] sm:min-h-0 items-center rounded px-2 py-1 sm:p-0 text-xs font-semibold text-[#993D39] hover:text-[#4F2C1D] hover:underline cursor-pointer disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3D2E]", children: "View covered FAQ topics" }) })), isNotFound && (_jsx("div", { className: "mt-3 pt-2.5 border-t border-[#E8927C]/40 flex flex-wrap items-center gap-3", children: _jsx("button", { type: "button", disabled: isSending, onClick: () => handleQuickPrompt('help'), className: "inline-flex min-h-[44px] sm:min-h-0 items-center rounded px-2 py-1 sm:p-0 text-xs font-semibold text-[#993D39] hover:text-[#4F2C1D] hover:underline cursor-pointer disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3D2E]", children: "See what questions I can answer" }) })), msg.isError && canRetryLastQuestion && (_jsx("div", { className: "mt-3 pt-2.5 border-t border-[#D66965]/35", children: _jsxs("button", { type: "button", disabled: isSending, onClick: onRetryLastQuestion, className: "inline-flex min-h-[44px] sm:min-h-[36px] items-center gap-1.5 rounded-full border border-[#D66965]/70 bg-white px-4 py-2 sm:py-1.5 text-xs font-semibold text-[#993D39] hover:bg-[#FDF7F5] cursor-pointer disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3D2E]", children: [_jsx(RotateCcw, { className: "h-3.5 w-3.5", "aria-hidden": "true" }), "Try again"] }) }))] }), !isUser && msg.trace && showDebug && (_jsxs("div", { className: "mt-1.5 flex flex-wrap items-center gap-2 text-xs text-[#5C463B]", children: [_jsxs("span", { className: "font-medium text-[#4F2C1D]", children: [formatDecisionLabel(msg.trace.decision), msg.trace.selectedFaqId
                                                                ? ` ${msg.trace.selectedFaqId}`
                                                                : ''] }), msg.trace.topCosineScore !== null && (_jsxs(_Fragment, { children: [_jsx("span", { "aria-hidden": "true", children: "\u00B7" }), _jsxs("span", { className: "font-mono tabular-nums", children: ["Cosine ", msg.trace.topCosineScore.toFixed(3)] })] })), msg.trace.topCrossEncoderScore !== null && (_jsxs(_Fragment, { children: [_jsx("span", { "aria-hidden": "true", children: "\u00B7" }), _jsxs("span", { className: "font-mono tabular-nums", children: ["Cross-Encoder", ' ', msg.trace.topCrossEncoderScore >= 0 ? '+' : '', msg.trace.topCrossEncoderScore.toFixed(2)] })] })), _jsx("span", { "aria-hidden": "true", children: "\u00B7" }), _jsx("button", { type: "button", onClick: () => onSelectTrace(msg.trace), className: "inline-flex min-h-[44px] sm:min-h-0 items-center rounded px-1.5 py-1 sm:p-0 text-[#993D39] font-semibold hover:text-[#4F2C1D] hover:underline cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3D2E]", children: "Inspect trace" })] }))] }, msg.id));
                                }), showWelcomeStarters && (_jsxs("div", { className: "animate-message-enter pt-1", children: [_jsx("div", { className: "mb-2.5 text-xs font-medium text-[#5C463B]", children: "Suggested questions to start:" }), _jsx("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5", children: QUICK_QUESTIONS.map((q) => (_jsxs("button", { type: "button", disabled: isSending, onClick: () => handleQuickPrompt(q), className: "group flex min-h-[44px] items-center justify-between gap-2 rounded-2xl border border-[#DCE3D3] bg-white px-4 py-2.5 text-left text-xs font-medium text-[#4F2C1D] transition-colors hover:border-[#8FCAB9] hover:bg-[#F4FAF8] disabled:opacity-50 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3D2E]", children: [_jsx("span", { children: q }), _jsx(ArrowRight, { className: "h-3.5 w-3.5 shrink-0 text-[#5C463B] transition-transform group-hover:translate-x-0.5 group-hover:text-[#D66965]", "aria-hidden": "true" })] }, q))) })] })), isSending && (_jsxs("div", { role: "status", "aria-live": "polite", className: "animate-message-enter flex flex-col items-start", children: [_jsx("div", { className: "mb-1.5 text-xs font-medium text-[#5C463B]", children: "Clean Divorce Assistant" }), _jsxs("div", { className: "inline-flex items-center gap-2.5 rounded-2xl rounded-bl-sm border border-[#8FCAB9]/75 bg-[#F4FAF8] px-4 py-3 text-[15px] sm:text-sm text-[#4F2C1D]", children: [_jsx(Loader2, { className: "h-4 w-4 shrink-0 animate-spin text-[#D66965]", "aria-hidden": "true" }), _jsx("span", { children: "Checking safety & searching approved FAQs..." })] })] })), _jsx("div", { ref: messagesEndRef })] }), _jsxs("form", { onSubmit: handleSubmit, className: "border-t border-[#E8EDE0] bg-[#F7F9F4] px-5 py-3.5 sm:px-7 sm:py-4 shrink-0", children: [_jsxs("div", { className: "flex items-center gap-2.5 sm:gap-3", children: [_jsxs("div", { className: "relative flex-1 min-w-0", children: [_jsx("label", { htmlFor: "chat-question-input", className: "sr-only", children: "Ask a question about divorce mediation" }), _jsx("input", { id: "chat-question-input", ref: inputRef, type: "text", value: inputValue, onChange: (e) => setInputValue(e.target.value), placeholder: "Ask a question about divorce mediation...", "aria-describedby": "chat-composer-help", disabled: isSending, className: "min-h-[46px] w-full rounded-full border border-[#D4DCCB] bg-white pl-5 pr-12 py-2.5 text-base sm:text-sm text-[#4F2C1D] placeholder:text-[#5C463B]/75 transition-colors focus:border-[#8FCAB9] focus:outline-none focus:ring-2 focus:ring-[#8FCAB9]/35 disabled:bg-[#EEF2E9]" }), inputValue && !isSending && (_jsx("button", { type: "button", onClick: () => {
                                                        setInputValue('');
                                                        inputRef.current?.focus();
                                                    }, "aria-label": "Clear question input", className: "absolute right-1 top-1/2 -translate-y-1/2 inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full text-[#5C463B] hover:bg-[#F4FAF8] hover:text-[#4F2C1D] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3D2E]", children: _jsx(X, { className: "h-4 w-4", "aria-hidden": "true" }) }))] }), _jsx("button", { type: "submit", disabled: isSending || !inputValue.trim(), "aria-label": isSending ? 'Sending question' : 'Send question', className: "inline-flex min-h-[46px] min-w-[46px] items-center justify-center gap-2 rounded-full bg-[#4F2C1D] px-5 sm:px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#3A2015] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3D2E]", children: isSending ? (_jsxs(_Fragment, { children: [_jsx(Loader2, { className: "h-4 w-4 animate-spin", "aria-hidden": "true" }), _jsx("span", { className: "hidden sm:inline", children: "Sending..." })] })) : (_jsxs(_Fragment, { children: [_jsx("span", { children: "Send" }), _jsx(Send, { className: "h-3.5 w-3.5", "aria-hidden": "true" })] })) })] }), _jsxs("div", { id: "chat-composer-help", className: "mt-2 flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-[#5C463B]", children: [_jsx("span", { children: "Press Enter to send \u00B7 Type \u201Chelp\u201D for examples" }), _jsx("span", { children: "Responses come only from approved FAQ entries" })] })] }), _jsxs("div", { className: "flex items-center justify-between gap-3 border-t border-[#E8EDE0] bg-[#F2F5EB] px-5 py-2.5 sm:px-7 text-xs text-[#5C463B] leading-relaxed shrink-0", children: [_jsx("p", { className: "min-w-0", children: "This assistant provides general FAQ information, not personalized legal advice. Its keyword-based safety safeguard is a prototype aid and must be reviewed before public deployment." }), _jsx("button", { type: "button", onPointerDown: handleResizePointerDown, onKeyDown: handleResizeKeyDown, title: "Drag corner or use arrow keys to resize chat window", "aria-label": "Resize chatbot window. Drag or use arrow keys to adjust width and height.", className: "hidden md:inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-transparent text-[#5C463B] hover:border-[#8FCAB9] hover:bg-white hover:text-[#1E3D2E] cursor-nwse-resize focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3D2E]", children: _jsx("svg", { width: "14", height: "14", viewBox: "0 0 14 14", fill: "none", "aria-hidden": "true", children: _jsx("path", { d: "M12.5 5.5L5.5 12.5M12.5 9.5L9.5 12.5", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round" }) }) })] })] }), _jsxs("aside", { className: `min-w-0 space-y-5 w-full ${isWideLayout
                        ? 'md:grid md:grid-cols-2 md:gap-6 md:space-y-0'
                        : 'lg:flex-1 lg:min-w-[320px] lg:max-w-[420px]'}`, children: [_jsxs("section", { className: "bg-white border border-[#DCE3D3] rounded-3xl p-5 sm:p-6 tcd-shadow-soft", children: [_jsxs("h2", { className: "font-display text-xl font-normal text-[#1E3D2E]", children: ["Try ", _jsx("span", { className: "italic text-[#4F2C1D]", children: "asking" })] }), _jsx("p", { className: "mt-1 text-xs text-[#5C463B] leading-relaxed", children: "Select a common mediation question to start a conversation." }), _jsxs("div", { className: "mt-3.5 flex flex-col gap-2", children: [QUICK_QUESTIONS.map((q) => (_jsxs("button", { type: "button", disabled: isSending, onClick: () => handleQuickPrompt(q), className: "group flex min-h-[44px] sm:min-h-[40px] items-center justify-between gap-2 rounded-2xl border border-[#DCE3D3] bg-white px-4 py-2 text-left text-xs font-medium text-[#4F2C1D] transition-colors hover:border-[#8FCAB9] hover:bg-[#F4FAF8] disabled:opacity-50 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3D2E]", children: [_jsx("span", { children: q }), _jsx(ArrowRight, { className: "h-3.5 w-3.5 shrink-0 text-[#5C463B] transition-transform group-hover:translate-x-0.5 group-hover:text-[#D66965]", "aria-hidden": "true" })] }, q))), _jsxs("div", { className: "pt-3 border-t border-[#E8EDE0] mt-1.5 flex flex-col gap-2", children: [_jsx("div", { className: "text-xs font-medium text-[#5C463B]", children: "Other questions & help" }), OTHER_SAMPLE_PROMPTS.map((q) => (_jsx("button", { type: "button", disabled: isSending, onClick: () => handleQuickPrompt(q), className: "min-h-[44px] sm:min-h-[38px] rounded-2xl border border-[#DCE3D3] bg-[#F7F9F4] px-4 py-2 text-left text-xs text-[#4F2C1D] transition-colors hover:border-[#E8927C] hover:bg-[#FDF6F3] disabled:opacity-50 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3D2E]", children: q }, q)))] })] })] }), _jsxs("section", { "aria-label": "Technical matching details", className: "bg-white border border-[#DCE3D3] rounded-3xl overflow-hidden tcd-shadow-soft", children: [_jsxs("button", { type: "button", "aria-expanded": showDebug, "aria-controls": "matching-details-panel", onClick: () => setShowDebug((prev) => !prev), className: "w-full flex items-center justify-between gap-3 px-5 py-4 sm:px-6 text-left hover:bg-[#F7F9F4] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#1E3D2E]", children: [_jsxs("div", { className: "flex items-center gap-2.5 min-w-0", children: [_jsx(SlidersHorizontal, { className: "h-4 w-4 shrink-0 text-[#5C463B]", "aria-hidden": "true" }), _jsxs("div", { className: "min-w-0", children: [_jsx("div", { className: "text-sm font-semibold text-[#1E3D2E]", children: "Matching Details" }), _jsx("div", { className: "text-xs text-[#5C463B]", children: showDebug
                                                                ? 'Showing scores, candidate rankings, and decisions'
                                                                : 'Technical scores and decision trace (hidden)' })] })] }), showDebug ? (_jsx(ChevronUp, { className: "h-4 w-4 shrink-0 text-[#5C463B]", "aria-hidden": "true" })) : (_jsx(ChevronDown, { className: "h-4 w-4 shrink-0 text-[#5C463B]", "aria-hidden": "true" }))] }), showDebug && (_jsxs("div", { id: "matching-details-panel", className: "border-t border-[#E8EDE0] p-5 sm:p-6", children: [inspectedTrace && (_jsxs("div", { className: "mb-3 font-mono text-xs text-[#5C463B]", children: [inspectedTrace.models.embedding, " +", ' ', inspectedTrace.models.reranker] })), _jsx(MatchInspector, { trace: inspectedTrace })] }))] })] })] }) }));
};
