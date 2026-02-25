import { Badge } from "./ui/Badge";
import { Avatar } from "./ui/Avatar";

export interface TaskType {
    id: string;
    title: string;
    dueDate: string | null;
    status: 'to-do' | 'in-progress' | 'done';
    assigneeId: string | null;
    createdAt: string;
    comments: any[];
}

export interface UserType {
    id: string;
    name: string;
    avatar: string;
}

interface TaskCardProps {
    task: TaskType;
    assignee?: UserType;
    onClick: () => void;
}

export function TaskCard({ task, assignee, onClick }: TaskCardProps) {
    const statusMap = {
        'to-do': { label: 'To Do', variant: 'todo' as const },
        'in-progress': { label: 'In Progress', variant: 'inprogress' as const },
        'done': { label: 'Done', variant: 'done' as const },
    };

    const statusConfig = statusMap[task.status] || statusMap['to-do'];

    const formattedDate = task.dueDate
        ? new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
        : 'No due date';

    return (
        <div
            onClick={onClick}
            className="glass-card p-4 rounded-xl cursor-pointer group active:scale-[0.98] transition-transform"
        >
            <div className="flex justify-between items-start mb-3">
                <Badge variant={statusConfig.variant}>{statusConfig.label}</Badge>
                {task.comments?.length > 0 && (
                    <div className="flex items-center text-slate-400 text-xs font-medium gap-1">
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
                        {task.comments.length}
                    </div>
                )}
            </div>

            <h3 className="font-semibold text-slate-800 dark:text-slate-100 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors mb-4 line-clamp-2">
                {task.title}
            </h3>

            <div className="flex justify-between items-end border-t border-slate-100 dark:border-slate-700/50 pt-3 mt-auto">
                <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium">
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
                    {formattedDate}
                </div>

                {assignee ? (
                    <Avatar src={assignee.avatar} alt={assignee.name} size="sm" />
                ) : (
                    <div className="w-6 h-6 rounded-full border-2 border-dashed border-slate-300 dark:border-slate-600 flex items-center justify-center shrink-0" title="Unassigned">
                        <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-400"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                    </div>
                )}
            </div>
        </div>
    );
}
