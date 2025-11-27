// --- GALLERY LOGIC ---

const images = document.querySelectorAll('.card img');
const cards = document.querySelectorAll('.card');
let currentIndex = 0;
let visibleIndices = [];

updateVisibleIndices('all');

function filterGallery(category) {
    const buttons = document.querySelectorAll('.btn-filter');
    buttons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');

    cards.forEach((card, index) => {
        const cardCat = card.getAttribute('data-category');
        if (category === 'all' || cardCat === category) {
            card.classList.remove('hidden');
        } else {
            card.classList.add('hidden');
        }
    });
    updateVisibleIndices(category);
}

function updateVisibleIndices(category) {
    visibleIndices = [];
    cards.forEach((card, index) => {
        if (!card.classList.contains('hidden')) {
            visibleIndices.push(index);
        }
    });
}

// --- LIGHTBOX LOGIC ---

const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const downloadBtn = document.getElementById('download-btn');

function openLightbox(index) {
    if(!visibleIndices.includes(index)) return; 
    currentIndex = index;
    updateLightboxImage();
    lightbox.classList.add('active');
}

function closeLightbox() {
    lightbox.classList.remove('active');
}

function updateLightboxImage() {
    const currentSrc = images[currentIndex].src;
    lightboxImg.src = currentSrc;
}

// --- NEW FORCE DOWNLOAD LOGIC ---
// This prevents opening in a new tab and forces a file download
downloadBtn.addEventListener('click', async function(e) {
    e.preventDefault(); // Stop default link click
    const imgUrl = lightboxImg.src;

    // Special handling for Dropbox to ensure it forces download
    if (imgUrl.includes('dropbox.com')) {
        // Change dl=0 to dl=1 to force download from Dropbox server
        let downloadUrl = imgUrl.replace('dl=0', 'dl=1');
        
        // Create a temporary hidden link to trigger the download
        const link = document.createElement('a');
        link.href = downloadUrl;
        link.setAttribute('download', 'memory.jpg'); 
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        return;
    }

    // Handling for other images (Local files, Unsplash, etc.)
    try {
        const response = await fetch(imgUrl);
        const blob = await response.blob(); // Convert image to a file blob
        const blobUrl = window.URL.createObjectURL(blob);
        
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = 'memory.jpg'; // The name of the downloaded file
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(blobUrl); // Cleanup
    } catch (err) {
        console.error("Download failed, falling back to new tab", err);
        window.open(imgUrl, '_blank');
    }
});

function changeSlide(direction) {
    let currentPos = visibleIndices.indexOf(currentIndex);
    let nextPos = currentPos + direction;
    if (nextPos >= visibleIndices.length) nextPos = 0;
    if (nextPos < 0) nextPos = visibleIndices.length - 1;
    currentIndex = visibleIndices[nextPos];
    updateLightboxImage();
}

document.addEventListener('keydown', function(e) {
    if (!lightbox.classList.contains('active')) return;
    if (e.key === 'ArrowLeft') changeSlide(-1);
    if (e.key === 'ArrowRight') changeSlide(1);
    if (e.key === 'Escape') closeLightbox();
});


// --- PINCH-TO-ZOOM LOGIC ---

const galleryGrid = document.getElementById('galleryGrid');
const root = document.documentElement;
let startDist = 0;
let startCols = 2; 

function getDistance(touches) {
    return Math.hypot(
        touches[0].pageX - touches[1].pageX,
        touches[0].pageY - touches[1].pageY
    );
}

function getCurrentCols() {
    return parseInt(getComputedStyle(root).getPropertyValue('--col-count').trim());
}

galleryGrid.addEventListener('touchstart', (e) => {
    if (e.touches.length === 2) {
        startDist = getDistance(e.touches);
        startCols = getCurrentCols();
    }
}, { passive: false });

galleryGrid.addEventListener('touchmove', (e) => {
    if (e.touches.length === 2) {
        e.preventDefault(); 
        const currentDist = getDistance(e.touches);
        const diff = currentDist - startDist;

        if (Math.abs(diff) > 70) {
            let newCols = startCols;
            if (diff > 0) { newCols = startCols - 1; } 
            else { newCols = startCols + 1; }
            if (newCols < 2) newCols = 2;
            if (newCols > 4) newCols = 4;
            root.style.setProperty('--col-count', newCols);
        }
    }
}, { passive: false });

// --- PASSWORD PROTECTION LOGIC ---
function checkPass() {
    const pass = document.getElementById('pass-input').value;
    const overlay = document.getElementById('login-overlay');
    const error = document.getElementById('error-msg');

    if (pass === 'Jaamin') {
        overlay.style.transition = 'opacity 0.5s ease';
        overlay.style.opacity = '0';
        setTimeout(() => {
            overlay.style.display = 'none';
        }, 500);
    } else {
        error.style.display = 'block';
    }
}