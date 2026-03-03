// HEMOS - Apple-Style Cinematic Website
// World-class creative technology implementation

// Global variables
let scene, camera, renderer, mainMesh, particles;
let mouseX = 0, mouseY = 0;
let animationId;
let scrollTriggers = [];
let gsapContext;
let isLoaded = false;
let isThreeJSInitialized = false;
let isAnimationLoopRunning = false;
let scrollProgress = 0; // Initialize scrollProgress to prevent undefined errors

// Asset loading system
class AssetLoader {
    constructor() {
        this.assets = new Map();
        this.totalAssets = 0;
        this.loadedAssets = 0;
    }

    async loadAssets() {
        const promises = [];
        
        // Load fonts
        promises.push(this.loadFonts());
        
        // Load images
        promises.push(this.loadImages());
        
        // Wait for Three.js
        promises.push(this.waitForThreeJS());
        
        // Wait for GSAP
        promises.push(this.waitForGSAP());
        
        await Promise.all(promises);
        return true;
    }

    loadFonts() {
        return new Promise((resolve) => {
            if (document.fonts && document.fonts.ready) {
                document.fonts.ready.then(() => {
                    console.log('Fonts loaded');
                    resolve();
                });
            } else {
                setTimeout(resolve, 1000);
            }
        });
    }

    loadImages() {
        return new Promise((resolve) => {
            const images = document.querySelectorAll('img');
            let loadedCount = 0;
            
            if (images.length === 0) {
                resolve();
                return;
            }
            
            images.forEach(img => {
                if (img.complete) {
                    loadedCount++;
                    if (loadedCount === images.length) resolve();
                } else {
                    img.addEventListener('load', () => {
                        loadedCount++;
                        if (loadedCount === images.length) resolve();
                    });
                    img.addEventListener('error', () => {
                        loadedCount++;
                        if (loadedCount === images.length) resolve();
                    });
                }
            });
        });
    }

    waitForThreeJS() {
        return new Promise((resolve) => {
            const checkThree = () => {
                if (typeof THREE !== 'undefined') {
                    console.log('Three.js loaded');
                    resolve();
                } else {
                    setTimeout(checkThree, 100);
                }
            };
            checkThree();
        });
    }

    waitForGSAP() {
        return new Promise((resolve) => {
            const checkGSAP = () => {
                if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
                    console.log('GSAP loaded');
                    resolve();
                } else {
                    setTimeout(checkGSAP, 100);
                }
            };
            checkGSAP();
        });
    }
}

// Initialize everything once DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded, starting initialization...');
    
    // Ensure hero content is visible immediately as a fallback
    const heroElements = document.querySelectorAll('.hero-title, .hero-subtitle, .hero-description, .hero-actions');
    heroElements.forEach(el => {
        el.style.opacity = '1';
        el.style.transform = 'translateY(0)';
    });
    
    initializeApp();
});

async function initializeApp() {
    try {
        // Start preloader
        const preloader = document.getElementById('preloader');
        const progressBar = document.getElementById('progressBar');
        const preloaderText = document.getElementById('preloaderText');
        
        // Update preloader text
        preloaderText.textContent = 'Loading assets...';
        
        // Load assets
        const assetLoader = new AssetLoader();
        await simulateLoading(progressBar, preloaderText);
        await assetLoader.loadAssets();
        
        // Complete loading
        progressBar.style.width = '100%';
        preloaderText.textContent = 'Initializing experience...';
        
        // Hide preloader and initialize app
        setTimeout(() => {
            preloader.classList.add('hidden');
            // Initialize immediately after preloader hides
            initAll();
            isLoaded = true;
        }, 500);
        
    } catch (error) {
        console.error('Initialization error:', error);
        // Fallback initialization
        setTimeout(initAll, 1000);
    }
}

