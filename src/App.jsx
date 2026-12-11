
import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import "./style.css";

// ==========================================
// CONFIGURATION SUPABASE
// ==========================================

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
);

// ==========================================
// FORMATAGE MONÉTAIRE
// ==========================================

const monnaie = (montant) =>
  new Intl.NumberFormat("fr-FR").format(
    Number(montant || 0)
  ) + " F CFA";

// ==========================================
// APPLICATION SELL PILOT AI
// ==========================================

export default function App() {

  // ========================================
  // AUTHENTIFICATION
  // ========================================

  const [user, setUser] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [inscription, setInscription] = useState(false);
  const [chargement, setChargement] = useState(true);
  const [message, setMessage] = useState("");
  const [page, setPage] = useState("dashboard");

  // ========================================
  // DONNÉES PRINCIPALES
  // ========================================

  const [produits, setProduits] = useState([]);
  const [clients, setClients] = useState([]);
  const [commandes, setCommandes] = useState([]);
  const [ventes, setVentes] = useState([]);
  const [articlesVente, setArticlesVente] = useState([]);

  // ========================================
  // FORMULAIRE PRODUITS
  // ========================================

  const [nom, setNom] = useState("");
  const [prix, setPrix] = useState("");
  const [stock, setStock] = useState("");
  const [produitModifie, setProduitModifie] = useState(null);

  // ========================================
  // FORMULAIRE CLIENTS
  // ========================================

  const [nomClient, setNomClient] = useState("");
  const [telephoneClient, setTelephoneClient] = useState("");
  const [emailClient, setEmailClient] = useState("");
  const [adresseClient, setAdresseClient] = useState("");
  const [clientModifie, setClientModifie] = useState(null);

  // ========================================
  // FORMULAIRE COMMANDES
  // ========================================

  const [clientCommande, setClientCommande] = useState("");
  const [lignes, setLignes] = useState([
    { produit_id: "", quantite: 1 }
  ]);
  const [commandeModifiee, setCommandeModifiee] = useState(null);
  const [modePaiement, setModePaiement] = useState("Espèces");
  const [notesCommande, setNotesCommande] = useState("");

  // ========================================
  // FORMULAIRE VENTES
  // ========================================

  const [clientVente, setClientVente] = useState("");
  const [modePaiementVente, setModePaiementVente] =
    useState("Espèces");
  const [notesVente, setNotesVente] = useState("");
  const [lignesVente, setLignesVente] = useState([
    { produit_id: "", quantite: 1 }
  ]);

  // ========================================
  // FORMULAIRE FACTURES
  // ========================================

  const [factures, setFactures] = useState([]);
  const [articlesFacture, setArticlesFacture] = useState([]);
  const [clientFacture, setClientFacture] = useState("");
  const [lignesFacture, setLignesFacture] = useState([
    { produit_id: "", quantite: 1 }
  ]);
  const [modePaiementFacture, setModePaiementFacture] =
    useState("Espèces");
  const [statutFacture, setStatutFacture] =
    useState("Impayée");
  const [dateEcheanceFacture, setDateEcheanceFacture] =
    useState("");
  const [notesFacture, setNotesFacture] = useState("");
  const [factureSelectionnee, setFactureSelectionnee] =
    useState(null);
  const [chargementFacture, setChargementFacture] =
    useState(false);

  // ========================================
  // SESSION UTILISATEUR
  // ========================================

  useEffect(() => {
    verifierSession();

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user || null);
        setChargement(false);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  // ========================================
  // VÉRIFIER LA SESSION
  // ========================================

  async function verifierSession() {
    const { data, error } =
      await supabase.auth.getSession();

    if (error) {
      setMessage(error.message);
    }

    setUser(data?.session?.user || null);
    setChargement(false);
  }

  // ========================================
  // CONNEXION
  // ========================================

  async function connexion(e) {
    e.preventDefault();
    setMessage("");
    setChargement(true);

    const { error } =
      await supabase.auth.signInWithPassword({
        email,
        password
      });

    if (error) {
      setMessage(error.message);
    }

    setChargement(false);
  }

  // ========================================
  // INSCRIPTION
  // ========================================

  async function inscriptionCompte(e) {
    e.preventDefault();
    setMessage("");
    setChargement(true);

    const { error } =
      await supabase.auth.signUp({
        email,
        password
      });

    if (error) {
      setMessage(error.message);
    } else {
      setMessage(
        "Inscription envoyée. Vérifie ton e-mail si demandé."
      );
    }

    setChargement(false);
  }

  // ========================================
  // DÉCONNEXION
  // ========================================

  async function deconnexion() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      setMessage(error.message);
    } else {
      setUser(null);
      setPage("dashboard");
      setMessage("");
    }
  }

  // ========================================
  // CHARGEMENT DES PRODUITS
  // ========================================

  async function chargerProduits() {
    if (!user) return;

    const { data, error } = await supabase
      .from("produits")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error(error);
      return;
    }

    setProduits(data || []);
  }

  // ========================================
  // CHARGEMENT DES CLIENTS
  // ========================================

  async function chargerClients() {
    if (!user) return;

    const { data, error } = await supabase
      .from("clients")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error(error);
      return;
    }

    setClients(data || []);
  }

  // ========================================
  // CHARGEMENT DES COMMANDES
  // ========================================

  async function chargerCommandes() {
    if (!user) return;

    const { data, error } = await supabase
      .from("commandes")
      .select("*, commande_articles(*)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error(error);
      return;
    }

    setCommandes(data || []);
  }

  // ========================================
  // CHARGEMENT DES VENTES
  // ========================================

  async function chargerVentes() {
    if (!user) return;

    const { data, error } = await supabase
      .from("Vente")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error(error);
      return;
    }

    setVentes(data || []);

    const { data: articles, error: erreurArticles } =
      await supabase
        .from("vente_articles")
        .select("*")
        .eq("user_id", user.id);

    if (erreurArticles) {
      console.error(erreurArticles);
      return;
    }

    setArticlesVente(articles || []);
  }

  // ========================================
  // CHARGEMENT DES FACTURES
  // ========================================

  async function chargerFactures() {
    if (!user) return;

    const { data, error } = await supabase
      .from("factures")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Erreur factures :", error);
      setMessage("Impossible de charger les factures.");
      return;
    }

    setFactures(data || []);

    const { data: articles, error: erreurArticles } =
      await supabase
        .from("facture_articles")
        .select("*")
        .eq("user_id", user.id);

    if (erreurArticles) {
      console.error("Erreur articles :", erreurArticles);
      return;
    }

    setArticlesFacture(articles || []);
  }

  // ========================================
  // CHARGER TOUTES LES DONNÉES
  // ========================================

  async function chargerDonnees() {
    if (!user) return;

    await Promise.all([
      chargerProduits(),
      chargerClients(),
      chargerCommandes(),
      chargerVentes(),
      chargerFactures()
    ]);
  }

  // ========================================
  // ACTUALISATION APRÈS CONNEXION
  // ========================================

  useEffect(() => {
    if (user) {
      chargerDonnees();
    }
  }, [user]);

  // ========================================
  // RECHARGER SELON LA PAGE
  // ========================================

  useEffect(() => {
    if (!user) return;

    if (page === "factures") {
      chargerFactures();
    }

    if (page === "commandes") {
      chargerCommandes();
    }

    if (page === "ventes") {
      chargerVentes();
    }
  }, [page, user]);

  // ========================================
  // GESTION DES PRODUITS
  // ========================================

  function viderFormulaireProduit() {
    setNom("");
    setPrix("");
    setStock("");
    setProduitModifie(null);
  }

  function preparerModificationProduit(produit) {
    setNom(produit.nom || "");
    setPrix(produit.prix || "");
    setStock(produit.stock || "");
    setProduitModifie(produit);
    setPage("produits");
  }

  async function enregistrerProduit(e) {
    e.preventDefault();

    if (!nom.trim() || Number(prix) < 0 || Number(stock) < 0) {
      setMessage("Vérifie les informations du produit.");
      return;
    }

    const donnees = {
      nom: nom.trim(),
      prix: Number(prix),
      stock: Number(stock),
      user_id: user.id
    };

    let resultat;

    if (produitModifie) {
      resultat = await supabase
        .from("produits")
        .update(donnees)
        .eq("id", produitModifie.id)
        .eq("user_id", user.id);
    } else {
      resultat = await supabase
        .from("produits")
        .insert([donnees]);
    }

    if (resultat.error) {
      setMessage(resultat.error.message);
      return;
    }

    viderFormulaireProduit();
    await chargerProduits();
    setMessage("Produit enregistré avec succès.");
  }

  async function supprimerProduit(id) {
    if (!window.confirm("Supprimer ce produit ?")) return;

    const { error } = await supabase
      .from("produits")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id);

    if (error) {
      setMessage(error.message);
      return;
    }

    await chargerProduits();
    setMessage("Produit supprimé.");
  }

  // ========================================
  // GESTION DES CLIENTS
  // ========================================

  function viderFormulaireClient() {
    setNomClient("");
    setTelephoneClient("");
    setEmailClient("");
    setAdresseClient("");
    setClientModifie(null);
  }

  function preparerModificationClient(client) {
    setNomClient(client.nom || "");
    setTelephoneClient(client.telephone || "");
    setEmailClient(client.email || "");
    setAdresseClient(client.adresse || "");
    setClientModifie(client);
    setPage("clients");
  }

  async function enregistrerClient(e) {
    e.preventDefault();

    if (!nomClient.trim()) {
      setMessage("Le nom du client est obligatoire.");
      return;
    }

    const donnees = {
      nom: nomClient.trim(),
      telephone: telephoneClient,
      email: emailClient,
      adresse: adresseClient,
      user_id: user.id
    };

    let resultat;

    if (clientModifie) {
      resultat = await supabase
        .from("clients")
        .update(donnees)
        .eq("id", clientModifie.id)
        .eq("user_id", user.id);
    } else {
      resultat = await supabase
        .from("clients")
        .insert([donnees]);
    }

    if (resultat.error) {
      setMessage(resultat.error.message);
      return;
    }

    viderFormulaireClient();
    await chargerClients();
    setMessage("Client enregistré avec succès.");
  }

  async function supprimerClient(id) {
    if (!window.confirm("Supprimer ce client ?")) return;

    const { error } = await supabase
      .from("clients")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id);

    if (error) {
      setMessage(error.message);
      return;
    }

    await chargerClients();
    setMessage("Client supprimé.");
  }

  // ========================================
  // GESTION DES COMMANDES
  // ========================================

  function ajouterLigneCommande() {
    setLignes([
      ...lignes,
      { produit_id: "", quantite: 1 }
    ]);
  }

  function modifierLigneCommande(index, champ, valeur) {
    setLignes((anciennes) =>
      anciennes.map((ligne, i) =>
        i === index ? { ...ligne, [champ]: valeur } : ligne
      )
    );
  }

  function supprimerLigneCommande(index) {
    setLignes((anciennes) =>
      anciennes.filter((_, i) => i !== index)
    );
  }

  function totalCommande() {
    return lignes.reduce((total, ligne) => {
      const produit = produits.find(
        (p) => p.id === ligne.produit_id
      );

      return total + (
        Number(produit?.prix || 0) *
        Number(ligne.quantite || 0)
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

    if (!clientCommande) {
      setMessage("Sélectionne un client.");
      return;
    }

    const articles = lignes
      .filter((ligne) => ligne.produit_id && Number(ligne.quantite) > 0)
      .map((ligne) => ({
        produit_id: ligne.produit_id,
        quantite: Number(ligne.quantite)
      }));

    if (articles.length === 0) {
      setMessage("Ajoute au moins un article.");
      return;
    }

    const { error } = await supabase.rpc(
      commandeModifiee ? "modifier_commande" : "creer_commande",
      {
        p_client_id: clientCommande,
        p_articles: articles,
        p_mode_paiement: modePaiement,
        p_notes: notesCommande
      }
    );

    if (error) {
      setMessage(error.message);
      return;
    }

    viderCommande();
    await chargerCommandes();
    await chargerProduits();
    setMessage("Commande enregistrée avec succès.");
  }

  function preparerModificationCommande(commande) {
    setClientCommande(commande.client_id || "");
    setCommandeModifiee(commande);
    setModePaiement(commande.mode_paiement || "Espèces");
    setNotesCommande(commande.notes || "");

    const articles = commande.commande_articles || [];

    setLignes(
      articles.length
        ? articles.map((a) => ({
            produit_id: a.produit_id,
            quantite: a.quantite
          }))
        : [{ produit_id: "", quantite: 1 }]
    );

    setPage("commandes");
  }

  async function supprimerCommande(id) {
    if (!window.confirm("Supprimer cette commande ?")) return;

    const { error } = await supabase.rpc(
      "supprimer_commande",
      { p_commande_id: id }
    );

    if (error) {
      setMessage(error.message);
      return;
    }

    await chargerCommandes();
    await chargerProduits();
    setMessage("Commande supprimée.");
  }

  // ========================================
  // GESTION DES VENTES
  // ========================================

  function ajouterLigneVente() {
    setLignesVente([
      ...lignesVente,
      { produit_id: "", quantite: 1 }
    ]);
  }

  function modifierLigneVente(index, champ, valeur) {
    setLignesVente((anciennes) =>
      anciennes.map((ligne, i) =>
        i === index ? { ...ligne, [champ]: valeur } : ligne
      )
    );
  }

  function supprimerLigneVente(index) {
    setLignesVente((anciennes) =>
      anciennes.filter((_, i) => i !== index)
    );
  }

  function totalVente() {
    return lignesVente.reduce((total, ligne) => {
      const produit = produits.find(
        (p) => p.id === ligne.produit_id
      );

      return total + (
        Number(produit?.prix || 0) *
        Number(ligne.quantite || 0)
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

    const articles = lignesVente
      .filter((ligne) => ligne.produit_id && Number(ligne.quantite) > 0)
      .map((ligne) => ({
        produit_id: ligne.produit_id,
        quantite: Number(ligne.quantite)
      }));

    if (articles.length === 0) {
      setMessage("Ajoute au moins un article à la vente.");
      return;
    }

    const { error } = await supabase.rpc(
      "enregistrer_vente",
      {
        p_client_id: clientVente || null,
        p_articles: articles,
        p_mode_paiement: modePaiementVente,
        p_notes: notesVente
      }
    );

    if (error) {
      setMessage(error.message);
      return;
    }

    viderVente();
    await chargerVentes();
    await chargerProduits();
    setMessage("Vente enregistrée avec succès.");
  }

  // ========================================
  // OUTILS GÉNÉRAUX
  // ========================================

  function nomDuClient(id) {
    return clients.find((c) => c.id === id)?.nom || "Client inconnu";
  }

  function nomDuProduit(id) {
    return produits.find((p) => p.id === id)?.nom || "Produit inconnu";
  }

  const totalStock = produits.reduce(
    (total, p) => total + Number(p.stock || 0),
    0
  );

  const valeurStock = produits.reduce(
    (total, p) =>
      total + Number(p.stock || 0) * Number(p.prix || 0),
    0
  );

  const totalCommandes = commandes.length;
  const totalProduits = produits.length;
  const totalClients = clients.length;

  // ========================================
  // GESTION DES FACTURES
  // ========================================

  function ajouterLigneFacture() {
    setLignesFacture((anciennes) => [
      ...anciennes,
      { produit_id: "", quantite: 1 }
    ]);
  }

  function modifierLigneFacture(index, champ, valeur) {
    setLignesFacture((anciennes) =>
      anciennes.map((ligne, i) =>
        i === index
          ? { ...ligne, [champ]: valeur }
          : ligne
      )
    );
  }

  function supprimerLigneFacture(index) {
    setLignesFacture((anciennes) =>
      anciennes.filter((_, i) => i !== index)
    );
  }

  function totalFacture() {
    return lignesFacture.reduce((total, ligne) => {
      const produit = produits.find(
        (p) => p.id === ligne.produit_id
      );

      return total +
        Number(produit?.prix || 0) *
        Number(ligne.quantite || 0);
    }, 0);
  }

  function viderFacture() {
    setClientFacture("");
    setLignesFacture([
      { produit_id: "", quantite: 1 }
    ]);
    setModePaiementFacture("Espèces");
    setStatutFacture("Impayée");
    setDateEcheanceFacture("");
    setNotesFacture("");
    setFactureSelectionnee(null);
  }

  // ========================================
  // ENREGISTRER UNE FACTURE
  // ========================================

  async function enregistrerFacture(e) {
    e.preventDefault();

    if (!clientFacture) {
      setMessage("Sélectionne un client.");
      return;
    }

    const articles = lignesFacture
      .filter(
        (ligne) =>
          ligne.produit_id &&
          Number.isInteger(Number(ligne.quantite)) &&
          Number(ligne.quantite) > 0
      );

    if (articles.length === 0) {
      setMessage("Ajoute au moins un article valide.");
      return;
    }

    const lignesEnregistrees = articles.map((ligne) => {
      const produit = produits.find(
        (p) => p.id === ligne.produit_id
      );

      return {
        user_id: user.id,
        produit_id: ligne.produit_id,
        nom_produit: produit.nom,
        quantite: Number(ligne.quantite),
        prix_unitaire: Number(produit.prix),
        montant_ligne:
          Number(produit.prix) * Number(ligne.quantite)
      };
    });

    const montantTotal = lignesEnregistrees.reduce(
      (total, ligne) => total + ligne.montant_ligne,
      0
    );

    setChargementFacture(true);
    setMessage("");

    const numeroFacture =
      "FAC-" + Date.now();

    const { data: facture, error: erreurFacture } =
      await supabase
        .from("factures")
        .insert([{
          user_id: user.id,
          client_id: clientFacture,
          numero_facture: numeroFacture,
          montant_total: montantTotal,
          statut: statutFacture,
          date_echeance: dateEcheanceFacture || null,
          mode_paiement: modePaiementFacture,
          notes: notesFacture,
          date_facture: new Date().toISOString()
        }])
        .select()
        .single();

    if (erreurFacture) {
      setMessage(erreurFacture.message);
      setChargementFacture(false);
      return;
    }

    const articlesAvecFacture = lignesEnregistrees.map(
      (ligne) => ({
        ...ligne,
        facture_id: facture.id
      })
    );

    const { error: erreurArticles } = await supabase
      .from("facture_articles")
      .insert(articlesAvecFacture);

    if (erreurArticles) {
      await supabase
        .from("factures")
        .delete()
        .eq("id", facture.id)
        .eq("user_id", user.id);

      setMessage(
        "Erreur lors de l'enregistrement des articles : " +
        erreurArticles.message
      );

      setChargementFacture(false);
      return;
    }

    viderFacture();
    await chargerFactures();

    setMessage(
      "Facture " + numeroFacture +
      " enregistrée avec succès."
    );

    setChargementFacture(false);
  }

  // ========================================
  // CONSULTER UNE FACTURE
  // ========================================

  function consulterFacture(facture) {
    setFactureSelectionnee(facture);
  }

  // ========================================
  // SUPPRIMER UNE FACTURE
  // ========================================

  async function supprimerFacture(id) {
    if (!window.confirm("Supprimer définitivement cette facture ?")) {
      return;
    }

    const { error: erreurArticles } = await supabase
      .from("facture_articles")
      .delete()
      .eq("facture_id", id)
      .eq("user_id", user.id);

    if (erreurArticles) {
      setMessage(erreurArticles.message);
      return;
    }

    const { error } = await supabase
      .from("factures")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id);

    if (error) {
      setMessage(error.message);
      return;
    }

    setFactureSelectionnee(null);
    await chargerFactures();
    setMessage("Facture supprimée.");
  }

  // ========================================
  // MODIFIER LE STATUT D'UNE FACTURE
  // ========================================

  async function modifierStatutFacture(id, statut) {
    const { error } = await supabase
      .from("factures")
      .update({ statut })
      .eq("id", id)
      .eq("user_id", user.id);

    if (error) {
      setMessage(error.message);
      return;
    }

    await chargerFactures();

    if (factureSelectionnee?.id === id) {
      setFactureSelectionnee({
        ...factureSelectionnee,
        statut
      });
    }

    setMessage("Statut de la facture mis à jour.");
  }

  // ========================================
  // INTERFACE DE SELL PILOT AI
  // ========================================

  if (chargement) {
    return (
      <div className="auth-container">
        <div className="auth-card">
          <h2>SELL PILOT AI</h2>
          <p>Chargement de votre espace...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="auth-container">
        <div className="auth-card">
          <h1>SELL PILOT AI</h1>
          <p>Gérez votre commerce simplement et efficacement.</p>

          <form
            className="data-form"
            onSubmit={inscription ? inscriptionCompte : connexion}
          >
            <label>Adresse e-mail</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="exemple@email.com"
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
              {inscription ? "Créer mon compte" : "Se connecter"}
            </button>
          </form>

          {message && <p className="message">{message}</p>}

          <button
            className="secondary-button"
            type="button"
            onClick={() => {
              setInscription(!inscription);
              setMessage("");
            }}
          >
            {inscription
              ? "J'ai déjà un compte"
              : "Créer un compte"}
          </button>
        </div>
      </div>
    );
  }

  const articlesFactureSelectionnee =
    factureSelectionnee
      ? articlesFacture.filter(
          (a) => a.facture_id === factureSelectionnee.id
        )
      : [];

  return (
    <div className="app-shell">

      {/* MENU LATÉRAL */}

      <aside className="sidebar">
        <div className="brand">
          <h2>SELL PILOT AI</h2>
          <span>Gestion commerciale</span>
        </div>

        <nav className="nav">
          <button
            className={page === "dashboard" ? "active" : ""}
            onClick={() => setPage("dashboard")}
          >
            Tableau de bord
          </button>

          <button
            className={page === "produits" ? "active" : ""}
            onClick={() => setPage("produits")}
          >
            Produits
          </button>

          <button
            className={page === "clients" ? "active" : ""}
            onClick={() => setPage("clients")}
          >
            Clients
          </button>

          <button
            className={page === "commandes" ? "active" : ""}
            onClick={() => setPage("commandes")}
          >
            Commandes
          </button>

          <button
            className={page === "ventes" ? "active" : ""}
            onClick={() => setPage("ventes")}
          >
            Ventes
          </button>

          <button
            className={page === "factures" ? "active" : ""}
            onClick={() => {
              setPage("factures");
              setFactureSelectionnee(null);
            }}
          >
            Factures
          </button>
        </nav>

        <div className="sidebar-footer">
          <button
            className="danger-button"
            onClick={deconnexion}
          >
            Déconnexion
          </button>
        </div>
      </aside>

      {/* CONTENU PRINCIPAL */}

      <main className="main-content">

        <header className="topbar">
          <div>
            <h2>
              {page === "dashboard" && "Tableau de bord"}
              {page === "produits" && "Gestion des produits"}
              {page === "clients" && "Gestion des clients"}
              {page === "commandes" && "Gestion des commandes"}
              {page === "ventes" && "Gestion des ventes"}
              {page === "factures" && "Gestion des factures"}
            </h2>

            <p>Gérez votre commerce simplement et efficacement.</p>
          </div>
        </header>

        {message && (
          <div className="message">
            {message}
          </div>
        )}

        {/* TABLEAU DE BORD */}

        {page === "dashboard" && (
          <>
            <section className="stats-grid">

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

            </section>

            <section className="panel">
              <h3>Bienvenue sur SELL PILOT AI</h3>
              <p>
                Votre espace de gestion commerciale est prêt.
                Retrouvez vos produits, vos clients, vos commandes,
                vos ventes et vos factures depuis le menu.
              </p>
            </section>
          </>
        )}

        {/* PRODUITS */}

        {page === "produits" && (
          <section className="content-grid">

            <div className="panel">
              <h3>
                {produitModifie
                  ? "Modifier un produit"
                  : "Ajouter un produit"}
              </h3>

              <form className="data-form" onSubmit={enregistrerProduit}>
                <label>Nom du produit</label>
                <input
                  value={nom}
                  onChange={(e) => setNom(e.target.value)}
                  placeholder="Nom du produit"
                  required
                />

                <label>Prix de vente (F CFA)</label>
                <input
                  type="number"
                  min="0"
                  value={prix}
                  onChange={(e) => setPrix(e.target.value)}
                  required
                />

                <label>Quantité en stock</label>
                <input
                  type="number"
                  min="0"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  required
                />

                <button type="submit">
                  {produitModifie ? "Enregistrer les modifications" : "Ajouter le produit"}
                </button>

                {produitModifie && (
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={viderFormulaireProduit}
                  >
                    Annuler
                  </button>
                )}
              </form>
            </div>

            <div className="panel">
              <h3>Liste des produits ({produits.length})</h3>

              {produits.length === 0 && (
                <p className="muted">Aucun produit enregistré.</p>
              )}

              {produits.map((p) => (
                <div className="record" key={p.id}>
                  <div>
                    <strong>{p.nom}</strong>
                    <p>{monnaie(p.prix)} · Stock : {p.stock}</p>
                  </div>

                  <div className="record-actions">
                    <button
                      className="secondary-button"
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
              ))}
            </div>

          </section>
        )}

        {/* CLIENTS */}

        {page === "clients" && (
          <section className="content-grid">

            <div className="panel">
              <h3>
                {clientModifie
                  ? "Modifier un client"
                  : "Ajouter un client"}
              </h3>

              <form className="data-form" onSubmit={enregistrerClient}>
                <label>Nom du client</label>
                <input
                  value={nomClient}
                  onChange={(e) => setNomClient(e.target.value)}
                  placeholder="Nom complet"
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
                <textarea
                  value={adresseClient}
                  onChange={(e) => setAdresseClient(e.target.value)}
                  placeholder="Adresse du client"
                />

                <button type="submit">
                  {clientModifie ? "Enregistrer les modifications" : "Ajouter le client"}
                </button>

                {clientModifie && (
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={viderFormulaireClient}
                  >
                    Annuler
                  </button>
                )}
              </form>
            </div>

            <div className="panel">
              <h3>Liste des clients ({clients.length})</h3>

              {clients.length === 0 && (
                <p className="muted">Aucun client enregistré.</p>
              )}

              {clients.map((c) => (
                <div className="record" key={c.id}>
                  <div>
                    <strong>{c.nom}</strong>
                    <p>{c.telephone || "Téléphone non renseigné"}</p>
                    <p>{c.email || ""}</p>
                  </div>

                  <div className="record-actions">
                    <button
                      className="secondary-button"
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
              ))}
            </div>

          </section>
        )}

        {/* COMMANDES */}

        {page === "commandes" && (
          <section className="content-grid">

            <div className="panel">
              <h3>
                {commandeModifiee
                  ? "Modifier une commande"
                  : "Nouvelle commande"}
              </h3>

              <form className="data-form" onSubmit={enregistrerCommande}>
                <label>Client</label>
                <select
                  value={clientCommande}
                  onChange={(e) => setClientCommande(e.target.value)}
                  required
                >
                  <option value="">Sélectionner un client</option>
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nom}
                    </option>
                  ))}
                </select>

                <label>Mode de paiement</label>
                <select
                  value={modePaiement}
                  onChange={(e) => setModePaiement(e.target.value)}
                >
                  <option>Espèces</option>
                  <option>Wave</option>
                  <option>Orange Money</option>
                  <option>MTN Money</option>
                  <option>Moov Money</option>
                  <option>Carte bancaire</option>
                  <option>Virement</option>
                  <option>Autre</option>
                </select>

                <label>Articles</label>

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
                  className="secondary-button"
                  onClick={ajouterLigneCommande}
                >
                  + Ajouter un article
                </button>

                <label>Notes</label>
                <textarea
                  value={notesCommande}
                  onChange={(e) => setNotesCommande(e.target.value)}
                  placeholder="Informations complémentaires"
                />

                <h3>Total : {monnaie(totalCommande())}</h3>

                <button type="submit">
                  {commandeModifiee ? "Enregistrer les modifications" : "Enregistrer la commande"}
                </button>
              </form>
            </div>

            <div className="panel">
              <h3>Historique des commandes</h3>

              {commandes.map((commande) => (
                <div className="record" key={commande.id}>
                  <div>
                    <strong>
                      {nomDuClient(commande.client_id)}
                    </strong>
                    <p>{monnaie(commande.montant_total)}</p>
                    <p>Statut : {commande.statut}</p>
                  </div>

                  <div className="record-actions">
                    <button
                      className="secondary-button"
                      onClick={() => preparerModificationCommande(commande)}
                    >
                      Modifier
                    </button>

                    <button
                      className="danger-button"
                      onClick={() => supprimerCommande(commande.id)}
                    >
                      Supprimer
                    </button>
                  </div>
                </div>
              ))}
            </div>

          </section>
        )}

        {/* VENTES */}

        {page === "ventes" && (
          <section className="content-grid">

            <div className="panel">
              <h3>Enregistrer une vente</h3>

              <form className="data-form" onSubmit={enregistrerVente}>
                <label>Client (facultatif)</label>
                <select
                  value={clientVente}
                  onChange={(e) => setClientVente(e.target.value)}
                >
                  <option value="">Client de passage</option>
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nom}
                    </option>
                  ))}
                </select>

                <label>Mode de paiement</label>
                <select
                  value={modePaiementVente}
                  onChange={(e) => setModePaiementVente(e.target.value)}
                >
                  <option>Espèces</option>
                  <option>Wave</option>
                  <option>Orange Money</option>
                  <option>MTN Money</option>
                  <option>Moov Money</option>
                  <option>Carte bancaire</option>
                  <option>Virement</option>
                  <option>Autre</option>
                </select>

                <label>Articles</label>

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
                        modifierLigneVente(
                          index,
                          "quantite",
                          e.target.value
                        )
                      }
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
                  className="secondary-button"
                  onClick={ajouterLigneVente}
                >
                  + Ajouter un article
                </button>

                <label>Notes</label>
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
              <h3>Historique des ventes</h3>

              {ventes.map((vente) =>
    <div className="record" key={vente.id}>
      <div>
        <strong>
          {vente.client_id
            ? nomDuClient(vente.client_id)
            : "Client de passage"}
        </strong>
        <p>{monnaie(vente.montant_total)}</p>
        <p>{vente.mode_paiement || "Paiement non précisé"}</p>
      </div>
    </div>
  ))}
