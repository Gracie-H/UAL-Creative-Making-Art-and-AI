const enterBtn = document.getElementById('enter-btn');
const introPage = document.getElementById('intro-page');
const galleryPage = document.getElementById('gallery-page');
const scene = document.getElementById('scene');
const stage = document.getElementById('stage');

const leftScreen = document.getElementById('scr-left');
const rightScreen = document.getElementById('scr-right');
const centerScreen = document.getElementById('scr-center');
const tunnel = document.getElementById('tunnel');

let currentSliderVal = 800; 
let currentMouseX = 0;
let currentMouseY = 0;

enterBtn.addEventListener('click', () => {
    introPage.classList.remove('active');
    setTimeout(() => {
        introPage.style.display = 'none';
        galleryPage.classList.add('active');
        
        const allVideos = document.querySelectorAll('video');
        allVideos.forEach(vid => {
            vid.muted = false; 
            vid.currentTime = 0;
            vid.play().catch(err => {
                vid.muted = true;
                vid.play();
            });
        });

        updateSpaceTransform(0, 0);
    }, 600);
});

window.addEventListener('wheel', (e) => {
    if (!galleryPage.classList.contains('active')) return;
    e.preventDefault(); 

    currentSliderVal += e.deltaY * 0.6;
    if (currentSliderVal < 300) currentSliderVal = 300;
    if (currentSliderVal > 1800) currentSliderVal = 1800;

    updateSpaceTransform(currentMouseX, currentMouseY);
}, { passive: false });

window.addEventListener('mousemove', (e) => {
    if (!galleryPage.classList.contains('active')) return;

    currentMouseX = (e.clientX / window.innerWidth) * 2 - 1;
    currentMouseY = (e.clientY / window.innerHeight) * 2 - 1;

    updateSpaceTransform(currentMouseX, currentMouseY);
});

function updateSpaceTransform(mx, my) {
    const rotateY = mx * 10;
    const rotateX = -my * 6;
    stage.style.transform = `translate(-50%, -50%) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;

    scene.style.perspective = `${currentSliderVal}px`;
    const depthFactor = currentSliderVal / 800; 

    if (tunnel) {
        tunnel.style.transform = `translateZ(${(currentSliderVal - 800) * 0.4}px)`;
    }
    
    const centerZ = -500 * depthFactor;
    const centerScale = (1 / depthFactor) * (1 + Math.abs(mx) * 0.15); 
    centerScreen.style.transform = `translate(-50%, -50%) translateZ(${centerZ}px) scale(${centerScale})`;

    const sideZ = -250 * depthFactor;
    const sideX = 450 + (depthFactor - 1) * 120;
    const frictionX = mx * 35; 
    const frictionY = my * 20;
    
    leftScreen.style.transform = `translate(-50%, -50%) translate3d(${-sideX + frictionX}px, ${frictionY}px, ${sideZ}px) rotateY(65deg)`;
    rightScreen.style.transform = `translate(-50%, -50%) translate3d(${sideX + frictionX}px, ${frictionY}px, ${sideZ}px) rotateY(-65deg)`;

    const boundingBox = document.getElementById('ai-bounding-box');
    if (boundingBox) {
        boundingBox.setAttribute('x', (25 + mx * 4).toString());
        boundingBox.setAttribute('y', (20 + my * 2).toString());
    }
}

setInterval(() => {
    const vidLeft = document.getElementById('vid-left');
    const vidRight = document.getElementById('vid-right');
    
    if (vidLeft && vidRight && !vidLeft.paused) {
        if (Math.abs(vidLeft.currentTime - vidRight.currentTime) > 0.1) {
            vidRight.currentTime = vidLeft.currentTime;
        }
    }
}, 400);