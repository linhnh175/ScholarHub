import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useTheme } from "next-themes";
import { Moon, Sun, GraduationCap, Menu, Search, Languages } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { CommandPalette } from "@/components/command-palette";
import { useTranslation } from "react-i18next";
import i18n from "@/lib/i18n";

const LANGUAGES = [
  { code: "en", label: "English", flag: "🇺🇸" },
  { code: "vi", label: "Tiếng Việt", flag: "🇻🇳" },
];

export default function Navbar() {
  const [location] = useLocation();
  const { setTheme } = useTheme();
  const { t } = useTranslation();
  const [cmdOpen, setCmdOpen] = useState(false);

  const navLinks = [
    { href: "/scholarships", label: t("nav.scholarships") },
    { href: "/countries", label: t("nav.destinations") },
    { href: "/blog", label: t("nav.resources") },
    { href: "/submit", label: t("nav.submit") },
    { href: "/dashboard", label: t("nav.dashboard") },
  ];

  const currentLang = LANGUAGES.find((l) => l.code === i18n.language) ?? LANGUAGES[0];

  const changeLanguage = (code: string) => {
    i18n.changeLanguage(code);
    localStorage.setItem("scholarhub-lang", code);
  };

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-8">
          <div className="flex items-center gap-6 md:gap-8">
            <Link href="/" className="flex items-center gap-2">
              <GraduationCap className="h-6 w-6 text-primary" />
              <span className="font-serif text-xl font-bold tracking-tight">ScholarHub</span>
            </Link>
            <nav className="hidden md:flex gap-5">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-sm font-medium transition-colors hover:text-primary ${
                    location.startsWith(link.href) ? "text-primary" : "text-muted-foreground"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            {/* Search / Cmd+K */}
            <Button
              variant="outline"
              size="sm"
              className="hidden md:flex items-center gap-2 text-muted-foreground text-sm pr-2 pl-3 h-8 min-w-[160px] justify-between"
              onClick={() => setCmdOpen(true)}
            >
              <span className="flex items-center gap-1.5">
                <Search className="h-3.5 w-3.5" />
                {t("nav.searchPlaceholder").replace(" (⌘K)", "")}
              </span>
              <kbd className="pointer-events-none text-[10px] font-mono bg-muted px-1.5 py-0.5 rounded border">⌘K</kbd>
            </Button>

            <Button variant="ghost" size="icon" className="md:hidden h-9 w-9" onClick={() => setCmdOpen(true)}>
              <Search className="h-4 w-4" />
            </Button>

            {/* Language switcher */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="gap-1.5 h-9 px-2">
                  <Languages className="h-4 w-4" />
                  <span className="text-xs font-medium uppercase hidden sm:inline">{currentLang.code}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {LANGUAGES.map((lang) => (
                  <DropdownMenuItem
                    key={lang.code}
                    onClick={() => changeLanguage(lang.code)}
                    className={i18n.language === lang.code ? "font-semibold text-primary" : ""}
                  >
                    <span className="mr-2">{lang.flag}</span>
                    {lang.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Theme toggle */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-9 w-9">
                  <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                  <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                  <span className="sr-only">Toggle theme</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setTheme("light")}>{t("nav.light")}</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme("dark")}>{t("nav.dark")}</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme("system")}>{t("nav.system")}</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <div className="hidden md:flex items-center gap-2">
              <Link href="/profile/user-1">
                <Button variant="outline" size="sm">{t("nav.profile")}</Button>
              </Link>
              <Link href="/scholarships">
                <Button size="sm">{t("nav.findScholarships")}</Button>
              </Link>
            </div>

            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden">
                  <Menu className="h-5 w-5" />
                  <span className="sr-only">Toggle menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="right">
                <div className="flex flex-col gap-6 mt-6">
                  <Link href="/" className="flex items-center gap-2">
                    <GraduationCap className="h-6 w-6 text-primary" />
                    <span className="font-serif text-xl font-bold">ScholarHub</span>
                  </Link>
                  <nav className="flex flex-col gap-4">
                    {navLinks.map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        className={`text-sm font-medium transition-colors hover:text-primary ${
                          location.startsWith(link.href) ? "text-primary" : "text-muted-foreground"
                        }`}
                      >
                        {link.label}
                      </Link>
                    ))}
                    <Link href="/profile/user-1" className="text-sm font-medium text-muted-foreground hover:text-primary">
                      {t("nav.profile")}
                    </Link>
                    <Link href="/admin" className="text-sm font-medium text-muted-foreground hover:text-primary">
                      {t("nav.admin")}
                    </Link>
                  </nav>
                  <div className="border-t pt-4">
                    <p className="text-xs text-muted-foreground mb-2">Language</p>
                    <div className="flex gap-2">
                      {LANGUAGES.map((lang) => (
                        <Button
                          key={lang.code}
                          variant={i18n.language === lang.code ? "default" : "outline"}
                          size="sm"
                          onClick={() => changeLanguage(lang.code)}
                        >
                          {lang.flag} {lang.label}
                        </Button>
                      ))}
                    </div>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      <CommandPalette open={cmdOpen} setOpen={setCmdOpen} />
    </>
  );
}
