import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
  className?: string;
  variant?: "default" | "auth";
};

export function GlassShell({ children, className = "", variant = "default" }: Props) {
  return (
    <div className={`glass-bg ${variant === "auth" ? "glass-bg-auth" : ""} relative min-h-dvh overflow-x-clip ${className}`}>
      <div className="glass-mesh" aria-hidden />
      <div className="glass-grain" aria-hidden />
      <div className="glass-orb glass-orb-a" aria-hidden />
      <div className="glass-orb glass-orb-b" aria-hidden />
      <div className="glass-orb glass-orb-c" aria-hidden />
      <div className="glass-orb glass-orb-d" aria-hidden />
      {variant === "auth" && <div className="auth-ambient" aria-hidden />}
      <div className="relative z-10">{children}</div>
    </div>
  );
}
