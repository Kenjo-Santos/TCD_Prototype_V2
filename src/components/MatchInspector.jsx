import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
export function formatDecisionLabel(decision) {
    switch (decision) {
        case 'matched_faq':
            return 'Matched FAQ';
        case 'out_of_scope':
            return 'Out of Scope';
        case 'faq_not_found':
            return 'FAQ Not Found';
        case 'safety':
            return 'Safety Safeguard';
        case 'help':
            return 'Local Help';
        case 'greeting':
            return 'Local Greeting';
        case 'error':
            return 'Error';
    }
}
function getDecisionTextClass(decision) {
    switch (decision) {
        case 'matched_faq':
            return 'text-[#255E4C]';
        case 'safety':
            return 'text-[#993D39]';
        case 'faq_not_found':
            return 'text-[#993D39]';
        case 'out_of_scope':
            return 'text-[#6B4A3B]';
        case 'error':
            return 'text-[#993D39]';
        default:
            return 'text-[#4F2C1D]';
    }
}
export const MatchInspector = ({ trace }) => {
    if (!trace) {
        return (_jsxs("div", { className: "space-y-3 text-xs text-[#5C463B] leading-relaxed", children: [_jsx("p", { children: "No question has been processed yet. Ask a question or select a prompt above to inspect scope checks, cosine similarity, Cross-Encoder scores, and threshold decisions." }), _jsx("div", { className: "rounded-2xl border border-[#B7DB57]/75 bg-[#F4F9E6] p-3.5 text-[#1E3D2E]", children: "Thresholds are configurable in the Thresholds tab. Cross-Encoder scores range from -5.0 to +5.0 rather than probabilities." })] }));
    }
    return (_jsxs("div", { className: "space-y-4", children: [_jsxs("div", { className: "border-b border-[#E8EDE0] pb-3", children: [_jsxs("div", { className: "flex items-baseline justify-between gap-2", children: [_jsxs("span", { className: `text-sm font-semibold ${getDecisionTextClass(trace.decision)}`, children: [formatDecisionLabel(trace.decision), trace.selectedFaqId ? ` · ${trace.selectedFaqId}` : ''] }), _jsxs("span", { className: "font-mono text-xs text-[#5C463B] tabular-nums", children: [trace.latencyMs, "ms"] })] }), _jsx("p", { className: "mt-1 text-xs text-[#5C463B] leading-relaxed", children: trace.scopeReason || 'Processed via local pipeline.' }), trace.spellingCorrections && trace.spellingCorrections.length > 0 && (_jsxs("div", { className: "mt-2 rounded-xl border border-[#8FCAB9]/75 bg-[#F4FAF8] px-2.5 py-1.5 text-xs text-[#4F2C1D]", children: [_jsx("span", { className: "font-semibold", children: "Spelling normalized:" }), ' ', trace.spellingCorrections
                                .map((c) => `${c.original} → ${c.corrected}`)
                                .join(', ')] }))] }), _jsxs("div", { className: "grid grid-cols-3 gap-3 border-b border-[#E8EDE0] pb-3 text-xs", children: [_jsxs("div", { children: [_jsx("div", { className: "text-[#5C463B]", children: trace.selectedCosineScore !== undefined && trace.selectedCosineScore !== null
                                    ? 'Matched Cosine'
                                    : 'Top Cosine' }), _jsx("div", { className: "mt-0.5 font-mono font-bold text-[#1E3D2E] tabular-nums", children: (trace.selectedCosineScore ?? trace.topCosineScore) !== null
                                    ? (trace.selectedCosineScore ?? trace.topCosineScore).toFixed(3)
                                    : '—' }), _jsxs("div", { className: "font-mono text-xs text-[#5C463B] tabular-nums", children: ["min ", trace.thresholdsUsed.minFaqCosineScore.toFixed(2)] })] }), _jsxs("div", { children: [_jsx("div", { className: "text-[#5C463B]", children: "Cross-Encoder" }), _jsx("div", { className: "mt-0.5 font-mono font-bold text-[#1E3D2E] tabular-nums", children: trace.topCrossEncoderScore !== null
                                    ? `${trace.topCrossEncoderScore >= 0 ? '+' : ''}${trace.topCrossEncoderScore.toFixed(2)}`
                                    : '—' }), _jsxs("div", { className: "font-mono text-xs text-[#5C463B] tabular-nums", children: ["min ", trace.thresholdsUsed.crossEncoderThreshold.toFixed(2)] })] }), _jsxs("div", { children: [_jsx("div", { className: "text-[#5C463B]", children: "In Scope" }), _jsx("div", { className: "mt-0.5 font-semibold text-[#1E3D2E]", children: trace.isInScope ? 'Yes' : 'No' }), _jsxs("div", { className: "font-mono text-xs text-[#5C463B] tabular-nums", children: ["gate ", trace.thresholdsUsed.minScopeSimilarity.toFixed(2)] })] })] }), trace.safetyMatchedTerms.length > 0 && (_jsxs("div", { className: "rounded-xl border border-[#E8927C]/80 bg-[#FDF5F3] p-2.5 text-xs text-[#4F2C1D]", children: ["Safety patterns detected: ", trace.safetyMatchedTerms.join(', ')] })), _jsxs("div", { children: [_jsx("h3", { className: "text-xs font-semibold text-[#1E3D2E] mb-2", children: "Pipeline Execution" }), _jsx("div", { className: "space-y-2", children: trace.stages.map((st, idx) => (_jsxs("div", { className: "text-xs leading-relaxed", children: [_jsxs("div", { className: "flex items-center justify-between gap-2", children: [_jsx("span", { className: "font-medium text-[#4F2C1D]", children: st.stage }), _jsx("span", { className: `font-mono text-xs font-medium ${st.status === 'passed'
                                                ? 'text-[#225947]'
                                                : st.status === 'stopped'
                                                    ? 'text-[#993D39]'
                                                    : 'text-[#5C463B]'}`, children: st.status === 'passed'
                                                ? 'Passed'
                                                : st.status === 'stopped'
                                                    ? 'Stopped'
                                                    : 'Skipped' })] }), _jsx("p", { className: "text-[#5C463B] mt-0.5", children: st.detail })] }, idx))) })] }), trace.candidates.length > 0 && (_jsxs("div", { className: "border-t border-[#E8EDE0] pt-3", children: [_jsx("h3", { className: "text-xs font-semibold text-[#1E3D2E] mb-2", children: "Candidate Rankings" }), _jsx("div", { className: "divide-y divide-[#E8EDE0]", children: trace.candidates.map((c) => {
                            const isSelected = trace.selectedFaqId === c.faqId;
                            return (_jsxs("div", { className: "py-2.5 first:pt-0 last:pb-0", children: [_jsxs("div", { className: "flex items-center justify-between gap-2 text-xs", children: [_jsxs("span", { className: `font-mono font-bold ${isSelected ? 'text-[#225947]' : 'text-[#4F2C1D]'}`, children: [c.faqId, isSelected ? ' (Selected)' : ''] }), _jsxs("div", { className: "flex items-center gap-2 font-mono text-xs tabular-nums text-[#5C463B]", children: [_jsxs("span", { children: ["cos ", c.cosineSimilarity.toFixed(3)] }), _jsx("span", { "aria-hidden": "true", children: "\u00B7" }), _jsxs("span", { children: ["ce", ' ', c.crossEncoderScore !== null
                                                                ? `${c.crossEncoderScore >= 0 ? '+' : ''}${c.crossEncoderScore.toFixed(2)}`
                                                                : '—'] })] })] }), _jsx("div", { className: "mt-1 text-xs font-medium text-[#4F2C1D]", children: c.question }), _jsx("div", { className: "mt-0.5 text-xs text-[#5C463B] leading-relaxed", children: c.rationale })] }, c.faqId));
                        }) })] }))] }));
};
