import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// ----------------------------------------------------
// Scene
// ----------------------------------------------------
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);

// ----------------------------------------------------
// Camera
// ----------------------------------------------------
const camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);

camera.position.set(20, 15, 20);

// ----------------------------------------------------
// Renderer
// ----------------------------------------------------
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;

document.body.appendChild(renderer.domElement);

// ----------------------------------------------------
// Orbit Controls
// Allows Zoom, Pan, Orbit (Tilt/Rotate)
// ----------------------------------------------------
const controls = new OrbitControls(
    camera,
    renderer.domElement
);

controls.enableDamping = true;
controls.dampingFactor = 0.05;

// ----------------------------------------------------
// Animation Clock and Mixer Setup
// ----------------------------------------------------

const clock = new THREE.Clock();
const obstacles = [];          // move this up here; the tree/bench loaders use it
const playerBox = new THREE.Box3();
const obstacleBox = new THREE.Box3();

const player = new THREE.Group();   // the missing piece: a container we move around
player.position.set(0, 0, 15);      // start in the hallway
scene.add(player);

const keys = {};
const playerSpeed = 5;              // units per second
let mixer = null;
let idleAction = null;
let walkAction = null;
let currentAction = null;

// ----------------------------------------------------
// Click Interaction (Raycasting), Info Box, Score
// ----------------------------------------------------
const interactables = [];
let score = 0;

// Mark a model as clickable and attach its info
function makeInteractive(object, name, info) {
    object.userData.info = { name, text: info };
    object.userData.collected = false;
    interactables.push(object);
}

// Score HUD (top right)
const scoreBox = document.createElement('div');
Object.assign(scoreBox.style, {
    position: 'fixed', top: '10px', right: '10px',
    padding: '10px 14px', background: 'rgba(0,0,0,0.6)',
    color: 'white', fontFamily: 'sans-serif', fontSize: '16px',
    borderRadius: '6px', pointerEvents: 'none'
});
document.body.appendChild(scoreBox);

const totalItems = 3;   

function updateScore() {
    scoreBox.textContent = `Score: ${score} / ${totalItems}`;
}

updateScore();   // show 0 / 3 immediately
let gameOver = false;

const endScreen = document.createElement('div');
Object.assign(endScreen.style, {
    position: 'fixed', inset: '0',
    display: 'none', flexDirection: 'column',
    alignItems: 'center', justifyContent: 'center',
    background: 'rgba(0,0,0,0.8)', color: 'white',
    fontFamily: 'sans-serif', textAlign: 'center', zIndex: '10'
});
endScreen.innerHTML = `
    <h1 style="font-size:48px;margin:0 0 10px;">You discovered the entire museum!</h1>
    <p style="font-size:20px;margin:0 0 24px;">Final score: ${totalItems} / ${totalItems}</p>
    <button id="restartBtn" style="font-size:18px;padding:10px 24px;cursor:pointer;">Play again</button>
`;
document.body.appendChild(endScreen);

document.getElementById('restartBtn').onclick = () => location.reload();

function endGame() {
    gameOver = true;
    infoBox.style.display = 'none';
    for (const k in keys) keys[k] = false;   // stop the astronaut
    endScreen.style.display = 'flex';
}
// Info box (bottom center)
const infoBox = document.createElement('div');
Object.assign(infoBox.style, {
    position: 'fixed', bottom: '30px', left: '50%',
    transform: 'translateX(-50%)', maxWidth: '420px',
    padding: '14px 18px', background: 'rgba(20,20,30,0.9)',
    color: 'white', fontFamily: 'sans-serif', fontSize: '15px',
    lineHeight: '1.5', borderRadius: '8px', display: 'none'
});
document.body.appendChild(infoBox);

function showInfo(obj) {
    const data = obj.userData.info;
    let extra = '';
    if (!obj.userData.collected) {
        obj.userData.collected = true;
        score++;
        updateScore();
        extra = '<div style="color:#7CFC7C;margin-top:6px;">+1 point!</div>';
        if (score >= totalItems) setTimeout(endGame, 2500);
    } else {
        extra = '<div style="color:#aaa;margin-top:6px;">Already collected</div>';
    }
    infoBox.innerHTML = `
        <strong style="font-size:17px;">${data.name}</strong>
        <button id="closeInfo" style="float:right;cursor:pointer;">✕</button>
        <div style="margin-top:6px;">${data.text}</div>${extra}`;
    infoBox.style.display = 'block';
    document.getElementById('closeInfo').onclick = () => {
        infoBox.style.display = 'none';
    };
}

