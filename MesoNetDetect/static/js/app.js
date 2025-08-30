// DeepFake Detection App JavaScript

class DeepfakeDetector {
    constructor() {
        this.initializeElements();
        this.bindEvents();
        this.isAnalyzing = false;
    }

    initializeElements() {
        // File upload elements
        this.fileInput = document.getElementById('fileInput');
        this.fileUpload = document.querySelector('.file-upload');
        this.selectedFile = document.querySelector('.selected-file');
        this.analyzeBtn = document.getElementById('analyzeBtn');
        
        // Results elements
        this.resultsSection = document.querySelector('.results-section');
        this.errorMessage = document.querySelector('.error-message');
        this.progressContainer = document.querySelector('.progress-container');
        this.progressFill = document.querySelector('.progress-fill');
        this.progressText = document.querySelector('.progress-text');
        
        // Model selection
        this.modelInputs = document.querySelectorAll('input[name="model_type"]');
    }

    bindEvents() {
        // File upload events
        this.fileInput.addEventListener('change', (e) => this.handleFileSelect(e));
        
        // Drag and drop events
        this.fileUpload.addEventListener('dragover', (e) => this.handleDragOver(e));
        this.fileUpload.addEventListener('dragleave', (e) => this.handleDragLeave(e));
        this.fileUpload.addEventListener('drop', (e) => this.handleDrop(e));
        
        // Analyze button
        this.analyzeBtn.addEventListener('click', () => this.analyzeFile());
        
        // Model selection change
        this.modelInputs.forEach(input => {
            input.addEventListener('change', () => this.handleModelChange());
        });
    }

    handleFileSelect(event) {
        const file = event.target.files[0];
        if (file) {
            this.displaySelectedFile(file);
        }
    }

    handleDragOver(event) {
        event.preventDefault();
        this.fileUpload.classList.add('dragover');
    }

    handleDragLeave(event) {
        event.preventDefault();
        this.fileUpload.classList.remove('dragover');
    }

    handleDrop(event) {
        event.preventDefault();
        this.fileUpload.classList.remove('dragover');
        
        const files = event.dataTransfer.files;
        if (files.length > 0) {
            const file = files[0];
            this.fileInput.files = files;
            this.displaySelectedFile(file);
        }
    }

