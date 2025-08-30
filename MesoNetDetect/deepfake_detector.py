import os
import numpy as np
import cv2
from PIL import Image
import urllib.request
import logging
from classifiers import Meso4, MesoInception4
from pipeline import FaceFinder, FaceBatchGenerator, predict_faces
import face_recognition
from scipy.ndimage.interpolation import zoom

class DeepfakeDetector:
    def __init__(self):
        self.models = {}
        self.weights_urls = {
            'Meso4_DF.h5': 'https://github.com/DariusAf/MesoNet/raw/master/weights/Meso4_DF.h5',
            'Meso4_F2F.h5': 'https://github.com/DariusAf/MesoNet/raw/master/weights/Meso4_F2F.h5',
            'MesoInception4_DF.h5': 'https://github.com/DariusAf/MesoNet/raw/master/weights/MesoInception4_DF.h5',
            'MesoInception4_F2F.h5': 'https://github.com/DariusAf/MesoNet/raw/master/weights/MesoInception4_F2F.h5'
        }
        self._initialize_models()
    
    def _download_weights(self, weight_name):
        """Download model weights if they don't exist"""
        weight_path = os.path.join('weights', weight_name)
        if not os.path.exists(weight_path):
            logging.info(f"Downloading {weight_name}...")
            try:
                urllib.request.urlretrieve(self.weights_urls[weight_name], weight_path)
                logging.info(f"Successfully downloaded {weight_name}")
            except Exception as e:
                logging.error(f"Failed to download {weight_name}: {str(e)}")
                raise Exception(f"Could not download required model weights: {weight_name}")
        return weight_path
    
    def _initialize_models(self):
        """Initialize and load all models"""
        try:
            # Initialize Meso4 models
            self.models['meso4_df'] = Meso4()
            self.models['meso4_f2f'] = Meso4()
            self.models['mesoinception4_df'] = MesoInception4()
            self.models['mesoinception4_f2f'] = MesoInception4()
            
            # Download and load weights
            self.models['meso4_df'].load(self._download_weights('Meso4_DF.h5'))
            self.models['meso4_f2f'].load(self._download_weights('Meso4_F2F.h5'))
            self.models['mesoinception4_df'].load(self._download_weights('MesoInception4_DF.h5'))
            self.models['mesoinception4_f2f'].load(self._download_weights('MesoInception4_F2F.h5'))
            
            logging.info("All models loaded successfully")
            
        except Exception as e:
            logging.error(f"Failed to initialize models: {str(e)}")
            raise Exception(f"Model initialization failed: {str(e)}")
    
    def _preprocess_image(self, image_path):
        """Preprocess image for analysis"""
        try:
            # Load image
            image = cv2.imread(image_path)
            if image is None:
                raise Exception("Could not load image")
            
            # Convert BGR to RGB
            image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
            
            # Detect faces
            face_locations = face_recognition.face_locations(image, number_of_times_to_upsample=2)
            
            if len(face_locations) == 0:
                raise Exception("No faces detected in the image")
            
            # Get the largest face
            largest_face = max(face_locations, key=lambda loc: (loc[2] - loc[0]) * (loc[1] - loc[3]))
            
            # Extract face region
            top, right, bottom, left = largest_face
            face_image = image[top:bottom, left:right]
            
            # Resize to 256x256
            face_image = cv2.resize(face_image, (256, 256))
            
            # Normalize to [0, 1]
            face_image = face_image.astype(np.float32) / 255.0
            
            # Add batch dimension
            face_image = np.expand_dims(face_image, axis=0)
            
            return face_image, largest_face
            
        except Exception as e:
            logging.error(f"Error preprocessing image: {str(e)}")
            raise e
    
    def _get_confidence_level(self, score):
        """Convert prediction score to confidence level"""
        if score > 0.8:
            return "Very High"
        elif score > 0.6:
            return "High"
        elif score > 0.4:
            return "Medium"
        elif score > 0.2:
            return "Low"
        else:
            return "Very Low"
    
    def _interpret_result(self, prediction, model_type):
        """Interpret model prediction"""
        confidence = float(prediction[0])
        
        if model_type == 'deepfake':
            # For deepfake detection: >0.5 means fake, <0.5 means real
            is_fake = confidence > 0.5
            fake_confidence = confidence if is_fake else 1 - confidence
            real_confidence = 1 - fake_confidence
            
            result = {
                'classification': 'FAKE' if is_fake else 'REAL',
                'fake_probability': fake_confidence,
                'real_probability': real_confidence,
                'confidence_level': self._get_confidence_level(max(fake_confidence, real_confidence)),
                'raw_score': confidence
            }
        else:  # face2face
            # For Face2Face detection: >0.5 means manipulated, <0.5 means real
            is_manipulated = confidence > 0.5
            manipulated_confidence = confidence if is_manipulated else 1 - confidence
            real_confidence = 1 - manipulated_confidence
            
            result = {
                'classification': 'MANIPULATED' if is_manipulated else 'REAL',
                'manipulated_probability': manipulated_confidence,
                'real_probability': real_confidence,
                'confidence_level': self._get_confidence_level(max(manipulated_confidence, real_confidence)),
                'raw_score': confidence
            }
            
        return result
    
    def analyze_image(self, image_path, model_type='deepfake'):
        """Analyze a single image for deepfake detection"""
        try:
            # Preprocess image
            face_image, face_location = self._preprocess_image(image_path)
            
            # Select models based on type
            if model_type == 'deepfake':
                meso4_model = self.models['meso4_df']
                mesoinception_model = self.models['mesoinception4_df']
            else:  # face2face
                meso4_model = self.models['meso4_f2f']
                mesoinception_model = self.models['mesoinception4_f2f']
            
            # Get predictions from both models
            meso4_prediction = meso4_model.predict(face_image)
            mesoinception_prediction = mesoinception_model.predict(face_image)
            
            # Process results
            meso4_result = self._interpret_result(meso4_prediction, model_type)
            mesoinception_result = self._interpret_result(mesoinception_prediction, model_type)
            
            # Create ensemble prediction (average)
            ensemble_score = (meso4_prediction[0] + mesoinception_prediction[0]) / 2.0
            ensemble_result = self._interpret_result([ensemble_score], model_type)
            
            result = {
                'status': 'success',
                'file_type': 'image',
                'model_type': model_type,
                'face_detected': True,
                'face_location': {
                    'top': int(face_location[0]),
                    'right': int(face_location[1]), 
                    'bottom': int(face_location[2]),
                    'left': int(face_location[3])
                },
                'analysis': {
                    'meso4': meso4_result,
                    'mesoinception4': mesoinception_result,
                    'ensemble': ensemble_result
                },
                'recommended_result': ensemble_result,
                'processing_time': 'Fast (~1-2 seconds)',
                'model_info': {
                    'meso4_params': '27,977 parameters',
                    'mesoinception4_params': 'Enhanced with Inception modules',
                    'input_size': '256x256 pixels',
                    'detection_focus': 'Deepfake' if model_type == 'deepfake' else 'Face2Face manipulation'
                }
            }
            
            return result
            
        except Exception as e:
            return {
                'status': 'error',
                'error': str(e),
                'file_type': 'image'
            }
    
    def analyze_video(self, video_path, model_type='deepfake', max_frames=50):
        """Analyze a video for deepfake detection"""
        try:
            # Initialize face finder
            face_finder = FaceFinder(video_path, load_first_face=True)
            
            # Calculate skip step based on video length and max frames
            skip_step = max(face_finder.length // max_frames, 0) if face_finder.length > max_frames else 0
            
            # Find faces in video frames
            face_finder.find_faces(resize=0.5, skipstep=skip_step)
            
            if len(face_finder.coordinates) == 0:
                raise Exception("No faces detected in the video")
            
            # Select model based on type
            if model_type == 'deepfake':
                model = self.models['meso4_df']  # Use Meso4 for video analysis (faster)
            else:
                model = self.models['meso4_f2f']
            
            # Generate face batches and predict
            generator = FaceBatchGenerator(face_finder)
            predictions = predict_faces(generator, model, batch_size=32)
            
            if len(predictions) == 0:
                raise Exception("Could not analyze any frames from the video")
            
            # Calculate statistics
            mean_prediction = np.mean(predictions)
            std_prediction = np.std(predictions)
            frames_analyzed = len(predictions)
            
            # Interpret results
            result_interpretation = self._interpret_result([mean_prediction], model_type)
            
            # Frame-by-frame analysis
            frame_results = []
            fake_frames = 0
            for i, pred in enumerate(predictions):
                frame_result = self._interpret_result([pred], model_type)
                if model_type == 'deepfake':
                    is_fake = pred > 0.5
                    if is_fake:
                        fake_frames += 1
                else:  # face2face
                    is_manipulated = pred > 0.5
                    if is_manipulated:
                        fake_frames += 1
                
                frame_results.append({
                    'frame_index': i,
                    'prediction': float(pred),
                    'classification': frame_result['classification']
                })
            
            # Calculate manipulation percentage
            manipulation_percentage = (fake_frames / frames_analyzed) * 100
            
            result = {
                'status': 'success',
                'file_type': 'video',
                'model_type': model_type,
                'video_info': {
                    'total_frames': face_finder.length,
                    'frames_analyzed': frames_analyzed,
                    'fps': face_finder.fps,
                    'faces_detected': len(face_finder.coordinates)
                },
                'analysis': {
                    'overall_prediction': float(mean_prediction),
                    'prediction_std': float(std_prediction),
                    'manipulation_percentage': manipulation_percentage,
                    'classification': result_interpretation['classification'],
                    'confidence_level': result_interpretation['confidence_level']
                },
                'detailed_results': result_interpretation,
                'frame_analysis': frame_results[:20],  # Limit to first 20 frames for display
                'summary': {
                    'total_frames_analyzed': frames_analyzed,
                    'suspicious_frames': fake_frames,
                    'clean_frames': frames_analyzed - fake_frames,
                    'overall_assessment': result_interpretation['classification']
                },
                'processing_info': {
                    'model_used': 'Meso4',
                    'processing_time': f'Analyzed {frames_analyzed} frames',
                    'skip_step': skip_step
                }
            }
            
            return result
            
        except Exception as e:
            return {
                'status': 'error',
                'error': str(e),
                'file_type': 'video'
            }
