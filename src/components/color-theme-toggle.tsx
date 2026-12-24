import { Check, Palette } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTheme } from "@/components/theme-provider";

const colorThemes = [
  { id: "default", label: "Default", swatch: "bg-palette-default" },
  { id: "lab", label: "Lab", swatch: "bg-palette-lab" },
] as const;

export function ColorThemeToggle() {
  const { colorTheme, setColorTheme } = useTheme();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="outline"
            size="icon"
            className="rounded-full"
            aria-label="Pilih tema warna"
            title="Pilih tema warna"
          />
        }
      >
        <Palette aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Warna tema</DropdownMenuLabel>
          {colorThemes.map((option) => (
            <DropdownMenuItem
              key={option.id}
              onClick={() => setColorTheme(option.id)}
              aria-current={colorTheme === option.id ? "true" : undefined}
            >
              <span className={`size-3 rounded-full ${option.swatch}`} />
              {option.label}
              {colorTheme === option.id && (
                <Check className="ml-auto" aria-hidden="true" />
              )}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
