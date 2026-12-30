# CookNote

CookNote est une application mobile de cuisine pensée pour aider les étudiants à découvrir des recettes, préparer leurs courses et garder un carnet de plats réalisés. Le projet utilise React Native CLI, TypeScript strict et React Navigation. Il fonctionne localement, sans serveur ni compte distant.

## Fonctionnalités

- Création de compte et connexion locales. Les mots de passe sont enregistrés sous forme de hash.
- Catalogue intégré de 40 recettes, réparties en cinq catégories, avec recherche, filtres et recette du jour.
- Détail d'une recette avec ajustement des quantités pour 1 à 8 personnes.
- Favoris et recettes personnelles, avec ajout de photos depuis l'appareil photo ou la galerie.
- Liste de courses regroupée par recette, avec cases à cocher et gestion des articles achetés.
<<<<<<< HEAD
- Carnet de cuisine avec photo, date, note et commentaire. Les photos peuvent être prises avec VisionCamera ou choisies dans la galerie, puis copiées dans les documents de l'application. Le formulaire peut choisir une recette ou la retrouver avec un QR code `cooknote://recipe/{id}`.
- Profil avec statistiques personnelles, thème clair/sombre persistant, simulation d'erreurs et déconnexion.
- Données de compte, favoris, recettes personnelles, courses et carnet conservées localement avec MMKV et séparées par utilisateur.
- Icône CookNote personnalisée, bootsplash natif maintenu jusqu'à la réhydratation des stores et illustrations locales de remplacement pour les recettes sans photo.
=======
- Carnet de cuisine avec photo, date, note et commentaire. Le formulaire peut choisir une recette ou la retrouver avec un QR code `cooknote://recipe/{id}`.
- Profil avec statistiques personnelles, thème clair/sombre persistant, simulation d'erreurs et déconnexion.
- Données de compte, favoris, recettes personnelles, courses et carnet conservées localement avec MMKV et séparées par utilisateur.
>>>>>>> origin/main

## Prérequis

- Node.js 22.11 ou plus récent (voir `engines` dans `package.json`).
- Android Studio avec le SDK Android configuré pour React Native.
- Un appareil Android avec le débogage USB activé, ou un émulateur.

Pour installer les outils Android et les variables d'environnement, suivre le guide d'installation React Native correspondant à Windows.

## Installation et lancement Android

À la racine du projet, installer les dépendances puis lancer Metro :

```powershell
npm ci
npm start
```

Dans un second terminal PowerShell, lancer l'application sur l'appareil ou l'émulateur :

```powershell
npm run android
```

Si l'appareil est déjà connecté en USB et que Metro ne répond pas, créer le transfert de port ADB :

```powershell
adb reverse tcp:8081 tcp:8081
```

## Vérifications

```powershell
npx tsc --noEmit
npm run lint
npm test -- --runInBand
```

## Générer l'APK Android de débogage

Depuis PowerShell à la racine du projet :

```powershell
Set-Location android
.\gradlew.bat assembleDebug
Set-Location ..
```

L'APK est généré dans `android/app/build/outputs/apk/debug/app-debug.apk`. Cette commande produit une version de débogage destinée aux essais ; elle charge le code JavaScript depuis Metro.

## Organisation du code

```text
assets/data/recipes.json       Catalogue local
<<<<<<< HEAD
src/components/                Atomes, molécules, organismes et AppLayout
src/navigation/                Stacks imbriqués, onglets et types de routes
=======
src/navigation/                Stacks, onglets et types de routes
>>>>>>> origin/main
src/repositories/              Accès asynchrone au catalogue
src/screens/                   Écrans de l'application
src/store/                     État Zustand et persistance MMKV
src/types/                     Types métier
src/utils/                     Validation, QR et calculs de quantités
<<<<<<< HEAD
assets/images/                 Images locales de remplacement
__tests__/                     Tests des stores, du dépôt et du QR
```

Le dépôt de recettes valide les données JSON avec une garde de type, renvoie des Promises et expose les opérations de lecture et de recherche. Les écrans lisent les stores ; ils ne lisent pas directement le fichier JSON. Les favoris, recettes personnelles, courses et entrées de carnet sont indexés par identifiant utilisateur dans les stores persistés.

## Captures d'écran et répartition du binôme

Les captures de la version finale et la répartition réelle des tâches doivent être ajoutées après validation sur appareil. Ne pas réutiliser les anciennes captures présentes à la racine sans les refaire avec la version livrée.

| Membre | Tâches réalisées |
| --- | --- |
| À renseigner | À renseigner |
| À renseigner | À renseigner |

## Préparation de la soutenance

- Tester l'inscription, la connexion, la séparation entre deux comptes et la réhydratation après redémarrage.
- Vérifier la permission caméra, la prise et la conservation des photos, ainsi que la lecture d'un QR de test sur appareil Android.
- Générer l'APK de livraison après les dernières modifications et ajouter des captures de cette version.
=======
__tests__/                     Tests des stores, du dépôt et du QR
```

Le dépôt de recettes valide les données JSON avec une garde de type, renvoie des Promises et expose les opérations de lecture et de recherche. Les écrans lisent les stores ; ils ne lisent pas directement le fichier JSON.

## Préparation de la soutenance

- Vérifier la permission caméra, l'aperçu du scanner et la lecture d'un QR de test sur appareil Android.
- Ajouter des captures d'écran de la version finale et indiquer la répartition réelle du travail entre les membres du binôme.
- Générer et vérifier l'APK de livraison après les dernières modifications.
>>>>>>> origin/main
