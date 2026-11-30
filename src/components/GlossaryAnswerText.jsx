import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { BookOpen, X } from 'lucide-react';
import { GLOSSARY_TERMS } from '../data/faqs.js';
function escapeRegExp(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
function segmentFaqText(text) {
    const sorted = [...GLOSSARY_TERMS].sort((a, b) => b.term.length - a.term.length);
    const pattern = new RegExp(`\\b(${sorted.map((item) => escapeRegExp(item.term)).join('|')})\\b`, 'gi');
    const termLookup = new Map();
    for (const item of sorted) {
        termLookup.set(item.term.toLowerCase(), item);
    }
    const seenTerms = new Set();
    const segments = [];
    const foundTerms = [];
    let lastIndex = 0;
    for (const match of text.matchAll(pattern)) {
        const matchedWord = match[0];
        const index = match.index ?? 0;
        const key = matchedWord.toLowerCase();
        const entry = termLookup.get(key);
        if (!entry || seenTerms.has(key)) {
            continue;
        }
        if (index > lastIndex) {
            segments.push({ text: text.slice(lastIndex, index) });
        }
        seenTerms.add(key);
        foundTerms.push(entry);
        segments.push({ text: matchedWord, glossary: entry });
        lastIndex = index + matchedWord.length;
    }
    if (lastIndex < text.length) {
        segments.push({ text: text.slice(lastIndex) });
    }
    return {
        segments: segments.length > 0 ? segments : [{ text }],
        foundTerms,
    };
}
function isCoarseOrNarrowViewport() {
    if (typeof window === 'undefined')
        return false;
    return (window.innerWidth < 640 ||
        window.matchMedia?.('(pointer: coarse)')?.matches === true);
}
const GlossaryTermSpan = ({ displayWord, entry, isSelectedInline, onSelectInline }) => {
    const [isPopoverOpen, setIsPopoverOpen] = useState(false);
    const [coords, setCoords] = useState(null);
    const triggerRef = useRef(null);
    const tooltipRef = useRef(null);
    const closeTimerRef = useRef(null);
    const openedAtRef = useRef(0);
    const tooltipId = useId();
    const clearCloseTimer = () => {
        if (closeTimerRef.current !== null) {
            window.clearTimeout(closeTimerRef.current);
            closeTimerRef.current = null;
        }
    };
    const updatePosition = useCallback(() => {
        const trigger = triggerRef.current;
        if (!trigger)
            return;
        const rect = trigger.getBoundingClientRect();
        const viewportW = window.innerWidth;
        const viewportH = window.innerHeight;
        const margin = 12;
        const maxWidth = Math.min(280, viewportW - margin * 2);
        const estimatedHeight = tooltipRef.current?.offsetHeight ?? 84;
        const spaceAbove = rect.top;
        const placeAbove = spaceAbove >= estimatedHeight + 16 ||
            rect.bottom + estimatedHeight + 16 > viewportH;
        const rawLeft = rect.left + rect.width / 2 - maxWidth / 2;
        const clampedLeft = Math.max(margin, Math.min(rawLeft, viewportW - maxWidth - margin));
        const top = placeAbove
            ? Math.max(margin, rect.top - estimatedHeight - 8)
            : Math.min(viewportH - estimatedHeight - margin, rect.bottom + 8);
        setCoords({ top, left: clampedLeft });
    }, []);
    const openPopover = useCallback(() => {
        if (isCoarseOrNarrowViewport())
            return;
        clearCloseTimer();
        setIsPopoverOpen((prev) => {
            if (!prev)
                openedAtRef.current = Date.now();
            return true;
        });
    }, []);
    const scheduleClose = useCallback(() => {
        clearCloseTimer();
        closeTimerRef.current = window.setTimeout(() => {
            setIsPopoverOpen(false);
        }, 100);
    }, []);
    useEffect(() => {
        if (!isPopoverOpen)
            return;
        updatePosition();
        const rafId = window.requestAnimationFrame(updatePosition);
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                setIsPopoverOpen(false);
                triggerRef.current?.focus();
            }
        };
        const handleOutsidePointer = (e) => {
            const target = e.target;
            if (target &&
                !triggerRef.current?.contains(target) &&
                !tooltipRef.current?.contains(target)) {
                setIsPopoverOpen(false);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('resize', updatePosition);
        window.addEventListener('scroll', updatePosition, true);
        document.addEventListener('mousedown', handleOutsidePointer);
        document.addEventListener('touchstart', handleOutsidePointer, {
            passive: true,
        });
        return () => {
            window.cancelAnimationFrame(rafId);
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('resize', updatePosition);
            window.removeEventListener('scroll', updatePosition, true);
            document.removeEventListener('mousedown', handleOutsidePointer);
            document.removeEventListener('touchstart', handleOutsidePointer);
        };
    }, [isPopoverOpen, updatePosition]);
    useEffect(() => clearCloseTimer, []);
    return (_jsxs(_Fragment, { children: [_jsx("button", { ref: triggerRef, type: "button", "aria-label": `Define term: ${displayWord}`, "aria-describedby": isPopoverOpen ? tooltipId : undefined, "aria-expanded": isPopoverOpen || isSelectedInline, onMouseEnter: openPopover, onMouseLeave: scheduleClose, onFocus: openPopover, onBlur: scheduleClose, onClick: (e) => {
                    e.stopPropagation();
                    if (isCoarseOrNarrowViewport()) {
                        setIsPopoverOpen(false);
                        onSelectInline(isSelectedInline ? null : entry);
                        return;
                    }
                    if (Date.now() - openedAtRef.current < 300) {
                        return;
                    }
                    setIsPopoverOpen((prev) => {
                        if (!prev)
                            openedAtRef.current = Date.now();
                        return !prev;
                    });
                }, className: `inline font-inherit text-inherit underline decoration-dotted underline-offset-4 transition-colors rounded-xs cursor-help focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3D2E] ${isSelectedInline
                    ? 'text-[#993D39] decoration-[#993D39] font-semibold'
                    : 'decoration-[#D66965] hover:text-[#993D39] hover:decoration-[#993D39] focus-visible:text-[#993D39] focus-visible:decoration-[#993D39]'}`, children: displayWord }), isPopoverOpen &&
                typeof document !== 'undefined' &&
                createPortal(_jsxs("div", { ref: tooltipRef, id: tooltipId, role: "tooltip", onMouseEnter: () => clearCloseTimer(), onMouseLeave: scheduleClose, style: {
                        position: 'fixed',
                        top: coords ? `${coords.top}px` : '-9999px',
                        left: coords ? `${coords.left}px` : '-9999px',
                        width: 'min(280px, calc(100vw - 24px))',
                        zIndex: 60,
                    }, className: "rounded-2xl border border-[#DCE3D3] bg-white px-4 py-3 text-left tcd-shadow-soft ring-1 ring-[#1E3D2E]/5", children: [_jsxs("div", { className: "flex items-start justify-between gap-2", children: [_jsx("span", { className: "font-display text-sm font-normal capitalize text-[#1E3D2E]", children: entry.term }), _jsx("button", { type: "button", "aria-label": `Close definition for ${entry.term}`, onClick: () => setIsPopoverOpen(false), className: "rounded-full p-0.5 text-[#5C463B] hover:bg-[#F7F9F4] hover:text-[#1E3D2E] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1E3D2E]", children: _jsx(X, { className: "h-3.5 w-3.5", "aria-hidden": "true" }) })] }), _jsx("p", { className: "mt-1 text-xs leading-relaxed text-[#4F2C1D]", children: entry.definition })] }), document.body)] }));
};
export const GlossaryAnswerText = ({ text, }) => {
    const { segments, foundTerms } = useMemo(() => segmentFaqText(text), [text]);
    const [selectedInlineTerm, setSelectedInlineTerm] = useState(null);
    const [showAllTerms, setShowAllTerms] = useState(false);
    const panelId = useId();
    return (_jsxs("div", { children: [_jsx("div", { children: segments.map((seg, idx) => seg.glossary ? (_jsx(GlossaryTermSpan, { displayWord: seg.text, entry: seg.glossary, isSelectedInline: selectedInlineTerm?.term === seg.glossary.term, onSelectInline: (entry) => {
                        setShowAllTerms(false);
                        setSelectedInlineTerm(entry);
                    } }, `${seg.glossary.term}-${idx}`)) : (_jsx(React.Fragment, { children: seg.text }, idx))) }), selectedInlineTerm && (_jsxs("div", { role: "region", "aria-live": "polite", "aria-label": `Definition of ${selectedInlineTerm.term}`, className: "mt-3 rounded-2xl border border-[#DCE3D3] bg-white p-3.5 text-xs text-[#4F2C1D]", children: [_jsxs("div", { className: "flex items-center justify-between gap-2", children: [_jsx("span", { className: "font-display text-sm font-normal capitalize text-[#1E3D2E]", children: selectedInlineTerm.term }), _jsx("button", { type: "button", onClick: () => setSelectedInlineTerm(null), "aria-label": `Dismiss definition for ${selectedInlineTerm.term}`, className: "inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-full text-[#5C463B] hover:bg-[#F7F9F4] hover:text-[#1E3D2E] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1E3D2E]", children: _jsx(X, { className: "h-4 w-4", "aria-hidden": "true" }) })] }), _jsx("p", { className: "mt-1 leading-relaxed text-[#4F2C1D]", children: selectedInlineTerm.definition })] })), foundTerms.length > 0 && (_jsxs("div", { className: "mt-3 pt-2.5 border-t border-[#8FCAB9]/45", children: [_jsxs("button", { type: "button", "aria-expanded": showAllTerms, "aria-controls": panelId, onClick: () => {
                            setSelectedInlineTerm(null);
                            setShowAllTerms((prev) => !prev);
                        }, className: "inline-flex min-h-[40px] sm:min-h-[28px] items-center gap-1.5 text-xs font-semibold text-[#1E3D2E] hover:text-[#993D39] cursor-pointer rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3D2E]", children: [_jsx(BookOpen, { className: "h-3.5 w-3.5 shrink-0 text-[#993D39]", "aria-hidden": "true" }), _jsx("span", { children: showAllTerms
                                    ? 'Hide term definitions'
                                    : `Key terms in this answer (${foundTerms.length})` })] }), showAllTerms && (_jsx("dl", { id: panelId, className: "mt-2 space-y-2 rounded-2xl border border-[#DCE3D3] bg-white p-3.5 text-xs", children: foundTerms.map((item) => (_jsxs("div", { children: [_jsx("dt", { className: "font-display text-sm font-normal capitalize text-[#1E3D2E]", children: item.term }), _jsx("dd", { className: "mt-0.5 text-[#4F2C1D] leading-relaxed", children: item.definition })] }, item.term))) }))] }))] }));
};