// Simulate loading progress
function simulateLoading(progressBar, preloaderText) {
    return new Promise((resolve) => {
        let progress = 0;
        const messages = [
            'Loading assets...',
            'Preparing 3D environment...',
            'Optimizing performance...',
            'Almost ready...'
        ];
        
        const interval = setInterval(() => {
            progress += Math.random() * 15;
            if (progress >= 90) {
                progress = 90;
                clearInterval(interval);
                resolve();
            }
            
            progressBar.style.width = progress + '%';
            
            // Update message based on progress
            const messageIndex = Math.floor((progress / 90) * (messages.length - 1));
            preloaderText.textContent = messages[messageIndex];
        }, 200);
    });
}

// Main initialization function
function initAll() {
    try {
        console.log('Initializing all systems...');
        
        // Initialize in correct order
        initThreeJS();
        initNavigation();
        initMobileMenu();
        initButtonInteractions();
        initScrollEffects();
        
        // Initialize animations after a short delay to ensure DOM is ready
        setTimeout(() => {
            initGSAPAnimations();
        }, 100);
        
        console.log('All systems initialized successfully');
    } catch (error) {
        console.error('Initialization error:', error);
    }
}

// Three.js 3D Scene Setup
function initThreeJS() {
    // Prevent duplicate initialization
    if (isThreeJSInitialized) {
        console.log('Three.js already initialized');
        return;
    }
    
    if (typeof THREE === 'undefined') {
        console.warn('Three.js not available');
        return;
    }
    
    const canvas = document.getElementById('threejs-canvas');
    if (!canvas) return;
    
    // Scene setup
    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x000000, 0.0008);
    
    // Camera setup
    camera = new THREE.PerspectiveCamera(
        75,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
    );
    camera.position.z = 5;
    
    // Renderer setup
    renderer = new THREE.WebGLRenderer({ 
        canvas: canvas, 
        alpha: true, 
        antialias: true 
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    
    // Create 3D objects
    createMainMesh();
    createParticles();
    setupLighting();
    
    // Start animation loop ONLY ONCE
    if (!isAnimationLoopRunning) {
        animate();
    }
    
    // Event listeners (only once)
    window.addEventListener('resize', onWindowResize, { passive: true });
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    
    isThreeJSInitialized = true;
    console.log('Three.js initialized successfully');
}

function createMainMesh() {
    // Create elegant ring structure with dramatic materials
    const ringGeometry = new THREE.TorusGeometry(2.2, 0.15, 64, 256);
    const ringMaterial = new THREE.MeshPhysicalMaterial({
        color: 0x2F8BFF,
        metalness: 0.95,
        roughness: 0.01,
        transmission: 0.98,
        transparent: true,
        opacity: 0.85,
        envMapIntensity: 2.5,
        clearcoat: 1,
        clearcoatRoughness: 0,
        emissive: 0x2F8BFF,
        emissiveIntensity: 0.5,
        ior: 2.8,
        reflectivity: 1
    });
    
    const ring = new THREE.Mesh(ringGeometry, ringMaterial);
    ring.rotation.x = Math.PI * 0.3; // Elegant tilt
    
    // Create secondary inner ring for dramatic depth
    const innerRingGeometry = new THREE.TorusGeometry(1.5, 0.10, 48, 128);
    const innerRingMaterial = new THREE.MeshPhysicalMaterial({
        color: 0x7B61FF,
        metalness: 0.9,
        roughness: 0.02,
        transmission: 0.95,
        transparent: true,
        opacity: 0.75,
        envMapIntensity: 2.2,
        clearcoat: 1,
        clearcoatRoughness: 0,
        emissive: 0x7B61FF,
        emissiveIntensity: 0.4,
        ior: 2.5,
        reflectivity: 0.95
    });
    
    const innerRing = new THREE.Mesh(innerRingGeometry, innerRingMaterial);
    innerRing.rotation.x = Math.PI * 0.2;
    innerRing.rotation.z = Math.PI * 0.1;
    
    // Create outer ring for dramatic elegance
    const outerRingGeometry = new THREE.TorusGeometry(3.0, 0.12, 48, 128);
    const outerRingMaterial = new THREE.MeshPhysicalMaterial({
        color: 0x00D4FF,
        metalness: 0.85,
        roughness: 0.03,
        transmission: 0.92,
        transparent: true,
        opacity: 0.65,
        envMapIntensity: 1.8,
        clearcoat: 1,
        clearcoatRoughness: 0,
        emissive: 0x00D4FF,
        emissiveIntensity: 0.3,
        ior: 2.3,
        reflectivity: 0.9
    });
    
    const outerRing = new THREE.Mesh(outerRingGeometry, outerRingMaterial);
    outerRing.rotation.x = Math.PI * 0.4;
    outerRing.rotation.y = Math.PI * 0.1;
    
    // Add dramatic middle ring
    const middleRingGeometry = new THREE.TorusGeometry(1.8, 0.08, 32, 64);
    const middleRingMaterial = new THREE.MeshPhysicalMaterial({
        color: 0x2F8BFF,
        metalness: 0.8,
        roughness: 0.05,
        transmission: 0.88,
        transparent: true,
        opacity: 0.55,
        envMapIntensity: 1.5,
        clearcoat: 1,
        clearcoatRoughness: 0,
        emissive: 0x2F8BFF,
        emissiveIntensity: 0.25,
        ior: 2.1,
        reflectivity: 0.85
    });
    
    const middleRing = new THREE.Mesh(middleRingGeometry, middleRingMaterial);
    middleRing.rotation.x = Math.PI * 0.15;
    middleRing.rotation.y = Math.PI * 0.2;
    
    // Create dramatic glowing particle field
    const particlesGeometry = new THREE.BufferGeometry();
    const particlesCount = 300; // Increased for more drama
    const posArray = new Float32Array(particlesCount * 3);
    const sizeArray = new Float32Array(particlesCount);
    const colorArray = new Float32Array(particlesCount * 3); // Add color variation
    
    for (let i = 0; i < particlesCount; i++) {
        // Create particles in a spherical distribution around center
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const radius = 0.2 + Math.random() * 1.5; // Wider distribution
        
        posArray[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
        posArray[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
        posArray[i * 3 + 2] = radius * Math.cos(phi);
        
        // Vary particle sizes more dramatically
        sizeArray[i] = Math.random() * 0.05 + 0.01;
        
        // Add color variation for dramatic effect
        const colorChoice = Math.random();
        if (colorChoice < 0.4) {
            // Cyan
            colorArray[i * 3] = 0;
            colorArray[i * 3 + 1] = 212 / 255;
            colorArray[i * 3 + 2] = 255 / 255;
        } else if (colorChoice < 0.7) {
            // Blue
            colorArray[i * 3] = 47 / 255;
            colorArray[i * 3 + 1] = 139 / 255;
            colorArray[i * 3 + 2] = 255 / 255;
        } else {
            // Purple
            colorArray[i * 3] = 123 / 255;
            colorArray[i * 3 + 1] = 97 / 255;
            colorArray[i * 3 + 2] = 255 / 255;
        }
    }
    
    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    particlesGeometry.setAttribute('size', new THREE.BufferAttribute(sizeArray, 1));
    particlesGeometry.setAttribute('color', new THREE.BufferAttribute(colorArray, 3));
    
    const particlesMaterial = new THREE.PointsMaterial({
        size: 0.03,
        vertexColors: true, // Enable vertex colors
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true,
        depthWrite: false
    });
    
    const particles = new THREE.Points(particlesGeometry, particlesMaterial);
    
    // Group all elements into main mesh (no core sphere)
    mainMesh = new THREE.Group();
    mainMesh.add(ring);
    mainMesh.add(innerRing);
    mainMesh.add(outerRing);
    mainMesh.add(middleRing);
    mainMesh.add(particles);
    
    scene.add(mainMesh);
    
    // Store references for animation (no core reference)
    mainMesh.userData = {
        ring: ring,
        innerRing: innerRing,
        outerRing: outerRing,
        middleRing: middleRing,
        particles: particles
    };
}

function createParticles() {
    const particlesGeometry = new THREE.BufferGeometry();
    const particlesCount = 1000;
    const posArray = new Float32Array(particlesCount * 3);
    
    for (let i = 0; i < particlesCount * 3; i++) {
        posArray[i] = (Math.random() - 0.5) * 20;
    }
    
    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    
    const particlesMaterial = new THREE.PointsMaterial({
        size: 0.02,
        color: 0x00D4FF,
        transparent: true,
        opacity: 0.6,
        blending: THREE.AdditiveBlending
    });
    
    particles = new THREE.Points(particlesGeometry, particlesMaterial);
    scene.add(particles);
}

function setupLighting() {
    // Dramatically reduced ambient for high contrast
    const ambientLight = new THREE.AmbientLight(0x050505, 0.05);
    scene.add(ambientLight);
    
    // Intense core point light - dramatic cyan glow
    const coreLight = new THREE.PointLight(0x00D4FF, 6, 20);
    coreLight.position.set(0, 0, 0);
    scene.add(coreLight);
    
    // Strong rim lights for dramatic edge lighting
    const rimLight1 = new THREE.PointLight(0x2F8BFF, 4, 25);
    rimLight1.position.set(8, 5, 6);
    scene.add(rimLight1);
    
    const rimLight2 = new THREE.PointLight(0x7B61FF, 3.5, 20);
    rimLight2.position.set(-6, -5, -8);
    scene.add(rimLight2);
    
    // Top dramatic light for highlights
    const topLight = new THREE.DirectionalLight(0xFFFFFF, 0.6);
    topLight.position.set(0, 10, 5);
    scene.add(topLight);
    
    // Bottom dramatic light for depth
    const bottomLight = new THREE.PointLight(0x2F8BFF, 1.5, 12);
    bottomLight.position.set(0, -6, 3);
    scene.add(bottomLight);
    
    // Additional dramatic side lights
    const sideLight1 = new THREE.PointLight(0x00D4FF, 2.5, 18);
    sideLight1.position.set(7, 0, -5);
    scene.add(sideLight1);
    
    const sideLight2 = new THREE.PointLight(0x7B61FF, 2, 18);
    sideLight2.position.set(-7, 0, 5);
    scene.add(sideLight2);
    
    // Add dramatic spotlight for focus
    const spotLight = new THREE.SpotLight(0xFFFFFF, 2, 30, Math.PI / 6, 0.5);
    spotLight.position.set(0, 8, 0);
    spotLight.target.position.set(0, 0, 0);
    scene.add(spotLight);
    scene.add(spotLight.target);
}

// Three.js animation loop - SINGLE INSTANCE ONLY
function animate() {
    // Prevent duplicate loops
    if (isAnimationLoopRunning) {
        console.warn('Animation loop already running');
        return;
    }
    
    isAnimationLoopRunning = true;
    
    function render() {
        try {
            animationId = requestAnimationFrame(render);
            
            // Animate main mesh and its components
            if (mainMesh && mainMesh.userData) {
                const time = Date.now() * 0.001;
                const userData = mainMesh.userData;
                
                // Subtle floating motion
                const floatY = Math.sin(time * 0.5) * 0.1;
                const floatX = Math.cos(time * 0.3) * 0.05;
                mainMesh.position.y = floatY;
                mainMesh.position.x = floatX;
                
                // Ring rotations - scroll-based instead of constant
                if (userData.ring) {
                    userData.ring.rotation.y = scrollProgress * Math.PI * 4;
                    userData.ring.rotation.z = Math.sin(time * 0.8) * 0.08;
                }
                
                if (userData.innerRing) {
                    userData.innerRing.rotation.y = -scrollProgress * Math.PI * 3;
                    userData.innerRing.rotation.x = scrollProgress * Math.PI * 2;
                }
                
                if (userData.outerRing) {
                    userData.outerRing.rotation.y = scrollProgress * Math.PI * 2;
                    userData.outerRing.rotation.z = Math.cos(time * 0.6) * 0.05;
                }
                
                if (userData.middleRing) {
                    userData.middleRing.rotation.y = -scrollProgress * Math.PI * 2.5;
                    userData.middleRing.rotation.x = scrollProgress * Math.PI * 1.5;
                }
                
                // Core pulsing effect - REMOVED (no core sphere)
                // if (userData.core) {
                //     const pulseScale = 1 + Math.sin(time * 2) * 0.1;
                //     userData.core.scale.set(pulseScale, pulseScale, pulseScale);
                // }
                
                // Particle animation - scroll-based rotation
                if (userData.particles) {
                    userData.particles.rotation.y = scrollProgress * Math.PI * 2;
                    userData.particles.rotation.x = scrollProgress * Math.PI;
                    // Add particle pulsing effect - with safety check
                    if (userData.particles.material) {
                        userData.particles.material.opacity = 0.7 + Math.sin(time * 3) * 0.3;
                    }
                }
                
                // Mouse interaction with smooth interpolation - with safety check
                if (mainMesh) {
                    const targetRotationX = mouseY * 0.3;
                    const targetRotationY = mouseX * 0.3;
                    
                    mainMesh.rotation.x += (targetRotationX - mainMesh.rotation.x) * 0.05;
                    mainMesh.rotation.y += (targetRotationY - mainMesh.rotation.y) * 0.05;
                }
            }
            
            // Background particles - scroll-based rotation
            if (particles) {
                particles.rotation.y = scrollProgress * Math.PI;
                particles.rotation.x = scrollProgress * Math.PI * 0.5;
            }
            
            if (renderer && scene && camera) {
                renderer.render(scene, camera);
            }
        } catch (error) {
            console.error('Animation loop error:', error);
            // Continue animation even if there's an error
        }
    }
    
    render();
}

function onWindowResize() {
    if (!camera || !renderer) return;
    
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

function onMouseMove(event) {
    mouseX = (event.clientX / window.innerWidth) * 2 - 1;
    mouseY = -(event.clientY / window.innerHeight) * 2 + 1;
}

// GSAP Animations - Professional implementation
function initGSAPAnimations() {
    // Check if GSAP is available
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
        console.warn('GSAP or ScrollTrigger not available');
        return;
    }
    
    // Register plugin once
    gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);
    
    // Create GSAP context for proper cleanup
    gsapContext = gsap.context(() => {
        // Hero animations
        createHeroAnimations();
        
        // Scroll-based animations
        createScrollAnimations();
        
        // 3D object scroll interaction
        create3DScrollInteraction();
    });
    
    // Store ScrollTrigger instances for cleanup
    scrollTriggers = ScrollTrigger.getAll();
}

function createHeroAnimations() {
    // Set initial hidden state for animation
    gsap.set('.hero-title', {
        y: 50,
        opacity: 0
    });
    
    gsap.set('.hero-subtitle', {
        y: 30,
        opacity: 0
    });
    
    gsap.set('.hero-description', {
        y: 30,
        opacity: 0
    });
    
    gsap.set('.hero-actions', {
        y: 30,
        opacity: 0
    });
    
    // Animate hero elements with staggered timing
    gsap.to('.hero-title', {
        y: 0,
        opacity: 1,
        duration: 1.2,
        ease: 'power3.out',
        delay: 0.3
    });
    
    gsap.to('.hero-subtitle', {
        y: 0,
        opacity: 1,
        duration: 1,
        ease: 'power3.out',
        delay: 0.6
    });
    
    gsap.to('.hero-description', {
        y: 0,
        opacity: 1,
        duration: 1,
        ease: 'power3.out',
        delay: 0.8
    });
    
    gsap.to('.hero-actions', {
        y: 0,
        opacity: 1,
        duration: 1,
        ease: 'power3.out',
        delay: 1
    });
}

function createScrollAnimations() {
    // Service cards animation
    gsap.utils.toArray('.service-card').forEach((card, index) => {
        gsap.from(card, {
            scrollTrigger: {
                trigger: card,
                start: 'top 80%',
                end: 'bottom 20%',
                toggleActions: 'play none none reverse'
            },
            y: 80,
            opacity: 0,
            duration: 0.8,
            ease: 'power3.out',
            delay: index * 0.1
        });
    });
    
    // Feature section animation
    gsap.from('.feature-title', {
        scrollTrigger: {
            trigger: '.feature-title',
            start: 'top 80%',
            toggleActions: 'play none none reverse'
        },
        x: -100,
        opacity: 0,
        duration: 1,
        ease: 'power3.out'
    });
    
    gsap.from('.feature-description', {
        scrollTrigger: {
            trigger: '.feature-description',
            start: 'top 80%',
            toggleActions: 'play none none reverse'
        },
        x: -100,
        opacity: 0,
        duration: 1,
        ease: 'power3.out',
        stagger: 0.2
    });
    
    // Project cards animation
    gsap.utils.toArray('.project-card').forEach((card, index) => {
        gsap.from(card, {
            scrollTrigger: {
                trigger: card,
                start: 'top 80%',
                toggleActions: 'play none none reverse'
            },
            scale: 0.8,
            opacity: 0,
            duration: 0.8,
            ease: 'power3.out',
            delay: index * 0.15
        });
    });
    
    // Process steps animation
    gsap.utils.toArray('.process-step').forEach((step, index) => {
        gsap.from(step, {
            scrollTrigger: {
                trigger: step,
                start: 'top 80%',
                toggleActions: 'play none none reverse'
            },
            y: 60,
            opacity: 0,
            duration: 0.8,
            ease: 'power3.out',
            delay: index * 0.1
        });
    });
    
    // CTA section animation
    gsap.from('.cta-title', {
        scrollTrigger: {
            trigger: '.cta-title',
            start: 'top 80%',
            toggleActions: 'play none none reverse'
        },
        y: 80,
        opacity: 0,
        duration: 1,
        ease: 'power3.out'
    });
}

function create3DScrollInteraction() {
    // Scroll-based rotation tracking
    ScrollTrigger.create({
        trigger: 'body',
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.5,
        onUpdate: (self) => {
            // Update scroll progress for 3D object rotation
            scrollProgress = self.progress;
            
            // Optional: Add scale based on scroll
            if (mainMesh) {
                const scale = 1 + Math.sin(scrollProgress * Math.PI) * 0.2;
                mainMesh.scale.set(scale, scale, scale);
            }
            
            // Optional: Update camera position
            if (camera) {
                camera.position.z = 5 - scrollProgress * 1.5;
            }
        }
    });
    
    console.log('Scroll-based 3D rotation enabled');
}

// Navigation
function initNavigation() {
    const navbar = document.getElementById('navbar');
    if (!navbar) return;
    
    let ticking = false;
    
    function updateNavbar() {
        const scrollY = window.scrollY;
        
        if (scrollY > 100) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
        
        ticking = false;
    }
    
    function requestTick() {
        if (!ticking) {
            requestAnimationFrame(updateNavbar);
            ticking = true;
        }
    }
    
    window.addEventListener('scroll', requestTick, { passive: true });
    
    // Smooth scrolling for navigation links
    const navLinks = document.querySelectorAll('a[href^="#"]');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            
            if (targetElement) {
                const navbarHeight = navbar.offsetHeight;
                const targetPosition = targetElement.offsetTop - navbarHeight - 20;
                
                gsap.to(window, {
                    duration: 1.5,
                    scrollTo: {
                        y: targetPosition,
                        autoKill: false
                    },
                    ease: 'power3.inOut'
                });
                
                // Update active nav link
                navLinks.forEach(l => l.classList.remove('active'));
                this.classList.add('active');
            }
        });
    });
}

