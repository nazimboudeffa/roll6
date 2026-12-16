import mongoose, { Schema, models } from "mongoose";

const profileSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    username: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    website: {
      type: String,
      required: false,
    },
    bio: {
      type: String,
      required: true,
    },
    favoriteGames: {
      type: [String],
      default: [],
    },
    experience: {
      type: String,
      enum: ["Débutant", "Intermédiaire", "Expert"],
      default: "Débutant",
    },
    image: {
      type: String,
    },
    isAdmin: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

const Profile = models?.Profile || mongoose.model("Profile", profileSchema);
export default Profile;
