// Game variables
let scene, camera, renderer;
let player, playerVelocity;
let keys = {};
let mouseX = 0, mouseY = 0;
let isPointerLocked = false;
let score = 0;
let collectibles = [];
let obstacles = [];

// Initialize the game
function init() {
    // Create scene
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87CEEB); // Sky blue
    scene.fog = new THREE.Fog(0x87CEEB, 10, 100);

    // Create camera
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 5, 10);

    // Create renderer
    renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('gameCanvas'), antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // Create lighting
    const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(10, 20, 5);
    directionalLight.castShadow = true;
    directionalLight.shadow.camera.left = -50;
    directionalLight.shadow.camera.right = 50;
    directionalLight.shadow.camera.top = 50;
    directionalLight.shadow.camera.bottom = -50;
    scene.add(directionalLight);

    // Create ground
    const groundGeometry = new THREE.PlaneGeometry(100, 100);
    const groundMaterial = new THREE.MeshLambertMaterial({ color: 0x3a5f3a });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Create player
    createPlayer();

    // Create collectibles
    createCollectibles();

    // Create obstacles
    createObstacles();

    // Setup event listeners
    setupEventListeners();

    // Start game loop
    animate();
}

function createPlayer() {
    const playerGeometry = new THREE.BoxGeometry(1, 2, 1);
    const playerMaterial = new THREE.MeshLambertMaterial({ color: 0x0066cc });
    player = new THREE.Mesh(playerGeometry, playerMaterial);
    player.position.set(0, 1, 0);
    player.castShadow = true;
    scene.add(player);

    // Add camera to player
    player.add(camera);
    camera.position.set(0, 1.5, 0);

    playerVelocity = new THREE.Vector3(0, 0, 0);
}

function createCollectibles() {
    for (let i = 0; i < 10; i++) {
        const geometry = new THREE.SphereGeometry(0.5, 16, 16);
        const material = new THREE.MeshLambertMaterial({ 
            color: new THREE.Color().setHSL(Math.random(), 1, 0.5),
            emissive: new THREE.Color().setHSL(Math.random(), 1, 0.3),
            emissiveIntensity: 0.5
        });
        const collectible = new THREE.Mesh(geometry, material);
        
        collectible.position.set(
            (Math.random() - 0.5) * 40,
            1,
            (Math.random() - 0.5) * 40
        );
        collectible.castShadow = true;
        
        scene.add(collectible);
        collectibles.push(collectible);
    }
}

function createObstacles() {
    for (let i = 0; i < 5; i++) {
        const geometry = new THREE.BoxGeometry(
            Math.random() * 3 + 1,
            Math.random() * 3 + 1,
            Math.random() * 3 + 1
        );
        const material = new THREE.MeshLambertMaterial({ color: 0x8B4513 });
        const obstacle = new THREE.Mesh(geometry, material);
        
        obstacle.position.set(
            (Math.random() - 0.5) * 40,
            obstacle.geometry.parameters.height / 2,
            (Math.random() - 0.5) * 40
        );
        obstacle.castShadow = true;
        obstacle.receiveShadow = true;
        
        scene.add(obstacle);
        obstacles.push(obstacle);
    }
}

function setupEventListeners() {
    // Keyboard controls
    document.addEventListener('keydown', (event) => {
        keys[event.code] = true;
        
        if (event.code === 'Space') {
            event.preventDefault();
            jump();
        }
    });

    document.addEventListener('keyup', (event) => {
        keys[event.code] = false;
    });

    // Mouse controls
    document.addEventListener('click', () => {
        document.body.requestPointerLock();
    });

    document.addEventListener('pointerlockchange', () => {
        isPointerLocked = document.pointerLockElement === document.body;
    });

    document.addEventListener('mousemove', (event) => {
        if (isPointerLocked) {
            mouseX -= event.movementX * 0.002;
            mouseY -= event.movementY * 0.002;
            mouseY = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, mouseY));
        }
    });

    // Window resize
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
}

function jump() {
    if (Math.abs(playerVelocity.y) < 0.1) {
        playerVelocity.y = 8;
    }
}

function updatePlayer(deltaTime) {
    const speed = 10;
    const moveVector = new THREE.Vector3();

    // Calculate movement direction based on player rotation
    if (keys['KeyW'] || keys['ArrowUp']) {
        moveVector.z -= 1;
    }
    if (keys['KeyS'] || keys['ArrowDown']) {
        moveVector.z += 1;
    }
    if (keys['KeyA'] || keys['ArrowLeft']) {
        moveVector.x -= 1;
    }
    if (keys['KeyD'] || keys['ArrowRight']) {
        moveVector.x += 1;
    }

    // Apply movement relative to player rotation
    moveVector.normalize();
    moveVector.multiplyScalar(speed * deltaTime);
    
    // Rotate movement vector based on player's horizontal rotation
    moveVector.applyAxisAngle(new THREE.Vector3(0, 1, 0), player.rotation.y);
    
    // Update position
    player.position.add(moveVector);

    // Apply gravity
    playerVelocity.y -= 20 * deltaTime;
    player.position.y += playerVelocity.y * deltaTime;

    // Ground collision
    if (player.position.y <= 1) {
        player.position.y = 1;
        playerVelocity.y = 0;
    }

    // Update camera rotation
    player.rotation.y = mouseX;
    camera.rotation.x = mouseY;

    // Keep player in bounds
    player.position.x = Math.max(-45, Math.min(45, player.position.x));
    player.position.z = Math.max(-45, Math.min(45, player.position.z));
}

function checkCollisions() {
    // Check collectible collisions
    for (let i = collectibles.length - 1; i >= 0; i--) {
        const collectible = collectibles[i];
        const distance = player.position.distanceTo(collectible.position);
        
        if (distance < 1.5) {
            scene.remove(collectible);
            collectibles.splice(i, 1);
            score += 10;
            document.getElementById('scoreValue').textContent = score;
            
            // Respawn collectible
            setTimeout(() => {
                collectible.position.set(
                    (Math.random() - 0.5) * 40,
                    1,
                    (Math.random() - 0.5) * 40
                );
                scene.add(collectible);
                collectibles.push(collectible);
            }, 2000);
        }
    }

    // Check obstacle collisions
    for (const obstacle of obstacles) {
        const distance = player.position.distanceTo(obstacle.position);
        const minDistance = 1 + Math.max(
            obstacle.geometry.parameters.width,
            obstacle.geometry.parameters.depth
        ) / 2;
        
        if (distance < minDistance) {
            // Push player away from obstacle
            const pushDirection = player.position.clone().sub(obstacle.position).normalize();
            player.position.copy(obstacle.position).add(pushDirection.multiplyScalar(minDistance));
        }
    }
}

function animate() {
    requestAnimationFrame(animate);

    const deltaTime = Math.min(0.1, 0.016); // Cap deltaTime to prevent large jumps

    updatePlayer(deltaTime);
    checkCollisions();

    // Animate collectibles
    collectibles.forEach((collectible, index) => {
        collectible.rotation.y += 0.02;
        collectible.position.y = 1 + Math.sin(Date.now() * 0.001 + index) * 0.2;
    });

    renderer.render(scene, camera);
}

// Start the game when page loads
window.addEventListener('load', init);
