"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import Image from "next/image";
import LoadingButton from "@/components/LoadingButton";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ProfileValues, profileSchema } from "@/lib/validations";
import type Profile from "@/lib/types/profile";
import GamesInput from "@/components/GamesInput";
import { randomImages } from "@/lib/avatars";
import { tableLevels } from "@/lib/table-options";
import { isUsernameReserved } from "@/lib/reserved-usernames";

const defaultProfileValues: ProfileValues = {
  username: "",
  name: "",
  website: "",
  bio: "",
  favoriteGames: [],
  experience: "Débutant",
  image: "",
};

export default function ProfileForm() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [defaultValues, setDefaultValues] = useState<Profile | undefined>();
  const [usernameError, setUsernameError] = useState("");

  const form = useForm<ProfileValues>({
    defaultValues: defaultProfileValues,
    resolver: zodResolver(profileSchema),
  });

  const {
    handleSubmit,
    control,
    setFocus,
    reset,
    formState: { isSubmitting },
  } = form;

  useEffect(() => {
    if (status === "loading") return;
    if (!session) {
      router.replace(
        `/auth/sign-in?callbackUrl=${encodeURIComponent("/dashboard/profile")}`,
      );
      return;
    }

    fetch("/api/dashboard/profile", {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    })
      .then((response) => response.json())
      .then((data) => {
        const profileData: ProfileValues = {
          ...defaultProfileValues,
          ...(data.profile
            ? {
                username: data.profile.username ?? "",
                name: data.profile.name ?? "",
                website: data.profile.website ?? "",
                bio: data.profile.bio ?? "",
                favoriteGames: data.profile.favoriteGames ?? [],
                experience: data.profile.experience ?? "Débutant",
                image: data.profile.image ?? "",
              }
            : {}),
        };

        setDefaultValues(data.profile ?? undefined);
        reset(profileData);
      });
  }, [session, status, reset, router]);

  if (status === "loading") return null;
  if (!session) return null;

  const checkUsernameAvailability = async (
    username: string,
    userId: string | undefined,
  ) => {
    if (isUsernameReserved(username)) {
      return false;
    }

    const response = await fetch("/api/dashboard/check-username", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ username, userId }),
    });
    const data = await response.json();
    return data.isAvailable;
  };

  async function onSubmit(values: ProfileValues) {
    if (isUsernameReserved(values.username)) {
      setUsernameError("Ce pseudo est réservé et ne peut pas être utilisé");
      return;
    }

    const isAvailable = await checkUsernameAvailability(
      values.username,
      session?.user?.id,
    );

    if (!isAvailable) {
      setUsernameError("Ce pseudo est déjà utilisé");
      return;
    }

    setUsernameError("");

    try {
      const response = await fetch("/api/dashboard/profile", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...values,
          userId: session?.user?.id,
        }),
      });

      if (!response.ok) {
        throw new Error("Impossible d'enregistrer le profil");
      }

      toast.success("Profil mis à jour !");
    } catch (error) {
      console.error("Error saving profile:", error);
      toast.error("Impossible de sauvegarder le profil");
    }
  }

  return (
    <main className="m-auto my-10 max-w-4xl space-y-10 px-3">
      <div className="space-y-3 text-center">
        <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl">
          Mon profil
        </h1>
        <p className="text-muted-foreground">
          Présentez-vous et indiquez vos jeux préférés pour que les autres
          joueurs puissent vous découvrir.
        </p>
      </div>
      <div className="rounded-lg border p-4 md:p-6">
        <Form {...form}>
          <form
            className="space-y-4"
            noValidate
            onSubmit={handleSubmit(onSubmit)}
          >
            <FormField
              control={control}
              name="username"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Pseudo</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      value={field.value ?? ""}
                      onChange={(event) => {
                        const value = event.target.value.replace(
                          /[^a-zA-Z0-9]/g,
                          "",
                        );
                        field.onChange(value);
                      }}
                    />
                  </FormControl>
                  {usernameError && <FormMessage>{usernameError}</FormMessage>}
                </FormItem>
              )}
            />

            <FormField
              control={control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nom affiché</FormLabel>
                  <FormControl>
                    <Input {...field} value={field.value ?? ""} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={control}
              name="favoriteGames"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Jeux préférés (3 max)</FormLabel>
                  <FormControl>
                    <GamesInput
                      onGamesSelected={field.onChange}
                      ref={field.ref}
                      knownGames={defaultValues?.favoriteGames ?? []}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={control}
              name="experience"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Expérience de joueur</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Choisir un niveau" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {tableLevels
                        .filter((level) => level !== "Tous niveaux")
                        .map((level) => (
                          <SelectItem key={level} value={level}>
                            {level}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={control}
              name="website"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Site web ou réseau (optionnel)</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      value={field.value ?? ""}
                      type="url"
                      placeholder="https://exemple.com"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={control}
              name="bio"
              render={({ field }) => (
                <FormItem>
                  <Label onClick={() => setFocus("bio")}>Bio</Label>
                  <FormControl>
                    <Textarea
                      placeholder="Parlez-nous de votre style de jeu, de vos tables, de vos personnages..."
                      className="resize-none"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={control}
              name="image"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Avatar</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={(event: string) => {
                        field.onChange(event);
                      }}
                      defaultValue={field.value}
                      value={field.value}
                      className="flex flex-row flex-wrap gap-2 max-xl:justify-center"
                    >
                      {randomImages.map((image) => (
                        <FormItem key={image.name.src}>
                          <FormLabel className="cursor-pointer [&:has([data-state=checked])>img]:border-primary [&:has([data-state=checked])>img]:border-1 [&:has([data-state=checked])>img]:p-px">
                            <FormControl>
                              <RadioGroupItem
                                value={image.source}
                                className="sr-only"
                              />
                            </FormControl>

                            <Image
                              key={image.name.src}
                              src={image.name}
                              alt="avatar"
                              className="h-12 w-12 rounded-full border transition-transform hover:border-primary hover:p-px"
                            />
                          </FormLabel>
                        </FormItem>
                      ))}
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <LoadingButton type="submit" loading={isSubmitting}>
              Enregistrer
            </LoadingButton>
          </form>
        </Form>
      </div>
    </main>
  );
}
