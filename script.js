// Photo Gallery Slider with Text Editing
class PhotoGallery {
    constructor() {
        this.slides = [];
        this.currentSlideIndex = 0;
        this.textColor = '#000000';
        this.fontSize = 18;
        this.fontFamily = 'Charm';
        this.fontWeight = '400';
        this.bgOpacity = 0;
        this.bgColor = '#ffffff';
        this.textAlign = 'left';
        this.draggedElement = null;
        this.offsetX = 0;
        this.offsetY = 0;
        this.selectedTextElement = null;

        this.initializeElements();
        this.attachEventListeners();
        this.updateCounter();
    }

    initializeElements() {
        this.slidesContainer = document.getElementById('slides-container');
        this.photoUpload = document.getElementById('photo-upload');
        this.textInput = document.getElementById('text-input');
        this.addTextBtn = document.getElementById('add-text-btn');
        this.applyBtn = document.getElementById('apply-btn');
        this.removeTextBtn = document.getElementById('remove-text-btn');
        this.textColorInput = document.getElementById('text-color');
        this.colorValue = document.getElementById('color-value');
        this.fontStyleSelect = document.getElementById('font-style');
        this.fontWeightSelect = document.getElementById('font-weight');
        this.fontSizeInput = document.getElementById('font-size');
        this.prevBtn = document.getElementById('prev-btn');
        this.nextBtn = document.getElementById('next-btn');
        this.currentSlideSpan = document.getElementById('current-slide');
        this.totalSlidesSpan = document.getElementById('total-slides');
        this.slideNumberSpan = document.getElementById('slide-number');
    }

