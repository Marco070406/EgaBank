# EgaBank - Système Bancaire

Ce projet est composé d'un frontend en Angular et d'un backend en Spring Boot.

## Structure du Projet

- `backend/` : API REST Spring Boot (Java 17+, Maven, MySQL)
- `frontend/` : Application Web Angular (Node.js, NPM)

## Prérequis

- Java 17 ou supérieur
- Node.js (v18+) et NPM
- MySQL Server (avec une base de données nommée `ega_db`)

## Lancement Rapide

Vous pouvez utiliser le script à la racine :
```bash
./start-all.bat
```

## Développement

### Backend
1. Naviguer dans le dossier `backend`
2. Configurer `src/main/resources/application.properties` (identifiants MySQL)
3. Lancer avec `./mvnw spring-boot:run` ou via votre IDE.

### Frontend
1. Naviguer dans le dossier `frontend`
2. Installer les dépendances : `npm install`
3. Lancer en mode développement : `npm start`
   - Note : Le frontend utilise un proxy configuré pour rediriger les appels `/api` vers `http://localhost:8080`.
