import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import "./style.css";

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
);

const monnaie = (montant) =>
  new Intl.NumberFormat("fr-FR").format(Number(montant || 0)) + " F CFA";

export default function App() {
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [inscription, setInscription] = useState(false);
  const [chargement, setChargement] = useState(false);
  const [message, setMessage] = useState("");
  const [page, setPage] = useState("dashboard");

  const [produits, setProduits] = useState([]);
  const [clients, setClients] = useState([]);
  const [commandes, setCommandes] = useState([]);
  const [ventes, setVentes] = useState([]);
  const [articlesVente, setArticlesVente] = useState([]);

  const [nom, setNom] = useState("");
  const [prix, setPrix] = useState("");
  const [stock, setStock] = useState("");
  const [produitModifie, setProduitModifie] = useState(null);

  const [nomClient, setNomClient] = useState("");
  const [telephoneClient, setTelephoneClient] = useState("");
  const [emailClient, setEmailClient] = useState("");
  const [adresseClient, setAdresseClient] = useState("");
  const [clientModifie, setClientModifie] = useState(null);

  const [clientCommande, setClientCommande] = useState("");
  const [lignes, setLignes] = useState([
    { produit_id: "", quantite: 1 }
  ]);
  const [commandeModifiee, setCommandeModifiee] = useState(null);
  const [modePaiement, setModePaiement] = useState("Espèces");
  const [notesCommande, setNotesCommande] = useState("");

  const [clientVente, setClientVente] = useState("");
  const [modePaiementVente, setModePaiementVente] = useState("Espèces");
  const [notesVente, setNotesVente] = useState("");
  const [lignesVente, setLignesVente] = useState([
    { produit_id: "", quantite: 1 }
  ]);

  useEffect(() => {
    verifierSession();

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => setUser(session?.user || null)
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (user) {
      chargerDonnees();
    } else {
      setProduits([]);
      setClients([]);
      setCommandes([]);
      setVentes([]);
      setArticlesVente([]);
    }
  }, [user]);

  useEffect(() => {
    if (!user) return;

    if (page === "commandes") chargerCommandes();
    if (page === "ventes") chargerVentes();
  }, [page, user]);

  async function verifierSession() {
    const { data, error } = await supabase.auth.getSession();

    if (!error) {
      setUser(data.session?.user || null);
    }
  }

  async function connexion(e) {
    e.preventDefault();
    setChargement(true);
    setMessage("");

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    setChargement(false);

    if (error) {
      setMessage(error.message);
    }
  }

  async function inscriptionCompte(e) {
    e.preventDefault();
    setChargement(true);
    setMessage("");

    const { error } = await supabase.auth.signUp({
      email,
      password
    });

    setChargement(false);

    if (error) {
      setMessage(error.message);
    } else {
      setMessage("Inscription envoyée. Vérifie ton e-mail si demandé.");
    }
  }

  async function deconnexion() {
    await supabase.auth.signOut();
    setUser(null);
    setPage("dashboard");
  }

  async function chargerDonnees() {
    await Promise.all([
      chargerProduits(),
      chargerClients(),
      chargerCommandes(),
      chargerVentes()
    ]);
  }

  async function chargerProduits() {
    const { data, error } = await supabase
      .from("produits")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error(error);
      setMessage("Erreur lors du chargement des produits.");
    } else {
      setProduits(data || []);
    }
  }

  async function chargerClients() {
    const { data, error } = await supabase
      .from("clients")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error(error);
      setMessage("Erreur lors du chargement des clients.");
    } else {
      setClients(data || []);
    }
  }

  async function chargerCommandes() {
    const { data, error } = await supabase
      .from("commandes")
      .select("*, commande_articles(*)")
      .order("created_at", { ascending: false });

    if (error) {
      console.error(error);
      setMessage("Impossible de charger les commandes.");
    } else {
      setCommandes(data || []);
    }
  }

  async function chargerVentes() {
    const { data, error } = await supabase
      .from("Vente")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error(error);
      setMessage("Impossible de charger les ventes.");
      return;
    }

    setVentes(data || []);

    const { data: articles, error: erreurArticles } = await supabase
      .from("vente_articles")
      .select("*");

    if (erreurArticles) {
      console.error(erreurArticles);
      setMessage("Impossible de charger les articles des ventes.");
    } else {
      setArticlesVente(articles || []);
    }
  }

  async function enregistrerProduit(e) {
    e.preventDefault();
    setMessage("");

    if (
      !nom.trim() ||
      prix === "" ||
      stock === "" ||
      Number(prix) < 0 ||
      Number(stock) < 0
    ) {
      setMessage("Vérifie les informations du produit.");
      return;
    }

    const valeurs = {
      nom: nom.trim(),
      prix: Number(prix),
      quantite_stock: Number(stock),
      user_id: user.id
    };

    const resultat = produitModifie
      ? await supabase
          .from("produits")
          .update(valeurs)
          .eq("id", produitModifie.id)
      : await supabase
          .from("produits")
          .insert(valeurs);

    if (resultat.error) {
      setMessage(resultat.error.message);
      return;
    }

    viderFormulaireProduit();
    setMessage("Produit enregistré avec succès.");
    await chargerProduits();
  }

  function viderFormulaireProduit() {
    setNom("");
    setPrix("");
    setStock("");
    setProduitModifie(null);
  }

  function preparerModificationProduit(produit) {
    setProduitModifie(produit);
    setNom(produit.nom || "");
    setPrix(String(produit.prix ?? ""));
    setStock(String(produit.quantite_stock ?? 0));
    setPage("produits");
  }

  async function supprimerProduit(id) {
    if (!window.confirm("Veux-tu vraiment supprimer ce produit ?")) return;

    const { error } = await supabase
      .from("produits")
      .delete()
      .eq("id", id);

    if (error) {
      setMessage(error.message);
      return;
    }

    setMessage("Produit supprimé.");
    await chargerProduits();
  }

  async function enregistrerClient(e) {
    e.preventDefault();
    setMessage("");

    if (!nomClient.trim()) {
      setMessage("Le nom du client est obligatoire.");
      return;
    }

    const valeurs = {
      nom_complet: nomClient.trim(),
      telephone: telephoneClient,
      email: emailClient,
      adresse: adresseClient,
      user_id: user.id
    };

    const resultat = clientModifie
      ? await supabase
          .from("clients")
          .update(valeurs)
          .eq("id", clientModifie.id)
      : await supabase
          .from("clients")
          .insert(valeurs);

    if (resultat.error) {
      setMessage(resultat.error.message);
      return;
    }

    viderFormulaireClient();
    setMessage("Client enregistré avec succès.");
    await chargerClients();
  }

  function viderFormulaireClient() {
    setNomClient("");
    setTelephoneClient("");
    setEmailClient("");
    setAdresseClient("");
    setClientModifie(null);
  }

  function preparerModificationClient(client) {
    setClientModifie(client);
    setNomClient(client.nom_complet || "");
    setTelephoneClient(client.telephone || "");
    setEmailClient(client.email || "");
    setAdresseClient(client.adresse || "");
    setPage("clients");
  }

  async function supprimerClient(id) {
    if (!window.confirm("Veux-tu vraiment supprimer ce client ?")) return;

    const { error } = await supabase
      .from("clients")
      .delete()
      .eq("id", id);

    if (error) {
      setMessage(error.message);
      return;
    }

    setMessage("Client supprimé.");
    await chargerClients();
  }

  function ajouterLigneCommande() {
    setLignes(anciennes => [
      ...anciennes,
      { produit_id: "", quantite: 1 }
    ]);
  }

  function modifierLigneCommande(index, champ, valeur) {
    setLignes(anciennes =>
      anciennes.map((ligne, i) =>
        i === index ? { ...ligne, [champ]: valeur } : ligne
      )
    );
  }

  function supprimerLigneCommande(index) {
    setLignes(anciennes => anciennes.filter((_, i) => i !== index));
  }

  function totalCommande() {
    return lignes.reduce((total, ligne) => {
      const produit = produits.find(p => p.id === ligne.produit_id);

      return total + (
        produit
          ? Number(produit.prix) * Number(ligne.quantite || 0)
          : 0
      );
    }, 0);
  }

  function viderCommande() {
    setClientCommande("");
    setLignes([{ produit_id: "", quantite: 1 }]);
    setCommandeModifiee(null);
    setModePaiement("Espèces");
    setNotesCommande("");
  }

  async function enregistrerCommande(e) {
    e.preventDefault();
    setMessage("");

    const articles = lignes
      .filter(l => l.produit_id && Number(l.quantite) > 0)
      .map(l => ({
        produit_id: l.produit_id,
        quantite: Number(l.quantite)
      }));

    if (!articles.length) {
      setMessage("Ajoute au moins un produit à la commande.");
      return;
    }

    if (articles.some(a => !Number.isInteger(a.quantite))) {
      setMessage("Les quantités doivent être des nombres entiers.");
      return;
    }

    if (
      new Set(articles.map(a => a.produit_id)).size !== articles.length
    ) {
      setMessage("Un produit ne doit apparaître qu'une seule fois.");
      return;
    }

    const nomFonction = commandeModifiee
      ? "modifier_commande"
      : "creer_commande";

    const argumentsRPC = commandeModifiee
      ? {
          p_commande_id: commandeModifiee.id,
          p_client_id: clientCommande || null,
          p_articles: articles
        }
      : {
          p_client_id: clientCommande || null,
          p_articles: articles
        };

    const { error } = await supabase.rpc(nomFonction, argumentsRPC);

    if (error) {
      setMessage(error.message);
      return;
    }

    viderCommande();
    setMessage("Commande enregistrée avec succès.");
    await chargerCommandes();
    await chargerProduits();
  }

  function preparerModificationCommande(commande) {
    setCommandeModifiee(commande);
    setClientCommande(commande.client_id || "");

    const details = commande.commande_articles || [];

    const nouvellesLignes = details.map(a => ({
      produit_id: a.produit_id,
      quantite: a.quantite
    }));

    setLignes(
      nouvellesLignes.length
        ? nouvellesLignes
        : [{ produit_id: "", quantite: 1 }]
    );

    setPage("commandes");
  }

  async function supprimerCommande(id) {
    if (!window.confirm("Veux-tu vraiment supprimer cette commande ?")) return;

    const { error } = await supabase.rpc("supprimer_commande", {
      p_commande_id: id
    });

    if (error) {
      setMessage(error.message);
      return;
    }

    setMessage("Commande supprimée.");
    await chargerCommandes();
    await chargerProduits();
  }

  function ajouterLigneVente() {
    setLignesVente(anciennes => [
      ...anciennes,
      { produit_id: "", quantite: 1 }
    ]);
  }

  function modifierLigneVente(index, champ, valeur) {
    setLignesVente(anciennes =>
      anciennes.map((ligne, i) =>
        i === index ? { ...ligne, [champ]: valeur } : ligne
      )
    );
  }

  function supprimerLigneVente(index) {
    setLignesVente(anciennes => anciennes.filter((_, i) => i !== index));
  }

  function totalVente() {
    return lignesVente.reduce((total, ligne) => {
      const produit = produits.find(p => p.id === ligne.produit_id);

      return total + (
        produit
          ? Number(produit.prix) * Number(ligne.quantite || 0)
          : 0
      );
    }, 0);
  }

  function viderVente() {
    setClientVente("");
    setModePaiementVente("Espèces");
    setNotesVente("");
    setLignesVente([{ produit_id: "", quantite: 1 }]);
  }

  async function enregistrerVente(e) {
    e.preventDefault();
    setMessage("");

    const articles = lignesVente
      .filter(l => l.produit_id && Number(l.quantite) > 0)
      .map(l => ({
        produit_id: l.produit_id,
        quantite: Number(l.quantite)
      }));

    if (!articles.length) {
      setMessage("Ajoute au moins un produit à la vente.");
      return;
    }

    if (articles.some(a => !Number.isInteger(a.quantite))) {
      setMessage("Les quantités doivent être des nombres entiers.");
      return;
    }

    if (
      new Set(articles.map(a => a.produit_id)).size !== articles.length
    ) {
      setMessage("Un produit ne doit apparaître qu'une seule fois.");
      return;
    }

    const { error } = await supabase.rpc("enregistrer_vente", {
      p_client_id: clientVente || null,
      p_articles: articles,
      p_mode_paiement: modePaiementVente,
      p_notes: notesVente
    });

    if (error) {
      setMessage(error.message);
      return;
    }

    viderVente();
    setMessage("Vente enregistrée avec succès.");
    await chargerVentes();
    await chargerProduits();
  }

  function nomDuClient(id) {
    return clients.find(c => c.id === id)?.nom_complet || "Client non renseigné";
  }

  function nomDuProduit(id) {
    return produits.find(p => p.id === id)?.nom || "Produit";
  }

  const totalStock = produits.reduce(
    (total, p) => total + Number(p.quantite_stock || 0),
    0
  );

  const valeurStock = produits.reduce(
    (total, p) =>
      total + Number(p.prix || 0) * Number(p.quantite_stock || 0),
    0
  );

  const totalCommandes = commandes.length;
  const totalProduits = produits.length;
  const totalClients = clients.length;
  return (
    <>
      {!user ? (
        <div className="auth-container">
          <div className="auth-card">
            <h1>SELL PILOT AI</h1>
            <p>Gérez votre commerce simplement et efficacement.</p>

            <h2>{inscription ? "Créer un compte" : "Connexion"}</h2>

            <form onSubmit={inscription ? inscriptionCompte : connexion}>
              <label>Adresse e-mail</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Votre e-mail"
                required
              />

              <label>Mot de passe</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Votre mot de passe"
                required
              />

              <button type="submit" disabled={chargement}>
                {chargement
                  ? "Chargement..."
                  : inscription
                  ? "Créer mon compte"
                  : "Se connecter"}
              </button>
            </form>

            <p>{message}</p>

            <button
              type="button"
              className="secondary"
              onClick={() => {
                setInscription(!inscription);
                setMessage("");
              }}
            >
              {inscription
                ? "J'ai déjà un compte"
                : "Créer un nouveau compte"}
            </button>
          </div>
        </div>
      ) : (
        <div className="app-shell">
          <aside className="sidebar">
            <div className="brand">
              <h2>SELL PILOT AI</h2>
              <p>Gestion commerciale</p>
            </div>

            <nav>
              <button onClick={() => setPage("dashboard")}>
                Tableau de bord
              </button>
              <button onClick={() => setPage("produits")}>
                Produits
              </button>
              <button onClick={() => setPage("clients")}>
                Clients
              </button>
              <button onClick={() => setPage("commandes")}>
                Commandes
              </button>
              <button onClick={() => setPage("ventes")}>
                Ventes
              </button>
              <button onClick={() => setPage("factures")}>
                Factures
              </button>
            </nav>

            <div className="sidebar-bottom">
              <p>{user.email}</p>
              <button className="danger-button" onClick={deconnexion}>
                Déconnexion
              </button>
            </div>
          </aside>

          <main className="main-content">
            <header className="topbar">
              <div>
                <h1>
                  {page === "dashboard" && "Tableau de bord"}
                  {page === "produits" && "Gestion des produits"}
                  {page === "clients" && "Gestion des clients"}
                  {page === "commandes" && "Gestion des commandes"}
                  {page === "ventes" && "Gestion des ventes"}
                  {page === "factures" && "Factures"}
                </h1>
                <p>Bienvenue sur votre espace de gestion.</p>
              </div>
            </header>

            {message && <div className="message">{message}</div>}

            {page === "dashboard" && (
              <section>
                <div className="stats-grid">
                  <div className="stat-card">
                    <span>Produits</span>
                    <h2>{totalProduits}</h2>
                  </div>

                  <div className="stat-card">
                    <span>Clients</span>
                    <h2>{totalClients}</h2>
                  </div>

                  <div className="stat-card">
                    <span>Commandes</span>
                    <h2>{totalCommandes}</h2>
                  </div>

                  <div className="stat-card">
                    <span>Ventes</span>
                    <h2>{ventes.length}</h2>
                  </div>

                  <div className="stat-card">
                    <span>Valeur du stock</span>
                    <h2>{monnaie(valeurStock)}</h2>
                  </div>

                  <div className="stat-card">
                    <span>Quantité en stock</span>
                    <h2>{totalStock}</h2>
                  </div>
                </div>

                <div className="panel">
                  <h2>Bienvenue sur SELL PILOT AI</h2>
                  <p>
                    Retrouvez vos produits, vos clients, vos commandes et vos
                    ventes dans un seul espace.
                  </p>

                  <div className="quick-actions">
                    <button onClick={() => setPage("produits")}>
                      Gérer les produits
                    </button>
                    <button onClick={() => setPage("clients")}>
                      Gérer les clients
                    </button>
                    <button onClick={() => setPage("commandes")}>
                      Voir les commandes
                    </button>
                    <button onClick={() => setPage("ventes")}>
                      Enregistrer une vente
                    </button>
                  </div>
                </div>
              </section>
            )}

            {page === "produits" && (
              <section className="content-grid">
                <div className="panel">
                  <h2>
                    {produitModifie ? "Modifier le produit" : "Ajouter un produit"}
                  </h2>

                  <form onSubmit={enregistrerProduit} className="data-form">
                    <label>Nom du produit</label>
                    <input
                      value={nom}
                      onChange={(e) => setNom(e.target.value)}
                      placeholder="Exemple : Chaussures"
                      required
                    />

                    <label>Prix de vente</label>
                    <input
                      type="number"
                      min="0"
                      value={prix}
                      onChange={(e) => setPrix(e.target.value)}
                      placeholder="Prix"
                      required
                    />

                    <label>Quantité en stock</label>
                    <input
                      type="number"
                      min="0"
                      value={stock}
                      onChange={(e) => setStock(e.target.value)}
                      placeholder="Quantité"
                      required
                    />

                    <button type="submit">
                      {produitModifie
                        ? "Enregistrer les modifications"
                        : "Ajouter le produit"}
                    </button>

                    {produitModifie && (
                      <button
                        type="button"
                        className="secondary"
                        onClick={viderFormulaireProduit}
                      >
                        Annuler
                      </button>
                    )}
                  </form>
                </div>

                <div className="panel">
                  <h2>Liste des produits</h2>

                  {produits.length === 0 ? (
                    <p className="muted">Aucun produit enregistré.</p>
                  ) : (
                    produits.map((p) => (
                      <div className="record" key={p.id}>
                        <div>
                          <h3>{p.nom}</h3>
                          <p>
                            {monnaie(p.prix)} · Stock : {p.quantite_stock}
                          </p>
                        </div>

                        <div className="record-actions">
                          <button
                            className="secondary"
                            onClick={() => preparerModificationProduit(p)}
                          >
                            Modifier
                          </button>

                          <button
                            className="danger-button"
                            onClick={() => supprimerProduit(p.id)}
                          >
                            Supprimer
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </section>
            )}

            {page === "clients" && (
              <section className="content-grid">
                <div className="panel">
                  <h2>
                    {clientModifie ? "Modifier le client" : "Ajouter un client"}
                  </h2>

                  <form onSubmit={enregistrerClient} className="data-form">
                    <label>Nom complet</label>
                    <input
                      value={nomClient}
                      onChange={(e) => setNomClient(e.target.value)}
                      placeholder="Nom du client"
                      required
                    />

                    <label>Téléphone</label>
                    <input
                      value={telephoneClient}
                      onChange={(e) => setTelephoneClient(e.target.value)}
                      placeholder="Numéro de téléphone"
                    />

                    <label>E-mail</label>
                    <input
                      type="email"
                      value={emailClient}
                      onChange={(e) => setEmailClient(e.target.value)}
                      placeholder="Adresse e-mail"
                    />

                    <label>Adresse</label>
                    <input
                      value={adresseClient}
                      onChange={(e) => setAdresseClient(e.target.value)}
                      placeholder="Adresse du client"
                    />

                    <button type="submit">
                      {clientModifie
                        ? "Enregistrer les modifications"
                        : "Ajouter le client"}
                    </button>

                    {clientModifie && (
                      <button
                        type="button"
                        className="secondary"
                        onClick={viderFormulaireClient}
                      >
                        Annuler
                      </button>
                    )}
                  </form>
                </div>

                <div className="panel">
                  <h2>Liste des clients</h2>

                  {clients.length === 0 ? (
                    <p className="muted">Aucun client enregistré.</p>
                  ) : (
                    clients.map((c) => (
                      <div className="record" key={c.id}>
                        <div>
                          <h3>{c.nom_complet}</h3>
                          <p>{c.telephone || "Pas de téléphone"}</p>
                          <p>{c.email || "Pas d'e-mail"}</p>
                        </div>

                        <div className="record-actions">
                          <button
                            className="secondary"
                            onClick={() => preparerModificationClient(c)}
                          >
                            Modifier
                          </button>

                          <button
                            className="danger-button"
                            onClick={() => supprimerClient(c.id)}
                          >
                            Supprimer
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </section>
            )}

            {page === "commandes" && (
              <section className="content-grid">
                <div className="panel">
                  <h2>
                    {commandeModifiee
                      ? "Modifier la commande"
                      : "Nouvelle commande"}
                  </h2>

                  <form onSubmit={enregistrerCommande} className="data-form">
                    <label>Client</label>
                    <select
                      value={clientCommande}
                      onChange={(e) => setClientCommande(e.target.value)}
                      required
                    >
                      <option value="">Choisir un client</option>

                      {clients.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.nom_complet}
                        </option>
                      ))}
                    </select>

                    <h3>Produits commandés</h3>

                    {lignes.map((ligne, index) => (
                      <div className="order-line" key={index}>
                        <select
                          value={ligne.produit_id}
                          onChange={(e) =>
                            modifierLigneCommande(
                              index,
                              "produit_id",
                              e.target.value
                            )
                          }
                          required
                        >
                          <option value="">Choisir un produit</option>

                          {produits.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.nom} — {monnaie(p.prix)}
                            </option>
                          ))}
                        </select>

                        <input
                          type="number"
                          min="1"
                          value={ligne.quantite}
                          onChange={(e) =>
                            modifierLigneCommande(
                              index,
                              "quantite",
                              e.target.value
                            )
                          }
                          required
                        />

                        <button
                          type="button"
                          className="danger-button"
                          onClick={() => supprimerLigneCommande(index)}
                        >
                          Retirer
                        </button>
                      </div>
                    ))}

                    <button
                      type="button"
                      className="secondary"
                      onClick={ajouterLigneCommande}
                    >
                      + Ajouter un produit
                    </button>

                    <h3>Total : {monnaie(totalCommande())}</h3>

                    <button type="submit">
                      {commandeModifiee
                        ? "Enregistrer les modifications"
                        : "Enregistrer la commande"}
                    </button>

                    {commandeModifiee && (
                      <button
                        type="button"
                        className="secondary"
                        onClick={viderCommande}
                      >
                        Annuler
                      </button>
                    )}
                  </form>
                </div>

                <div className="panel">
                  <h2>Historique des commandes</h2>

                  {commandes.length === 0 ? (
                    <p className="muted">Aucune commande enregistrée.</p>
                  ) : (
                    commandes.map((c) => (
                      <div className="record" key={c.id}>
                        <div>
                          <h3>{nomDuClient(c.client_id)}</h3>

                          <p>
                            Date :{" "}
                            {new Date(
                              c.date_commande || c.created_at
                            ).toLocaleDateString("fr-FR")}
                          </p>

                          <p>Total : {monnaie(c.montant_total)}</p>

                          {(c.commande_articles || []).map((article, index) => (
                            <p key={article.id || index}>
                              {nomDuProduit(article.produit_id)} ×{" "}
                              {article.quantite}
                            </p>
                          ))}
                        </div>

                        <div className="record-actions">
                          <button
                            className="secondary"
                            onClick={() => preparerModificationCommande(c)}
                          >
                            Modifier
                          </button>

                          <button
                            className="danger-button"
                            onClick={() => supprimerCommande(c.id)}
                          >
                            Supprimer
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </section>
            )}

            {page === "ventes" && (
              <section className="content-grid">
                <div className="panel">
                  <h2>Enregistrer une vente</h2>

                  <form onSubmit={enregistrerVente} className="data-form">
                    <label>Client (facultatif)</label>
                    <select
                      value={clientVente}
                      onChange={(e) => setClientVente(e.target.value)}
                    >
                      <option value="">Vente sans client</option>

                      {clients.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.nom_complet}
                        </option>
                      ))}
                    </select>

                    <h3>Articles vendus</h3>

                    {lignesVente.map((ligne, index) => (
                      <div className="order-line" key={index}>
                        <select
                          value={ligne.produit_id}
                          onChange={(e) =>
                            modifierLigneVente(
                              index,
                              "produit_id",
                              e.target.value
                            )
                          }
                          required
                        >
                          <option value="">Choisir un produit</option>

                          {produits.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.nom} — {monnaie(p.prix)} — Stock :{" "}
                              {p.quantite_stock}
                            </option>
                          ))}
                        </select>

                        <input
                          type="number"
                          min="1"
                          value={ligne.quantite}
                          onChange={(e) =>
                            modifierLigneVente(
                              index,
                              "quantite",
                              e.target.value
                            )
                          }
                          required
                        />

                        <button
                          type="button"
                          className="danger-button"
                          onClick={() => supprimerLigneVente(index)}
                        >
                           Retirer
                        </button>
                      </div>
                    ))}

                    <button
                      type="button"
                      className="secondary"
                      onClick={ajouterLigneVente}
                    >
                      + Ajouter un produit
                    </button>

                    <label>Mode de paiement</label>
                    <select
                      value={modePaiementVente}
                      onChange={(e) =>
                        setModePaiementVente(e.target.value)
                      }
                    >
                      <option value="">Choisir un mode de paiement</option>
                      <option value="Espèces">Espèces</option>
                      <option value="Mobile Money">Mobile Money</option>
                      <option value="Carte bancaire">Carte bancaire</option>
                      <option value="Virement">Virement</option>
                      <option value="Autre">Autre</option>
                    </select>

                    <label>Notes (facultatif)</label>
                    <textarea
                      value={notesVente}
                      onChange={(e) => setNotesVente(e.target.value)}
                      placeholder="Informations complémentaires"
                    />

                    <h3>Total : {monnaie(totalVente())}</h3>

                    <button type="submit">
                      Enregistrer la vente
                    </button>
                  </form>
                </div>

                <div className="panel">
                  <h2>Historique des ventes</h2>

                  {ventes.length === 0 ? (
                    <p className="muted">Aucune vente enregistrée.</p>
                  ) : (
                    ventes.map((v) => (
                      <div className="record" key={v.id}>
                        <div>
                          <h3>Vente #{String(v.id).slice(0, 8)}</h3>

                          <p>
                            Client :{" "}
                            {v.client_id
                              ? nomDuClient(v.client_id)
                              : "Client non renseigné"}
                          </p>

                          <p>
                            Date :{" "}
                            {new Date(
                              v.date_vente || v.created_at
                            ).toLocaleDateString("fr-FR")}
                          </p>

                          <p>Total : {monnaie(v.montant_total)}</p>

                          <p>
                            Paiement : {v.mode_paiement || "Non renseigné"}
                          </p>

                          {articlesVente
                            .filter((a) => a.vente_id === v.id)
                            .map((a, index) => (
                              <p key={a.id || index}>
                                {nomDuProduit(a.produit_id)} × {a.quantite}
                              </p>
                            ))}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </section>
            )}

            {page === "factures" && (
              <section className="panel">
                <h2>Gestion des factures</h2>

                <p>
                  Cet espace est réservé à la création et à la consultation
                  des factures de vos clients.
                </p>

                <p className="muted">
                  La génération et le téléchargement des factures PDF seront
                  ajoutés dans une prochaine étape.
                </p>
              </section>
            )}
          </main>
        </div>
      )}
    </>
  );
}