KASVORA - Correctif fournisseurs gratuits officiels

Ce correctif conserve TMDB pour le catalogue et remplace les lecteurs tiers de films et séries par une fenêtre de choix de plateformes gratuites officielles : Plex, Pluto TV, ARTE, TV5MONDEplus et YouTube (chaînes officielles).

IMPORTANT : ces plateformes n'offrent pas toutes une API publique d'intégration vidéo. KASVORA ouvre donc leur site officiel ; le contenu, la disponibilité dans le pays et la piste VF dépendent de chaque plateforme. Ce correctif ne promet pas une VF pour chaque titre.

Installation depuis la racine du projet :
1. Décompresser ce ZIP dans le dossier du projet en conservant les dossiers src/.
2. Autoriser le remplacement des fichiers.
3. Lancer : npm run build
4. Si le build réussit : git add . && git commit -m "Use official free video providers" && git push origin main
Vercel redéploiera ensuite le projet.

Le flux TV en direct n'est pas modifié. Aucun package ni configuration Vite/Firebase/Vercel n'est remplacé.