// True if the object and all its parents are visible (so a hidden roof doesn't block clicks)
function isVisibleDeep(obj) {
    for (let o = obj; o; o = o.parent) if (!o.visible) return false;
    return true;
}

const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
let downX = 0, downY = 0;

renderer.domElement.addEventListener('pointerdown', (e) => {
    downX = e.clientX;
    downY = e.clientY;
});

renderer.domElement.addEventListener('pointerup', (e) => {
    if (gameOver) return;
    // Ignore drags (orbiting the camera)
    if (Math.hypot(e.clientX - downX, e.clientY - downY) > 5) return;

    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(mouse, camera);

    const hits = raycaster.intersectObjects(scene.children, true);

    for (const hit of hits) {
        if (!isVisibleDeep(hit.object)) continue;   // skip the hidden roof

        // Walk up to the model root that has info
        let o = hit.object;
        while (o && !o.userData.info) o = o.parent;

        if (o) showInfo(o);   // first visible hit was a clickable model
        break;                // otherwise a wall/floor blocked the click
    }
});

// ----------------------------------------------------
// 3D Models
// ----------------------------------------------------
const modelLoader = new GLTFLoader();
// Astronaut
modelLoader.load('models/astronaut.glb', function (gltf) {
    const model = gltf.scene;

    model.traverse((child) => {
        if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
        }
    });

    // Auto-scale to about 1.8 units tall (your walls are 6 tall)
    let box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3());
    model.scale.setScalar(1.8 / size.y);

    // Re-center between the feet and put the feet on the floor (top of floor is y = 0.1)
    box = new THREE.Box3().setFromObject(model);
    const center = box.getCenter(new THREE.Vector3());
    model.position.x -= center.x;
    model.position.z -= center.z;
   const footOffset = 0.1;   // raise this to sink the astronaut lower
    model.position.y += 0.1 - box.min.y - footOffset;
    player.add(model);

    // Animations
    console.log('Animations:', gltf.animations.map(c => c.name));   // check the names here

    if (gltf.animations.length > 0) {
        mixer = new THREE.AnimationMixer(model);

        const walkClip = gltf.animations.find(c => /walk|run/i.test(c.name)) || gltf.animations[0];
        const idleClip = gltf.animations.find(c => /idle|stand/i.test(c.name));

        walkAction = mixer.clipAction(walkClip);
        if (idleClip) {
            idleAction = mixer.clipAction(idleClip);
            idleAction.play();
            currentAction = idleAction;
        }
    }
});

function setAction(next) {
    if (next === currentAction) return;
    if (next) next.reset().fadeIn(0.2).play();
    if (currentAction) currentAction.fadeOut(0.2);
    currentAction = next;
}
// Autumn Tree
modelLoader.load('models/autumntree.glb', function(gltf) {
    const tree = gltf.scene;
    tree.position.set(-15, 0, 15);
    tree.scale.set(5, 5, 5);

    tree.traverse((child) => {
        if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
        }
    });

    scene.add(tree);
    obstacles.push(tree);
});

//Bench
modelLoader.load('models/bench.glb', function(gltf) {
    const bench = gltf.scene;
    bench.position.set(-10, 1.25, 15);
    bench.scale.set(5, 5, 5);
    bench.rotation.y = Math.PI / 2;   // 90 degrees

    bench.traverse((child) => {
        if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
        }
    });

    scene.add(bench);
    obstacles.push(bench);
});

//Door
modelLoader.load('models/door.glb', function(gltf) {
    const door = gltf.scene;
    door.position.set(0, 0, 18);
    door.scale.set(2.2, 1.4, 1);

    door.traverse((child) => {
        if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
        }
    });

    scene.add(door);
});

//Coffin
modelLoader.load('models/coffin.glb', function(gltf) {
    const coffin = gltf.scene;
    coffin.position.set(-10, 0.1, 0);
    coffin.scale.set(2.0, 2.0, 2.0);

    coffin.traverse((child) => {
        if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
        }
    });

    scene.add(coffin);
    makeInteractive(coffin, 'Coffin', 'A pretty massive coffin. What could be inside? ');
    obstacles.push(coffin);
});

//UFO
modelLoader.load('models/ufo.glb', function(gltf) {
    const ufo = gltf.scene;
    ufo.position.set(10, 3, 0);
    ufo.scale.set(2.0, 2.0, 2.0);

    ufo.traverse((child) => {
        if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
        }
    });

    scene.add(ufo);
    makeInteractive(ufo, 'UFO', 'An unidentified flying object... ');
    obstacles.push(ufo);
});

