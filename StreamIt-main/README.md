# KASVORA

Application web React + Vite avec authentification Firebase.

## Installation locale / Termux

```bash
npm install
npm run dev -- --host 0.0.0.0
```

Pour générer la version de production :

```bash
npm run build
```

## Firebase

La configuration Firebase fournie est installée dans `src/firebase.ts`.
L'authentification Firebase existante utilise Firebase Authentication (Email/Password et Google selon les écrans configurés).

Dans la console Firebase du projet `kasvora-271e1` :
1. Active les méthodes de connexion nécessaires dans Authentication.
2. Ajoute le domaine de ton site dans Authentication > Settings > Authorized domains.
3. Configure les modèles d'e-mails et l'URL de retour si tu utilises la vérification d'e-mail ou la réinitialisation du mot de passe.

La configuration web Firebase (apiKey, authDomain, projectId, appId) est destinée au client. Protège les données avec des règles Firebase adaptées et n'expose jamais de clé privée de service account.

## Déploiement GitHub

Après avoir copié les fichiers dans ton dépôt, vérifie le build avec `npm run build`, puis commit et push.
