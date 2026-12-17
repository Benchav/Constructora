import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, Search } from "lucide-react";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/hooks/useAuth";
import { getVisibleNavGroups } from "./nav-items";

export const openCommandPalette = () => window.dispatchEvent(new CustomEvent("erp:command"));

export const CommandPalette = () => {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.key === "k" || event.key === "K") && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setOpen((value) => !value);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("erp:command", onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("erp:command", onOpen);
    };
  }, []);

  if (!user) return null;

  const groups = getVisibleNavGroups(user.rol);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="top-[14%] translate-y-0 gap-0 overflow-hidden p-0 max-sm:top-auto max-sm:translate-y-0 max-sm:rounded-b-none max-sm:rounded-t-2xl max-sm:p-0 sm:top-[14%] sm:max-w-[580px]">
        <DialogTitle className="sr-only">Buscar o ir a</DialogTitle>
        <Command>
          <div className="flex items-center gap-2 border-b border-border px-3 pr-10">
            <Search className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <CommandInput
              placeholder="Buscar módulos o acciones…"
              className="flex h-11 w-full border-0 bg-transparent py-3 text-[13px] outline-none placeholder:text-muted-foreground/60 focus:ring-0"
            />
          </div>
          <CommandList className="thin-scroll max-h-[340px] overflow-y-auto p-1.5">
            <CommandEmpty className="py-8 text-center text-[13px] text-muted-foreground">Sin resultados.</CommandEmpty>
            {groups.map((group) => (
              <CommandGroup
                key={group.title}
                heading={group.title}
                className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.08em] [&_[cmdk-group-heading]]:text-muted-foreground/80"
              >
                {group.items.map((item) => (
                  <CommandItem
                    key={item.path}
                    value={`${item.label} ${group.title}`}
                    onSelect={() => {
                      setOpen(false);
                      navigate(item.path);
                    }}
                    className="cursor-pointer gap-2.5 rounded-lg px-2 py-2 text-[13px] data-[selected=true]:bg-muted data-[selected=true]:font-medium [&[data-selected=true]_svg]:text-cobalt"
                  >
                    <item.icon className="h-4 w-4 text-muted-foreground" />
                    <span>{item.label}</span>
                  </CommandItem>
                ))}
              </CommandGroup>
            ))}
            <CommandSeparator className="my-1" />
            <CommandGroup heading="Cuenta">
              <CommandItem
                value="cerrar sesion salir logout"
                onSelect={() => {
                  setOpen(false);
                  logout();
                }}
                className="cursor-pointer gap-2.5 rounded-lg px-2 py-2 text-[13px] data-[selected=true]:bg-muted [&[data-selected=true]_svg]:text-cobalt"
              >
                <LogOut className="h-4 w-4 text-muted-foreground" />
                Cerrar sesión
              </CommandItem>
            </CommandGroup>
          </CommandList>
          <div className="flex items-center justify-between border-t border-border px-3 py-2.5 text-[11px] text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <kbd className="kbd">↑</kbd>
              <kbd className="kbd">↓</kbd>
              <span>navegar</span>
              <kbd className="kbd ml-1.5">↵</kbd>
              <span>abrir</span>
            </span>
            <kbd className="kbd">esc</kbd>
          </div>
        </Command>
      </DialogContent>
    </Dialog>
  );
};