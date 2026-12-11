from flask import Flask, jsonify, request
from flask_cors import CORS
from dotenv import load_dotenv
from supabase import AuthApiError, create_client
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

def get_authenticated_client():
    if not SUPABASE_URL or not SUPABASE_KEY:
        raise ValueError("Supabase configuration is missing.")
    auth_header = request.headers.get("Authorization", "")
    if not auth_header.startswith("Bearer "):
        raise PermissionError("Please sign in before chatting.")
    access_token = auth_header.split(" ", 1)[1].strip()
    if not access_token:
        raise PermissionError("Your session token is missing.")
    user_client = create_client(
        SUPABASE_URL,
        SUPABASE_KEY
    )
    try:
        user_response = user_client.auth.get_user(access_token)
    except AuthApiError as error:
        raise PermissionError("Your session is invalid.") from error
    if not user_response.user:
        raise PermissionError("Your session is invalid.")
    user_client.postgrest.auth(access_token)
    user_id = str(user_response.user.id)
    return user_client, user_id
@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "status":"success",
        "message":"HealMind backend is running!"
    })

@app.route("/health", methods=["GET"])
def health():
    return jsonify({
        "status":"healthy",
        "project":"HealMind AI"
    })

@app.route("/supabase-test", methods=["GET"])
def supabase_test():
    if supabase is None:
        return jsonify({
            "status":"error",
            "message":"Supabase credentials are missing."
        }), 500
    try:
        response=(
            supabase.table("healmind_connection_test")
            .select("id")
            .limit(1)
            .execute()
        )
        return jsonify({
            "status":"success",
            "message":"HealMind is connected to Supabase!",
            "table":"healmind_connection_test",
            "visible_rows": len(response.data)
        })
    except Exception:
        app.logger.exception("Supabase connection test failed.")
        return jsonify({
            "status":"error",
            "message":"Unable to connect to Supabase."
        }), 500

@app.route("/chat", methods=["POST"])
def chat():
    data=request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({
            "error":"Invalid request."
        }), 400
    user_message=data.get("message")
    if not isinstance(user_message, str):
        return jsonify({
            "error":"Please provide a valid message."
        }), 400
    user_message=user_message.strip()
    if not user_message:
        return jsonify({
            "error":"Message cannot be empty."
        }), 400
    if len(user_message)>4000:
        return jsonify({
            "error":"Your message is too long. Please shorten it."
        }), 400
    try:
        user_client, user_id=get_authenticated_client()
        conversation_id = data.get("conversation_id")
        if conversation_id:
            conversation = (
                user_client.table("conversations")
                .select("id")
                .eq("id", conversation_id)
                .eq("user_id", user_id)
                .limit(1)
                .execute()
            )
            if not conversation.data:
                return jsonify({
                    "error": "Conversation not found or access denied."
                }), 404
        else:
            conversation = (
                user_client.table("conversations")
                .insert({
                    "user_id": user_id,
                    "title": user_message[:60]
                })
                .select("id")
                .execute()
            )
            if not conversation.data:
                raise Exception("Conversation could not be created.")
        conversation_id=conversation.data[0]["id"]

        user_client.table("messages").insert({
            "conversation_id": conversation_id,
            "user_id": user_id,
            "role": "user",
            "content": user_message
        }).execute()

        reply=(
            "Thank you for sharing with me. I'm here to listen and we'll take things at your own pace"
        )

        user_client.table("messages").insert({
            "conversation_id": conversation_id,
            "user_id": user_id,
            "role": "assistant",
            "content":reply
        }).execute()

        return jsonify({
            "status":"success",
            "reply": reply,
            "conversation_id": conversation_id
        }),200
    except PermissionError as error:
        return jsonify({
            "error":str(error)
        }), 401
    except Exception:
        app.logger.exception("HealMind chat request failed.")
        return jsonify({
            "error":"Unable to process your message right now"
        }), 500
if __name__ == "__main__":
    app.run(
        debug=True,
        port=5000
    )