import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useMemo, useState } from 'react';
import { Plus, RotateCcw, Search } from 'lucide-react';
export const KnowledgeBaseView = ({ faqs, onUpdateFaqs, onResetFaqs, }) => {
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [editingId, setEditingId] = useState(null);
    const [draftQuestion, setDraftQuestion] = useState('');
    const [draftAnswer, setDraftAnswer] = useState('');
    const [showAddForm, setShowAddForm] = useState(false);
    const [newQuestion, setNewQuestion] = useState('');
    const [newAnswer, setNewAnswer] = useState('');
    const [newStatus, setNewStatus] = useState('approved');
    const filteredFaqs = useMemo(() => {
        const q = search.trim().toLowerCase();
        return faqs.filter((item) => {
            if (statusFilter !== 'all' && item.status !== statusFilter)
                return false;
            if (!q)
                return true;
            return (item.id.toLowerCase().includes(q) ||
                item.question.toLowerCase().includes(q) ||
                item.answer.toLowerCase().includes(q));
        });
    }, [faqs, search, statusFilter]);
    const approvedCount = faqs.filter((f) => f.status === 'approved').length;
    const toggleStatus = (id) => {
        onUpdateFaqs(faqs.map((item) => item.id === id
            ? {
                ...item,
                status: item.status === 'approved' ? 'draft' : 'approved',
            }
            : item));
    };
    const startEdit = (faq) => {
        setEditingId(faq.id);
        setDraftQuestion(faq.question);
        setDraftAnswer(faq.answer);
    };
    const saveEdit = (id) => {
        if (!draftQuestion.trim() || !draftAnswer.trim())
            return;
        onUpdateFaqs(faqs.map((item) => item.id === id
            ? {
                ...item,
                question: draftQuestion.trim(),
                answer: draftAnswer.trim(),
            }
            : item));
        setEditingId(null);
    };
    const handleAddFaq = (e) => {
        e.preventDefault();
        if (!newQuestion.trim() || !newAnswer.trim())
            return;
        const nextNum = faqs.length + 1;
        const id = `FAQ${String(nextNum).padStart(3, '0')}`;
        onUpdateFaqs([
            ...faqs,
            {
                id,
                question: newQuestion.trim(),
                answer: newAnswer.trim(),
                status: newStatus,
            },
        ]);
        setNewQuestion('');
        setNewAnswer('');
        setShowAddForm(false);
    };
    return (_jsxs("div", { className: "mx-auto max-w-[1280px] px-4 py-5 sm:px-6 sm:py-8 space-y-6", children: [_jsxs("div", { className: "flex flex-wrap items-end justify-between gap-4", children: [_jsxs("div", { children: [_jsxs("h1", { className: "font-display text-2xl sm:text-3xl font-normal tracking-tight text-[#1E3D2E]", children: ["Approved FAQ ", _jsx("span", { className: "italic text-[#4F2C1D]", children: "Knowledge Base" })] }), _jsxs("p", { className: "mt-1 text-sm text-[#5C463B]", children: ["Only entries marked", ' ', _jsx("strong", { className: "font-semibold text-[#1E3D2E]", children: "approved" }), ' ', "are indexed by the embedding model and eligible to be returned to users. Currently ", approvedCount, " of ", faqs.length, " entries approved."] })] }), _jsxs("div", { className: "flex flex-wrap items-center gap-2.5", children: [_jsxs("button", { type: "button", "aria-expanded": showAddForm, onClick: () => setShowAddForm((prev) => !prev), className: "inline-flex min-h-[44px] sm:min-h-[38px] items-center gap-1.5 rounded-full bg-[#8FCAB9] px-5 py-2 text-xs font-semibold text-[#1C2B23] hover:bg-[#A4D5C7] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3D2E]", children: [_jsx(Plus, { className: "h-3.5 w-3.5", "aria-hidden": "true" }), "Add FAQ Entry"] }), _jsxs("button", { type: "button", onClick: onResetFaqs, className: "inline-flex min-h-[44px] sm:min-h-[38px] items-center gap-1.5 rounded-full border border-[#DCE3D3] bg-white px-5 py-2 text-xs font-semibold text-[#4F2C1D] hover:bg-[#F4FAF8] hover:border-[#8FCAB9] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3D2E]", children: [_jsx(RotateCcw, { className: "h-3.5 w-3.5 text-[#5C463B]", "aria-hidden": "true" }), "Restore Default 8"] })] })] }), showAddForm && (_jsxs("form", { onSubmit: handleAddFaq, className: "bg-white border border-[#DCE3D3] rounded-3xl p-5 sm:p-6 space-y-4 tcd-shadow-soft", children: [_jsxs("div", { className: "flex items-center justify-between gap-2", children: [_jsx("h2", { className: "font-display text-lg font-normal text-[#1E3D2E]", children: "Add New FAQ Entry" }), _jsx("button", { type: "button", onClick: () => setShowAddForm(false), className: "inline-flex min-h-[44px] sm:min-h-0 items-center rounded px-2 py-1 sm:p-0 text-xs font-medium text-[#5C463B] hover:text-[#1E3D2E] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3D2E]", children: "Cancel" })] }), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_190px] gap-4", children: [_jsxs("div", { children: [_jsx("label", { htmlFor: "kb-new-question", className: "block text-xs font-semibold text-[#1E3D2E] mb-1", children: "Question" }), _jsx("input", { id: "kb-new-question", type: "text", required: true, value: newQuestion, onChange: (e) => setNewQuestion(e.target.value), placeholder: "e.g. How do we prepare for the first mediation session?", className: "min-h-[44px] sm:min-h-[38px] w-full rounded-xl border border-[#D4DCCB] px-3.5 py-2 text-base sm:text-sm text-[#4F2C1D] placeholder:text-[#5C463B]/75 focus:border-[#8FCAB9] focus:outline-none focus:ring-2 focus:ring-[#8FCAB9]/35" })] }), _jsxs("div", { children: [_jsx("label", { htmlFor: "kb-new-status", className: "block text-xs font-semibold text-[#1E3D2E] mb-1", children: "Approval Status" }), _jsxs("select", { id: "kb-new-status", value: newStatus, onChange: (e) => setNewStatus(e.target.value), className: "min-h-[44px] sm:min-h-[38px] w-full rounded-xl border border-[#D4DCCB] bg-white px-3 py-2 text-base sm:text-sm text-[#4F2C1D] focus:border-[#8FCAB9] focus:outline-none focus:ring-2 focus:ring-[#8FCAB9]/35", children: [_jsx("option", { value: "approved", children: "Approved" }), _jsx("option", { value: "draft", children: "Draft (Excluded)" })] })] })] }), _jsxs("div", { children: [_jsx("label", { htmlFor: "kb-new-answer", className: "block text-xs font-semibold text-[#1E3D2E] mb-1", children: "Approved Answer" }), _jsx("textarea", { id: "kb-new-answer", required: true, rows: 3, value: newAnswer, onChange: (e) => setNewAnswer(e.target.value), placeholder: "Enter the exact verbatim answer to return when matched...", className: "w-full rounded-xl border border-[#D4DCCB] px-3.5 py-2 text-base sm:text-sm text-[#4F2C1D] placeholder:text-[#5C463B]/75 focus:border-[#8FCAB9] focus:outline-none focus:ring-2 focus:ring-[#8FCAB9]/35" })] }), _jsx("div", { className: "flex justify-end", children: _jsx("button", { type: "submit", className: "inline-flex min-h-[44px] sm:min-h-[38px] items-center rounded-full bg-[#4F2C1D] px-5 py-2 text-xs font-semibold text-white hover:bg-[#3A2015] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3D2E]", children: "Save FAQ Entry" }) })] })), _jsxs("div", { className: "flex flex-wrap items-center justify-between gap-4", children: [_jsxs("div", { className: "relative w-full sm:w-80", children: [_jsx("label", { htmlFor: "kb-search", className: "sr-only", children: "Search FAQs by ID, question, or answer" }), _jsx(Search, { className: "pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5C463B]", "aria-hidden": "true" }), _jsx("input", { id: "kb-search", type: "text", value: search, onChange: (e) => setSearch(e.target.value), placeholder: "Search ID, question, or answer...", className: "min-h-[44px] sm:min-h-[38px] w-full rounded-full border border-[#DCE3D3] bg-white pl-10 pr-4 py-2 text-base sm:text-xs text-[#4F2C1D] placeholder:text-[#5C463B]/75 focus:border-[#8FCAB9] focus:outline-none focus:ring-2 focus:ring-[#8FCAB9]/35" })] }), _jsx("div", { role: "group", "aria-label": "Filter FAQs by approval status", className: "flex items-center gap-1 rounded-full border border-[#DCE3D3] bg-white p-1 tcd-shadow-soft", children: ['all', 'approved', 'draft'].map((st) => (_jsx("button", { type: "button", "aria-pressed": statusFilter === st, onClick: () => setStatusFilter(st), className: `min-h-[44px] sm:min-h-[34px] rounded-full px-3.5 py-1.5 text-xs capitalize transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3D2E] ${statusFilter === st
                                ? 'bg-[#DDF0BD] text-[#1E3D2E] font-semibold'
                                : 'text-[#5C463B] font-medium hover:text-[#1E3D2E]'}`, children: st }, st))) })] }), _jsx("div", { className: "bg-white border border-[#DCE3D3] rounded-3xl divide-y divide-[#E8EDE0] tcd-shadow-soft", children: filteredFaqs.length === 0 ? (_jsx("div", { className: "p-8 text-center text-sm text-[#5C463B]", children: "No FAQ entries match your filter." })) : (filteredFaqs.map((faq) => {
                    const isEditing = editingId === faq.id;
                    return (_jsx("div", { className: "p-5 sm:p-6", children: isEditing ? (_jsxs("div", { className: "space-y-3", children: [_jsxs("div", { className: "flex flex-wrap items-center justify-between gap-2", children: [_jsxs("span", { className: "font-mono text-xs font-semibold text-[#1E3D2E]", children: ["Editing ", faq.id] }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("button", { type: "button", onClick: () => setEditingId(null), className: "inline-flex min-h-[44px] sm:min-h-[34px] items-center rounded-full px-3 py-1.5 text-xs font-medium text-[#5C463B] hover:text-[#1E3D2E] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3D2E]", children: "Cancel" }), _jsx("button", { type: "button", onClick: () => saveEdit(faq.id), className: "inline-flex min-h-[44px] sm:min-h-[34px] items-center rounded-full bg-[#4F2C1D] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#3A2015] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3D2E]", children: "Save Changes" })] })] }), _jsxs("div", { children: [_jsxs("label", { htmlFor: `edit-question-${faq.id}`, className: "block text-xs font-semibold text-[#1E3D2E] mb-1", children: ["Question for ", faq.id] }), _jsx("input", { id: `edit-question-${faq.id}`, type: "text", value: draftQuestion, onChange: (e) => setDraftQuestion(e.target.value), className: "min-h-[44px] sm:min-h-[38px] w-full rounded-xl border border-[#D4DCCB] px-3.5 py-2 text-base sm:text-sm font-medium text-[#4F2C1D] focus:border-[#8FCAB9] focus:outline-none focus:ring-2 focus:ring-[#8FCAB9]/35" })] }), _jsxs("div", { children: [_jsxs("label", { htmlFor: `edit-answer-${faq.id}`, className: "block text-xs font-semibold text-[#1E3D2E] mb-1", children: ["Answer for ", faq.id] }), _jsx("textarea", { id: `edit-answer-${faq.id}`, rows: 3, value: draftAnswer, onChange: (e) => setDraftAnswer(e.target.value), className: "w-full rounded-xl border border-[#D4DCCB] px-3.5 py-2 text-base sm:text-sm text-[#4F2C1D] focus:border-[#8FCAB9] focus:outline-none focus:ring-2 focus:ring-[#8FCAB9]/35" })] })] })) : (_jsxs("div", { className: "flex flex-col sm:flex-row sm:items-start justify-between gap-4", children: [_jsxs("div", { className: "min-w-0 space-y-1.5 max-w-3xl", children: [_jsxs("div", { className: "flex items-center gap-2 text-xs text-[#5C463B]", children: [_jsx("span", { className: "font-mono font-semibold text-[#1E3D2E]", children: faq.id }), _jsx("span", { "aria-hidden": "true", children: "\u00B7" }), _jsx("span", { className: faq.status === 'approved'
                                                        ? 'text-[#225947] font-semibold'
                                                        : 'text-[#993D39] font-semibold', children: faq.status === 'approved' ? 'Approved' : 'Draft (Excluded)' })] }), _jsx("h2", { className: "font-display text-lg font-normal text-[#1E3D2E] break-words", children: faq.question }), _jsx("p", { className: "text-sm text-[#4F2C1D]/90 leading-relaxed break-words", children: faq.answer })] }), _jsxs("div", { className: "flex items-center gap-3 shrink-0 text-xs", children: [_jsx("button", { type: "button", onClick: () => toggleStatus(faq.id), className: "inline-flex min-h-[44px] sm:min-h-[34px] items-center rounded-full border border-[#DCE3D3] bg-white px-4 py-1.5 font-medium text-[#4F2C1D] hover:bg-[#F4FAF8] hover:border-[#8FCAB9] cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3D2E]", children: faq.status === 'approved' ? 'Set Draft' : 'Approve' }), _jsx("button", { type: "button", onClick: () => startEdit(faq), className: "inline-flex min-h-[44px] sm:min-h-[34px] items-center rounded px-2 py-1 text-[#993D39] font-semibold hover:text-[#4F2C1D] hover:underline cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3D2E]", children: "Edit" })] })] })) }, faq.id));
                })) })] }));
};
