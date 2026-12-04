# Samsung Frame : une télé propre, rapide, façon Apple

> **Ce qu'on ne peut pas faire :** remplacer le système de la télé (Tizen). Samsung le verrouille,
> et aucun code ne peut supprimer le hub d'accueil ni ses pubs à la source.
> **Ce qu'on peut faire, et qui règle 90 % du problème :** couper tout ce qui encombre,
> faire démarrer la télé directement sur l'Apple TV, et (en option) installer un mini-accueil
> épuré à 4 boutons.

---

## Partie 1 : les réglages (15 min, gros effet)

Les noms des menus varient un peu selon l'année de la Frame. Cherche le plus proche.
Le chemin type est **Paramètres ⚙️ → Tous les paramètres**.

### A. Couper les pubs et les recommandations
- **Général et confidentialité → Conditions générales et confidentialité** (ou *Assistance → Conditions*) :
  - **Refuser** *Services d'informations de visionnage* (Viewing Information Services)
  - **Refuser** *Publicité basée sur les intérêts* (Interest-Based Advertisement)
  - **Refuser** *Services de reconnaissance vocale* si tu n'utilises pas Bixby
  - Désactive *Personnalisation du contenu* et *Recommandations* si présents
- **Général → Fonctions Smart / Smart Features** :
  - **Lancer automatiquement Smart Hub / Autorun Smart Hub : NON** ← le plus important
  - **Lancer auto. la dernière app / Autorun Last App : NON**
  - **Afficher les recommandations / Hub d'accueil : NON** (option présente sur certains modèles)
- **Diffusion → Paramètres experts** : coupe les bandeaux d'infos programme si tu veux.

### B. Faire démarrer la télé sur l'Apple TV (l'effet « Apple » immédiat)
1. **Général → Gestionnaire de périphériques externes → Anynet+ (HDMI-CEC) : OUI**
2. Sur l'**Apple TV** : *Réglages → Télécommandes et appareils* →
   **Allumer le téléviseur avec la télécommande : OUI** et **Contrôler le téléviseur et le volume : TV via IR/CEC**.
3. Résultat : un clic sur la télécommande Apple **allume la Frame directement sur l'Apple TV**,
   et le bouton veille éteint tout. Tu ne vois plus jamais l'accueil Samsung.
4. Même chose pour la **PS5** (*Paramètres → Système → Liaison périphérique HDMI : OUI*)
   et la **Switch** (*Paramètres → Téléviseur → Commande de la TV : OUI*) :
   allumer la console bascule la télé toute seule sur le bon HDMI.

### C. Rendre la télé plus fluide
- **Assistance → Entretien de l'appareil** (*Device Care*) → **Lancer l'optimisation**.
- Désinstalle les apps Samsung inutiles : **Accueil → Applications → ⚙️ (Paramètres)** sur chaque app → **Supprimer**
  (Samsung TV Plus, jeux, apps préinstallées que tu n'utilises pas). Moins d'apps = moins de mémoire prise.
- **Retire les tuiles de l'accueil** : sur chaque tuile, flèche bas → **Supprimer**. Garde seulement *Source* et *TV en direct*.
- **Mode Art** : s'il ne sert pas, **Paramètres → Général → Gestion des modes Art → désactiver** les fonctions automatiques (capteur de mouvement, etc.).
- **Mise à jour logicielle** : *Assistance → Mise à jour du logiciel*, à faire une fois (les lenteurs viennent souvent d'un vieux firmware).
- **Si c'est encore lent :** *Assistance → Entretien de l'appareil → Diagnostic → Réinitialiser Smart Hub*.
  Ça vide les apps et les caches (il faudra se reconnecter aux apps).

### D. Les boutons à retenir
| Tu veux… | Fais… |
|---|---|
| Apple TV | Allume juste l'Apple TV (télécommande Apple) |
| PS5 / Switch | Allume la console, la télé bascule seule |
| Les chaînes | Télécommande Samsung → bouton **TV / chaînes** (ou ↑↓ chaînes) |
| Changer d'entrée à la main | Appui long sur 🏠 ou bouton **Source** |

---

## Partie 2 (optionnelle) : le mini-accueil « Accueil »

Une petite app (dossier [`app/`](./app)) avec 4 grandes tuiles façon tvOS :
**Apple TV · PlayStation · Switch · Télévision**. OK ouvre la source en plein écran, **Retour** revient aux tuiles.

![aperçu](./apercu.png)

**À savoir avant de te lancer :**
- La télé démarre toujours sur Samsung ou la dernière source, jamais sur une app tierce.
  Cette app reste donc à ouvrir depuis l'accueil (mets-la en première position).
- Il faut passer la télé en **mode développeur** et installer l'app depuis un ordinateur avec Tizen Studio.
  C'est faisable, mais technique (~1 h la première fois).
- Changer de source depuis une app passe par une API Samsung (`tvwindow`) qui marche sur la plupart des
  modèles mais que Samsung restreint parfois. **À tester sur ta Frame.** Si l'app affiche « Source refusée »,
  ton modèle bloque l'API : reste sur la Partie 1, qui suffit largement.
- Pour les jeux, mieux vaut que la console bascule la télé toute seule (Partie 1.B) : le *Mode Jeu* s'active alors correctement.

### Régler les ports HDMI
Ouvre `app/app.js`, en haut :
```js
{ name: "Apple TV",    type: "HDMI", number: 1, ... },
{ name: "PlayStation", type: "HDMI", number: 2, ... },
{ name: "Switch",      type: "HDMI", number: 3, ... },
```
Mets les bons numéros (inscrits sur le boîtier One Connect).

### Installer sur la télé
1. **Ordinateur** : installe [Tizen Studio](https://developer.samsung.com/smarttv/develop/getting-started/setting-up-sdk/installing-tv-sdk.html)
   avec l'extension *Samsung TV* (Package Manager), et crée un **certificat Samsung** (Certificate Manager, compte Samsung).
2. **Télé** : *Accueil → Applications* → tape **1 2 3 4 5** sur la télécommande →
   **Developer mode : ON**, et entre l'**IP de ton ordinateur**. Redémarre la télé.
3. Note l'IP de la télé (*Général → Réseau → État du réseau*). Puis dans un terminal :
```bash
sdb connect IP_DE_LA_TELE
```
```bash
tizen package -t wgt -s TON_PROFIL_CERTIFICAT -- ./app
```
```bash
tizen install -n Accueil.wgt -- ./app
```
4. L'app « Accueil » apparaît dans *Applications*. Déplace-la en premier sur la barre d'accueil.

Tester sur ordinateur sans télé : ouvre `app/index.html` dans Chrome (flèches + Entrée).
