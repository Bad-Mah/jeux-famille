# 🎮 Jeux de la famille

Tous nos jeux mobiles réunis sous une seule icône.

▶ **Ouvrir :** https://bad-mah.github.io/jeux-famille/

- 🎤 **Paroles Party** : complète les paroles (solo, duel, défi du jour, à plusieurs)
- 🎵 **Blind Test Party** : buzzers géants et réponse au micro
- 🍫 **Praline Party** : quiz à roue (français et allemand)
- 🤔 **Sur le front** : devinettes, téléphone sur le front
- 🌍 **Globe-Trotteur** : une photo, un pays, défi du jour
- 🪘 **Jungle Tam-Tam** : plateau fantasy façon manga, énigmes, mini-jeux et 5 mondes
- ⛓️ **Casse-Chaîne** : quiz à élimination, six niveaux de questions, vote secret et grand duel final (dossier `chaine`)
- 🎤 **Micro Fiesta** : karaoké avec paroles synchronisées, vidéo YouTube et note au micro
- 🎡 **Roue Fiesta** : roue à lettres, énigmes, récompenses et 10 plateaux
- 👨‍👩‍👧‍👦 **Smala Party** : trouve les réponses les plus populaires, solo ou deux équipes, téléphones en buzzers sur la télé (dossier `smala`)
- 🔦 **Qui a éteint le phare ?** : enquête sur une île au rythme des marées, solo ou jusqu'à 6
- 🌼 **Le Jardin de Mamie** : douze jeux de mots en gros caractères et un jardin qui fleurit (dossier `mamie`)
- 🃏 **Cote mes cartes** : scanner, estimer et ranger ses cartes à collectionner (dossier `cartes`)

## L'installer
Chrome : menu ⋮ puis « Ajouter à l'écran d'accueil ». iPhone : Safari, Partager, « Sur l'écran d'accueil ».

## Code famille
`famille.js` ajoute les joueurs, l'historique et la synchronisation. Le service (`service/worker.js`, Cloudflare Workers + D1) ne garde qu'un paquet chiffré par famille. Aucun code ni score ne va dans ce dépôt.
