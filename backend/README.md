# EGA Bank API - Système Bancaire Complet

## 📱 À Propos du Projet

**EGA Bank API** est une application bancaire complète basée sur une architecture REST API utilisant :
- **Backend** : Spring Boot 4.0.1 avec Java 21
- **Base de données** : MySQL 5.7+
- **Authentification** : JWT (JSON Web Tokens)
- **Frontend** : Angular (à intégrer)

L'application permet aux clients d'ouvrir des comptes, effectuer des transactions et gérer leur argent.

---

## 🎯 Fonctionnalités Principales

### 👤 **Gestion des Utilisateurs**
- ✅ Authentification (Login)
- ✅ Enregistrement (Clients et Admins)
- ✅ Profil utilisateur
- ✅ Gestion du mot de passe (hashé BCrypt)
- ✅ Refresh Token JWT

### 💰 **Gestion des Comptes Bancaires**
- ✅ Création de comptes
- ✅ Consultation de solde
- ✅ Types de comptes (CHECKING, SAVINGS, etc.)
- ✅ Génération automatique de numéro de compte
- ✅ Historique des comptes

### 💸 **Transactions**
- ✅ Retrait (WITHDRAWAL)
- ✅ Dépôt (DEPOSIT)
- ✅ Virement (TRANSFER) entre comptes
- ✅ Historique des transactions
- ✅ Recherche filtrée par client/compte

### 👨‍💼 **Gestion Administrative**
- ✅ Gestion des clients
- ✅ Gestion des admins
- ✅ Recherche de clients
- ✅ Permissions basées sur les rôles (ROLE_ADMIN, ROLE_CLIENT)

---

## 🏗️ Architecture du Projet

```
backend/
├── src/main/java/com/backend/ega/
│   ├── controllers/           # Endpoints REST
│   ├── services/              # Logique métier
│   ├── entities/              # Modèles JPA
│   ├── repositories/          # Accès BD
│   ├── dto/                   # Data Transfer Objects
│   ├── config/                # Configuration Spring
│   ├── filters/               # Filtres JWT
│   ├── handlers/              # Gestion des erreurs
│   ├── utils/                 # Utilitaires (JWT, etc.)
│   └── EgaApplication.java    # Classe principale
├── src/main/resources/
│   └── application.properties # Configuration BD/JWT
├── pom.xml                    # Dépendances Maven
└── EGA-API-Postman-Collection.json # Tests API
```

---

## 🗄️ Structure de la Base de Données

### Tables principales

```sql
-- Table Admins
admins
├── id (PK)
├── email (UNIQUE)
├── password (hasé BCrypt)
├── first_name
├── last_name
├── username (UNIQUE)
├── role (ADMIN)
├── is_active
├── created_at (AUTO)
└── updated_at (AUTO)

-- Table Clients
clients
├── id (PK)
├── email (UNIQUE)
├── password (hasé BCrypt)
├── first_name
├── last_name
├── phone_number
├── address
├── birth_date
├── gender
├── nationality
├── is_active
├── created_at (AUTO)
└── updated_at (AUTO)

-- Table Accounts
accounts
├── id (PK)
├── account_number (UNIQUE)
├── account_type (ENUM: CHECKING, SAVINGS)
├── balance (DECIMAL)
├── client_id (FK -> clients)
├── creation_date
├── created_at (AUTO)
└── updated_at (AUTO)

-- Table Transactions
transactions
├── id (PK)
├── amount (DECIMAL)
├── transaction_type (ENUM: DEPOSIT, WITHDRAWAL, TRANSFER)
├── source_account_id (FK -> accounts)
├── destination_account_id (FK -> accounts, nullable)
├── description
├── transaction_date
├── created_at (AUTO)
└── updated_at (AUTO)
```

---

## 🚀 Installation & Démarrage

### Prérequis
- ✅ Java 21+ (OpenJDK ou Oracle JDK)
- ✅ MySQL 5.7+
- ✅ Maven 3.8+
- ✅ Postman (pour tester)

### Étapes

#### 1. **Créer la base de données**
```sql
CREATE DATABASE ega_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

#### 2. **Configurer application.properties**
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/ega_db
spring.datasource.username=root
spring.datasource.password=votre_mot_de_passe
spring.jpa.hibernate.ddl-auto=update
```

#### 3. **Démarrer le serveur**
```bash
cd backend
mvn spring-boot:run
```

Ou utiliser le script batch :
```bash
start-server.bat
```

#### 4. **Vérifier le démarrage**
```
Tomcat started on port 8080 (http)
Started EgaApplication in X.XX seconds
```

