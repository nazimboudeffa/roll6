"use client";

import Link from "next/link";
import { Button } from "./ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getAvatarSource } from "@/lib/avatars";

export default function Navbar() {
  const router = useRouter();
  const { data: session } = useSession();

  const [avatar, setAvatar] = useState<string | null>(getAvatarSource(null));
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);

  useEffect(() => {
    if (session) {
      fetch("/api/dashboard/avatar", {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      })
        .then((response) => {
          if (response.status === 404) {
            setAvatar(getAvatarSource(null));
            return null;
          }
          return response.json();
        })
        .then((data) => {
          if (!data) return;
          setAvatar(data.avatar);
        })
        .catch((error) => {
          console.error("Error fetching avatar:", error);
        });

      fetch("/api/admin/me", { cache: "no-store" })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.authorized) setIsAdmin(true);
          if (data?.isSuperAdmin) setIsSuperAdmin(true);
        })
        .catch(() => {});
    } else {
      setIsAdmin(false);
      setIsSuperAdmin(false);
    }
  }, [session]);

  const publicNavLinks = [
    { href: "/about", label: "À propos" },
  ];

  const authenticatedNavLinks = [
    { href: "/tables", label: "Tables" },
    { href: "/u", label: "Communauté" },
    ...(isAdmin ? [{ href: "/dashboard/admin", label: "Administration" }] : []),
    ...(isSuperAdmin ? [{ href: "/dashboard/admin/users", label: "Rôles admin" }] : []),
  ];

  const renderNavLinks = (
    links: Array<{ href: string; label: string }>,
    onClick?: () => void,
  ) =>
    links.map((link) => (
      <Link
        key={link.href}
        href={link.href}
        className="flex items-center rounded-md px-3 py-2 text-gray-700 transition-colors hover:bg-gray-100 hover:text-black"
        onClick={onClick}
      >
        {link.label}
      </Link>
    ));

  const Brand = (
    <Link href="/">
      <h1 className="flex items-center text-2xl font-bold">
        <span className="text-blue-300">Roll</span>
        <span className="text-blue-600">6</span>
      </h1>
    </Link>
  );

  if (!session) {
    return (
      <header className="bg-white shadow-sm">
        <nav className="m-auto flex max-w-5xl items-center justify-between px-3 py-5">
          {Brand}
          <div className="flex items-center space-x-4">
            <div className="hidden space-x-4 md:flex">
              {renderNavLinks(publicNavLinks)}
            </div>
            <div className="flex space-x-2">
              <Button asChild variant="default" className="px-4 py-2">
                <Link href="/auth/sign-in">Connexion</Link>
              </Button>
            </div>
          </div>
        </nav>
      </header>
    );
  }

  return (
    <header className="bg-white shadow-sm">
      <nav className="m-auto flex max-w-5xl items-center justify-between px-3 py-5">
        {Brand}
        <div className="flex items-center space-x-4">
          <div className="hidden space-x-4 md:flex">
            {renderNavLinks(authenticatedNavLinks)}
          </div>

          <button
            className="flex items-center rounded border border-gray-300 px-2 py-1 text-gray-700 hover:bg-gray-100 md:hidden"
            onClick={() => setMobileMenuOpen((open) => !open)}
            aria-label="Ouvrir le menu"
          >
            <svg
              className="h-6 w-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Avatar className="size-10 cursor-pointer items-center border border-border">
                <AvatarImage src={getAvatarSource(avatar)} alt="@profil" />
                <AvatarFallback>
                  {session?.user?.email
                    ?.split(" ")
                    .map((n) => n[0])
                    .join("")}
                </AvatarFallback>
              </Avatar>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end">
              <DropdownMenuLabel className="flex flex-col">
                <span>Mon compte</span>
                <span className="text-xs font-normal text-muted-foreground">
                  {session?.user?.email}
                </span>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem
                  className="cursor-pointer"
                  onClick={() => router.push("/dashboard")}
                >
                  Tableau de bord
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="cursor-pointer"
                  onClick={() => router.push("/dashboard/profile")}
                >
                  Profil
                </DropdownMenuItem>
                {isAdmin && (
                  <DropdownMenuItem
                    className="cursor-pointer"
                    onClick={() => router.push("/dashboard/admin")}
                  >
                    Administration
                  </DropdownMenuItem>
                )}
                {isSuperAdmin && (
                  <DropdownMenuItem
                    className="cursor-pointer"
                    onClick={() => router.push("/dashboard/admin/users")}
                  >
                    Rôles admin
                  </DropdownMenuItem>
                )}
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="cursor-pointer"
                onClick={() => signOut({ callbackUrl: "/" })}
              >
                Se déconnecter
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </nav>

      {mobileMenuOpen && (
        <div className="border-t border-gray-200 bg-white shadow-sm md:hidden">
          <div className="flex flex-col space-y-2 px-4 py-2">
            {renderNavLinks(authenticatedNavLinks, () =>
              setMobileMenuOpen(false),
            )}
          </div>
        </div>
      )}
    </header>
  );
}
