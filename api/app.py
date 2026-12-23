"""
XBI-Gov Flask Application Factory and Server Runner
"""
import os
from flask import Flask, jsonify, send_from_directory
from .config import CORS_ORIGINS
from .routes import api_bp

def create_app():
    """
    Application factory configuring Flask with routes, CORS headers, static file serving, and error handlers.
    """
    static_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "static"))
    app = Flask(__name__, static_folder=static_dir, static_url_path="/static")

    # Register Blueprint
    app.register_blueprint(api_bp)

    # CORS Headers Middleware
    @app.after_request
    def add_cors_headers(response):
        response.headers["Access-Control-Allow-Origin"] = CORS_ORIGINS
        response.headers["Access-Control-Allow-Methods"] = "GET, OPTIONS"
        response.headers["Access-Control-Allow-Headers"] = "Content-Type, Authorization"
        return response

    # Serve BI Dashboard at Root
    @app.route("/")
    def index():
        if os.path.exists(os.path.join(static_dir, "index.html")):
            return send_from_directory(static_dir, "index.html")
        return jsonify({
            "service": "XBI-Gov Government Intelligence API",
            "status": "healthy",
            "version": "1.0.0"
        })

    # Serve Static Assets (CSS, JS, Vendor)
    @app.route("/<path:path>")
    def serve_static_file(path):
        full_path = os.path.join(static_dir, path)
        if os.path.exists(full_path) and os.path.isfile(full_path):
            return send_from_directory(static_dir, path)
        return jsonify({
            "status": "error",
            "message": "Resource not found"
        }), 404

    # Clean JSON Error Handlers (no stack traces or file paths)
    @app.errorhandler(404)
    def not_found_error(error):
        return jsonify({
            "status": "error",
            "message": "Resource not found"
        }), 404

    @app.errorhandler(400)
    def bad_request_error(error):
        return jsonify({
            "status": "error",
            "message": getattr(error, "description", "Bad request")
        }), 400

    @app.errorhandler(500)
    def internal_error(error):
        return jsonify({
            "status": "error",
            "message": "Internal server error"
        }), 500

    return app

if __name__ == "__main__":
    app = create_app()
    print("=" * 75)
    print("XBI-Gov Government Intelligence & Business Intelligence (BI) Platform")
    print("=" * 75)
    print("  * BI Dashboard UI:   http://127.0.0.1:5000")
    print("  * API Health Probe:  http://127.0.0.1:5000/health")
    print("  * Overview Endpoint: http://127.0.0.1:5000/api/government/overview")
    print("  * Static Assets:     D:\\BI\\static")
    print("=" * 75)
    print("Starting Flask application server on 127.0.0.1:5000...")
    app.run(host="127.0.0.1", port=5000, debug=False)
