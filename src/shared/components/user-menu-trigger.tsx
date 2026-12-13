import { ChevronDown } from "lucide-react";
import type { AuthUser } from "@/shared/auth/auth-context";
import { getInitials } from "@/shared/lib/initials";

export const userMenuTriggerClass =
  "flex items-center gap-2.5 rounded-full py-1 pr-2 pl-1 transition-colors hover:bg-[#f7f9f8] focus-visible:ring-2 focus-visible:ring-[#187a58] focus-visible:outline-none";

export function UserMenuTriggerContent({ user }: { user: AuthUser }) {
  return (
    <>
      <span className="sr-only">Menú de usuario</span>
      <span className="grid size-8 place-items-center rounded-full bg-[#187a58] text-xs font-semibold text-white ring-2 ring-[#187a58]/20">
        {getInitials(user.displayName)}
      </span>
      <span className="hidden text-left leading-tight sm:block">
        <span className="block max-w-36 truncate text-xs font-semibold text-[#172521]">
          {user.displayName}
        </span>
        <span className="block text-[11px] text-[#5f6c66]">{user.role}</span>
      </span>
      <ChevronDown className="hidden size-3.5 text-[#5f6c66] sm:block" aria-hidden="true" />
    </>
  );
}
