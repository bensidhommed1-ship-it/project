from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from google import genai
import psycopg2
import pandas as pd
from fastapi.middleware.cors import CORSMiddleware
import os
import requests
import json
from dotenv import load_dotenv
from typing import Optional

CONFIG_FILE = "dashboard_config.json"

def load_config():
    defaults = {
        "pinned_query": "SELECT * FROM ventes_mensuelles ORDER BY id ASC",
        "ia_model": "meta-llama/llama-3-8b-instruct:free"
    }
    if not os.path.exists(CONFIG_FILE):
        return defaults
    with open(CONFIG_FILE, "r") as f:
        try:
            config = json.load(f)
            for k, v in defaults.items():
                if k not in config:
                    config[k] = v
            return config
        except:
            return defaults

def save_config(config):
    with open(CONFIG_FILE, "w") as f:
        json.dump(config, f)

app = FastAPI(title="Alpha Intelligent API")

# Autoriser le Frontend à communiquer avec l'API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Charger .env file
load_dotenv()

# import API_KEYS
api_key = os.getenv("GEMINI_API_KEY")
OR_API_KEY = os.getenv("OPENROUTER_API_KEY")

# Gemini client (if needed)
client = genai.Client(api_key=api_key)

# Connexion à PostgreSQL
def get_db_connection():
    return psycopg2.connect(
        host="localhost",
        database="pfe_ventes",
        user="postgres",
        password="mohamed123456",
        client_encoding='UTF8'
    )

# Modèles Pydantic
class QuestionRequest(BaseModel):
    prompt: str
    model: Optional[str] = None

class LoginRequest(BaseModel):
    username: str
    password: str

class SqlRequest(BaseModel):
    query: str

class SettingsIARequest(BaseModel):
    model: str

# --- ROUTES API ---

@app.post("/api/auth/login")
def login(request: LoginRequest):
    if request.username == "admin" and request.password == "pfe2026":
        return {"status": "success", "user": "admin"}
    else:
        raise HTTPException(status_code=401, detail="Identifiants incorrects")

@app.get("/api/data")
def get_sales_data():
    try:
        conn = get_db_connection()
        df = pd.read_sql("SELECT * FROM ventes_mensuelles ORDER BY id ASC", conn)
        conn.close()
        return df.to_dict(orient="records")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/dashboard/kpi")
def get_dashboard_kpis():
    try:
        config = load_config()
        query = config.get("pinned_query", "SELECT * FROM ventes_mensuelles ORDER BY id ASC")
        
        conn = get_db_connection()
        df = pd.read_sql(query, conn)
        conn.close()

        if df.empty:
            return {"error": "No data"}
        # Extraction du dernier enregistrement
        dernier = df.iloc[-1]
        
        # Récupération sécurisée des valeurs (gestion des colonnes manquantes)
        ca_val = dernier.get('chiffre_affaire', 0)
        evolution = dernier.get('evolution_pourcentage', 0)
        transactions = dernier.get('nombre_transactions', 0)
        
        # Conversion et calculs
        ca = float(ca_val) if ca_val is not None else 0
        panier = ca / transactions if (transactions and transactions > 0) else 0
        
        return {
            "ca_mois": f"{ca:,.0f} DT",
            "evolution": f"{evolution}%",
            "panier_moyen": f"{panier:,.2f} DT",
            "transactions": int(transactions) if transactions is not None else 0,
            "chart_data": df.to_dict(orient="records")
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur calcul KPIs : {str(e)}")

@app.get("/api/settings/ia")
def get_ia_settings():
    config = load_config()
    return {"model": config.get("ia_model")}

@app.post("/api/settings/ia")
def save_ia_settings(request: SettingsIARequest):
    config = load_config()
    config["ia_model"] = request.model
    save_config(config)
    return {"status": "success", "message": f"Modèle {request.model} activé"}

@app.get("/api/models")
def get_models():
    url = "https://openrouter.ai/api/v1/models"
    headers = {"Authorization": f"Bearer {OR_API_KEY}"}
    try:
        response = requests.get(url, headers=headers)
        data = response.json()
        return [{"id": m["id"], "name": m.get("name", m["id"])} for m in data.get("data", [])]
    except:
        return []

@app.post("/api/chat")
def ask_alpha_ia(request: QuestionRequest):
    try:
        # 1. Récupération du contexte
        conn = get_db_connection()
        df = pd.read_sql("SELECT * FROM ventes_mensuelles", conn)
        conn.close()
        context = df.to_string(index=False)

        # 2. Modèle à utiliser (soit celui passé, soit celui par défaut en config)
        config = load_config()
        model_to_use = request.model if request.model else config.get("ia_model", "meta-llama/llama-3-8b-instruct:free")

        # 3. Appel OpenRouter
        response = requests.post(
            "https://openrouter.ai/api/v1/chat/completions",
            headers={
                "Authorization": f"Bearer {OR_API_KEY}",
                "Content-Type": "application/json",
                "HTTP-Referer": "http://localhost:3000", # Optionnel mais recommandé
                "X-Title": "Alpha BI Platform"
            },
            json={
                "model": model_to_use,
                "messages": [
                    {
                        "role": "user",
                        "content": f"Tu es l'expert Alpha. Analyse les données suivantes :\n{context}\n\nQuestion: {request.prompt}"
                    }
                ]
            }
        )
        
        result = response.json()
        if "choices" in result:
            return {"answer": result["choices"][0]["message"]["content"]}
        else:
            error_msg = result.get("error", {}).get("message", "Erreur OpenRouter inconnue")
            raise Exception(error_msg)

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur IA : {str(e)}")

@app.get("/api/db/tables")
def get_tables():
    """Liste toutes les tables de la base de données"""
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'")
        tables = [row[0] for row in cursor.fetchall()]
        conn.close()
        return tables
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur tables : {str(e)}")

@app.get("/api/db/columns/{table_name}")
def get_columns(table_name: str):
    """Liste toutes les colonnes d'une table spécifiée"""
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        # Utilisation de requêtes paramétrées pour la sécurité
        cursor.execute("SELECT column_name FROM information_schema.columns WHERE table_name = %s", (table_name,))
        columns = [row[0] for row in cursor.fetchall()]
        conn.close()
        return columns
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur colonnes : {str(e)}")

@app.post("/api/dashboard/pin")
def pin_query(request: SqlRequest):
    """Enregistre une requête SQL pour le dashboard"""
    try:
        # Vérifier si la requête est valide avant de l'épingler
        conn = get_db_connection()
        pd.read_sql(request.query, conn)
        conn.close()
        
        config = load_config()
        config["pinned_query"] = request.query
        save_config(config)
        return {"status": "success", "message": "Requête épinglée au Dashboard"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Requête SQL invalide : {str(e)}")

@app.post("/api/sql/execute")
def execute_sql(request: SqlRequest):
    try:
        conn = get_db_connection()
        df = pd.read_sql(request.query, conn)
        conn.close()
        return df.to_dict(orient="records")
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))