    displaySelectedFile(file) {
        // Validate file type
        const validImageTypes = ['image/png', 'image/jpeg', 'image/jpg'];
        const validVideoTypes = ['video/mp4', 'video/avi', 'video/mov'];
        const validTypes = [...validImageTypes, ...validVideoTypes];

        if (!validTypes.includes(file.type)) {
            this.showError('Please select a valid file type (PNG, JPG, JPEG, MP4, AVI, MOV)');
            return;
        }

        // Validate file size (500MB limit)
        const maxSize = 500 * 1024 * 1024; // 500MB in bytes
        if (file.size > maxSize) {
            this.showError('File size exceeds 500MB limit');
            return;
        }

        // Display file info
        const fileName = file.name;
        const fileSize = this.formatFileSize(file.size);
        const fileType = validImageTypes.includes(file.type) ? 'image' : 'video';

        document.querySelector('.file-details h4').textContent = fileName;
        document.querySelector('.file-details .file-size').textContent = `${fileSize} • ${fileType.toUpperCase()}`;
        
        // Update file icon based on type
        const fileIcon = document.querySelector('.file-icon');
        if (fileType === 'image') {
            fileIcon.innerHTML = '🖼️';
        } else {
            fileIcon.innerHTML = '🎥';
        }

        this.selectedFile.classList.add('show');
        this.analyzeBtn.disabled = false;
        this.hideError();
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    handleModelChange() {
        const selectedModel = document.querySelector('input[name="model_type"]:checked').value;
        console.log('Model changed to:', selectedModel);
    }

    async analyzeFile() {
        if (this.isAnalyzing) return;
        
        const file = this.fileInput.files[0];
        if (!file) {
            this.showError('Please select a file first');
            return;
        }

        const modelType = document.querySelector('input[name="model_type"]:checked').value;

        this.startAnalysis();

        try {
            const formData = new FormData();
            formData.append('file', file);
            formData.append('model_type', modelType);

            const response = await fetch('/analyze', {
                method: 'POST',
                body: formData
            });

            const result = await response.json();

            if (response.ok && result.status === 'success') {
                this.displayResults(result);
            } else {
                throw new Error(result.error || 'Analysis failed');
            }

        } catch (error) {
            console.error('Analysis error:', error);
            this.showError(error.message || 'An error occurred during analysis');
        } finally {
            this.endAnalysis();
        }
    }

    startAnalysis() {
        this.isAnalyzing = true;
        this.analyzeBtn.disabled = true;
        this.analyzeBtn.classList.add('loading');
        this.analyzeBtn.innerHTML = '<div class="spinner"></div>Analyzing...';
        
        this.progressContainer.classList.add('show');
        this.simulateProgress();
        
        this.hideError();
        this.resultsSection.classList.remove('show');
    }

    endAnalysis() {
        this.isAnalyzing = false;
        this.analyzeBtn.disabled = false;
        this.analyzeBtn.classList.remove('loading');
        this.analyzeBtn.innerHTML = 'Analyze File';
        
        this.progressContainer.classList.remove('show');
        this.progressFill.style.width = '0%';
    }

    simulateProgress() {
        let progress = 0;
        const interval = setInterval(() => {
            progress += Math.random() * 15;
            if (progress >= 95) {
                progress = 95;
                clearInterval(interval);
            }
            this.progressFill.style.width = progress + '%';
            this.progressText.textContent = `Processing... ${Math.round(progress)}%`;
        }, 200);
    }

    displayResults(result) {
        this.resultsSection.classList.add('show');
        
        // Set header based on file type and result
        const resultsHeader = document.querySelector('.results-header h2');
        const statusIcon = document.querySelector('.status-icon');
        
        let classification, iconClass, iconText;
        
        if (result.file_type === 'image') {
            classification = result.recommended_result.classification;
            resultsHeader.textContent = `Image Analysis Complete`;
        } else {
            classification = result.analysis.classification;
            resultsHeader.textContent = `Video Analysis Complete`;
        }

        // Set status icon
        if (classification === 'REAL') {
            statusIcon.className = 'status-icon real';
            statusIcon.textContent = '✅';
        } else if (classification === 'FAKE') {
            statusIcon.className = 'status-icon fake';
            statusIcon.textContent = '❌';
        } else if (classification === 'MANIPULATED') {
            statusIcon.className = 'status-icon manipulated';
            statusIcon.textContent = '⚠️';
        }

        // Clear previous results
        const resultsGrid = document.querySelector('.results-grid');
        resultsGrid.innerHTML = '';

        if (result.file_type === 'image') {
            this.displayImageResults(result, resultsGrid);
        } else {
            this.displayVideoResults(result, resultsGrid);
        }

        // Scroll to results
        this.resultsSection.scrollIntoView({ behavior: 'smooth' });
    }

    displayImageResults(result, container) {
        const models = ['meso4', 'mesoinception4', 'ensemble'];
        
        models.forEach(modelName => {
            const modelResult = result.analysis[modelName];
            if (!modelResult) return;

            const card = this.createResultCard(
                modelName === 'ensemble' ? 'Ensemble (Recommended)' : 
                modelName === 'meso4' ? 'Meso-4' : 'MesoInception-4',
                modelResult
            );
            container.appendChild(card);
        });

        // Add face detection info
        if (result.face_detected) {
            const faceCard = document.createElement('div');
            faceCard.className = 'result-card';
            faceCard.innerHTML = `
                <h3>🎯 Face Detection</h3>
                <div class="classification real">Face Detected Successfully</div>
                <p><strong>Location:</strong> Top: ${result.face_location.top}, Left: ${result.face_location.left}</p>
                <p><strong>Size:</strong> ${result.face_location.bottom - result.face_location.top} x ${result.face_location.right - result.face_location.left} pixels</p>
            `;
            container.appendChild(faceCard);
        }

        // Add model info
        const infoCard = document.createElement('div');
        infoCard.className = 'result-card';
        infoCard.innerHTML = `
            <h3>📊 Model Information</h3>
            <p><strong>Detection Focus:</strong> ${result.model_info.detection_focus}</p>
            <p><strong>Input Size:</strong> ${result.model_info.input_size}</p>
            <p><strong>Processing Time:</strong> ${result.processing_time}</p>
        `;
        container.appendChild(infoCard);
    }

    displayVideoResults(result, container) {
        // Overall analysis card
        const overallCard = this.createResultCard('Overall Analysis', result.detailed_results);
        container.appendChild(overallCard);

        // Video info card
        const videoCard = document.createElement('div');
        videoCard.className = 'result-card';
        videoCard.innerHTML = `
            <h3>🎥 Video Information</h3>
            <p><strong>Total Frames:</strong> ${result.video_info.total_frames}</p>
            <p><strong>Frames Analyzed:</strong> ${result.video_info.frames_analyzed}</p>
            <p><strong>FPS:</strong> ${result.video_info.fps}</p>
            <p><strong>Faces Detected:</strong> ${result.video_info.faces_detected}</p>
        `;
        container.appendChild(videoCard);

        // Frame analysis summary
        const summaryCard = document.createElement('div');
        summaryCard.className = 'result-card';
        summaryCard.innerHTML = `
            <h3>📈 Frame Analysis Summary</h3>
            <p><strong>Manipulation Percentage:</strong> ${result.analysis.manipulation_percentage.toFixed(1)}%</p>
            <p><strong>Suspicious Frames:</strong> ${result.summary.suspicious_frames}</p>
            <p><strong>Clean Frames:</strong> ${result.summary.clean_frames}</p>
            <div class="confidence-bar">
                <div class="confidence-fill ${this.getConfidenceClass(result.analysis.manipulation_percentage)}" 
                     style="width: ${result.analysis.manipulation_percentage}%"></div>
            </div>
        `;
        container.appendChild(summaryCard);

        // Frame-by-frame visualization (first 20 frames)
        if (result.frame_analysis && result.frame_analysis.length > 0) {
            const frameCard = document.createElement('div');
            frameCard.className = 'result-card';
            frameCard.innerHTML = `
                <h3>🎞️ Frame-by-Frame Analysis (Sample)</h3>
                <div class="frame-grid">
                    ${result.frame_analysis.map((frame, index) => `
                        <div class="frame-indicator ${frame.classification.toLowerCase()}" 
                             title="Frame ${frame.frame_index}: ${frame.classification} (${(frame.prediction * 100).toFixed(1)}%)">
                            ${index + 1}
                        </div>
                    `).join('')}
                </div>
                <p style="margin-top: 1rem; font-size: 0.9rem; color: var(--text-secondary);">
                    Green = Real, Red = Fake/Manipulated
                </p>
            `;
            container.appendChild(frameCard);
        }
    }

    createResultCard(title, result) {
        const card = document.createElement('div');
        card.className = 'result-card';
        
        const confidence = result.fake_probability || result.manipulated_probability || result.real_probability || 0;
        const confidencePercent = (confidence * 100).toFixed(1);
        const confidenceClass = this.getConfidenceClass(confidence * 100);

        card.innerHTML = `
            <h3>${title}</h3>
            <div class="classification ${result.classification.toLowerCase()}">${result.classification}</div>
            <div class="confidence-bar">
                <div class="confidence-fill ${confidenceClass}" style="width: ${confidencePercent}%"></div>
            </div>
            <div class="confidence-text">Confidence: ${confidencePercent}% (${result.confidence_level})</div>
            <p><strong>Raw Score:</strong> ${result.raw_score.toFixed(4)}</p>
        `;
        
        return card;
    }

    getConfidenceClass(percentage) {
        if (percentage >= 80) return 'high';
        if (percentage >= 60) return 'medium';
        return 'low';
    }

    showError(message) {
        this.errorMessage.textContent = message;
        this.errorMessage.classList.add('show');
    }

    hideError() {
        this.errorMessage.classList.remove('show');
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new DeepfakeDetector();
});

// Add some utility functions for UI enhancements
document.addEventListener('DOMContentLoaded', () => {
    // Add smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            document.querySelector(this.getAttribute('href')).scrollIntoView({
                behavior: 'smooth'
            });
        });
    });

    // Add intersection observer for animations
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate');
            }
        });
    });

    // Observe all cards for animations
    document.querySelectorAll('.result-card, .info-card, .upload-section').forEach((el) => {
        observer.observe(el);
    });
});
