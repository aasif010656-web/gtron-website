from flask import Flask, jsonify

app = Flask(__name__)

@app.get("/")
def home():
    return jsonify({
        "message": "My phone backend is running",
        "status": "ok"
    })

@app.get("/api/hello")
def hello():
    return jsonify({
        "message": "Hello from Samsung phone"
    })

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=False)

