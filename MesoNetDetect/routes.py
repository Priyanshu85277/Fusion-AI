import os
import uuid
import json
from flask import render_template, request, jsonify, flash, redirect, url_for, send_file
from werkzeug.utils import secure_filename
from app import app
from simple_detector import SimpleDeepfakeDetector
from sign_language_detector import SignLanguageDetector
from face_restoration_detector import FaceRestorationDetector
import logging

# Initialize detectors
deepfake_detector = SimpleDeepfakeDetector()
sign_language_detector = SignLanguageDetector()
face_restoration_detector = FaceRestorationDetector()

ALLOWED_IMAGE_EXTENSIONS = {'png', 'jpg', 'jpeg'}
ALLOWED_VIDEO_EXTENSIONS = {'mp4', 'avi', 'mov'}

def allowed_file(filename, file_type):
    if file_type == 'image':
        return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_IMAGE_EXTENSIONS
    elif file_type == 'video':
        return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_VIDEO_EXTENSIONS
    return False

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/analyze', methods=['POST'])
def analyze_file():
    try:
        if 'file' not in request.files:
            return jsonify({'error': 'No file selected'}), 400
        
        file = request.files['file']
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400

        # Get analysis parameters
        model_type = request.form.get('model_type', 'deepfake')  # 'deepfake' or 'face2face'
        
        # Determine file type
        if '.' in file.filename:
            file_ext = file.filename.rsplit('.', 1)[1].lower()
            is_video = file_ext in ALLOWED_VIDEO_EXTENSIONS
            is_image = file_ext in ALLOWED_IMAGE_EXTENSIONS
        else:
            is_video = False
            is_image = False
        
        if not (is_video or is_image):
            return jsonify({'error': 'Unsupported file format. Please upload PNG, JPG, JPEG, MP4, AVI, or MOV files.'}), 400

        # Generate unique filename
        filename = secure_filename(f"{uuid.uuid4().hex}_{file.filename}")
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        
        # Save uploaded file
        file.save(filepath)
        
        try:
            if is_image:
                # Analyze single image
                result = deepfake_detector.analyze_image(filepath, model_type)
            else:
                # Analyze video
                result = deepfake_detector.analyze_video(filepath, model_type)
            
            # Clean up uploaded file
            try:
                os.remove(filepath)
            except:
                pass
            
            return jsonify(result)
            
        except Exception as e:
            # Clean up uploaded file on error
            try:
                os.remove(filepath)
            except:
                pass
            raise e
            
    except Exception as e:
        logging.error(f"Error analyzing file: {str(e)}")
        return jsonify({'error': f'Analysis failed: {str(e)}'}), 500

@app.route('/results')
def results():
    return render_template('results.html')

@app.errorhandler(413)
def too_large(e):
    return jsonify({'error': 'File too large. Maximum size is 500MB.'}), 413

@app.errorhandler(404)
def not_found(e):
    return render_template('index.html'), 404

@app.route('/sign-language')
def sign_language():
    return render_template('sign_language.html')

@app.route('/analyze-sign-language', methods=['POST'])
def analyze_sign_language():
    try:
        if 'file' not in request.files:
            return jsonify({'error': 'No file selected'}), 400
        
        file = request.files['file']
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400

        # Only support images for sign language analysis
        if '.' in file.filename:
            file_ext = file.filename.rsplit('.', 1)[1].lower()
            is_image = file_ext in ALLOWED_IMAGE_EXTENSIONS
        else:
            is_image = False
        
        if not is_image:
            return jsonify({'error': 'Please upload an image file (PNG, JPG, JPEG) for sign language analysis.'}), 400

        # Generate unique filename
        filename = secure_filename(f"{uuid.uuid4().hex}_{file.filename}")
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        
        # Save uploaded file
        file.save(filepath)
        
        try:
            # Analyze sign language gesture in image
            result = sign_language_detector.analyze_static_image(filepath)
            
            # Clean up uploaded file
            try:
                os.remove(filepath)
            except:
                pass
            
            return jsonify(result)
            
        except Exception as e:
            # Clean up uploaded file on error
            try:
                os.remove(filepath)
            except:
                pass
            raise e
            
    except Exception as e:
        logging.error(f"Error analyzing sign language: {str(e)}")
        return jsonify({'error': f'Sign language analysis failed: {str(e)}'}), 500

@app.route('/sign-language-predict', methods=['POST'])
def sign_language_predict():
    """API endpoint for real-time gesture prediction"""
    try:
        # Get prediction from detector
        result = sign_language_detector.predict_gesture()
        return jsonify(result)
    except Exception as e:
        logging.error(f"Error in sign language prediction: {str(e)}")
        return jsonify({'error': str(e)}), 500

@app.route('/sign-language-process', methods=['POST'])
def sign_language_process():
    """Process letter sequence to form words"""
    try:
        data = request.get_json()
        letters = data.get('letters', [])
        action = data.get('action', 'process')
        
        if action == 'add_word':
            word = data.get('word', '')
            result = sign_language_detector.add_word_to_sentence(word)
        elif action == 'clear':
            result = sign_language_detector.clear_sentence()
        elif action == 'stats':
            result = sign_language_detector.get_session_stats()
        else:
            result = sign_language_detector.process_letter_sequence(letters)
        
        return jsonify(result)
        
    except Exception as e:
        logging.error(f"Error processing sign language: {str(e)}")
        return jsonify({'error': str(e)}), 500

@app.route('/face-restoration')
def face_restoration():
    return render_template('face_restoration.html')

@app.route('/restore-face', methods=['POST'])
def restore_face():
    try:
        if 'file' not in request.files:
            return jsonify({'error': 'No file selected'}), 400
        
        file = request.files['file']
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400

        # Only support images for face restoration
        if '.' in file.filename:
            file_ext = file.filename.rsplit('.', 1)[1].lower()
            is_image = file_ext in ALLOWED_IMAGE_EXTENSIONS
        else:
            is_image = False
        
        if not is_image:
            return jsonify({'error': 'Please upload an image file (PNG, JPG, JPEG) for face restoration.'}), 400

        # Generate unique filename
        filename = secure_filename(f"{uuid.uuid4().hex}_{file.filename}")
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        
        # Save uploaded file
        file.save(filepath)
        
        try:
            # Get enhancement factor from form
            enhancement_factor = request.form.get('enhancement_factor', 2)
            try:
                enhancement_factor = int(enhancement_factor)
            except:
                enhancement_factor = 2
            
            # Validate image first
            validation = face_restoration_detector.validate_image(filepath)
            if not validation['valid']:
                try:
                    os.remove(filepath)
                except:
                    pass
                return jsonify({'error': validation['reason']}), 400
            
            # Restore face in image
            result = face_restoration_detector.restore_face(filepath, enhancement_factor)
            
            # Clean up original uploaded file
            try:
                os.remove(filepath)
            except:
                pass
            
            return jsonify(result)
            
        except Exception as e:
            # Clean up uploaded file on error
            try:
                os.remove(filepath)
            except:
                pass
            raise e
            
    except Exception as e:
        logging.error(f"Error in face restoration: {str(e)}")
        return jsonify({'error': f'Face restoration failed: {str(e)}'}), 500

@app.route('/download-restored/<path:filename>')
def download_restored(filename):
    """Download restored image"""
    try:
        return send_file(filename, as_attachment=True)
    except Exception as e:
        logging.error(f"Error downloading restored image: {str(e)}")
        return jsonify({'error': 'File not found'}), 404

@app.errorhandler(500)
def server_error(e):
    return jsonify({'error': 'Internal server error occurred.'}), 500
