"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { useState } from "react";
import { Menu, X, ChevronDown, Globe } from "lucide-react";
import type { Session } from "next-auth";
import { cn } from "@/lib/utils";

export default function Navbar({
  lang,
  session,
}: {
  lang: string;
  session: Session | null;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const otherLang = lang === "en" ? "kn" : "en";
  const langLabel = lang === "en" ? "ಕನ್ನಡ" : "English";

  function switchLang() {
    const newPath = pathname.replace(`/${lang}`, `/${otherLang}`);
    router.push(newPath);
  }

  const links =
    lang === "en"
      ? [
          { href: `/${lang}/exams`, label: "Exams" },
          { href: `/${lang}/live`, label: "Live Classes" },
          { href: `/${lang}/dashboard`, label: "Dashboard" },
        ]
      : [
          { href: `/${lang}/exams`, label: "ಪರೀಕ್ಷೆಗಳು" },
          { href: `/${lang}/live`, label: "ನೇರ ತರಗತಿ" },
          { href: `/${lang}/dashboard`, label: "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್" },
        ];

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link
            href={`/${lang}`}
            className="flex items-center gap-2 font-bold text-xl text-orange-600"
          >
            <span className="text-2xl">🎯</span>
            <span>KarnatakaExams</span>
          </Link>

          {/* Desktop links */}
          <div className="hidden md:flex items-center gap-6">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "text-sm font-medium transition-colors hover:text-orange-600",
                  pathname.startsWith(link.href)
                    ? "text-orange-600"
                    : "text-gray-600"
                )}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right side */}
          <div className="hidden md:flex items-center gap-3">
            {/* Language toggle */}
            <button
              onClick={switchLang}
              className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-orange-600 border border-gray-200 rounded-full px-3 py-1.5 transition-colors"
            >
              <Globe className="w-4 h-4" />
              {langLabel}
            </button>

            {session ? (
              <div className="relative">
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-2 hover:bg-gray-100 rounded-full px-2 py-1 transition-colors"
                >
                  {session.user?.image ? (
                    <Image
                      src={session.user.image}
                      alt="Profile"
                      width={32}
                      height={32}
                      className="rounded-full"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 font-semibold text-sm">
                      {session.user?.name?.[0]?.toUpperCase() ?? "U"}
                    </div>
                  )}
                  <ChevronDown className="w-4 h-4 text-gray-500" />
                </button>

                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-100 py-1 z-50">
                    <div className="px-4 py-2 border-b border-gray-100">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {session.user?.name}
                      </p>
                      <p className="text-xs text-gray-500 truncate">
                        {session.user?.email}
                      </p>
                    </div>
                    <Link
                      href={`/${lang}/dashboard`}
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                      onClick={() => setProfileOpen(false)}
                    >
                      {lang === "en" ? "Dashboard" : "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್"}
                    </Link>
                    {session.user?.role === "admin" && (
                      <Link
                        href={`/${lang}/admin`}
                        className="block px-4 py-2 text-sm text-orange-700 hover:bg-orange-50 font-medium"
                        onClick={() => setProfileOpen(false)}
                      >
                        Admin Panel
                      </Link>
                    )}
                    <button
                      onClick={() => signOut({ callbackUrl: `/${lang}` })}
                      className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                    >
                      {lang === "en" ? "Sign Out" : "ಲಾಗ್ ಔಟ್"}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href={`/api/auth/signin?callbackUrl=/${lang}/dashboard`}
                className="bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-orange-700 transition-colors"
              >
                {lang === "en" ? "Login with Google" : "Google ಮೂಲಕ ಲಾಗಿನ್"}
              </Link>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden p-2 rounded-lg hover:bg-gray-100"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-gray-200 bg-white py-3 px-4 space-y-1">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "block py-2 px-3 rounded-lg text-sm font-medium",
                pathname.startsWith(link.href)
                  ? "bg-orange-50 text-orange-600"
                  : "text-gray-700 hover:bg-gray-50"
              )}
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
            </Link>
          ))}
          <button
            onClick={switchLang}
            className="flex items-center gap-2 py-2 px-3 rounded-lg text-sm text-gray-700 hover:bg-gray-50 w-full"
          >
            <Globe className="w-4 h-4" />
            {langLabel}
          </button>
          {!session && (
            <Link
              href={`/api/auth/signin?callbackUrl=/${lang}/dashboard`}
              className="block bg-orange-600 text-white px-3 py-2 rounded-lg text-sm font-medium text-center mt-2"
              onClick={() => setMenuOpen(false)}
            >
              {lang === "en" ? "Login with Google" : "Google ಮೂಲಕ ಲಾಗಿನ್"}
            </Link>
          )}
        </div>
      )}
    </nav>
  );
}
