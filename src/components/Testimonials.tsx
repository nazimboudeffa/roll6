"use client";

const testimonials = [
  {
    quote:
      "J'ai trouvé une table de Donjons & Dragons à dix minutes de chez moi. En deux clics, ma place était réservée. L'interface est simple et efficace !",
    name: "Camille R.",
    role: "Joueuse de jeu de rôle",
  },
  {
    quote:
      "En tant que MJ, pouvoir publier ma table avec le jeu, la date et le nombre de places me fait gagner un temps fou. Les joueurs s'inscrivent directement.",
    name: "Thomas B.",
    role: "Meneur de jeu",
  },
  {
    quote:
      "Notre groupe cherchait des joueurs pour une campagne de jeu de société. On a rempli la table en une soirée grâce à Roll6.",
    name: "Léa M.",
    role: "Organisatrice de soirées jeux",
  },
];

export default function Testimonials() {
  return (
    <section className="bg-muted/50 py-12 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-screen-xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Ils jouent déjà avec Roll6
          </h2>
          <p className="mt-4 text-lg leading-8 text-muted-foreground">
            Découvrez ce que les joueurs et les meneurs de jeu pensent de leur
            expérience.
          </p>
        </div>
        <div className="mx-auto mt-16 grid max-w-lg grid-cols-1 gap-8 lg:max-w-none lg:grid-cols-3">
          {testimonials.map((testimonial) => (
            <div
              key={testimonial.name}
              className="flex flex-col rounded-lg border bg-card p-8 shadow-sm"
            >
              <div className="flex-1">
                <p className="text-lg text-card-foreground">{testimonial.quote}</p>
              </div>
              <div className="mt-6">
                <p className="font-semibold text-foreground">{testimonial.name}</p>
                <p className="text-sm text-muted-foreground">{testimonial.role}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
