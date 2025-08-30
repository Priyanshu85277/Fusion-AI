// Sign Language Recognition JavaScript

class SignLanguageApp {
    constructor() {
        this.initializeElements();
        this.bindEvents();
        this.currentMode = 'image';
        this.currentWord = [];
        this.isCapturing = false;
        this.captureInterval = null;
    }

    initializeElements() {
        // Mode selection
        this.modeInputs = document.querySelectorAll('input[name="recognition_mode"]');
        
        // Image upload elements
        this.imageUploadSection = document.getElementById('imageUploadSection');
        this.liveCameraSection = document.getElementById('liveCameraSection');
        this.signFileInput = document.getElementById('signFileInput');
        this.selectedSignFile = document.getElementById('selectedSignFile');
        this.analyzeSignBtn = document.getElementById('analyzeSignBtn');
        this.signProgress = document.getElementById('signProgress');
        this.signError = document.getElementById('signError');
        this.signResults = document.getElementById('signResults');
        this.signResultsGrid = document.getElementById('signResultsGrid');
        
        // Live camera elements
        this.startCameraBtn = document.getElementById('startCameraBtn');
        this.captureGestureBtn = document.getElementById('captureGestureBtn');
        this.stopCameraBtn = document.getElementById('stopCameraBtn');
        this.currentWord = document.getElementById('currentWord');
        this.addWordBtn = document.getElementById('addWordBtn');
        this.clearWordBtn = document.getElementById('clearWordBtn');
        this.sentenceText = document.getElementById('sentenceText');
        this.clearSentenceBtn = document.getElementById('clearSentenceBtn');
        
        // Prediction display
        this.predictedLetter = document.querySelector('.predicted-letter');
        this.predictionConfidence = document.querySelector('.prediction-confidence');
    }

    bindEvents() {
        // Mode selection
        this.modeInputs.forEach(input => {
            input.addEventListener('change', (e) => this.handleModeChange(e));
        });

        // Image upload events
        if (this.signFileInput) {
            this.signFileInput.addEventListener('change', (e) => this.handleImageSelect(e));
        }
        
        if (this.analyzeSignBtn) {
            this.analyzeSignBtn.addEventListener('click', () => this.analyzeSignImage());
        }

        // Live camera events
        if (this.startCameraBtn) {
            this.startCameraBtn.addEventListener('click', () => this.startCamera());
        }
        
        if (this.captureGestureBtn) {
            this.captureGestureBtn.addEventListener('click', () => this.captureGesture());
        }
        
        if (this.stopCameraBtn) {
            this.stopCameraBtn.addEventListener('click', () => this.stopCamera());
        }

        // Word building events
        if (this.addWordBtn) {
            this.addWordBtn.addEventListener('click', () => this.addWordToSentence());
        }
        
        if (this.clearWordBtn) {
            this.clearWordBtn.addEventListener('click', () => this.clearCurrentWord());
        }
        
        if (this.clearSentenceBtn) {
            this.clearSentenceBtn.addEventListener('click', () => this.clearSentence());
        }
    }

    handleModeChange(event) {
        this.currentMode = event.target.value;
        
        if (this.currentMode === 'image') {
            this.imageUploadSection.style.display = 'block';
            this.liveCameraSection.style.display = 'none';
            this.stopCamera(); // Stop camera if running
        } else {
            this.imageUploadSection.style.display = 'none';
            this.liveCameraSection.style.display = 'block';
        }
        
        this.hideResults();
        this.hideError();
    }

    handleImageSelect(event) {
        const file = event.target.files[0];
        if (file) {
            // Validate file type
            const validTypes = ['image/png', 'image/jpeg', 'image/jpg'];
            if (!validTypes.includes(file.type)) {
                this.showError('Please select a valid image file (PNG, JPG, JPEG)');
                return;
            }

            // Validate file size (10MB limit)
            const maxSize = 10 * 1024 * 1024;
            if (file.size > maxSize) {
                this.showError('Image size exceeds 10MB limit');
                return;
            }

            this.displaySelectedImage(file);
        }
    }

