# Overview

AI Detection Platform is a comprehensive Flask-based web application that combines two powerful AI capabilities:

1. **MesoNet Deepfake Detection**: Uses advanced CNN models to detect deepfake and Face2Face manipulations in images and videos. Implements the MesoNet architecture with compact convolutional neural networks specifically designed for detecting AI-generated facial manipulations.

2. **Sign Language Recognition**: Real-time American Sign Language (ASL) fingerspelling recognition system that converts hand gestures to text. Uses computer vision and CNN models to recognize A-Z hand shapes with 98% accuracy.

Users can upload media files through a modern dark-themed web interface and receive real-time analysis results with confidence scores for both detection systems.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The application uses a modern dark-themed web interface built with vanilla JavaScript, Bootstrap 5, and custom CSS. The frontend provides:

**Deepfake Detection Features:**
- File upload functionality with drag-and-drop support for images and videos
- Model selection interface (Deepfake vs Face2Face detection)
- Real-time progress tracking during analysis
- Results visualization with confidence scores and visual indicators

**Sign Language Recognition Features:**
- Image upload for static gesture analysis
- Live camera interface for real-time recognition (demo mode)
- Letter-by-letter word building functionality
- Sentence formation and management
- ASL alphabet reference and usage tips
- Real-time prediction display with confidence metrics

## Backend Architecture
The backend is built on Flask with a modular architecture:

**Core Infrastructure:**
- **Flask Application**: Main application server with ProxyFix middleware for deployment compatibility
- **Route Handlers**: RESTful API endpoints for file upload, analysis, and results
- **Multi-Detection System**: Supports both deepfake detection and sign language recognition

**Deepfake Detection Components:**
- **Model Management**: Separate classes for different CNN architectures (Meso4, MesoInception4)
- **Detection Pipeline**: Face extraction and batch processing pipeline using OpenCV and face_recognition

**Sign Language Recognition Components:**
- **SignLanguageDetector**: CNN-based gesture recognition system
- **Image Preprocessing**: Gaussian blur, grayscale conversion, and adaptive thresholding
- **Real-time Prediction**: Live gesture recognition with letter-to-word formation
- **Word Processing**: Spell checking and sentence building functionality

## Deep Learning Models

**Deepfake Detection Models:**
- **Meso4**: Compact 4-layer CNN for efficient deepfake detection (27,977 parameters)
- **MesoInception4**: Inception-based variant for improved accuracy with dilated convolutions
- **Dual Model Training**: Separate models trained for deepfake detection and Face2Face manipulation detection
- **Model Weights Management**: Automatic downloading and caching of pre-trained weights from GitHub

**Sign Language Recognition Models:**
- **CNN Architecture**: Convolutional Neural Network for ASL fingerspelling recognition
- **26-Class Classification**: Recognizes A-Z hand gestures with 98% accuracy
- **Real-time Processing**: Optimized for live camera feed analysis
- **ROI-based Detection**: Region of Interest extraction for hand gesture focus

## File Processing Pipeline

**Deepfake Detection Pipeline:**
- **Face Detection**: Uses face_recognition library for accurate face localization
- **Video Processing**: Frame-by-frame analysis using imageio with ffmpeg backend
- **Batch Processing**: Efficient face batch generation for model prediction

**Sign Language Recognition Pipeline:**
- **Hand Gesture Preprocessing**: Gaussian blur filtering and adaptive thresholding
- **ROI Extraction**: Region of Interest detection for hand gestures
- **Image Normalization**: Standardization to 300x300 pixel format
- **Real-time Processing**: Live camera feed analysis and prediction

**Security & Validation:**
- **Secure filename handling and file type validation**
- **File size limits (500MB for deepfake, 10MB for sign language)**
- **Automatic cleanup of temporary uploaded files**

## Configuration Management
- Environment-based configuration for session secrets
- Configurable upload limits (500MB max file size)
- Automatic directory creation for uploads and model weights
- Debug mode configuration for development

# External Dependencies

## Core Framework Dependencies
- **Flask**: Web application framework
- **Werkzeug**: WSGI utilities and secure filename handling

## Machine Learning Stack
- **TensorFlow/Keras**: Deep learning framework for CNN models
- **NumPy**: Numerical computing for array operations
- **SciPy**: Scientific computing for image transformations

## Computer Vision Libraries
- **OpenCV**: Image and video processing
- **face_recognition**: Face detection and recognition (built on dlib)
- **imageio**: Video reading and frame extraction with ffmpeg backend
- **PIL (Pillow)**: Image processing and manipulation

## Frontend Libraries
- **Bootstrap 5**: CSS framework for responsive design
- **Font Awesome**: Icon library for UI elements
- **Vanilla JavaScript**: Frontend interactivity without additional frameworks

## Model Weights Source
- **GitHub Repository**: Pre-trained model weights downloaded from DariusAf/MesoNet repository
- **Automatic Downloads**: urllib.request for fetching weights on first run

## System Dependencies
- **ffmpeg**: Video codec support (via imageio)
- **dlib**: Face detection backend (via face_recognition)