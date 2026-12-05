"use client";
import { UserAuthFormSignIn } from "@/components/user-auth-form-sign-in";
import Link from "next/link";
import { redirect, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";

export default function SignIn() {
  const { data: session } = useSession();
  const searchParams = useSearchParams();
  const requestedCallbackUrl = searchParams.get("callbackUrl");
  const callbackUrl =
    requestedCallbackUrl && requestedCallbackUrl.startsWith("/")
      ? requestedCallbackUrl
      : undefined;

  if (session) {
    redirect(callbackUrl ?? "/dashboard");
  }

  return (
    <div className="flex h-screen w-screen flex-col items-center justify-center">
      <div className="mx-auto flex w-full flex-col justify-center space-y-6">
        <div className="flex flex-col space-y-2 text-center">
          <h1 className="text-2xl font-semibold tracking-tight">
            Connexion par e-mail
          </h1>
          <p className="text-sm text-muted-foreground">
            En vous connectant, vous acceptez nos{" "}
            <Link href="/tos">
              <u>Conditions d&apos;utilisation</u>
            </Link>{" "}
            et notre{" "}
            <Link href="/privacy-policy">
              <u>Politique de confidentialité</u>
            </Link>
            .
          </p>
        </div>
        <UserAuthFormSignIn callbackUrl={callbackUrl} />
      </div>
    </div>
  );
}
