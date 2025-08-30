import os
import logging
from flask import Flask
from werkzeug.middleware.proxy_fix import ProxyFix

# Configure logging
logging.basicConfig(level=logging.DEBUG)

# Create Flask app
app = Flask(__name__)
app.secret_key = os.environ.get("SESSION_SECRET", "deepfake-detection-secret-key-2024")
app.wsgi_app = ProxyFix(app.wsgi_app, x_proto=1, x_host=1)

# Configure upload settings
app.config['MAX_CONTENT_LENGTH'] = 500 * 1024 * 1024  # 500MB max file size
app.config['UPLOAD_FOLDER'] = 'uploads'
app.config['WEIGHTS_FOLDER'] = 'weights'

# Ensure upload and weights directories exist
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)
os.makedirs(app.config['WEIGHTS_FOLDER'], exist_ok=True)

# Import routes after app creation
from routes import *

# Bind to port 5000 on all interfaces
if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
