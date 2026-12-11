from flask import Flask, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
from supabase import create_client
import os

load_dotenv()

app = Flask(__name__)
CORS(app)

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_PUBLISHABLE_KEY")

supabase= None

if SUPABASE_URL and SUPABASE_KEY:
    supabase = create_client(
        SUPABASE_URL,
        SUPABASE_KEY
    )

@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "status": "success",
        "message": "HealMind AI backend is running!"
    })

@app.route("/health", methods=["GET"])
def health():
    return jsonify({
        "status": "healthy",
        "project": "HealMind AI"
    })

@app.route("/supabase-test", methods=["GET"])
def supabase_test():
    if supabase is None:
        return jsonify({
            "status": "error",
            "message": "Supabase credentials are missing"
        }), 500
    try:
        response=(
            supabase.table("healmind_connection_test")
            .select("id")
            .limit(1)
            .execute()
        )
        return jsonify({
            "status": "success",
            "message": "HealMind is connected to Supabase!",
            "table": "healmind_connection_test",
            "visible_rows": len(response.data)
        })
    except Exception as error:
        return jsonify({
        "status": "error",
        "message": str(error)                
        }), 500
from flask import request
@app.route("/chat", methods=["POST"])
def chat():
    data=request.get_json()
    if not data or not data.get("message"):
        return jsonify({
            "error": "Please provide a message."
        }), 400
    user_message = data["message"].strip()

    if not user_message:
        return jsonify({
            "error": "Message cannot be empty."
        }), 400
    
    return jsonify({
        "reply": "Thank you for sharing that with me. I'm here to listen and we can take things at your own pace"
    }), 200
if __name__ == "__main__":
    app.run(debug=True, port=5000)