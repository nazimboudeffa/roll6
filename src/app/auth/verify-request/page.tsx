export default function VerifyRequest() {
  return (
    <main className="page-shell flex min-h-[60vh] items-center justify-center">
      <section className="page-card w-full max-w-lg space-y-3">
        <h1 className="page-title">Vérifiez votre boîte mail</h1>
        <p className="page-description">
          Un message vous a été envoyé avec le lien de connexion.
        </p>
        <p className="font-semibold text-blue-600 dark:text-blue-400">
          Pensez à vérifier votre{" "}
          <span className="underline">dossier spam</span> si vous ne voyez pas
          l&apos;e-mail dans votre boîte de réception !
        </p>
      </section>
    </main>
  );
}
