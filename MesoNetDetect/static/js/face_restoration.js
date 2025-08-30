// Face Restoration JavaScript

class FaceRestorationApp {
    constructor() {
        this.initializeElements();
        this.bindEvents();
        this.restoredImagePath = null;
    }

    initializeElements() {
        // File input and upload elements
        this.faceFileInput = document.getElementById('faceFileInput');
        this.selectedFaceFile = document.getElementById('selectedFaceFile');
        this.restoreFaceBtn = document.getElementById('restoreFaceBtn');
        this.faceProgress = document.getElementById('faceProgress');
        this.faceError = document.getElementById('faceError');
        this.faceResults = document.getElementById('faceResults');
        this.faceResultsGrid = document.getElementById('faceResultsGrid');
        
        // Enhancement settings
        this.enhancementFactor = document.getElementById('enhancementFactor');
        
        // Results elements
        this.originalImage = document.getElementById('originalImage');
        this.restoredImage = document.getElementById('restoredImage');
        this.downloadSection = document.getElementById('downloadSection');
        this.downloadBtn = document.getElementById('downloadBtn');
    }

    bindEvents() {
        // File input change
        if (this.faceFileInput) {
            this.faceFileInput.addEventListener('change', (e) => this.handleImageSelect(e));
        }
        
        // Restore button click
        if (this.restoreFaceBtn) {
            this.restoreFaceBtn.addEventListener('click', () => this.restoreFace());
        }
        
        // Download button click
        if (this.downloadBtn) {
            this.downloadBtn.addEventListener('click', () => this.downloadRestored());
        }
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
            this.previewOriginalImage(file);
        }
    }

    displaySelectedImage(file) {
        const fileName = file.name;
        const fileSize = this.formatFileSize(file.size);

        const fileDetails = this.selectedFaceFile.querySelector('.file-details h4');
        const fileSizeElement = this.selectedFaceFile.querySelector('.file-details .file-size');
        
        if (fileDetails && fileSizeElement) {
            fileDetails.textContent = fileName;
            fileSizeElement.textContent = `${fileSize} • FACE IMAGE`;
        }

        this.selectedFaceFile.classList.add('show');
        this.restoreFaceBtn.disabled = false;
        this.hideError();
    }

    previewOriginalImage(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            this.originalImage.innerHTML = `<img src="${e.target.result}" alt="Original Image" style="max-width: 100%; height: auto; border-radius: 8px;">`;
        };
        reader.readAsDataURL(file);
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    async restoreFace() {
        const file = this.faceFileInput.files[0];
        if (!file) {
            this.showError('Please select an image first');
            return;
        }

        this.startRestoration();

        try {
            const formData = new FormData();
            formData.append('file', file);
            formData.append('enhancement_factor', this.enhancementFactor.value);

            const response = await fetch('/restore-face', {
                method: 'POST',
                body: formData
            });

            const result = await response.json();

            if (response.ok && result.status === 'success') {
                this.displayRestorationResults(result);
            } else {
                throw new Error(result.error || 'Face restoration failed');
            }

        } catch (error) {
            console.error('Face restoration error:', error);
            this.showError(error.message || 'An error occurred during restoration');
        } finally {
            this.endRestoration();
        }
    }

    startRestoration() {
        this.restoreFaceBtn.disabled = true;
        this.restoreFaceBtn.innerHTML = '<div class="spinner"></div>Enhancing...';
        this.restoreFaceBtn.classList.add('loading');
        
        this.faceProgress.classList.add('show');
        this.simulateProgress();
        
        this.hideError();
        this.hideResults();
    }

    endRestoration() {
        this.restoreFaceBtn.disabled = false;
        this.restoreFaceBtn.classList.remove('loading');
        this.restoreFaceBtn.innerHTML = '<i class="fas fa-magic"></i> Enhance Face';
        
        this.faceProgress.classList.remove('show');
        const progressFill = this.faceProgress.querySelector('.progress-fill');
        if (progressFill) {
            progressFill.style.width = '0%';
        }
    }

    simulateProgress() {
        let progress = 0;
        const progressFill = this.faceProgress.querySelector('.progress-fill');
        const progressText = this.faceProgress.querySelector('.progress-text');
        
        const interval = setInterval(() => {
            progress += Math.random() * 12;
            if (progress >= 95) {
                progress = 95;
                clearInterval(interval);
            }
            if (progressFill) progressFill.style.width = progress + '%';
            if (progressText) {
                if (progress < 30) {
                    progressText.textContent = `Analyzing face... ${Math.round(progress)}%`;
                } else if (progress < 60) {
                    progressText.textContent = `Applying GFPGAN... ${Math.round(progress)}%`;
                } else {
                    progressText.textContent = `Finalizing enhancement... ${Math.round(progress)}%`;
                }
            }
        }, 300);
    }

    displayRestorationResults(result) {
        this.faceResults.classList.add('show');
        this.restoredImagePath = result.restored_image_path;
        
        // Display restored image
        if (result.restored_image_path) {
            // Create image URL for the restored image
            const imageUrl = `/${result.restored_image_path}`;
            this.restoredImage.innerHTML = `<img src="${imageUrl}" alt="Restored Image" style="max-width: 100%; height: auto; border-radius: 8px;">`;
            
            // Show download section
            this.downloadSection.style.display = 'block';
        } else {
            this.restoredImage.innerHTML = '<p>Enhanced image not available</p>';
        }

        // Clear previous results
        this.faceResultsGrid.innerHTML = '';

        // Display restoration details
        const detailsCard = this.createRestorationDetailsCard(result);
        this.faceResultsGrid.appendChild(detailsCard);

        // Display quality metrics
        const qualityCard = this.createQualityMetricsCard(result.quality_metrics || {});
        this.faceResultsGrid.appendChild(qualityCard);

        // Display technical details
        const techCard = this.createTechnicalDetailsCard(result.technical_details || {});
        this.faceResultsGrid.appendChild(techCard);

        // If demo mode, show demo note
        if (result.demo_note) {
            const demoCard = this.createDemoNoteCard(result.demo_note);
            this.faceResultsGrid.appendChild(demoCard);
        }

        // Scroll to results
        this.faceResults.scrollIntoView({ behavior: 'smooth' });
    }

    createRestorationDetailsCard(result) {
        const card = document.createElement('div');
        card.className = 'result-card';
        
        card.innerHTML = `
            <h3>📊 Restoration Summary</h3>
            <p><strong>Method:</strong> ${result.restoration_method}</p>
            <p><strong>Original Size:</strong> ${result.original_size[0]} x ${result.original_size[1]}</p>
            <p><strong>Enhanced Size:</strong> ${result.enhanced_size[0]} x ${result.enhanced_size[1]}</p>
            <p><strong>Faces Detected:</strong> ${result.faces_detected}</p>
            <p><strong>Enhancement Factor:</strong> ${result.enhancement_factor}x</p>
        `;
        
        return card;
    }

    createQualityMetricsCard(metrics) {
        const card = document.createElement('div');
        card.className = 'result-card';
        
        card.innerHTML = `
            <h3>📈 Quality Improvements</h3>
            <div class="quality-metrics">
                <div class="metric-item">
                    <span class="metric-label">Enhancement Applied:</span>
                    <span class="metric-value ${metrics.enhancement_applied ? 'success' : 'warning'}">
                        ${metrics.enhancement_applied ? '✓ Yes' : '⚠ No'}
                    </span>
                </div>
                <div class="metric-item">
                    <span class="metric-label">Face Count:</span>
                    <span class="metric-value">${metrics.face_count || 0}</span>
                </div>
                <div class="metric-item">
                    <span class="metric-label">Resolution Improved:</span>
                    <span class="metric-value ${metrics.resolution_improved ? 'success' : 'warning'}">
                        ${metrics.resolution_improved ? '✓ Yes' : '⚠ No'}
                    </span>
                </div>
                <div class="metric-item">
                    <span class="metric-label">Artifacts Reduced:</span>
                    <span class="metric-value ${metrics.artifacts_reduced ? 'success' : 'warning'}">
                        ${metrics.artifacts_reduced ? '✓ Yes' : '⚠ No'}
                    </span>
                </div>
            </div>
        `;
        
        return card;
    }

    createTechnicalDetailsCard(techDetails) {
        const card = document.createElement('div');
        card.className = 'result-card';
        
        card.innerHTML = `
            <h3>⚙️ Technical Details</h3>
            <p><strong>Model:</strong> ${techDetails.model_used || 'Unknown'}</p>
            <p><strong>Upscale Factor:</strong> ${techDetails.upscale_factor || 'N/A'}</p>
            <p><strong>Architecture:</strong> ${techDetails.architecture || 'Unknown'}</p>
            <p><strong>Processing Method:</strong> ${techDetails.processing_method || 'Standard'}</p>
            <p><strong>Face Alignment:</strong> ${techDetails.face_alignment || 'None'}</p>
        `;
        
        return card;
    }

    createDemoNoteCard(note) {
        const card = document.createElement('div');
        card.className = 'result-card demo-note';
        card.style.background = 'var(--bg-secondary)';
        card.style.border = '2px solid var(--accent-purple)';
        
        card.innerHTML = `
            <h3>🔧 Demo Mode</h3>
            <p>${note}</p>
            <p><strong>To unlock full GFPGAN capabilities:</strong></p>
            <ul>
                <li>Install GFPGAN package</li>
                <li>Download GFPGAN model weights</li>
                <li>Configure model path in settings</li>
            </ul>
        `;
        
        return card;
    }

    downloadRestored() {
        if (this.restoredImagePath) {
            const link = document.createElement('a');
            link.href = `/download-restored/${encodeURIComponent(this.restoredImagePath)}`;
            link.download = 'restored_face.jpg';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } else {
            this.showError('No restored image available for download');
        }
    }

    showError(message) {
        const errorText = this.faceError.querySelector('.error-text');
        if (errorText) {
            errorText.textContent = message;
        }
        this.faceError.classList.add('show');
    }

    hideError() {
        this.faceError.classList.remove('show');
    }

    hideResults() {
        this.faceResults.classList.remove('show');
        this.downloadSection.style.display = 'none';
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new FaceRestorationApp();
});

