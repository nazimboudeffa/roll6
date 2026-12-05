export default function VerifyRequest() {
  return (
    <div className="flex flex-col justify-center items-center h-screen text-center">
      <h1 className="text-xl mb-2">Vérifiez votre boîte mail</h1>
      <p>Un message vous a été envoyé avec le lien de connexion.</p>
      <p className="font-bold text-blue-600">
        Pensez à vérifier votre{" "}
        <span className="underline">dossier spam</span> si vous ne voyez pas
        l&apos;e-mail dans votre boîte de réception !
      </p>
    </div>
  );
}