// Mobile Menu
function initMobileMenu() {
    const mobileMenuToggle = document.getElementById('mobileMenuToggle');
    const mobileMenu = document.getElementById('mobileMenu');
    
    if (!mobileMenuToggle || !mobileMenu) return;
    
    mobileMenuToggle.addEventListener('click', () => {
        mobileMenu.classList.toggle('open');
        mobileMenuToggle.classList.toggle('active');
        document.body.style.overflow = mobileMenu.classList.contains('open') ? 'hidden' : '';
    });
    
    // Close menu when clicking links
    const mobileNavLinks = mobileMenu.querySelectorAll('.mobile-nav-link');
    mobileNavLinks.forEach(link => {
        link.addEventListener('click', () => {
            mobileMenu.classList.remove('open');
            mobileMenuToggle.classList.remove('active');
            document.body.style.overflow = '';
        });
    });
}

// Button interactions
function initButtonInteractions() {
    // Add ripple effect to buttons
    const buttons = document.querySelectorAll('button');
    buttons.forEach(button => {
        button.addEventListener('click', function(e) {
            createRippleEffect(e, this);
        });
    });
    
    // CTA button actions
    const primaryButtons = document.querySelectorAll('.cta-primary');
    primaryButtons.forEach(button => {
        button.addEventListener('click', () => {
            console.log('Primary CTA clicked');
            // Add your action here
        });
    });
    
    const secondaryButtons = document.querySelectorAll('.cta-secondary');
    secondaryButtons.forEach(button => {
        button.addEventListener('click', () => {
            console.log('Secondary CTA clicked');
            // Add your action here
        });
    });
}