    attachEventListeners() {
        // Photo upload
        this.photoUpload.addEventListener('change', (e) => this.handlePhotoUpload(e));

        // Text color - only store value, don't apply immediately
        this.textColorInput.addEventListener('change', (e) => {
            this.textColor = e.target.value;
            this.colorValue.textContent = e.target.value.toUpperCase();
        });

        // Font style - only store value
        this.fontStyleSelect.addEventListener('change', (e) => {
            this.fontFamily = e.target.value;
        });

        // Font weight - only store value
        this.fontWeightSelect.addEventListener('change', (e) => {
            this.fontWeight = e.target.value;
        });

        // Font size - only store value
        this.fontSizeInput.addEventListener('input', (e) => {
            this.fontSize = parseInt(e.target.value);
        });

        // Add text
        this.addTextBtn.addEventListener('click', () => this.addTextToSlide());
        this.textInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.addTextToSlide();
            }
        });

        // Apply button - apply all changes to selected text
        this.applyBtn.addEventListener('click', () => this.applyChangesToText());

        // Remove text button
        this.removeTextBtn.addEventListener('click', () => this.removeSelectedText());

        // Navigation
        this.prevBtn.addEventListener('click', () => this.previousSlide());
        this.nextBtn.addEventListener('click', () => this.nextSlide());

        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') this.previousSlide();
            if (e.key === 'ArrowRight') this.nextSlide();
        });
    }

    applyChangesToText() {
        if (!this.selectedTextElement) {
            alert('Please select a text by clicking on it first!');
            return;
        }

        this.selectedTextElement.style.color = this.textColor;
        this.selectedTextElement.style.fontFamily = this.fontFamily;
        this.selectedTextElement.style.fontWeight = this.fontWeight;
        this.selectedTextElement.style.fontSize = this.fontSize + 'px';
    }

    removeSelectedText() {
        if (!this.selectedTextElement) {
            alert('Please select a text by clicking on it first!');
            return;
        }

        const currentSlide = this.slides[this.currentSlideIndex];
        const index = currentSlide.textElements.indexOf(this.selectedTextElement);
        if (index > -1) {
            currentSlide.textElements.splice(index, 1);
        }

        this.selectedTextElement.remove();
        this.selectedTextElement = null;
    }

    handlePhotoUpload(event) {
        const files = Array.from(event.target.files);
        files.forEach((file) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                this.addSlide(e.target.result);
            };
            reader.readAsDataURL(file);
        });
    }

    addSlide(imageSrc) {
        const slide = document.createElement('div');
        slide.className = 'slide';
        if (this.slides.length === 0) slide.classList.add('active');

        const img = document.createElement('img');
        img.src = imageSrc;
        slide.appendChild(img);

        this.slidesContainer.appendChild(slide);
        this.slides.push({
            element: slide,
            textElements: [],
        });

        this.totalSlidesSpan.textContent = this.slides.length;
        this.updateCounter();
    }

    addTextToSlide() {
        if (this.slides.length === 0) {
            alert('Please upload a photo first!');
            return;
        }

        if (this.textInput.value.trim() === '') {
            alert('Please enter some text!');
            return;
        }

        const textElement = document.createElement('div');
        textElement.className = 'slide-text';
        textElement.textContent = this.textInput.value;
        textElement.style.color = this.textColor;
        textElement.style.fontFamily = this.fontFamily;
        textElement.style.fontWeight = this.fontWeight;
        textElement.style.fontSize = this.fontSize + 'px';
        textElement.style.backgroundColor = 'transparent';

        // Position text in center of slide
        textElement.style.left = '50%';
        textElement.style.top = '50%';
        textElement.style.transform = 'translate(-50%, -50%)';

        // Add drag functionality and click to select
        this.makeDraggable(textElement);

        // Attach to current slide
        const currentSlide = this.slides[this.currentSlideIndex];
        currentSlide.element.appendChild(textElement);
        currentSlide.textElements.push(textElement);

        this.textInput.value = '';
    }

    makeDraggable(element) {
        let isBeingDragged = false;
        let startX = 0;
        let startY = 0;

        element.addEventListener('mousedown', (e) => {
            isBeingDragged = true;
            element.classList.add('dragging');
            this.selectedTextElement = element;

            const rect = element.getBoundingClientRect();
            const parentRect = element.parentElement.getBoundingClientRect();

            startX = e.clientX - rect.left;
            startY = e.clientY - rect.top;
        });

        document.addEventListener('mousemove', (e) => {
            if (!isBeingDragged) return;

            const parentRect = element.parentElement.getBoundingClientRect();
            let newX = e.clientX - parentRect.left - startX;
            let newY = e.clientY - parentRect.top - startY;

            // Constrain within parent
            newX = Math.max(0, Math.min(newX, parentRect.width - element.offsetWidth));
            newY = Math.max(0, Math.min(newY, parentRect.height - element.offsetHeight));

            element.style.left = newX + 'px';
            element.style.top = newY + 'px';
            element.style.transform = 'none';
        });

        document.addEventListener('mouseup', () => {
            if (isBeingDragged) {
                isBeingDragged = false;
                element.classList.remove('dragging');
            }
        });

        // Touch support
        element.addEventListener('touchstart', (e) => {
            isBeingDragged = true;
            element.classList.add('dragging');
            this.selectedTextElement = element;

            const touch = e.touches[0];
            const rect = element.getBoundingClientRect();

            startX = touch.clientX - rect.left;
            startY = touch.clientY - rect.top;
        });

        document.addEventListener('touchmove', (e) => {
            if (!isBeingDragged) return;

            const touch = e.touches[0];
            const parentRect = element.parentElement.getBoundingClientRect();

            let newX = touch.clientX - parentRect.left - startX;
            let newY = touch.clientY - parentRect.top - startY;

            newX = Math.max(0, Math.min(newX, parentRect.width - element.offsetWidth));
            newY = Math.max(0, Math.min(newY, parentRect.height - element.offsetHeight));

            element.style.left = newX + 'px';
            element.style.top = newY + 'px';
            element.style.transform = 'none';
        });

        document.addEventListener('touchend', () => {
            if (isBeingDragged) {
                isBeingDragged = false;
                element.classList.remove('dragging');
            }
        });
    }

    nextSlide() {
        this.currentSlideIndex = (this.currentSlideIndex + 1) % this.slides.length;
        this.showSlide(this.currentSlideIndex);
    }

    previousSlide() {
        this.currentSlideIndex =
            (this.currentSlideIndex - 1 + this.slides.length) % this.slides.length;
        this.showSlide(this.currentSlideIndex);
    }

    showSlide(index) {
        this.slides.forEach((slide) => {
            slide.element.classList.remove('active');
        });
        this.slides[index].element.classList.add('active');
        this.updateCounter();
    }

    updateCounter() {
        this.currentSlideSpan.textContent = this.slides.length > 0 ? this.currentSlideIndex + 1 : 0;
        this.totalSlidesSpan.textContent = this.slides.length;
        if (this.slideNumberSpan) {
            this.slideNumberSpan.textContent = this.slides.length > 0 ? this.currentSlideIndex + 1 : 1;
        }
    }
}

// Initialize gallery when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new PhotoGallery();
});
