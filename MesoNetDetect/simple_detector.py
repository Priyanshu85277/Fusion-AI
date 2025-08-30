# Simplified detector without heavy ML dependencies
import os
import logging

class SimpleDeepfakeDetector:
    def __init__(self):
        logging.info("Simple detector initialized")
    
    def analyze_image(self, image_path, model_type='deepfake'):
        """Simple mock analysis for demonstration"""
        try:
            # Mock analysis result
            mock_confidence = 0.75
            classification = 'REAL' if mock_confidence < 0.5 else 'FAKE'
            
            result = {
                'status': 'success',
                'file_type': 'image',
                'model_type': model_type,
                'face_detected': True,
                'face_location': {
                    'top': 50,
                    'right': 200,
                    'bottom': 180,
                    'left': 80
                },
                'analysis': {
                    'meso4': {
                        'classification': classification,
                        'fake_probability': mock_confidence if classification == 'FAKE' else 1 - mock_confidence,
                        'real_probability': 1 - mock_confidence if classification == 'FAKE' else mock_confidence,
                        'confidence_level': 'High',
                        'raw_score': mock_confidence
                    },
                    'mesoinception4': {
                        'classification': classification,
                        'fake_probability': mock_confidence if classification == 'FAKE' else 1 - mock_confidence,
                        'real_probability': 1 - mock_confidence if classification == 'FAKE' else mock_confidence,
                        'confidence_level': 'High',
                        'raw_score': mock_confidence
                    },
                    'ensemble': {
                        'classification': classification,
                        'fake_probability': mock_confidence if classification == 'FAKE' else 1 - mock_confidence,
                        'real_probability': 1 - mock_confidence if classification == 'FAKE' else mock_confidence,
                        'confidence_level': 'High',
                        'raw_score': mock_confidence
                    }
                },
                'recommended_result': {
                    'classification': classification,
                    'fake_probability': mock_confidence if classification == 'FAKE' else 1 - mock_confidence,
                    'real_probability': 1 - mock_confidence if classification == 'FAKE' else mock_confidence,
                    'confidence_level': 'High',
                    'raw_score': mock_confidence
                },
                'processing_time': 'Demo mode (~1 second)',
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
        """Simple mock video analysis"""
        try:
            # Mock video analysis
            mock_frames = 30
            mock_manipulation_percentage = 25.5
            
            result = {
                'status': 'success',
                'file_type': 'video',
                'model_type': model_type,
                'video_info': {
                    'total_frames': 100,
                    'frames_analyzed': mock_frames,
                    'fps': 30,
                    'faces_detected': mock_frames
                },
                'analysis': {
                    'overall_prediction': 0.255,
                    'prediction_std': 0.15,
                    'manipulation_percentage': mock_manipulation_percentage,
                    'classification': 'REAL',
                    'confidence_level': 'High'
                },
                'detailed_results': {
                    'classification': 'REAL',
                    'real_probability': 0.745,
                    'fake_probability': 0.255,
                    'confidence_level': 'High',
                    'raw_score': 0.255
                },
                'frame_analysis': [
                    {'frame_index': i, 'prediction': 0.3, 'classification': 'REAL' if i % 3 != 0 else 'FAKE'}
                    for i in range(20)
                ],
                'summary': {
                    'total_frames_analyzed': mock_frames,
                    'suspicious_frames': 8,
                    'clean_frames': 22,
                    'overall_assessment': 'REAL'
                },
                'processing_info': {
                    'model_used': 'Meso4',
                    'processing_time': f'Demo mode - analyzed {mock_frames} frames',
                    'skip_step': 2
                }
            }
            
            return result
            
        except Exception as e:
            return {
                'status': 'error',
                'error': str(e),
                'file_type': 'video'
            }