</div>

</section>
)}

{/* FACTURES */}

{page === "factures" && (
  <section className="panel">

    {!factureSelectionnee ? (
      <>
        <h3>Créer une nouvelle facture</h3>

        <form
          className="data-form"
          onSubmit={enregistrerFacture}
        >
          <label>Client</label>
          <select
            value={clientFacture}
            onChange={(e) => setClientFacture(e.target.value)}
            required
          >
            <option value="">Sélectionner un client</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nom}
              </option>
            ))}
          </select>

          <label>Date d'échéance</label>
          <input
            type="date"
            value={dateEcheanceFacture}
            onChange={(e) => setDateEcheanceFacture(e.target.value)}
          />

          <label>Mode de paiement</label>
          <select
            value={modePaiementFacture}
            onChange={(e) => setModePaiementFacture(e.target.value)}
          >
            <option>Espèces</option>
            <option>Wave</option>
            <option>Orange Money</option>
            <option>MTN Money</option>
            <option>Moov Money</option>
            <option>Carte bancaire</option>
            <option>Virement</option>
            <option>Autre</option>
          </select>

          <label>Statut</label>
          <select
            value={statutFacture}
            onChange={(e) => setStatutFacture(e.target.value)}
          >
            <option>Impayée</option>
            <option>Payée</option>
            <option>En attente</option>
          </select>

          <h3>Articles de la facture</h3>

          {lignesFacture.map((ligne, index) => (
            <div className="order-line" key={index}>
              <select
                value={ligne.produit_id}
                onChange={(e) =>
                  modifierLigneFacture(
                    index,
                    "produit_id",
                    e.target.value
                  )
                }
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
                  modifierLigneFacture(
                    index,
                    "quantite",
                    e.target.value
                  )
                }
              />

              <button
                type="button"
                className="danger-button"
                onClick={() => supprimerLigneFacture(index)}
              >
                Retirer
              </button>
            </div>
          ))}

          <button
            type="button"
            className="secondary-button"
            onClick={ajouterLigneFacture}
          >
            + Ajouter un article
          </button>

          <label>Notes</label>
          <textarea
            value={notesFacture}
            onChange={(e) => setNotesFacture(e.target.value)}
            placeholder="Informations complémentaires"
          />

          <h2>Total : {monnaie(totalFacture())}</h2>

          <button
            type="submit"
            disabled={chargementFacture}
          >
            {chargementFacture
              ? "Enregistrement..."
              : "Créer la facture"}
          </button>
        </form>

        <hr />

        <h3>Historique des factures</h3>

        {factures.length === 0 && (
          <p className="muted">
            Aucune facture enregistrée.
          </p>
        )}

        {factures.map((facture) => (
          <div className="record" key={facture.id}>
            <div>
              <strong>{facture.numero_facture}</strong>
              <p>{nomDuClient(facture.client_id)}</p>
              <p>{monnaie(facture.montant_total)}</p>
              <p>Statut : {facture.statut}</p>
            </div>

            <div className="record-actions">
              <button
                className="secondary-button"
                onClick={() => consulterFacture(facture)}
              >
                Consulter
              </button>

              <button
                className="danger-button"
                onClick={() => supprimerFacture(facture.id)}
              >
                Supprimer
              </button>
            </div>
          </div>
        ))}
      </>
    ) : (
      <div className="invoice-print">
        <h2>SELL PILOT AI</h2>
        <h3>FACTURE</h3>

        <h4>{factureSelectionnee.numero_facture}</h4>

        <p>
          Date :{" "}
          {new Date(
            factureSelectionnee.date_facture ||
            factureSelectionnee.created_at
          ).toLocaleDateString("fr-FR")}
        </p>

        <p>
          Client : {nomDuClient(factureSelectionnee.client_id)}
        </p>

        <p>
          Échéance :{" "}
          {factureSelectionnee.date_echeance
            ? new Date(
                factureSelectionnee.date_echeance
              ).toLocaleDateString("fr-FR")
            : "Non précisée"}
        </p>

        <hr />

        <h3>Détail des articles</h3>

        {articlesFactureSelectionnee.map((article) => (
          <div className="record" key={article.id}>
            <div>
              <strong>{article.nom_produit}</strong>
              <p>
                Quantité : {article.quantite} ×{" "}
                {monnaie(article.prix_unitaire)}
              </p>
            </div>

            <strong>{monnaie(article.montant_ligne)}</strong>
          </div>
        ))}

        <hr />

        <h2>
          TOTAL : {monnaie(factureSelectionnee.montant_total)}
        </h2>

        <p>
          Mode de paiement :{" "}
          {factureSelectionnee.mode_paiement || "Non précisé"}
        </p>

        <p>Statut : {factureSelectionnee.statut}</p>

        {factureSelectionnee.notes && (
          <p>Notes : {factureSelectionnee.notes}</p>
        )}

        <div className="record-actions no-print">
          <button onClick={() => window.print()}>
            Imprimer / Enregistrer en PDF
          </button>

          <button
            className="secondary-button"
            onClick={() =>
              modifierStatutFacture(
                factureSelectionnee.id,
                "Payée"
              )
            }
          >
            Marquer comme payée
          </button>

          <button
            className="secondary-button"
            onClick={() => setFactureSelectionnee(null)}
          >
            Retour
          </button>
        </div>
      </div>
    )}

  </section>
)}

</main>
</div>
);
}

