# Proba Vlog IT

```bash
git clone https://github.com/dragos-costin/Proba-IT-vlogs
```

Adauga fisierul **`.env`** in folderul de **backend** (contine `MONGO_URI`, `JWT_SECRET` si cheia pentru **Cloudinary**).

Porneste **backend-ul** (port `3000`):
```bash
cd backend
npm install
npm run ProbaIT
```

Intr-un alt terminal, porneste **frontend-ul** (port `5173`):
```bash
cd frontend
npm install
npm run dev
```

## IMPORTANT
- Asigura-te ca **backend-ul ruleaza pe `http://localhost:3000`**, deoarece toate cererile din frontend catre API folosesc acest port.

## Cont admin: `admin@vlog.com` : `vlogadmin`

##  Probleme:

- **Filtrare dupa un singur tag:** Momentan bara de filtrare pe Feed si Profil filtreaza dupa un singur text/tag introdus.
- **URL Backend hardcodat:** Endpoint-urile folosesc `http://localhost:3000/api`.


---

##  Tasks
- [x] User admin poate modifica postarile **(bonus)**
- [x] Edit & Delete vlog din Profil si din modalul de watch **(bonus)**
- [x] Upload video local cu generare automata de thumbnail prin Cloudinary **(bonus)**
- [x] Responsive
- [x] Header (Navbar) & Footer prezente pe pagini
- [x] Link-uri navbar stateful
- [x] Login & Register + Edit Profile
- [x] Autentificare cu JWT salvat in `localStorage`
- [x] Acces la Profil si postare doar pentru utilizatori autentificati
- [x] Permisiuni pe roluri (`user` vs. `admin`) si verificarea ownership-ului
- [x] Detaliile contului pe pagina de Profil (nume, numar abonati, Edit Profile)
- [x] Create Post / Post a vlog (modal cu preview video local)
- [x] Leaderboard `(MOST LIKED)`
- [x] Feed `(VLOGURI IT)`
- [x] Filtrare vloguri dupa tag-uri (suporta si tag-uri din mai multe cuvinte separate prin virgula)
- [ ] Poza profil si placeholder vlog manual
- [ ] Forgot password **(bonus)**
- [ ] Sign in with Google **(bonus)**

##  Extra
- [x] Sistem complet de **comentarii** pe fiecare vlog (adaugare + stergere pentru autorul comentariului, creatorul vlogului sau admin)
- [x] Sistem de **Subscribe / Unsubscribe** la useri
- [x] Contor de **vizualizari (`views`)**
- [x] Persistenta paginii active la refresh
---

#  Despre Proiect

Proba a constat in realizarea unei aplicatii web complete al carei scop este centralizarea de vloguri. Utilizatorii pot sa posteze vloguri, sa comenteze si sa aprecieze videoclipurile altor utilizatori. Pagina de feed centralizeaza toate postarile in doua sectiuni:VLOGURI IT si MOST LIKED. Pagina de feed permite sortarea postarilor folosind un sistem de tag-uri. Utilizatorii cu rolul de admin pot modifica si sterge orice comentariu sau postare.

## Tech Stack

- **Frontend:** React (Vite)
- **Backend:** Node.js, Express
- **Database:** MongoDB 
- **Media Storage:** Cloudinary CDN
