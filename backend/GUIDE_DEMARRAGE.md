# Guide de Démarrage - EGA Bank API

## 🚀 Démarrage Rapide

### **Option 1 : Utiliser le script batch (Recommandé sur Windows)**

```bash
# Double-cliquez sur le fichier :
start-server.bat
```

Le serveur démarrera automatiquement sur `http://localhost:8080`

---

### **Option 2 : Utiliser Maven en Terminal**

#### Windows PowerShell / CMD
```bash
cd backend
mvn spring-boot:run
```

#### macOS / Linux
```bash
cd backend
./mvnw spring-boot:run
```

---

## ✅ Vérifier que le serveur est démarré

### Test 1 : Dans le terminal
Vous devriez voir ce message :
```fi 
Tomcat started on port 8080 (http)
Started EgaApplication in X.XX seconds
```

### Test 2 : Tester une requête
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@ega.com","password":"admin123"}'
```

Réponse attendue :
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "expiresIn": 86400,
  "userType": "ADMIN",
  "userId": 1,
  "email": "admin@ega.com"
}
```

---

## 🛑 Arrêter le serveur

### Option 1 : Terminal
Appuyez sur `Ctrl+C` dans la fenêtre où s'exécute Maven

### Option 2 : Tuer le processus
```bash
# Windows PowerShell
Get-Process -Name "java" | Stop-Process -Force

# CMD
taskkill /F /IM java.exe

# macOS / Linux
pkill -f "spring-boot"
```

---

## 🧪 Tester l'API avec Postman

1. **Ouvrir Postman**
2. **Importer la collection** : `EGA-API-Postman-Collection.json`
3. **Se connecter** :
   - POST `/api/auth/login`
   - Email : `admin@ega.com`
   - Password : `admin123`
4. **Copier le token** et l'ajouter à la variable `token` dans Postman
5. **Tester les autres endpoints**

---

## 🔍 Dépannage

### Erreur : "Port 8080 already in use"
```bash
# Tuer les processus Java :
taskkill /F /IM java.exe
```

### Erreur : "Cannot connect to MySQL"
Vérifiez que :
- ✅ MySQL est en cours d'exécution
- ✅ La base de données `ega_db` existe
- ✅ Les identifiants dans `application.properties` sont corrects

### Erreur : "Build failure"
```bash
# Nettoyer et recompiler :
mvn clean compile
```

---

## 📝 Identifiants par Défaut

| Type | Email | Mot de passe |
|------|-------|------------|
| **Admin** | admin@ega.com | admin123 |

---

## 🌐 URLs Disponibles

| Endpoint | Method | URL |
|----------|--------|-----|
| **Login** | POST | http://localhost:8080/api/auth/login |
| **Register** | POST | http://localhost:8080/api/auth/register |
| **Clients** | GET | http://localhost:8080/api/clients |
| **Accounts** | GET | http://localhost:8080/api/accounts/all |
| **Transactions** | GET | http://localhost:8080/api/transactions |

---

## 📊 Logs en Temps Réel

Le serveur affiche automatiquement les logs. Pour plus de détails :

```bash
mvn spring-boot:run -D logging.level.com.backend.ega=DEBUG
```

---

## 💡 Conseils

1. **Gardez Postman ouvert** pour tester rapidement
2. **Notez le token** après login, il expire après 24h
3. **Utilisez le script `start-server.bat`** pour démarrer plus facilement
4. **Consultez les logs** si une erreur 500 apparaît

---

Besoin d'aide ? Consultez le fichier `CORRECTIONS_APPLIQUEES.md` 📖

