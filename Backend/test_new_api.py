import requests
import json

BASE_URL = "http://localhost:8000"

def test_api():
    print("Testing /api/db/tables...")
    try:
        res = requests.get(f"{BASE_URL}/api/db/tables")
        print(f"Tables: {res.json()}")
        
        if res.status_code == 200 and len(res.json()) > 0:
            table = res.json()[0]
            print(f"\nTesting /api/db/columns/{table}...")
            res_col = requests.get(f"{BASE_URL}/api/db/columns/{table}")
            print(f"Columns: {res_col.json()}")
    except Exception as e:
        print(f"Error: {e}. Is the backend running?")

if __name__ == "__main__":
    test_api()