//Trex
let trexMixer = null;   

modelLoader.load('models/trex.glb', function(gltf) {
    const trex = gltf.scene;
    trex.position.set(0, 0, -23);
    trex.scale.set(0.25, 0.25, 0.25);

    trex.traverse((child) => {
        if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
        }
    });

    scene.add(trex);
    makeInteractive(trex, 'T-Rex', 'A very realistic looking dinosaur... Be careful it might bite!');
    obstacles.push(trex);
    // Play the idle animation
    console.log('T-Rex animations:', gltf.animations.map(c => c.name));
    const idleClip = gltf.animations.find(c => /idle/i.test(c.name)) || gltf.animations[0];

    if (idleClip) {
        trexMixer = new THREE.AnimationMixer(trex);
        trexMixer.clipAction(idleClip).play();
    } else {
        console.warn('TRex_Idle not found, check the logged names above');
    }
});

// ----------------------------------------------------
// Textures / Materials
// ----------------------------------------------------

const loader = new THREE.TextureLoader();

function loadTiledTexture(url, repeatX, repeatY) {
    const tex = loader.load(url);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    return tex;
}
const fallColor = loadTiledTexture('https://dl.polyhaven.org/file/ph-assets/Textures/jpg/4k/forest_floor/forest_floor_diff_4k.jpg',10, 10);
const fallNormal = loadTiledTexture('https://dl.polyhaven.org/file/ph-assets/Textures/jpg/4k/forest_floor/forest_floor_nor_gl_4k.jpg',10, 10);
const fallRough = loadTiledTexture('https://dl.polyhaven.org/file/ph-assets/Textures/jpg/4k/forest_floor/forest_floor_rough_4k.jpg',10, 10);
const fallAO = loadTiledTexture('https://dl.polyhaven.org/file/ph-assets/Textures/jpg/4k/forest_floor/forest_floor_ao_4k.jpg',10, 10);

const woodColor = loadTiledTexture('https://dl.polyhaven.org/file/ph-assets/Textures/jpg/4k/oak_wood_planks/oak_wood_planks_diff_4k.jpg',2, 2);
const woodNormal = loadTiledTexture('https://dl.polyhaven.org/file/ph-assets/Textures/jpg/4k/oak_wood_planks/oak_wood_planks_nor_gl_4k.jpg',2, 2);
const woodRough = loadTiledTexture('https://dl.polyhaven.org/file/ph-assets/Textures/jpg/4k/oak_wood_planks/oak_wood_planks_rough_4k.jpg',2, 2);
const woodAO = loadTiledTexture('https://dl.polyhaven.org/file/ph-assets/Textures/jpg/4k/oak_wood_planks/oak_wood_planks_ao_4k.jpg',2, 2);

const brickColor = loadTiledTexture('https://dl.polyhaven.org/file/ph-assets/Textures/jpg/4k/mixed_brick_wall/mixed_brick_wall_diff_4k.jpg',4, 2);
const brickNormal = loadTiledTexture('https://dl.polyhaven.org/file/ph-assets/Textures/jpg/4k/mixed_brick_wall/mixed_brick_wall_nor_gl_4k.jpg',4, 2);
const brickRough = loadTiledTexture('https://dl.polyhaven.org/file/ph-assets/Textures/jpg/4k/mixed_brick_wall/mixed_brick_wall_rough_4k.jpg',4, 2);
const brickAO = loadTiledTexture('https://dl.polyhaven.org/file/ph-assets/Textures/jpg/4k/mixed_brick_wall/mixed_brick_wall_ao_4k.jpg',4, 2);

const tileColor = loadTiledTexture('https://dl.polyhaven.org/file/ph-assets/Textures/jpg/4k/grey_roof_tiles_02/grey_roof_tiles_02_diff_4k.jpg',4, 4);
const tileNormal = loadTiledTexture('https://dl.polyhaven.org/file/ph-assets/Textures/jpg/4k/grey_roof_tiles_02/grey_roof_tiles_02_nor_gl_4k.jpg',4, 4);
const tileRough = loadTiledTexture('https://dl.polyhaven.org/file/ph-assets/Textures/jpg/4k/grey_roof_tiles_02/grey_roof_tiles_02_rough_4k.jpg',4, 4);
const tileAO = loadTiledTexture('https://dl.polyhaven.org/file/ph-assets/Textures/jpg/4k/grey_roof_tiles_02/grey_roof_tiles_02_ao_4k.jpg',4, 4);

