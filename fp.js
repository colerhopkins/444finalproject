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
// 3D Models
// ----------------------------------------------------
const modelLoader = new GLTFLoader();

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
const keys = {};

window.addEventListener('keydown', (e) => {
    if (e.key.startsWith('Arrow')) {
        keys[e.key] = true;
        e.preventDefault();   // stop the page from scrolling
    }
});

window.addEventListener('keyup', (e) => {
    if (e.key.startsWith('Arrow')) {
        keys[e.key] = false;
    }
});

const moveSpeed = 0.2;
const forwardDir = new THREE.Vector3();
const rightDir = new THREE.Vector3();
const moveVec = new THREE.Vector3();
const worldUp = new THREE.Vector3(0, 1, 0);

function updateMovement() {
    // Forward = the way the camera is facing, flattened onto the ground
    camera.getWorldDirection(forwardDir);
    forwardDir.y = 0;
    forwardDir.normalize();

    rightDir.crossVectors(forwardDir, worldUp).normalize();

    moveVec.set(0, 0, 0);
    if (keys.ArrowUp)    moveVec.add(forwardDir);
    if (keys.ArrowDown)  moveVec.sub(forwardDir);
    if (keys.ArrowRight) moveVec.add(rightDir);
    if (keys.ArrowLeft)  moveVec.sub(rightDir);

    if (moveVec.lengthSq() > 0) {
        moveVec.normalize().multiplyScalar(moveSpeed);

        // Move the camera and the orbit target together so the view doesn't swing
        camera.position.add(moveVec);
        controls.target.add(moveVec);
    }
}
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

    updateMovement();
    controls.update();

    renderer.render(scene, camera);
}

animate();