// Add CSS for face restoration specific elements
const faceRestorationCSS = `
<style>
.comparison-container {
    background: var(--bg-tertiary);
    border-radius: 12px;
    padding: 2rem;
    margin-bottom: 2rem;
}

.comparison-images {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 2rem;
    margin-bottom: 2rem;
}

.image-container {
    text-align: center;
}

.image-container h4 {
    margin-bottom: 1rem;
    font-size: 1.2rem;
}

.image-placeholder {
    background: var(--bg-primary);
    border: 2px dashed var(--border-color);
    border-radius: 8px;
    padding: 2rem;
    min-height: 300px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    color: var(--text-secondary);
}

.image-placeholder img {
    max-width: 100%;
    height: auto;
    border-radius: 8px;
}

.download-section {
    text-align: center;
    padding-top: 1rem;
    border-top: 1px solid var(--border-color);
}

.enhancement-options {
    background: var(--bg-tertiary);
    border-radius: 8px;
    padding: 1rem;
}

.quality-metrics {
    display: grid;
    gap: 0.5rem;
}

.metric-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.5rem;
    background: var(--bg-primary);
    border-radius: 4px;
}

.metric-label {
    font-weight: 500;
}

.metric-value {
    font-weight: bold;
}

.metric-value.success {
    color: var(--accent-green);
}

.metric-value.warning {
    color: #ffa500;
}

.demo-note {
    animation: pulse 2s infinite;
}

@keyframes pulse {
    0% { opacity: 1; }
    50% { opacity: 0.7; }
    100% { opacity: 1; }
}

/* Responsive design */
@media (max-width: 768px) {
    .comparison-images {
        grid-template-columns: 1fr;
        gap: 1rem;
    }
}

/* Purple accent color for face restoration */
:root {
    --accent-purple: #9b59b6;
}
</style>`;

// Add the CSS to the document
document.head.insertAdjacentHTML('beforeend', faceRestorationCSS);