const groundMaterial = new THREE.MeshStandardMaterial({
    map: fallColor,
    normalMap: fallNormal,
    roughnessMap: fallRough,
    aoMap: fallAO
});

const floorMaterial = new THREE.MeshStandardMaterial({
    map: woodColor,
    normalMap: woodNormal,
    roughnessMap: woodRough,
    aoMap: woodAO
});

const wallMaterial = new THREE.MeshStandardMaterial({
    map: brickColor,
    normalMap: brickNormal,
    roughnessMap: brickRough,
    aoMap: brickAO
});

const roofMaterial = new THREE.MeshStandardMaterial({
    map: tileColor,
    normalMap: tileNormal,
    roughnessMap: tileRough,
    aoMap: tileAO
});


// ----------------------------------------------------
// Ground Plane
// ----------------------------------------------------
const groundGeometry = new THREE.PlaneGeometry(50, 60);

const ground = new THREE.Mesh(
    groundGeometry,
    groundMaterial
);

ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;

scene.add(ground);

// ----------------------------------------------------
// Museum Floor 
// ----------------------------------------------------


const floorThickness = 0.1;

function createFloorSection(width, depth, x, z) {
    const geo = new THREE.BoxGeometry(width, floorThickness, depth);
    const mesh = new THREE.Mesh(geo, floorMaterial);

    mesh.position.set(x, floorThickness / 2, z);
    mesh.receiveShadow = true;

    scene.add(mesh);
    return mesh;
}

// Hallway
createFloorSection(8, 35, 0, 1.5);

// Room 1
createFloorSection(12, 16, -10, 0);

// Room 2
createFloorSection(12, 16, 10, 0);

// Room 3
createFloorSection(16, 12, 0, -22);

// ----------------------------------------------------
// Museum Roof
// ----------------------------------------------------


const roofThickness = 0.3;
const wallHeight = 6;   // matches the wall height

// Group so the whole roof can be shown/hidden at once
const roofGroup = new THREE.Group();
scene.add(roofGroup);

function createRoofSection(width, depth, x, z) {
    const geo = new THREE.BoxGeometry(width, roofThickness, depth);
    const mesh = new THREE.Mesh(geo, roofMaterial);

    mesh.position.set(x, wallHeight + roofThickness / 2, z);
    mesh.castShadow = false;
    mesh.receiveShadow = true;

    roofGroup.add(mesh);
    return mesh;
}

// Same footprints as the floor
createRoofSection(8, 35, 0, 1.5);     // Hallway
createRoofSection(12, 16, -10, 0);    // Room 1
createRoofSection(12, 16, 10, 0);     // Room 2
createRoofSection(16, 12, 0, -22);    // Room 3

// Press r to show/hide roof
window.addEventListener("keydown", (e) => {
    if (e.key.toLowerCase() === "r") {
        roofGroup.visible = !roofGroup.visible;
    }
});

// ----------------------------------------------------
// Museum Walls
// ----------------------------------------------------

// Wall geometry
const wallGeo = new THREE.BoxGeometry(0.5, 6, 16);

// ----------------------------------------------------
// Hallway Walls
// ----------------------------------------------------

// Left hallway wall segments
const hallwayLeft1 = new THREE.Mesh(wallGeo, wallMaterial);
hallwayLeft1.position.set(-4, 3, -11);
hallwayLeft1.castShadow = false;
hallwayLeft1.receiveShadow = true;
scene.add(hallwayLeft1);

const hallwayLeft2 = new THREE.Mesh(wallGeo, wallMaterial);
hallwayLeft2.position.set(-4, 3, 11);
hallwayLeft2.castShadow = false;
hallwayLeft2.receiveShadow = true;
scene.add(hallwayLeft2);

// Right hallway wall segments
const hallwayRight1 = new THREE.Mesh(wallGeo, wallMaterial);
hallwayRight1.position.set(4, 3, -11);
hallwayRight1.castShadow = false;
hallwayRight1.receiveShadow = true;
scene.add(hallwayRight1);

const hallwayRight2 = new THREE.Mesh(wallGeo, wallMaterial);
hallwayRight2.position.set(4, 3, 11);
hallwayRight2.castShadow = false;
hallwayRight2.receiveShadow = true;
scene.add(hallwayRight2);

// ----------------------------------------------------
// Room 1
// ----------------------------------------------------

