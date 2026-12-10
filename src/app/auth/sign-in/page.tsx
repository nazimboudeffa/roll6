"use client";
import { UserAuthFormSignIn } from "@/components/user-auth-form-sign-in";
import Link from "next/link";
import { redirect, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";

const authErrorMessages: Record<string, string> = {
  OAuthAccountNotLinked:
    "Cet e-mail est déjà associé à un autre mode de connexion. Connectez-vous d'abord avec votre méthode habituelle (lien e-mail), puis réessayez Google.",
  OAuthCallbackError: "La connexion avec Google a échoué. Réessayez.",
  OAuthSignin: "Impossible de démarrer la connexion avec Google.",
  AccessDenied: "Accès refusé.",
  Configuration:
    "Erreur de configuration côté serveur. Vérifiez les clés Google et NEXTAUTH_URL.",
  Default: "Impossible de vous connecter. Réessayez.",
};

export default function SignIn() {
  const { data: session } = useSession();
  const searchParams = useSearchParams();
  const requestedCallbackUrl = searchParams.get("callbackUrl");
  const callbackUrl =
    requestedCallbackUrl && requestedCallbackUrl.startsWith("/")
      ? requestedCallbackUrl
      : undefined;
  const errorCode = searchParams.get("error");
  const errorMessage = errorCode
    ? (authErrorMessages[errorCode] ?? authErrorMessages.Default)
    : null;

  if (session) {
    redirect(callbackUrl ?? "/dashboard");
  }

  return (
    <div className="flex h-screen w-screen flex-col items-center justify-center">
      <div className="mx-auto flex w-full flex-col justify-center space-y-6">
        <div className="flex flex-col space-y-2 text-center">
          <h1 className="text-2xl font-semibold tracking-tight">
            Connexion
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
        {errorMessage && (
          <p className="mx-auto max-w-[400px] rounded-md border border-red-200 bg-red-50 px-3 py-2 text-center text-sm text-red-700">
            {errorMessage}
          </p>
        )}
        <UserAuthFormSignIn callbackUrl={callbackUrl} />
      </div>
    </div>
  );
}
