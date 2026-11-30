import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import React, { useMemo, useState } from 'react';
import { Download, Play, Square, ArrowUpRight } from 'lucide-react';
import { TEST_PROMPTS } from '../data/testPrompts.js';
import { formatDecisionLabel, MatchInspector } from './MatchInspector.jsx';
const CATEGORIES = [
    'All',
    'Basic FAQ',
    'Paraphrased',
    'Short & Casual',
    'Unrelated',
    'Similar But Different',
    'Safety Testing',
];
export const TestSuiteView = ({ results, isRunning, activeTestId, onRunPrompts, onStopRun, onReplayInChat, }) => {
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [selectedResultId, setSelectedResultId] = useState(null);
    const filteredCases = useMemo(() => {
        if (selectedCategory === 'All')
            return TEST_PROMPTS;
        return TEST_PROMPTS.filter((c) => c.category === selectedCategory);
    }, [selectedCategory]);
    const summary = useMemo(() => {
        const allResults = Object.values(results);
        const completed = allResults.length;
        const passed = allResults.filter((r) => r.passed).length;
        const failed = allResults.filter((r) => !r.passed).length;
        const cat5Cases = TEST_PROMPTS.filter((c) => c.category === 'Similar But Different');
        const cat5Completed = cat5Cases.filter((c) => Boolean(results[c.id]));
        const cat5Passed = cat5Completed.filter((c) => results[c.id]?.passed);
        const avgLatency = completed > 0
            ? Math.round(allResults.reduce((sum, r) => sum + r.latencyMs, 0) / completed)
            : null;
        return {
            total: TEST_PROMPTS.length,
            completed,
            passed,
            failed,
            cat5Total: cat5Cases.length,
            cat5Completed: cat5Completed.length,
            cat5Passed: cat5Passed.length,
            avgLatency,
        };
    }, [results]);
    const inspectedResult = selectedResultId ? results[selectedResultId] ?? null : null;
    const handleExportCsv = () => {
        const headers = [
            'ID',
            'Category',
            'Prompt',
            'Expected Decision',
            'Expected FAQ',
            'Actual Decision',
            'Selected FAQ',
            'Top Cosine',
            'Cross-Encoder',
            'Latency (ms)',
            'Result',
        ];
        const rows = TEST_PROMPTS.map((tc) => {
            const r = results[tc.id];
            return [
                tc.id,
                tc.category,
                `"${tc.prompt.replace(/"/g, '""')}"`,
                tc.expectedDecision,
                tc.expectedFaqId ?? '',
                r ? r.actualDecision : 'not_run',
                r?.selectedFaqId ?? '',
                r?.topCosineScore !== null && r?.topCosineScore !== undefined
                    ? r.topCosineScore.toFixed(3)
                    : '',
                r?.topCrossEncoderScore !== null && r?.topCrossEncoderScore !== undefined
                    ? r.topCrossEncoderScore.toFixed(2)
                    : '',
                r ? String(r.latencyMs) : '',
                r ? (r.passed ? 'PASS' : 'FAIL') : 'PENDING',
            ].join(',');
        });
        const csv = [headers.join(','), ...rows].join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'tcd_semantic_faq_test_results.csv';
        link.click();
        URL.revokeObjectURL(url);
    };
    return (_jsxs("div", { className: "mx-auto max-w-[1280px] px-4 py-5 sm:px-6 sm:py-8 space-y-6", children: [_jsxs("div", { className: "flex flex-wrap items-end justify-between gap-4", children: [_jsxs("div", { children: [_jsxs("h1", { className: "font-display text-2xl sm:text-3xl font-normal tracking-tight text-[#1E3D2E]", children: ["Evaluation ", _jsx("span", { className: "italic text-[#4F2C1D]", children: "Test Suite" })] }), _jsxs("p", { className: "mt-1 text-sm text-[#5C463B]", children: ["All ", TEST_PROMPTS.length, " benchmark prompts across 6 categories, including Category 5 similar-but-different edge cases."] })] }), _jsx("div", { className: "flex flex-wrap items-center gap-2.5", children: isRunning ? (_jsxs("button", { type: "button", onClick: onStopRun, className: "inline-flex min-h-[44px] sm:min-h-[38px] items-center gap-2 rounded-full border border-[#D66965] bg-white px-5 py-2 text-xs font-semibold text-[#993D39] hover:bg-[#FDF3F2] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3D2E]", children: [_jsx(Square, { className: "h-3.5 w-3.5", "aria-hidden": "true" }), "Stop Run"] })) : (_jsxs(_Fragment, { children: [_jsxs("button", { type: "button", onClick: () => onRunPrompts(filteredCases), className: "inline-flex min-h-[44px] sm:min-h-[38px] items-center gap-2 rounded-full bg-[#8FCAB9] px-5 py-2 text-xs font-semibold text-[#1C2B23] hover:bg-[#A4D5C7] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3D2E]", children: [_jsx(Play, { className: "h-3.5 w-3.5 text-[#1C2B23]", "aria-hidden": "true" }), "Run ", selectedCategory === 'All' ? 'All' : selectedCategory, " (", filteredCases.length, ")"] }), _jsxs("button", { type: "button", onClick: handleExportCsv, disabled: summary.completed === 0, className: "inline-flex min-h-[44px] sm:min-h-[38px] items-center gap-2 rounded-full border border-[#DCE3D3] bg-white px-5 py-2 text-xs font-semibold text-[#4F2C1D] hover:bg-[#F4FAF8] hover:border-[#8FCAB9] disabled:opacity-45 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3D2E]", children: [_jsx(Download, { className: "h-3.5 w-3.5 text-[#5C463B]", "aria-hidden": "true" }), "Export CSV"] })] })) })] }), _jsxs("section", { "aria-label": "Test summary metrics", className: "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 bg-white border border-[#DCE3D3] rounded-3xl p-5 sm:p-6 tcd-shadow-soft", children: [_jsxs("div", { children: [_jsx("div", { className: "text-xs text-[#5C463B]", children: "Completed" }), _jsxs("div", { className: "mt-1 font-mono text-xl font-semibold text-[#1E3D2E] tabular-nums", children: [summary.completed, "/", summary.total] })] }), _jsxs("div", { children: [_jsx("div", { className: "text-xs text-[#5C463B]", children: "Passed" }), _jsx("div", { className: "mt-1 font-mono text-xl font-semibold text-[#225947] tabular-nums", children: summary.passed })] }), _jsxs("div", { children: [_jsx("div", { className: "text-xs text-[#5C463B]", children: "Failed" }), _jsx("div", { className: "mt-1 font-mono text-xl font-semibold text-[#993D39] tabular-nums", children: summary.failed })] }), _jsxs("div", { children: [_jsx("div", { className: "text-xs text-[#5C463B]", children: "Overall Pass Rate" }), _jsx("div", { className: "mt-1 font-mono text-xl font-semibold text-[#1E3D2E] tabular-nums", children: summary.completed > 0
                                    ? `${Math.round((summary.passed / summary.completed) * 100)}%`
                                    : '—' })] }), _jsxs("div", { children: [_jsx("div", { className: "text-xs text-[#5C463B]", children: "Similar But Different" }), _jsx("div", { className: "mt-1 font-mono text-xl font-semibold text-[#993D39] tabular-nums", children: summary.cat5Completed > 0
                                    ? `${summary.cat5Passed}/${summary.cat5Total}`
                                    : `0/${summary.cat5Total}` })] }), _jsxs("div", { children: [_jsx("div", { className: "text-xs text-[#5C463B]", children: "Avg Latency" }), _jsx("div", { className: "mt-1 font-mono text-xl font-semibold text-[#1E3D2E] tabular-nums", children: summary.avgLatency !== null ? `${summary.avgLatency}ms` : '—' })] })] }), _jsx("div", { role: "tablist", "aria-label": "Filter test prompts by category", className: "flex items-center gap-1 overflow-x-auto rounded-full border border-[#DCE3D3] bg-white p-1 w-full sm:w-fit max-w-full tcd-shadow-soft", children: CATEGORIES.map((cat) => {
                    const active = selectedCategory === cat;
                    return (_jsx("button", { role: "tab", "aria-selected": active, type: "button", onClick: () => setSelectedCategory(cat), className: `min-h-[44px] sm:min-h-[34px] rounded-full px-3.5 py-1.5 text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3D2E] ${active
                            ? 'bg-[#DDF0BD] text-[#1E3D2E] font-semibold'
                            : 'text-[#5C463B] font-medium hover:text-[#1E3D2E]'}`, children: cat }, cat));
                }) }), _jsxs("div", { className: `grid gap-6 items-start ${inspectedResult
                    ? 'grid-cols-1 xl:grid-cols-[minmax(0,1fr)_380px]'
                    : 'grid-cols-1'}`, children: [_jsx("div", { className: "min-w-0 bg-white border border-[#DCE3D3] rounded-3xl overflow-hidden tcd-shadow-soft", children: _jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "w-full text-left border-collapse text-xs", children: [_jsx("caption", { className: "sr-only", children: "Evaluation test suite prompts and matching results" }), _jsx("thead", { children: _jsxs("tr", { className: "border-b border-[#DCE3D3] bg-[#F7F9F4] text-[#1E3D2E]", children: [_jsx("th", { scope: "col", className: "py-3.5 px-4 font-semibold", children: "ID" }), _jsx("th", { scope: "col", className: "py-3.5 px-4 font-semibold", children: "Question Prompt" }), _jsx("th", { scope: "col", className: "py-3.5 px-4 font-semibold", children: "Category" }), _jsx("th", { scope: "col", className: "py-3.5 px-4 font-semibold", children: "Expected" }), _jsx("th", { scope: "col", className: "py-3.5 px-4 font-semibold", children: "Actual" }), _jsx("th", { scope: "col", className: "py-3.5 px-4 font-semibold text-right", children: "Cosine" }), _jsx("th", { scope: "col", className: "py-3.5 px-4 font-semibold text-right", children: "Cross-Enc" }), _jsx("th", { scope: "col", className: "py-3.5 px-4 font-semibold text-right", children: "Status" }), _jsx("th", { scope: "col", className: "py-3.5 px-4 font-semibold text-right", children: "Action" })] }) }), _jsx("tbody", { className: "divide-y divide-[#E8EDE0]", children: filteredCases.map((tc) => {
                                            const res = results[tc.id];
                                            const isCurrentlyRunning = activeTestId === tc.id;
                                            const isSelected = selectedResultId === tc.id;
                                            return (_jsxs("tr", { tabIndex: res ? 0 : undefined, "aria-selected": res ? isSelected : undefined, onClick: () => {
                                                    if (res)
                                                        setSelectedResultId(tc.id);
                                                }, onKeyDown: (e) => {
                                                    if (!res)
                                                        return;
                                                    if (e.key === 'Enter' || e.key === ' ') {
                                                        e.preventDefault();
                                                        setSelectedResultId(tc.id);
                                                    }
                                                }, className: `transition-colors ${res
                                                    ? 'cursor-pointer hover:bg-[#F7F9F4] focus-visible:outline-2 focus-visible:outline-[#1E3D2E] focus-visible:bg-[#F7F9F4]'
                                                    : ''} ${isSelected ? 'bg-[#F4FAF8]' : ''}`, children: [_jsx("td", { className: "py-3 px-4 font-mono text-[#5C463B] tabular-nums whitespace-nowrap", children: tc.id }), _jsxs("td", { className: "py-3 px-4 text-[#4F2C1D] font-medium min-w-[200px] max-w-[300px]", children: [_jsx("div", { children: tc.prompt }), tc.notes && (_jsx("div", { className: "mt-0.5 text-xs font-normal text-[#5C463B]", children: tc.notes }))] }), _jsx("td", { className: "py-3 px-4 text-[#5C463B] whitespace-nowrap", children: tc.category }), _jsxs("td", { className: "py-3 px-4 text-[#4F2C1D] whitespace-nowrap", children: [_jsx("span", { children: formatDecisionLabel(tc.expectedDecision) }), tc.expectedFaqId && (_jsxs("span", { className: "font-mono text-[#5C463B]", children: [' ', "\u00B7 ", tc.expectedFaqId] }))] }), _jsx("td", { className: "py-3 px-4 whitespace-nowrap", children: isCurrentlyRunning ? (_jsx("span", { className: "text-[#993D39] font-semibold", children: "Evaluating..." })) : res ? (_jsxs("span", { className: "text-[#4F2C1D]", children: [formatDecisionLabel(res.actualDecision), res.selectedFaqId ? (_jsxs("span", { className: "font-mono text-[#5C463B]", children: [' ', "\u00B7 ", res.selectedFaqId] })) : null] })) : (_jsx("span", { className: "text-[#5C463B]", children: "Pending" })) }), _jsx("td", { className: "py-3 px-4 text-right font-mono tabular-nums text-[#4F2C1D] whitespace-nowrap", children: res && res.topCosineScore !== null
                                                            ? res.topCosineScore.toFixed(3)
                                                            : '—' }), _jsx("td", { className: "py-3 px-4 text-right font-mono tabular-nums text-[#4F2C1D] whitespace-nowrap", children: res && res.topCrossEncoderScore !== null
                                                            ? `${res.topCrossEncoderScore >= 0 ? '+' : ''}${res.topCrossEncoderScore.toFixed(2)}`
                                                            : '—' }), _jsx("td", { className: "py-3 px-4 text-right whitespace-nowrap font-semibold", children: res ? (res.passed ? (_jsx("span", { className: "text-[#225947]", children: "Pass" })) : (_jsx("span", { className: "text-[#993D39]", children: "Fail" }))) : (_jsx("span", { className: "font-normal text-[#5C463B]", children: "\u2014" })) }), _jsx("td", { className: "py-3 px-4 text-right whitespace-nowrap", onClick: (e) => e.stopPropagation(), children: _jsxs("div", { className: "inline-flex items-center gap-1 sm:gap-2", children: [res && (_jsx("button", { type: "button", onClick: () => setSelectedResultId(tc.id), "aria-label": `Inspect result for ${tc.id}`, className: "inline-flex min-h-[44px] sm:min-h-0 items-center rounded px-2 py-1 sm:p-0 text-[#1E3D2E] font-medium hover:text-[#993D39] hover:underline cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3D2E]", children: "Inspect" })), res && (_jsx("span", { "aria-hidden": "true", className: "text-[#DCE3D3]", children: "/" })), _jsx("button", { type: "button", disabled: isRunning, onClick: () => onRunPrompts([tc]), "aria-label": `Run prompt ${tc.id}`, className: "inline-flex min-h-[44px] sm:min-h-0 items-center rounded px-2 py-1 sm:p-0 text-[#993D39] font-semibold hover:text-[#4F2C1D] hover:underline disabled:opacity-40 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3D2E]", children: "Run" }), _jsx("span", { "aria-hidden": "true", className: "text-[#DCE3D3]", children: "/" }), _jsxs("button", { type: "button", onClick: () => onReplayInChat(tc.prompt), "aria-label": `Replay prompt ${tc.id} in chat`, className: "inline-flex min-h-[44px] sm:min-h-0 items-center gap-0.5 rounded px-2 py-1 sm:p-0 text-[#5C463B] hover:text-[#1E3D2E] hover:underline cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3D2E]", children: ["Chat", _jsx(ArrowUpRight, { className: "h-3 w-3", "aria-hidden": "true" })] })] }) })] }, tc.id));
                                        }) })] }) }) }), inspectedResult && (_jsxs("aside", { "aria-label": `Result details for ${inspectedResult.testCase.id}`, className: "min-w-0 bg-white border border-[#DCE3D3] rounded-3xl p-5 sm:p-6 tcd-shadow-soft", children: [_jsxs("div", { className: "flex items-start justify-between gap-2 border-b border-[#E8EDE0] pb-3 mb-4", children: [_jsxs("div", { className: "min-w-0", children: [_jsxs("div", { className: "font-mono text-xs text-[#5C463B]", children: [inspectedResult.testCase.id, " \u00B7 ", inspectedResult.testCase.category] }), _jsx("h2", { className: "mt-0.5 font-display text-base font-normal text-[#1E3D2E] break-words", children: inspectedResult.testCase.prompt })] }), _jsx("button", { type: "button", onClick: () => setSelectedResultId(null), className: "inline-flex min-h-[44px] sm:min-h-0 items-center rounded px-2 py-1 sm:px-1.5 sm:py-0.5 text-xs font-medium text-[#5C463B] hover:text-[#1E3D2E] cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3D2E]", children: "Close" })] }), _jsxs("div", { className: "mb-4 rounded-2xl border border-[#8FCAB9]/65 bg-[#F4FAF8] p-3.5 text-xs text-[#4F2C1D] leading-relaxed", children: [_jsx("div", { className: "font-semibold text-[#1E3D2E] mb-1", children: "Returned Response" }), inspectedResult.answer] }), _jsx(MatchInspector, { trace: inspectedResult.trace })] }))] })] }));
};
