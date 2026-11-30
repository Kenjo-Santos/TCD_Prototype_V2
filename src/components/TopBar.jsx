import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
const NAV_ITEMS = [
    { id: 'assistant', label: 'Assistant' },
    { id: 'test-suite', label: 'Test Suite' },
    { id: 'knowledge-base', label: 'Knowledge Base' },
    { id: 'thresholds', label: 'Thresholds' },
];
export const TopBar = ({ activeTab, onSelectTab, onRunFullSuite, isRunningSuite, }) => {
    return (_jsx("header", { className: "sticky top-0 z-40 w-full border-b border-white/10 bg-[#1C2B23] text-[#F7F9F4]", children: _jsxs("div", { className: "mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-x-6 gap-y-2.5 px-4 py-3 sm:px-6 md:flex-nowrap md:gap-8 md:py-3.5", children: [_jsxs("button", { type: "button", onClick: () => onSelectTab('assistant'), className: "min-h-[44px] md:min-h-0 flex flex-col items-start justify-center px-1.5 py-1 text-left cursor-pointer rounded-md transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8FCAB9]", children: [_jsx("span", { className: "font-display text-xl sm:text-[22px] font-normal leading-tight tracking-tight text-[#F7F9F4] whitespace-nowrap", children: "The Clean Divorce" }), _jsx("span", { className: "hidden sm:block text-[10px] font-medium uppercase tracking-[0.2em] text-[#C6D5CD]", children: "Mediation \u00B7 FAQ Assistant" })] }), _jsx("nav", { "aria-label": "Primary navigation", className: "order-3 flex w-full flex-wrap items-center gap-x-5 gap-y-1 border-t border-white/10 pt-2 md:order-2 md:w-auto md:flex-nowrap md:border-t-0 md:pt-0 md:gap-7", children: NAV_ITEMS.map((item) => {
                        const isActive = activeTab === item.id;
                        return (_jsxs("button", { type: "button", "aria-current": isActive ? 'page' : undefined, onClick: () => onSelectTab(item.id), className: `relative min-h-[44px] md:min-h-0 px-1 py-2 md:py-1.5 text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8FCAB9] ${isActive
                                ? 'text-white font-semibold'
                                : 'text-[#CEDAD3] font-normal hover:text-white'}`, children: [item.label, isActive && (_jsx("span", { "aria-hidden": "true", className: "absolute inset-x-0 bottom-0 md:-bottom-[15px] h-[2.5px] rounded-full bg-[#E8927C]" }))] }, item.id));
                    }) }), _jsx("div", { className: "order-2 flex items-center shrink-0 md:order-3", children: _jsx("button", { type: "button", onClick: onRunFullSuite, disabled: isRunningSuite, "aria-label": "Run full test suite", className: "min-h-[44px] md:min-h-[38px] rounded-full bg-[#8FCAB9] px-5 py-2 text-xs font-semibold text-[#1C2B23] transition-colors hover:bg-[#A4D5C7] disabled:opacity-60 disabled:cursor-wait whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B7DB57]", children: isRunningSuite ? 'Running Suite...' : 'Run Test Suite' }) })] }) }));
};
