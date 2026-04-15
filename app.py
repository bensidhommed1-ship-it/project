import streamlit as st
from streamlit_option_menu import option_menu
import psycopg2
import pandas as pd
import google.generativeai as genai

# ==========================================
# 1. CONFIGURATION GÉNÉRALE
# ==========================================
st.set_page_config(page_title="Alpha Sales Manager", page_icon="🏢", layout="wide")

# CONFIGURATION GEMINI 
# Remplacez par votre clé récupérée sur Google AI Studio
genai.configure(api_key="AIzaSyACccP48cSES2qOVFndH0xoNOFjTbKmGi4")
# Utilisation de 'gemini-1.5-flash-latest' pour éviter l'erreur 404
model = genai.GenerativeModel('gemini-3-flash-preview')

# ==========================================
# 2. FONCTIONS TECHNIQUES (BDD)
# ==========================================
def get_connection():
    """Connexion à PostgreSQL avec encodage UTF8 forcé"""
    try:
        conn = psycopg2.connect(
            host="localhost",
            database="pfe_ventes",
            user="postgres",
            password="mohamed123456",
            client_encoding='UTF8' # Solution pour l'erreur 'utf-8' codec
        )
        return conn
    except Exception as e:
        st.error(f"Erreur de connexion BDD : {e}")
        return None

def charger_donnees():
    """Récupère les données de la table ventes_mensuelles"""
    conn = get_connection()
    if conn:
        try:
            query = "SELECT * FROM ventes_mensuelles ORDER BY id ASC"
            df = pd.read_sql(query, conn)
            conn.close()
            return df
        except:
            return pd.DataFrame()
    return pd.DataFrame()

# ==========================================
# 3. LES PAGES DE L'INTERFACE
# ==========================================

def afficher_dashboard():
    st.title("📊 Dashboard des Ventes - Entreprise Alpha")
    df = charger_donnees()
    
    if not df.empty:
        dernier = df.iloc[-1]
        ca = dernier['chiffre_affaire']
        panier = ca / dernier['nombre_transactions']
        
        col1, col2, col3 = st.columns(3)
        col1.metric("CA du Mois", f"{ca:,.0f} DT", f"{dernier['evolution_pourcentage']}%")
        col2.metric("Panier Moyen", f"{panier:,.2f} DT")
        col3.metric("Transactions", int(dernier['nombre_transactions']))

        st.markdown("---")
        st.subheader("📈 Courbe de croissance annuelle")
        st.line_chart(df.set_index('mois_nom')['chiffre_affaire'])
    else:
        st.warning("⚠️ Aucune donnée trouvée. Vérifiez votre table 'ventes_mensuelles' dans pgAdmin.")

def afficher_analyse_ia():
    st.title("🤖 Analyse Stratégique par IA")
    df = charger_donnees()
    context_text = df.to_string(index=False)

    if "messages" not in st.session_state:
        st.session_state.messages = []

    for m in st.session_state.messages:
        with st.chat_message(m["role"]):
            st.markdown(m["content"])

    if prompt := st.chat_input("Demandez une analyse à l'IA..."):
        st.session_state.messages.append({"role": "user", "content": prompt})
        with st.chat_message("user"):
            st.markdown(prompt)

        with st.chat_message("assistant"):
            try:
                full_prompt = f"Tu es l'expert Alpha. Voici les données :\n{context_text}\nQuestion : {prompt}"
                response = model.generate_content(full_prompt)
                st.markdown(response.text)
                st.session_state.messages.append({"role": "assistant", "content": response.text})
            except Exception as e:
                st.error(f"Erreur IA (Vérifiez votre clé API) : {e}")

def afficher_analyse_manuelle():
    st.title("🧮 Analyse Manuelle & SQL Query")
    st.markdown("Testez vos requêtes SQL et visualisez les résultats avant de les valider.")

    # 1. Zone de saisie SQL
    query_input = st.text_area("Saisissez votre requête SQL ici :", 
                               value="SELECT mois_nom, chiffre_affaire FROM ventes_mensuelles",
                               height=150)

    if st.button("Exécuter la requête"):
        conn = get_connection()
        if conn:
            try:
                # Exécution de la requête personnalisée
                df_custom = pd.read_sql(query_input, conn)
                conn.close()

                if not df_custom.empty:
                    st.success("Requête exécutée avec succès !")
                    
                    # 2. Visualisation immédiate (View)
                    col1, col2 = st.columns([1, 2])
                    
                    with col1:
                        st.subheader("📊 KPI Extraits")
                        st.dataframe(df_custom) # Affiche le tableau des résultats
                    
                    with col2:
                        st.subheader("📈 Aperçu Graphique")
                        # On essaie d'afficher un graphe si les colonnes le permettent
                        if len(df_custom.columns) >= 2:
                            st.line_chart(df_custom.set_index(df_custom.columns[0]))
                        else:
                            st.warning("Pas assez de colonnes pour générer un graphique.")

                    # 3. Option d'enregistrement (La validation)
                    st.markdown("---")
                    st.subheader("📌 Validation pour le Dashboard")
                    st.write("Voulez-vous enregistrer cette vue comme analyse permanente sur votre Dashboard ?")
                    
                    c1, c2 = st.columns(2)
                    if c1.button("✅ Oui, enregistrer dans le Dashboard"):
                        # Ici, on simule l'enregistrement (ou on sauvegarde la query en BDD)
                        st.session_state['saved_query'] = query_input
                        st.balloons()
                        st.success("Analyse enregistrée ! Elle apparaîtra désormais en haut de votre Dashboard.")
                    
                    if c2.button("❌ Non, effacer"):
                        st.info("Analyse ignorée.")

            except Exception as e:
                st.error(f"Erreur dans la syntaxe SQL : {e}")

    st.sidebar.info("💡 Conseil : Utilisez cette page pour croiser des données que l'IA n'analyse pas par défaut.")

# ==========================================
# 4. NAVIGATION ET AUTHENTIFICATION
# ==========================================
def main():
    if 'auth' not in st.session_state:
        st.session_state.auth = False

    if not st.session_state.auth:
        st.title("🔐 Connexion Alpha")
        user = st.text_input("Identifiant")
        password = st.text_input("Mot de passe", type="password")
        if st.button("Entrer"):
            if user == "admin" and password == "pfe2026":
                st.session_state.auth = True
                st.rerun()
            else:
                st.error("Accès refusé.")
    else:
        with st.sidebar:
            st.image("https://cdn-icons-png.flaticon.com/512/3061/3061341.png", width=100)
            st.title("Menu Alpha")
            choix = option_menu(
                None, ["Dashboard", "Analyse par IA", "Analyse Manuelle", "Paramètres"],
                icons=['speedometer2', 'robot', 'calculator', 'gear'], 
                default_index=0
            )
            if st.button("🚪 Déconnexion"):
                st.session_state.auth = False
                st.rerun()

        if choix == "Dashboard":
            afficher_dashboard()
        elif choix == "Analyse par IA":
            afficher_analyse_ia()
        elif choix == "Analyse Manuelle":
            afficher_analyse_manuelle()
        else:
            st.title("⚙️ Paramètres")
            st.write("Gestion des accès et configuration API.")

if __name__ == "__main__":
    main()