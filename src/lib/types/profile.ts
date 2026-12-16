interface Profile {
  _id?: string;
  userId: string;
  username: string;
  name: string;
  bio: string;
  website?: string;
  favoriteGames: string[];
  experience: "Débutant" | "Intermédiaire" | "Expert";
  image?: string;
  isAdmin?: boolean;
}

export default Profile;
