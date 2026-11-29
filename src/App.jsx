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
    { produit_id: "", quantite: 1 },
  ]);
  const [commandeModifiee, setCommandeModifiee] = useState(null);

  const [clientVente, setClientVente] = useState("");
  const [modePaiementVente, setModePaiementVente] = useState("Espèces");
  const [notesVente, setNotesVente] = useState("");
  const [lignesVente, setLignesVente] = useState([
    { produit_id: "", quantite: 1 },
  ]);

  useEffect(() => {
    verifierSession();

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user || null);
      }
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
    if (user && page === "commandes") {
      chargerCommandes();
    }
    if (user && page === "ventes") {
      chargerVentes();
    }
  }, [page, user]);

  async function verifierSession() {
    const { data } = await supabase.auth.getSession();
    setUser(data.session?.user || null);
  }

  async function connexion(e) {
    e.preventDefault();
    setChargement(true);
    setMessage("");

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setChargement(false);
    if (error) setMessage(error.message);
  }

  async function inscriptionCompte(e) {
    e.preventDefault();
    setChargement(true);
    setMessage("");

    const { error } = await supabase.auth.signUp({
      email,
      password,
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
    await Promise.all([chargerProduits(), chargerClients()]);
  }

  async function chargerProduits() {
    const { data, error } = await supabase
      .from("produits")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error) setProduits(data || []);
    else console.error(error);
  }

  async function chargerClients() {
    const { data, error } = await supabase
      .from("clients")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error) setClients(data || []);
    else console.error(error);
  }

  async function chargerCommandes() {
    const { data, error } = await supabase
      .from("commandes")
      .select("*, clients(nom_complet), commande_articles(*)")
      .order("created_at", { ascending: false });

    if (!error) setCommandes(data || []);
    else {
      console.error(error);
      setMessage("Impossible de charger les commandes.");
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
    } else {
      setArticlesVente(articles || []);
    }
  }

  async function enregistrerProduit(e) {
    e.preventDefault();
    setMessage("");

    if (!nom.trim() || Number(prix) < 0 || Number(stock) < 0) {
      setMessage("Vérifie les informations du produit.");
      return;
    }

    const valeurs = {
      nom: nom.trim(),
      prix: Number(prix),
      quantite_stock: Number(stock),
      user_id: user.id,
    };

    let resultat;

    if (produitModifie) {
      resultat = await supabase
        .from("produits")
        .update(valeurs)
        .eq("id", produitModifie.id);
    } else {
      resultat = await supabase.from("produits").insert(valeurs);
    }

    if (resultat.error) {
      setMessage(resultat.error.message);
      return;
    }

    setNom("");
    setPrix("");
    setStock("");
    setProduitModifie(null);
    setMessage("Produit enregistré avec succès.");
    chargerProduits();
  }

  function preparerModificationProduit(produit) {
    setProduitModifie(produit);
    setNom(produit.nom || "");
    setPrix(String(produit.prix || ""));
    setStock(String(produit.quantite_stock || 0));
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
    chargerProduits();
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
      user_id: user.id,
    };

    let resultat;

    if (clientModifie) {
      resultat = await supabase
        .from("clients")
        .update(valeurs)
        .eq("id", clientModifie.id);
    } else {
      resultat = await supabase.from("clients").insert(valeurs);
    }

    if (resultat.error) {
      setMessage(resultat.error.message);
      return;
    }

    viderFormulaireClient();
    setMessage("Client enregistré avec succès.");
    chargerClients();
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
    chargerClients();
  }

  function ajouterLigneCommande() {
    setLignes([...lignes, { produit_id: "", quantite: 1 }]);
  }

  function modifierLigneCommande(index, champ, valeur) {
    setLignes((anciennes) =>
      anciennes.map((ligne, i) =>
        i === index ? { ...ligne, [champ]: valeur } : ligne
      )
    );
  }

  function supprimerLigneCommande(index) {
    setLignes((anciennes) => anciennes.filter((_, i) => i !== index));
  }

  function viderCommande() {
    setClientCommande("");
    setLignes([{ produit_id: "", quantite: 1 }]);
    setCommandeModifiee(null);
  }

  async function enregistrerCommande(e) {
    e.preventDefault();
    setMessage("");

    const articles = lignes
      .filter((ligne) => ligne.produit_id && Number(ligne.quantite) > 0)
      .map((ligne) => ({
        produit_id: ligne.produit_id,
        quantite: Number(ligne.quantite),
      }));

    if (!articles.length) {
      setMessage("Ajoute au moins un produit à la commande.");
      return;
    }

    if (new Set(articles.map((a) => a.produit_id)).size !== articles.length) {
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
          p_articles: articles,
        }
      : {
          p_client_id: clientCommande || null,
          p_articles: articles,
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

  async function supprimerCommande(id) {
    if (!window.confirm("Veux-tu vraiment supprimer cette commande ?")) return;

    const { error } = await supabase.rpc("supprimer_commande", {
      p_commande_id: id,
    });

    if (error) {
      setMessage(error.message);
      return;
    }

    setMessage("Commande supprimée.");
    await chargerCommandes();
    await chargerProduits();
  }

  function preparerModificationCommande(commande) {
    setCommandeModifiee(commande);
    setClientCommande(commande.client_id || "");

    const articles = (commande.commande_articles || []).map((article) => ({
      produit_id: article.produit_id,
      quantite: article.quantite,
    }));

    setLignes(articles.length ? articles : [{ produit_id: "", quantite: 1 }]);
    setPage("commandes");
  }

  function viderVente() {
    setClientVente("");
    setModePaiementVente("Espèces");
    setNotesVente("");
    setLignesVente([{ produit_id: "", quantite: 1 }]);
  }

  function ajouterLigneVente() {
    setLignesVente((anciennes) => [
      ...anciennes,
      { produit_id: "", quantite: 1 },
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
    setLignesVente((anciennes) => anciennes.filter((_, i) => i !== index));
  }

  function totalVente() {
    return lignesVente.reduce((total, ligne) => {
      const produit = produits.find((p) => p.id === ligne.produit_id);
      return total + (produit ? Number(produit.prix) * Number(ligne.quantite || 0) : 0);
    }, 0);
  }

  async function enregistrerVente(e) {
    e.preventDefault();
    setMessage("");

    const articles = lignesVente
      .filter((ligne) => ligne.produit_id && Number(ligne.quantite) > 0)
      .map((ligne) => ({
        produit_id: ligne.produit_id,
        quantite: Number(ligne.quantite),
      }));

    if (!articles.length) {
      setMessage("Ajoute au moins un produit à la vente.");
      return;
    }

    if (new Set(articles.map((a) => a.produit_id)).size !== articles.length) {
      setMessage("Un produit ne doit apparaître qu'une seule fois.");
      return;
    }

    const { error } = await supabase.rpc("enregistrer_vente", {
      p_client_id: clientVente || null,
      p_articles: articles,
      p_mode_paiement: modePaiementVente,
      p_notes: notesVente,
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

  // La deuxième partie commence ici : interface et affichage.
        {page === "commandes" && (
          <>
            <section className="panel">
              <h2>
                {editCommande
                  ? "Modifier la commande"
                  : "Créer une commande"}
              </h2>

              <form className="data-form" onSubmit={enregistrerCommande}>
                <label>Client</label>
                <select
                  required
                  value={clientCommande}
                  onChange={e => setClientCommande(e.target.value)}
                >
                  <option value="">Choisir un client</option>
                  {clients.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.nom_complet}
                    </option>
                  ))}
                </select>

                <h3>Produits commandés</h3>

                {lignes.map((ligne, index) => (
                  <div className="order-line" key={index}>
                    <select
                      required
                      value={ligne.produit_id}
                      onChange={e =>
                        modifierLigne(
                          index,
                          "produit_id",
                          e.target.value
                        )
                      }
                    >
                      <option value="">Choisir un produit</option>
                      {produits.map(p => (
                        <option key={p.id} value={p.id}>
                          {p.nom} · {monnaie(p.prix)}
                        </option>
                      ))}
                    </select>

                    <input
                      required
                      type="number"
                      min="1"
                      value={ligne.quantite}
                      onChange={e =>
                        modifierLigne(
                          index,
                          "quantite",
                          e.target.value
                        )
                      }
                      placeholder="Quantité"
                    />

                    <button
                      type="button"
                      className="danger-button"
                      onClick={() => supprimerLigne(index)}
                    >
                      Retirer
                    </button>
                  </div>
                ))}

                <button
                  type="button"
                  className="secondary"
                  onClick={ajouterLigne}
                >
                  + Ajouter un produit
                </button>

                <div className="order-total">
                  <strong>Total de la commande</strong>
                  <strong>{monnaie(totalCommande)}</strong>
                </div>

                <label>Mode de paiement</label>
                <select
                  value={modePaiement}
                  onChange={e => setModePaiement(e.target.value)}
                >
                  <option value="">Choisir un mode de paiement</option>
                  <option value="Espèces">Espèces</option>
                  <option value="Wave">Wave</option>
                  <option value="Orange Money">Orange Money</option>
                  <option value="MTN Money">MTN Money</option>
                  <option value="Moov Money">Moov Money</option>
                  <option value="Carte bancaire">Carte bancaire</option>
                  <option value="Autre">Autre</option>
                </select>

                <label>Notes</label>
                <textarea
                  value={notesCommande}
                  onChange={e => setNotesCommande(e.target.value)}
                  placeholder="Informations supplémentaires"
                />

                <button className="primary" disabled={busy}>
                  {busy
                    ? "Enregistrement..."
                    : editCommande
                      ? "Enregistrer les modifications"
                      : "Enregistrer la commande"}
                </button>

                {editCommande && (
                  <button
                    type="button"
                    className="secondary"
                    disabled={busy}
                    onClick={viderCommande}
                  >
                    Annuler la modification
                  </button>
                )}
              </form>
            </section>

            <section className="panel">
              <h2>Historique des commandes</h2>

              {commandes.map(c => {
                const details = articles.filter(
                  a => a.commande_id === c.id
                );

                return (
                  <article className="record" key={c.id}>
                    <div>
                      <strong>{nomDuClient(c.client_id)}</strong>

                      <p>
                        Date :{" "}
                        {new Date(
                          c.date_commande || c.created_at
                        ).toLocaleDateString("fr-FR")}
                      </p>

                      <p>
                        Total : <strong>{monnaie(c.montant_total)}</strong>
                      </p>

                      <p>
                        Paiement : {c.mode_paiement || "Non précisé"}
                      </p>

                      {details.map((a, i) => (
                        <p key={a.id || i}>
                          {nomDuProduit(a.produit_id)} × {a.quantite}
                        </p>
                      ))}
                    </div>

                    <div className="record-actions">
                      <button
                        disabled={busy}
                        onClick={() => modifierCommande(c)}
                      >
                        Modifier
                      </button>

                      <button
                        className="danger-button"
                        disabled={busy}
                        onClick={() => supprimerCommande(c.id)}
                      >
                        Supprimer
                      </button>
                    </div>
                  </article>
                );
              })}

              {commandes.length === 0 && (
                <p className="muted">
                  Aucune commande enregistrée.
                </p>
              )}
            </section>
          </>
        )}

        {page === "ventes" && (
          <>
            <section className="panel">
              <h2>Enregistrer une vente</h2>

              <form className="data-form" onSubmit={enregistrerVente}>
                <label>Client (facultatif)</label>
                <select
                  value={clientVente}
                  onChange={e => setClientVente(e.target.value)}
                >
                  <option value="">Client non renseigné</option>
                  {clients.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.nom_complet}
                    </option>
                  ))}
                </select>

                <h3>Produits vendus</h3>

                {lignesVente.map((ligne, index) => (
                  <div className="order-line" key={index}>
                    <select
                      required
                      value={ligne.produit_id}
                      onChange={e =>
                        modifierLigneVente(
                          index,
                          "produit_id",
                          e.target.value
                        )
                      }
                    >
                      <option value="">Choisir un produit</option>
                      {produits.map(p => (
                        <option key={p.id} value={p.id}>
                          {p.nom} · {monnaie(p.prix)} · Stock : {p.quantite_stock}
                        </option>
                      ))}
                    </select>

                    <input
                      required
                      type="number"
                      min="1"
                      value={ligne.quantite}
                      onChange={e =>
                        modifierLigneVente(
                          index,
                          "quantite",
                          e.target.value
                        )
                      }
                      placeholder="Quantité"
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

                <div className="order-total">
                  <strong>Total de la vente</strong>
                  <strong>{monnaie(totalVente)}</strong>
                </div>

                <label>Mode de paiement</label>
                <select
                  value={modePaiementVente}
                  onChange={e => setModePaiementVente(e.target.value)}
                >
                  <option value="">Choisir un mode de paiement</option>
                  <option value="Espèces">Espèces</option>
                  <option value="Wave">Wave</option>
                  <option value="Orange Money">Orange Money</option>
                  <option value="MTN Money">MTN Money</option>
                  <option value="Moov Money">Moov Money</option>
                  <option value="Carte bancaire">Carte bancaire</option>
                  <option value="Autre">Autre</option>
                </select>

                <label>Notes</label>
                <textarea
                  value={notesVente}
                  onChange={e => setNotesVente(e.target.value)}
                  placeholder="Informations supplémentaires"
                />

                <button className="primary" disabled={busy}>
                  {busy
                    ? "Enregistrement..."
                    : "Enregistrer la vente"}
                </button>

                <button
                  type="button"
                  className="secondary"
                  disabled={busy}
                  onClick={viderVente}
                >
                  Réinitialiser
                </button>
              </form>
            </section>

            <section className="panel">
              <h2>Historique des ventes</h2>

              {ventes.map(v => {
                const details = articlesVente.filter(
                  a => a.vente_id === v.id
                );

                return (
                  <article className="record" key={v.id}>
                    <div>
                      <strong>
                        {nomDuClient(v.client_id)}
                      </strong>

                      <p>
                        Date :{" "}
                        {new Date(
                          v.date_vente || v.created_at
                        ).toLocaleDateString("fr-FR")}
                      </p>

                      <p>
                        Total : <strong>{monnaie(v.montant_total)}</strong>
                      </p>

                      <p>
                        Paiement : {v.mode_paiement || "Non précisé"}
                      </p>

                      {details.map((a, i) => (
                        <p key={a.id || i}>
                          {nomDuProduit(a.produit_id)} × {a.quantite}
                        </p>
                      ))}

                      {v.notes && <p>Notes : {v.notes}</p>}
                    </div>
                  </article>
                );
              })}

              {ventes.length === 0 && (
                <p className="muted">
                  Aucune vente enregistrée.
                </p>
              )}
            </section>
          </>
        )}

        {page === "factures" && (
          <section className="panel">
            <h2>Gestion des factures</h2>
            <p className="muted">
              Le module de création et de gestion des factures sera développé dans une prochaine étape.
            </p>
          </section>
        )}
      </main>
    </div>
  );
}