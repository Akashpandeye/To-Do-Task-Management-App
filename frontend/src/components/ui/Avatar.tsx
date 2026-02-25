import Image from 'next/image';

export function Avatar({ src, alt, size = "md" }: { src?: string; alt: string; size?: "sm" | "md" | "lg" }) {
    const sizes = {
        sm: "w-6 h-6 text-xs",
        md: "w-8 h-8 text-sm",
        lg: "w-10 h-10 text-base"
    };

    const initial = alt.charAt(0).toUpperCase();

    return (
        <div className={`${sizes[size]} rounded-full bg-brand-100 dark:bg-brand-900 flex items-center justify-center overflow-hidden border-2 border-white dark:border-slate-800 shadow-sm shrink-0`}>
            {src ? (
                <Image src={src} alt={alt} width={40} height={40} className="w-full h-full object-cover" />
            ) : (
                <span className="font-bold text-brand-700 dark:text-brand-300">{initial}</span>
            )}
        </div>
    );
}
