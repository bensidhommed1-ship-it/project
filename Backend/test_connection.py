import os
import psycopg2
import pandas as pd
import requests
import json
from dotenv import load_dotenv

load_dotenv()

def test_db():
    print("Testing Database connection...")
    try:
        conn = psycopg2.connect(
            host="localhost",
            database="pfe_ventes",
            user="postgres",
            password="mohamed123456"
        )
        print("Success: Connected to pfe_ventes")
        df = pd.read_sql("SELECT * FROM ventes_mensuelles LIMIT 5", conn)
        print("Success: Read from ventes_mensuelles")
        print(df)
        conn.close()
    except Exception as e:
        print(f"Error Database: {e}")

def test_openrouter():
    print("\nTesting OpenRouter API...")
    or_api_key = os.getenv("OPENROUTER_API_KEY")
    if not or_api_key:
        print("Error: OPENROUTER_API_KEY not found in .env")
        return
    
    try:
        response = requests.post(
            url="https://openrouter.ai/api/v1/chat/completions",
            headers={
                "Authorization": f"Bearer {or_api_key}",
                "Content-Type": "application/json",
                "HTTP-Referer": "http://localhost:3000", # Required by some models on OpenRouter
                "X-Title": "Alpha AI",
            },
            data=json.dumps({
                "model": "microsoft/phi-3-mini-128k-instruct:free",
                "messages": [
                    {"role": "user", "content": "Hello, are you working?"}
                ]
            })
        )
        print(f"Status Code: {response.status_code}")
        result = response.json()
        if "choices" in result:
            print(f"Success: {result['choices'][0]['message']['content']}")
        else:
            print(f"Error OpenRouter: {result}")
    except Exception as e:
        print(f"Error Request: {e}")

if __name__ == "__main__":
    test_db()
    test_openrouter()