// Outer left wall
const room1Left = new THREE.Mesh(wallGeo, wallMaterial);
room1Left.position.set(-16, 3, 0);
room1Left.castShadow = false;
room1Left.receiveShadow = true;
scene.add(room1Left);

// Room 1 front wall
const room1FrontGeo = new THREE.BoxGeometry(12, 6, 0.5);
const room1Front = new THREE.Mesh(room1FrontGeo, wallMaterial);
room1Front.position.set(-10, 3, 8);
room1Front.castShadow = false;
room1Front.receiveShadow = true;
scene.add(room1Front);

// Room 1 back wall
const room1Back = new THREE.Mesh(room1FrontGeo, wallMaterial);
room1Back.position.set(-10, 3, -8);
room1Back.castShadow = false;
room1Back.receiveShadow = true;
scene.add(room1Back);

// ----------------------------------------------------
// Room 2
// ----------------------------------------------------

// Outer right wall
const room2Right = new THREE.Mesh(wallGeo, wallMaterial);
room2Right.position.set(16, 3, 0);
room2Right.castShadow = false;
room2Right.receiveShadow = true;
scene.add(room2Right);

// Room 2 front wall
const room2Front = new THREE.Mesh(room1FrontGeo, wallMaterial);
room2Front.position.set(10, 3, 8);
room2Front.castShadow = false;
room2Front.receiveShadow = true;
scene.add(room2Front);

// Room 2 back wall
const room2Back = new THREE.Mesh(room1FrontGeo, wallMaterial);
room2Back.position.set(10, 3, -8);
room2Back.castShadow = false;
room2Back.receiveShadow = true;
scene.add(room2Back);

// ----------------------------------------------------
// Room 3
// ----------------------------------------------------

// Left wall
const room3SideGeo = new THREE.BoxGeometry(0.5, 6, 12);

const room3Left = new THREE.Mesh(room3SideGeo, wallMaterial);
room3Left.position.set(-8, 3, -22);
room3Left.castShadow = false;
room3Left.receiveShadow = true;
scene.add(room3Left);

// Right wall
const room3Right = new THREE.Mesh(room3SideGeo, wallMaterial);
room3Right.position.set(8, 3, -22);
room3Right.castShadow = false;
room3Right.receiveShadow = true;
scene.add(room3Right);

// Back wall
const room3BackGeo = new THREE.BoxGeometry(16, 6, 0.5);

const room3Back = new THREE.Mesh(room3BackGeo, wallMaterial);
room3Back.position.set(0, 3, -28);
room3Back.castShadow = false;
room3Back.receiveShadow = true;
scene.add(room3Back);

// Front wall (connects to hallway)
const frontWallGeo = new THREE.BoxGeometry(4, 6, 0.5);

const room3FrontLeft = new THREE.Mesh(frontWallGeo, wallMaterial);
room3FrontLeft.position.set(-6, 3, -16);
room3FrontLeft.castShadow = false;
room3FrontLeft.receiveShadow = true;
scene.add(room3FrontLeft);

const room3FrontRight = new THREE.Mesh(frontWallGeo, wallMaterial);
room3FrontRight.position.set(6, 3, -16);
room3FrontRight.castShadow = false;
room3FrontRight.receiveShadow = true;
scene.add(room3FrontRight);

scene.traverse((obj) => {
    if (obj.isMesh && obj.material === wallMaterial) obstacles.push(obj);
});

// ----------------------------------------------------
// Ambient Light
// ----------------------------------------------------
const ambientLight = new THREE.AmbientLight(
    0xffffff,
    1
);

scene.add(ambientLight);

// ----------------------------------------------------
// Directional Light
// ----------------------------------------------------
const directionalLight = new THREE.DirectionalLight(
    0xffffff,
    2
);

directionalLight.position.set(20, 30, 10);
directionalLight.castShadow = true;

scene.add(directionalLight);

// ----------------------------------------------------
// Museum Light
// ----------------------------------------------------
function addRoomLight(x, z) {
    const light = new THREE.PointLight(0xfff2d6, 40, 25);
    light.position.set(x, 5, z);
    light.castShadow = true;
    scene.add(light);
    return light;
}

addRoomLight(0, 8);       // hallway
addRoomLight(-10, 0);     // Room 1
addRoomLight(10, 0);      // Room 2
addRoomLight(0, -22);     // Room 3