---

## 🧪 Tests avec Postman

### 1. Importer la Collection
- Ouvrir Postman
- File → Import → `EGA-API-Postman-Collection.json`

### 2. Première Connexion
```
POST /api/auth/login
{
  "email": "admin@ega.com",
  "password": "admin123"
}
```

### 3. Configurer le Token
- Copier le token reçu
- Aller dans Environment → Éditer
- Ajouter le token à la variable `token`

### 4. Tester les Endpoints
- Clients, Accounts, Transactions, etc.

---

## 📡 Endpoints Disponibles

### **Authentification**
```
POST   /api/auth/login              # Connexion utilisateur
POST   /api/auth/register           # Enregistrement
POST   /api/auth/refresh            # Renouveler token
```

### **Clients**
```
GET    /api/clients                 # Tous (Admin)
GET    /api/clients/{id}            # Par ID
GET    /api/clients/search?query=   # Rechercher
POST   /api/clients                 # Créer (Admin)
PUT    /api/clients/{id}            # Modifier
DELETE /api/clients/{id}            # Supprimer
```

### **Accounts**
```
GET    /api/accounts/all            # Tous (Admin)
GET    /api/accounts/{id}           # Par ID
GET    /api/accounts/client/{id}    # Par client
POST   /api/accounts/save           # Créer
PUT    /api/accounts/{id}           # Modifier
DELETE /api/accounts/{id}           # Supprimer
```

### **Transactions**
```
GET    /api/transactions            # Toutes
GET    /api/transactions/{id}       # Par ID
GET    /api/transactions/account/{id}  # Par compte
GET    /api/transactions/client/{id}   # Par client
POST   /api/transactions            # Créer
DELETE /api/transactions/{id}       # Supprimer
```

### **Admins**
```
GET    /api/admins/{id}             # Par ID
PUT    /api/admins/{id}             # Modifier
```

---

## 🔒 Sécurité

### Authentification JWT
- Tokens valides **24 heures**
- Refresh tokens valides **7 jours**
- Tous les endpoints sauf `/api/auth/**` nécessitent un token

### Contrôle d'Accès (RBAC)
```
ADMIN  → Accès à tous les endpoints
CLIENT → Accès à ses comptes/transactions uniquement
```

### Hashage des Mots de Passe
- Algorithme : **BCrypt**
- Rounds : 10 (configurable)

### CORS Configuré
```
http://localhost:3000   (Frontend React)
http://localhost:4200   (Frontend Angular)
http://localhost:8080   (Localhost)
```

---

## 📝 Format des Réponses

### ✅ Succès (200 OK)
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "expiresIn": 86400,
  "userType": "CLIENT",
  "userId": 1,
  "email": "client@example.com"
}
```

### ❌ Erreur (4xx/5xx)
```json
{
  "status": 400,
  "message": "Email ou mot de passe incorrect",
  "error": "Bad credentials",
  "path": "/api/auth/login"
}
```

---

## 🛠️ Technologies Utilisées

| Couche | Technologie | Version |
|--------|-------------|---------|
| **Framework** | Spring Boot | 4.0.1 |
| **Langage** | Java | 21 |
| **BD** | MySQL | 5.7+ |
| **ORM** | Hibernate/JPA | 7.2 |
| **Sécurité** | Spring Security | 6.3 |
| **Auth** | JWT (JJWT) | 0.12 |
| **Build** | Maven | 3.8+ |

---

## 📚 Documentation Additionnelle

- `GUIDE_DEMARRAGE.md` - Guide complet de démarrage
- `CORRECTIONS_APPLIQUEES.md` - Corrections et améliorations
- `EGA-API-Postman-Collection.json` - Tests API complets

---

## 🤝 Contribution

1. Fork le projet
2. Créer une branche (`git checkout -b feature/AmazingFeature`)
3. Commit les changements (`git commit -m 'Add AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrir une Pull Request

---

## 📧 Support

Pour toute question ou problème :
- Vérifiez la documentation
- Consultez les logs du serveur
- Testez avec Postman

---

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier `LICENSE` pour plus de détails.

---

## 👥 Auteurs

- **Développeur Backend** : Marc Leon Sitsofe LABOU
- **Date de création** : 2024
- **Dernière mise à jour** : 2026-01-21

---

## 🎉 Prêt à commencer ?

1. ✅ Créer la BD MySQL
2. ✅ Configurer application.properties
3. ✅ Lancer `mvn spring-boot:run`
4. ✅ Importer la collection Postman
5. ✅ Commencer à tester ! 🚀

Bonne chance ! 💪

