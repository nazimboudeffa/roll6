import { NextResponse } from 'next/server';
import { connectDB } from "@/lib/config-db";
import Profile from '@/lib/models/Profile';
import { auth } from '@/lib/auth';
import { ObjectId } from 'mongodb';

export async function GET() {
    try {

        const session = await auth();

        // Vérification de la session utilisateur
        if (!session?.user) {
            console.error('Non autorisé : aucun utilisateur dans la session');
            return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
        }

        // Vérification supplémentaire de l'ID utilisateur
        if (!session.user.id) {
            console.error('Interdit : identifiant utilisateur introuvable dans la session');
            return NextResponse.json({ error: 'Identifiant utilisateur introuvable' }, { status: 403 });
        }

        await connectDB();

        // Convert userId to ObjectId
        const userId = new ObjectId(session.user.id);

        // Filtrer explicitement par userId
        const profile = await Profile.findOne({ userId });

        if (!profile) {
            return NextResponse.json({ error: 'Profil introuvable' }, { status: 404 });
        }

        return NextResponse.json({ avatar : profile.image }, { status: 200 });

    } catch (error) {
        console.error('Erreur lors de la récupération du profil :', error);
        return NextResponse.json({ error: 'Erreur interne du serveur' }, { status: 500 });
    }
}