// ----------------------------------------------------
// Movement Instructions + Arrow Key Controls
// ----------------------------------------------------
const instructions = document.createElement('div');
instructions.innerHTML = `
    <strong>Controls</strong><br>
    ↑ / ↓ : Move forward / backward<br>
    ← / → : Move left / right<br>
    Mouse drag : Look around<br>
    Scroll : Zoom<br>
    R : Show / hide roof
`;

Object.assign(instructions.style, {
    position: 'fixed',
    top: '10px',
    left: '10px',
    padding: '10px 14px',
    background: 'rgba(0, 0, 0, 0.6)',
    color: 'white',
    fontFamily: 'sans-serif',
    fontSize: '14px',
    lineHeight: '1.5',
    borderRadius: '6px',
    pointerEvents: 'none'   // so it never blocks mouse controls
});

document.body.appendChild(instructions);

// Track which arrow keys are held down
window.addEventListener('keydown', (e) => {
    if (e.key.startsWith('Arrow')) { keys[e.key] = true; e.preventDefault(); }
});
window.addEventListener('keyup', (e) => {
    if (e.key.startsWith('Arrow')) keys[e.key] = false;
});

const forwardDir = new THREE.Vector3();
const rightDir = new THREE.Vector3();
const moveVec = new THREE.Vector3();
const worldUp = new THREE.Vector3(0, 1, 0);
const playerSize = new THREE.Vector3(0.8, 1.8, 0.8);
const modelFacingOffset = 0;   // try Math.PI if the astronaut walks backward

function collides(x, z) {
    playerBox.setFromCenterAndSize(
        new THREE.Vector3(x, 0.9, z),
        playerSize
    );
    for (const obstacle of obstacles) {
        obstacleBox.setFromObject(obstacle);
        if (playerBox.intersectsBox(obstacleBox)) return true;
    }
    return false;
}

function updatePlayer(delta) {
    if (gameOver) { setAction(idleAction); return; } 
    // Directions relative to the camera, flattened onto the ground
    camera.getWorldDirection(forwardDir);
    forwardDir.y = 0;
    forwardDir.normalize();
    rightDir.crossVectors(forwardDir, worldUp).normalize();

    moveVec.set(0, 0, 0);
    if (keys.ArrowUp)    moveVec.add(forwardDir);
    if (keys.ArrowDown)  moveVec.sub(forwardDir);
    if (keys.ArrowRight) moveVec.add(rightDir);
    if (keys.ArrowLeft)  moveVec.sub(rightDir);

    const moving = moveVec.lengthSq() > 0;

    if (moving) {
        moveVec.normalize().multiplyScalar(playerSpeed * delta);

        const oldX = player.position.x;
        const oldZ = player.position.z;

        // Test each axis separately so you slide along walls instead of sticking
        if (!collides(oldX + moveVec.x, oldZ)) player.position.x += moveVec.x;
        if (!collides(player.position.x, oldZ + moveVec.z)) player.position.z += moveVec.z;

        // Face the direction of travel
        player.rotation.y = Math.atan2(moveVec.x, moveVec.z) + modelFacingOffset;

        // Camera follows the player
        const dx = player.position.x - oldX;
        const dz = player.position.z - oldZ;
        camera.position.x += dx;
        camera.position.z += dz;
        controls.target.x += dx;
        controls.target.z += dz;
    }

    setAction(moving ? walkAction : idleAction);
}

// ----------------------------------------------------
// Background Music
// ----------------------------------------------------
const bgMusic = new Audio('audio/birds.mp3.wav');
bgMusic.loop = true;
bgMusic.volume = 0.4;   // 0 to 1

let musicStarted = false;

function startMusic() {
    if (musicStarted) return;
    bgMusic.play()
        .then(() => { musicStarted = true; })
        .catch((err) => console.warn('Music blocked or failed:', err));
}

// Browsers require a user gesture before audio can play
window.addEventListener('pointerdown', startMusic);
window.addEventListener('keydown', startMusic);

// ----------------------------------------------------
// Window Resize
// ----------------------------------------------------
window.addEventListener("resize", () => {

    camera.aspect =
        window.innerWidth / window.innerHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );
});

// ----------------------------------------------------
// Animation Loop
// ----------------------------------------------------
function animate() {
    requestAnimationFrame(animate);

    const delta = clock.getDelta();
    updatePlayer(delta);
    if (mixer) mixer.update(delta);
    if (trexMixer) trexMixer.update(delta);   // <-- add this line


    controls.update();
    renderer.render(scene, camera);
}
// Start the camera on the player
controls.target.copy(player.position);
camera.position.set(player.position.x + 8, 8, player.position.z + 8);
updateScore();
animate();