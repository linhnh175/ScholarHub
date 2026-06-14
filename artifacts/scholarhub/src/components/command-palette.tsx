import { useEffect, useState, useCallback } from "react";
import { useLocation } from "wouter";
import { useTranslation } from "react-i18next";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { Badge } from "@/components/ui/badge";
import { GraduationCap, Globe, LayoutDashboard, BookOpen, Send, User, Shield } from "lucide-react";
import { useListScholarships, useListCountries, getListCountriesQueryKey } from "@workspace/api-client-react";

interface CommandPaletteProps {
  open: boolean;
  setOpen: (open: boolean) => void;
}

const STATIC_PAGES = [
  { label: "Scholarships", href: "/scholarships", icon: GraduationCap },
  { label: "Destinations", href: "/countries", icon: Globe },
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Resources / Blog", href: "/blog", icon: BookOpen },
  { label: "Submit Opportunity", href: "/submit", icon: Send },
  { label: "My Profile", href: "/profile/user-1", icon: User },
  { label: "Admin Dashboard", href: "/admin", icon: Shield },
];

export function CommandPalette({ open, setOpen }: CommandPaletteProps) {
  const [, navigate] = useLocation();
  const [query, setQuery] = useState("");
  const { t } = useTranslation();

  const { data: scholarshipsData, isFetching: scholarshipsFetching } = useListScholarships(
    { search: query, limit: 6 },
    { query: { enabled: open && query.length > 1, queryKey: ["cmd-scholarships", query] } }
  );

  const { data: countriesData } = useListCountries({ query: { enabled: open, queryKey: getListCountriesQueryKey() } });

  const scholarships = scholarshipsData?.data ?? [];
  const countries = (Array.isArray(countriesData) ? countriesData : []).filter((c) =>
    !query || c.name.toLowerCase().includes(query.toLowerCase())
  ).slice(0, 4);

  const filteredPages = STATIC_PAGES.filter((p) =>
    !query || p.label.toLowerCase().includes(query.toLowerCase())
  );

  const go = useCallback((href: string) => {
    navigate(href);
    setOpen(false);
    setQuery("");
  }, [navigate, setOpen]);

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  const showScholarships = scholarships.length > 0;
  const showCountries = query.length > 0 && countries.length > 0;
  const showPages = filteredPages.length > 0;

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput
        placeholder={t("commandPalette.placeholder")}
        value={query}
        onValueChange={setQuery}
      />
      <CommandList>
        {!scholarshipsFetching && query.length > 1 && scholarships.length === 0 && countries.length === 0 && (
          <CommandEmpty>{t("commandPalette.noResults")}</CommandEmpty>
        )}

        {showScholarships && (
          <CommandGroup heading={t("commandPalette.scholarships")}>
            {scholarships.map((s) => (
              <CommandItem
                key={s.id}
                value={`scholarship-${s.id}-${s.title}`}
                onSelect={() => go(`/scholarships/${s.id}`)}
                className="flex items-center gap-3 py-2"
              >
                <GraduationCap className="h-4 w-4 text-primary shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{s.title}</p>
                  <p className="text-xs text-muted-foreground">{s.organization}</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <Badge variant="secondary" className="text-xs py-0 px-1.5">{s.fundingType}</Badge>
                  {s.country?.flagEmoji && (
                    <span className="text-base">{s.country.flagEmoji}</span>
                  )}
                </div>
              </CommandItem>
            ))}
          </CommandGroup>
        )}

        {showScholarships && (showCountries || showPages) && <CommandSeparator />}

        {showCountries && (
          <CommandGroup heading={t("commandPalette.destinations")}>
            {countries.map((c) => (
              <CommandItem
                key={c.id}
                value={`country-${c.id}-${c.name}`}
                onSelect={() => go(`/countries/${c.id}`)}
                className="flex items-center gap-3 py-2"
              >
                <span className="text-xl">{c.flagEmoji}</span>
                <div className="flex-1">
                  <p className="text-sm font-medium">{c.name}</p>
                  <p className="text-xs text-muted-foreground">{c.continent}</p>
                </div>
                <Badge variant="secondary" className="text-xs py-0">
                  {(c as any).scholarshipCount ?? 0} scholarships
                </Badge>
              </CommandItem>
            ))}
          </CommandGroup>
        )}

        {(showCountries || showScholarships) && showPages && <CommandSeparator />}

        {showPages && (
          <CommandGroup heading={t("commandPalette.pages")}>
            {filteredPages.map((page) => (
              <CommandItem
                key={page.href}
                value={`page-${page.href}-${page.label}`}
                onSelect={() => go(page.href)}
                className="flex items-center gap-3 py-2"
              >
                <page.icon className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">{page.label}</span>
              </CommandItem>
            ))}
          </CommandGroup>
        )}
      </CommandList>
    </CommandDialog>
  );
}
