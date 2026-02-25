export function Badge({ children, variant = "default" }: { children: React.ReactNode, variant?: "default" | "todo" | "inprogress" | "done" }) {
    const baseClasses = "px-2.5 py-0.5 rounded-full text-xs font-semibold tracking-wide transition-colors";

    const variants = {
        default: "bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-slate-100",
        todo: "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300",
        inprogress: "bg-brand-100 text-brand-800 dark:bg-brand-500/20 dark:text-brand-300",
        done: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300",
    };

    return (
        <span className={`${baseClasses} ${variants[variant]}`}>
            {children}
        </span>
    );
}