function createRippleEffect(event, button) {
    const ripple = document.createElement('span');
    const rect = button.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = event.clientX - rect.left - size / 2;
    const y = event.clientY - rect.top - size / 2;
    
    ripple.style.cssText = `
        position: absolute;
        width: ${size}px;
        height: ${size}px;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.5);
        left: ${x}px;
        top: ${y}px;
        pointer-events: none;
        transform: scale(0);
        animation: ripple 0.6s ease-out;
    `;
    
    button.style.position = 'relative';
    button.style.overflow = 'hidden';
    button.appendChild(ripple);
    
    setTimeout(() => {
        ripple.remove();
    }, 600);
}

// Scroll Effects
function initScrollEffects() {
    // Parallax effect for scroll indicator
    const scrollIndicator = document.querySelector('.scroll-indicator');
    if (scrollIndicator) {
        ScrollTrigger.create({
            trigger: 'body',
            start: 'top top',
            end: 'bottom bottom',
            onUpdate: (self) => {
                const opacity = 1 - self.progress;
                scrollIndicator.style.opacity = opacity;
            }
        });
    }
}

// Cleanup function
function cleanup() {
    // Cancel Three.js animation
    if (animationId) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }
    
    // Reset flags
    isAnimationLoopRunning = false;
    isThreeJSInitialized = false;
    
    // Kill GSAP context
    if (gsapContext) {
        gsapContext.revert();
    }
    
    // Kill all ScrollTriggers
    scrollTriggers.forEach(trigger => trigger.kill());
    scrollTriggers = [];
    
    // Remove event listeners
    window.removeEventListener('resize', onWindowResize);
    window.removeEventListener('mousemove', onMouseMove);
    
    console.log('Cleanup completed');
}

// Add ripple animation CSS
const rippleCSS = `
@keyframes ripple {
    to {
        transform: scale(4);
        opacity: 0;
    }
}
`;

const style = document.createElement('style');
style.textContent = rippleCSS;
document.head.appendChild(style);

// Error handling
window.addEventListener('error', function(e) {
    console.error('JavaScript error:', e.error);
});

// Performance monitoring
if (window.performance && window.performance.timing) {
    window.addEventListener('load', function() {
        const loadTime = window.performance.timing.loadEventEnd - window.performance.timing.navigationStart;
        console.log(`Page load time: ${loadTime}ms`);
    });
}

// Cleanup on page unload
window.addEventListener('beforeunload', cleanup);

// Export for potential external use
window.HemosWebsite = {
    initThreeJS,
    initGSAPAnimations,
    scene,
    camera,
    renderer,
    cleanup,
    isLoaded
};
