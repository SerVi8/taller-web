import { useState } from "react";
import { Check, ChevronsUpDown, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { formatMoney } from "@/lib/utils";
import { useServices } from "../hooks/use-service-queries";
import type { Service } from "../model/service.types";

interface Props {
  value: number | null | undefined;
  onChange: (service: Service | null) => void;
}

export function ServicePicker({ value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const q = useDebouncedValue(search);

  const { data } = useServices({
    page: 1,
    limit: 20,
    status: "active",
    ...(q && { q }),
  });

  const services = data?.data ?? [];
  const selected = services.find((s) => s.id === value);

  return (
    <div className="flex items-center gap-1.5">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger>
          <Button
            type="button"
            variant="outline"
            className="w-full justify-between font-normal"
          >
            <span className="truncate">
              {selected
                ? selected.name
                : value
                  ? `Servicio #${value}`
                  : "Elegir del catálogo (o escribir abajo)..."}
            </span>
            <ChevronsUpDown className="size-4 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
          <Command shouldFilter={false}>
            <CommandInput
              value={search}
              onValueChange={setSearch}
              placeholder="Buscar servicio..."
            />
            <CommandList>
              <CommandEmpty>Sin resultados</CommandEmpty>
              {services.map((s) => (
                <CommandItem
                  key={s.id}
                  value={String(s.id)}
                  onSelect={() => {
                    onChange(s);
                    setOpen(false);
                  }}
                >
                  <Check
                    className={
                      value === s.id ? "size-4 opacity-100" : "size-4 opacity-0"
                    }
                  />
                  <span className="truncate">{s.name}</span>
                  <CommandShortcut>{formatMoney(s.defaultPrice)}</CommandShortcut>
                </CommandItem>
              ))}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      {value && (
        <Button
          type="button"
          size="icon"
          variant="ghost"
          title="Limpiar selección (servicio personalizado)"
          onClick={() => onChange(null)}
        >
          <X className="size-4" />
        </Button>
      )}
    </div>
  );
}
