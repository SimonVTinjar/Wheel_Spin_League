from flask import Flask, render_template, jsonify
import json
from pathlib import Path


app = Flask(__name__)

BASE_DIR = Path(__file__).parent
DATA_FILE = BASE_DIR / "data" / "items.json"


def load_items():
    with open(DATA_FILE, "r", encoding="utf-8-sig") as file:
        content = file.read().strip()

        if content == "":
            return []

        return json.loads(content)


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/items")
def get_items():
    return jsonify(load_items())


if __name__ == "__main__":
    app.run(debug=True)