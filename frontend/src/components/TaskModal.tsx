"use client";

import { useState } from "react";
import { TaskType, UserType } from "./TaskCard";
import { updateTask, addComment } from "@/lib/api";
import { Badge } from "./ui/Badge";
import { Avatar } from "./ui/Avatar";

interface TaskModalProps {
    task: TaskType | null;
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    users: UserType[];
    currentUser: UserType | null;
}

export function TaskModal({ task, isOpen, onClose, onSuccess, users, currentUser }: TaskModalProps) {
    const [commentText, setCommentText] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    if (!isOpen || !task) return null;

    const assignee = users.find(u => u.id === task.assigneeId);

    const handleStatusChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
        try {
            await updateTask(task.id, { status: e.target.value });
            onSuccess();
        } catch (err) {
            alert("Failed to update status");
        }
    };

    const handleAssigneeChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
        try {
            await updateTask(task.id, { assigneeId: e.target.value || undefined });
            onSuccess();
        } catch (err) {
            alert("Failed to update assignee");
        }
    };

    const handleCommentSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!commentText.trim() || !currentUser) return;

        setIsSubmitting(true);
        try {
            await addComment(task.id, currentUser.id, commentText);
            setCommentText("");
            onSuccess();
        } catch (err) {
            alert("Failed to post comment");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh] border border-slate-200 dark:border-slate-700 animate-in zoom-in-95 duration-200">
                {/* Header */}
                <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-700/50 flex justify-between items-start gap-4">
                    <div>
                        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-2 leading-tight">
                            {task.title}
                        </h2>
                        <div className="flex flex-wrap items-center gap-4 text-sm">
                            <span className="flex items-center gap-1.5 font-medium text-slate-500">
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
                                {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No due date'}
                            </span>
                        </div>
                    </div>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 shrink-0 p-1 bg-slate-100 dark:bg-slate-700 rounded-full transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                    </button>
                </div>

                <div className="flex flex-col md:flex-row flex-1 overflow-hidden">
                    {/* Main Content (Comments) */}
                    <div className="flex-1 overflow-y-auto p-6 md:border-r border-slate-100 dark:border-slate-700/50 bg-slate-50/50 dark:bg-slate-800/50">
                        <h3 className="font-semibold text-slate-800 dark:text-slate-200 mb-4 flex items-center gap-2">
                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
                            Activity & Comments
                        </h3>

                        <div className="space-y-5 mb-6">
                            {task.comments?.length > 0 ? (
                                task.comments.map(comment => {
                                    const author = users.find(u => u.id === comment.userId);
                                    return (
                                        <div key={comment.id} className="flex gap-3">
                                            <Avatar src={author?.avatar} alt={author?.name || 'User'} size="md" />
                                            <div className="flex-1">
                                                <div className="flex items-baseline gap-2 mb-1">
                                                    <span className="font-semibold text-sm text-slate-800 dark:text-slate-200">{author?.name || 'Unknown User'}</span>
                                                    <span className="text-xs text-slate-400">{new Date(comment.createdAt).toLocaleString()}</span>
                                                </div>
                                                <div className="bg-white dark:bg-slate-700 p-3 rounded-xl rounded-tl-none shadow-sm border border-slate-100 dark:border-slate-600 text-sm text-slate-700 dark:text-slate-200 inline-block">
                                                    {comment.text}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })
                            ) : (
                                <p className="text-sm text-slate-400 italic text-center py-4">No comments yet.</p>
                            )}
                        </div>

                        {/* Comment Form */}
                        <form onSubmit={handleCommentSubmit} className="mt-auto relative">
                            <textarea
                                value={commentText}
                                onChange={e => setCommentText(e.target.value)}
                                placeholder={currentUser ? "Add a comment..." : "Select a user profile to comment"}
                                disabled={!currentUser}
                                className="w-full pl-4 pr-12 py-3 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none resize-none text-sm transition-shadow disabled:opacity-60 disabled:cursor-not-allowed"
                                rows={2}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && !e.shiftKey) {
                                        e.preventDefault();
                                        handleCommentSubmit(e);
                                    }
                                }}
                            />
                            <button
                                type="submit"
                                disabled={!commentText.trim() || isSubmitting || !currentUser}
                                className="absolute right-3 bottom-3 p-1.5 bg-brand-600 text-white rounded-lg hover:bg-brand-500 disabled:opacity-50 disabled:bg-slate-400 transition-colors"
                                title="Send comment"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
                            </button>
                        </form>
                    </div>

                    {/* Sidebar (Properties) */}
                    <div className="w-full md:w-64 p-6 bg-slate-50/30 dark:bg-slate-800/30 flex flex-col gap-6">
                        <div>
                            <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2 block">Status</label>
                            <select
                                value={task.status}
                                onChange={handleStatusChange}
                                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 focus:ring-2 focus:ring-brand-500 outline-none appearance-none font-medium"
                            >
                                <option value="to-do">To Do</option>
                                <option value="in-progress">In Progress</option>
                                <option value="done">Done</option>
                            </select>
                        </div>

                        <div>
                            <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2 block">Assignee</label>
                            <div className="relative">
                                <select
                                    value={task.assigneeId || ""}
                                    onChange={handleAssigneeChange}
                                    className="w-full pl-10 pr-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 focus:ring-2 focus:ring-brand-500 outline-none appearance-none font-medium"
                                >
                                    <option value="">Unassigned</option>
                                    {users.map(u => (
                                        <option key={u.id} value={u.id}>{u.name}</option>
                                    ))}
                                </select>
                                <div className="absolute left-2.5 top-1.5 pointer-events-none">
                                    {assignee ? (
                                        <Avatar src={assignee.avatar} alt={assignee.name} size="sm" />
                                    ) : (
                                        <div className="w-6 h-6 rounded-full border border-dashed border-slate-400 flex items-center justify-center bg-slate-100 dark:bg-slate-600">
                                            <span className="text-slate-400 text-[10px]">?</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="mt-auto pt-6 border-t border-slate-200 dark:border-slate-700">
                            <span className="text-xs text-slate-400 block font-medium">Created:</span>
                            <span className="text-sm font-medium text-slate-600 dark:text-slate-300">{new Date(task.createdAt).toLocaleString()}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