    displaySelectedImage(file) {
        const fileName = file.name;
        const fileSize = this.formatFileSize(file.size);

        const fileDetails = this.selectedSignFile.querySelector('.file-details h4');
        const fileSizeElement = this.selectedSignFile.querySelector('.file-details .file-size');
        
        if (fileDetails && fileSizeElement) {
            fileDetails.textContent = fileName;
            fileSizeElement.textContent = `${fileSize} • IMAGE`;
        }

        this.selectedSignFile.classList.add('show');
        this.analyzeSignBtn.disabled = false;
        this.hideError();
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    async analyzeSignImage() {
        const file = this.signFileInput.files[0];
        if (!file) {
            this.showError('Please select an image first');
            return;
        }

        this.startAnalysis();

        try {
            const formData = new FormData();
            formData.append('file', file);

            const response = await fetch('/analyze-sign-language', {
                method: 'POST',
                body: formData
            });

            const result = await response.json();

            if (response.ok && result.status === 'success') {
                this.displaySignResults(result);
            } else {
                throw new Error(result.error || 'Analysis failed');
            }

        } catch (error) {
            console.error('Sign language analysis error:', error);
            this.showError(error.message || 'An error occurred during analysis');
        } finally {
            this.endAnalysis();
        }
    }

    startAnalysis() {
        this.analyzeSignBtn.disabled = true;
        this.analyzeSignBtn.innerHTML = '<div class="spinner"></div>Analyzing...';
        this.analyzeSignBtn.classList.add('loading');
        
        this.signProgress.classList.add('show');
        this.simulateProgress();
        
        this.hideError();
        this.hideResults();
    }

    endAnalysis() {
        this.analyzeSignBtn.disabled = false;
        this.analyzeSignBtn.classList.remove('loading');
        this.analyzeSignBtn.innerHTML = '<i class="fas fa-search"></i> Recognize Gesture';
        
        this.signProgress.classList.remove('show');
        const progressFill = this.signProgress.querySelector('.progress-fill');
        if (progressFill) {
            progressFill.style.width = '0%';
        }
    }

    simulateProgress() {
        let progress = 0;
        const progressFill = this.signProgress.querySelector('.progress-fill');
        const progressText = this.signProgress.querySelector('.progress-text');
        
        const interval = setInterval(() => {
            progress += Math.random() * 15;
            if (progress >= 95) {
                progress = 95;
                clearInterval(interval);
            }
            if (progressFill) progressFill.style.width = progress + '%';
            if (progressText) progressText.textContent = `Processing... ${Math.round(progress)}%`;
        }, 200);
    }

    displaySignResults(result) {
        this.signResults.classList.add('show');
        
        // Update header
        const statusIcon = this.signResults.querySelector('.status-icon');
        const resultsHeader = this.signResults.querySelector('.results-header h2');
        
        if (statusIcon) statusIcon.textContent = '🤟';
        if (resultsHeader) resultsHeader.textContent = 'Sign Language Recognition Complete';

        // Clear previous results
        this.signResultsGrid.innerHTML = '';

        // Display main result
        const mainCard = this.createSignResultCard('Predicted Letter', result.analysis);
        this.signResultsGrid.appendChild(mainCard);

        // Display letter information
        const letterCard = this.createLetterInfoCard(result.letter_info);
        this.signResultsGrid.appendChild(letterCard);

        // Display technical details
        const techCard = this.createTechnicalCard(result.technical_details);
        this.signResultsGrid.appendChild(techCard);

        // Scroll to results
        this.signResults.scrollIntoView({ behavior: 'smooth' });
    }

    createSignResultCard(title, analysis) {
        const card = document.createElement('div');
        card.className = 'result-card';
        
        const confidence = (analysis.confidence * 100).toFixed(1);
        const confidenceClass = this.getConfidenceClass(analysis.confidence * 100);

        card.innerHTML = `
            <h3>${title}</h3>
            <div class="predicted-letter-display">
                <div class="letter-large">${analysis.predicted_letter}</div>
                <div class="letter-quality">${analysis.gesture_quality}</div>
            </div>
            <div class="confidence-bar">
                <div class="confidence-fill ${confidenceClass}" style="width: ${confidence}%"></div>
            </div>
            <div class="confidence-text">Confidence: ${confidence}% (${analysis.confidence_level})</div>
            <p><strong>Hand Detected:</strong> ${analysis.hand_detected ? 'Yes' : 'No'}</p>
            <div class="processing-steps">
                <h5>Processing Steps:</h5>
                <ul>
                    ${analysis.processing_steps.map(step => `<li>${step}</li>`).join('')}
                </ul>
            </div>
        `;
        
        return card;
    }

    createLetterInfoCard(letterInfo) {
        const card = document.createElement('div');
        card.className = 'result-card';
        
        card.innerHTML = `
            <h3>📝 Letter Information</h3>
            <p><strong>Letter:</strong> ${letterInfo.letter}</p>
            <p><strong>Alphabet Position:</strong> #${letterInfo.alphabet_position}</p>
            <p><strong>Confidence Level:</strong> ${letterInfo.confidence_level}</p>
            <div class="word-suggestions">
                <h5>Common Words Starting With "${letterInfo.letter}":</h5>
                <div class="suggestions">
                    ${letterInfo.common_words.map(word => `<span class="suggestion-badge">${word}</span>`).join('')}
                </div>
            </div>
        `;
        
        return card;
    }

    createTechnicalCard(techDetails) {
        const card = document.createElement('div');
        card.className = 'result-card';
        
        card.innerHTML = `
            <h3>⚙️ Technical Details</h3>
            <p><strong>Model:</strong> ${techDetails.model_used}</p>
            <p><strong>Image Size:</strong> ${techDetails.image_size}</p>
            <p><strong>Preprocessing:</strong> ${techDetails.preprocessing}</p>
            <p><strong>System Accuracy:</strong> ${techDetails.recognition_accuracy}</p>
        `;
        
        return card;
    }

    // Live Camera Methods
    startCamera() {
        this.startCameraBtn.disabled = true;
        this.captureGestureBtn.disabled = false;
        this.stopCameraBtn.disabled = false;
        
        // Simulate camera starting
        this.updatePrediction('CAMERA', 'Camera Active');
        
        // Start prediction loop
        this.startPredictionLoop();
    }

    stopCamera() {
        this.startCameraBtn.disabled = false;
        this.captureGestureBtn.disabled = true;
        this.stopCameraBtn.disabled = true;
        
        this.updatePrediction('-', 'Camera Stopped');
        
        // Stop prediction loop
        this.stopPredictionLoop();
    }

    startPredictionLoop() {
        this.captureInterval = setInterval(() => {
            this.getPrediction();
        }, 1000); // Predict every second
    }

    stopPredictionLoop() {
        if (this.captureInterval) {
            clearInterval(this.captureInterval);
            this.captureInterval = null;
        }
    }

    async getPrediction() {
        try {
            const response = await fetch('/sign-language-predict', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            const result = await response.json();
            
            if (result.status === 'success') {
                if (result.gesture_detected) {
                    this.updatePrediction(
                        result.predicted_letter, 
                        `${(result.confidence * 100).toFixed(1)}% confidence`
                    );
                } else {
                    this.updatePrediction('BLANK', 'No gesture detected');
                }
            }
        } catch (error) {
            console.error('Prediction error:', error);
        }
    }

    captureGesture() {
        // Add current prediction to word
        const currentLetter = this.predictedLetter.textContent;
        if (currentLetter && currentLetter !== '-' && currentLetter !== 'BLANK' && currentLetter !== 'CAMERA') {
            this.currentWord.value += currentLetter;
        }
    }

    updatePrediction(letter, confidence) {
        if (this.predictedLetter) {
            this.predictedLetter.textContent = letter;
        }
        if (this.predictionConfidence) {
            this.predictionConfidence.textContent = confidence;
        }
    }

    addWordToSentence() {
        const word = this.currentWord.value.trim();
        if (word) {
            const currentSentence = this.sentenceText.textContent;
            if (currentSentence === 'Your sentence will appear here...') {
                this.sentenceText.textContent = word;
            } else {
                this.sentenceText.textContent += ' ' + word;
            }
            this.clearCurrentWord();
        }
    }

    clearCurrentWord() {
        this.currentWord.value = '';
    }

    clearSentence() {
        this.sentenceText.textContent = 'Your sentence will appear here...';
    }

    getConfidenceClass(percentage) {
        if (percentage >= 80) return 'high';
        if (percentage >= 60) return 'medium';
        return 'low';
    }

    showError(message) {
        const errorText = this.signError.querySelector('.error-text');
        if (errorText) {
            errorText.textContent = message;
        }
        this.signError.classList.add('show');
    }

    hideError() {
        this.signError.classList.remove('show');
    }

    hideResults() {
        this.signResults.classList.remove('show');
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new SignLanguageApp();
});

// Add CSS for sign language specific elements
const signLanguageCSS = `
<style>
.camera-container {
    background: var(--bg-tertiary);
    border-radius: 12px;
    border: 2px dashed var(--border-color);
    padding: 2rem;
    text-align: center;
    margin-bottom: 1rem;
}

.camera-placeholder {
    position: relative;
    min-height: 300px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
}

.roi-indicator {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
}

.roi-box {
    width: 200px;
    height: 200px;
    border: 3px solid var(--accent-blue);
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(88, 166, 255, 0.1);
    font-size: 0.9rem;
    color: var(--accent-blue);
}

.current-prediction {
    background: var(--bg-tertiary);
    border-radius: 8px;
    padding: 1rem;
    text-align: center;
}

.prediction-display {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 1rem;
    margin-top: 0.5rem;
}

.predicted-letter {
    font-size: 3rem;
    font-weight: bold;
    color: var(--accent-green);
    background: var(--bg-primary);
    border-radius: 8px;
    padding: 1rem;
    min-width: 80px;
    text-align: center;
}

.prediction-confidence {
    color: var(--text-secondary);
    font-size: 0.9rem;
}

.word-building, .sentence-display {
    background: var(--bg-tertiary);
    border-radius: 8px;
    padding: 1rem;
}

.current-word-display input {
    background: var(--bg-primary);
    border: 1px solid var(--border-color);
    color: var(--text-primary);
    font-size: 1.2rem;
    text-align: center;
    letter-spacing: 2px;
}

.sentence-text {
    background: var(--bg-primary);
    border: 1px solid var(--border-color);
    border-radius: 8px;
    padding: 1rem;
    min-height: 60px;
    color: var(--text-primary);
    font-size: 1.1rem;
}

.letter-large {
    font-size: 4rem;
    font-weight: bold;
    color: var(--accent-green);
    text-align: center;
    margin-bottom: 0.5rem;
}

.letter-quality {
    color: var(--text-secondary);
    font-size: 0.9rem;
    text-align: center;
}

.predicted-letter-display {
    text-align: center;
    margin: 1rem 0;
}

.processing-steps ul {
    list-style: none;
    padding-left: 0;
}

.processing-steps li {
    padding: 0.25rem 0;
    color: var(--text-secondary);
}

.processing-steps li:before {
    content: "✓ ";
    color: var(--accent-green);
    font-weight: bold;
}

.suggestions {
    display: flex;
    gap: 0.5rem;
    flex-wrap: wrap;
    margin-top: 0.5rem;
}

.suggestion-badge {
    background: var(--accent-blue);
    color: white;
    padding: 0.25rem 0.75rem;
    border-radius: 15px;
    font-size: 0.8rem;
    font-weight: 500;
}

.live-controls {
    text-align: center;
}

.live-controls .btn {
    margin: 0.25rem;
}
</style>`;

// Add the CSS to the document
document.head.insertAdjacentHTML('beforeend', signLanguageCSS);