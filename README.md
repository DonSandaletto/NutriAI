# NutriAI — Guide de déploiement sur Netlify

## Structure du projet

```
nutriai-netlify/
├── netlify/
│   └── functions/
│       └── recommend.js   ← Fonction serverless (relaie vers l'API Anthropic)
├── public/
│   └── index.html         ← L'application web
├── netlify.toml           ← Configuration Netlify
└── README.md
```

---

## Étapes de déploiement (15 minutes)

### 1. Créer un compte Netlify (gratuit)
→ https://app.netlify.com/signup  
Inscris-toi avec GitHub, GitLab ou ton email.

---

### 2. Obtenir ta clé API Anthropic
→ https://console.anthropic.com/settings/keys  
Clique sur **"Create Key"**, copie la clé (commence par `sk-ant-...`).  
⚠️ Garde-la secrète, ne la partage jamais.

---

### 3. Déployer le projet

#### Option A — Glisser-déposer (sans terminal, le plus simple)

1. Va sur → https://app.netlify.com/drop
2. Glisse-dépose le dossier `nutriai-netlify/` directement sur la page
3. Netlify déploie en quelques secondes ✅

> ⚠️ Avec cette méthode, les fonctions serverless ne sont PAS incluses dans le drag & drop.
> Utilise l'Option B pour avoir l'IA fonctionnelle.

#### Option B — Via GitHub (recommandé, 5 minutes)

1. Crée un dépôt GitHub sur https://github.com/new  
   (nom : `nutriai`, privé ou public, peu importe)
2. Upload les fichiers du dossier `nutriai-netlify/` dans ce dépôt  
   (bouton **"uploading an existing file"** sur GitHub)
3. Sur Netlify → **"Add new site"** → **"Import an existing project"**
4. Connecte ton GitHub et sélectionne le dépôt `nutriai`
5. Laisse les paramètres par défaut (Netlify lit automatiquement `netlify.toml`)
6. Clique **"Deploy site"**

---

### 4. Ajouter la clé API (OBLIGATOIRE)

Une fois déployé, dans ton projet Netlify :

1. **Site configuration** → **Environment variables**
2. Clique **"Add a variable"**
3. Remplis :
   - **Key** : `ANTHROPIC_API_KEY`
   - **Value** : ta clé `sk-ant-...`
4. Clique **Save**
5. Va dans **Deploys** → clique **"Trigger deploy"** → **"Deploy site"**

---

### 5. Accéder à ton app 🎉

Netlify te donne une URL du type :  
`https://ton-nom-aleatoire.netlify.app`

Tu peux la personnaliser dans **Site configuration → Site details → Change site name**.

Accessible depuis **ordinateur, téléphone, tablette** — partout !

---

## Coût

- **Netlify** : gratuit (plan Starter, 125 000 appels de fonctions/mois)
- **Anthropic API** : environ $0.001 par recommandation  
  → Budget mensuel estimé : moins de $1 pour un usage quotidien normal

---

## Problèmes fréquents

| Problème | Solution |
|----------|----------|
| "Erreur lors de l'analyse" | Vérifie que `ANTHROPIC_API_KEY` est bien ajoutée et que tu as redéployé |
| Page blanche | Vide le cache (Ctrl+Shift+R) |
| Fonction introuvable (404) | Vérifie que `netlify.toml` est bien à la racine du projet |
| Clé API refusée | Va sur console.anthropic.com et vérifie que ta clé est active |
