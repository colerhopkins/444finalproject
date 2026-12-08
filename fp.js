import * as THREE from 'three';

import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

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
// Ground Plane
// ----------------------------------------------------
const groundGeometry = new THREE.PlaneGeometry(100, 100);

const groundMaterial = new THREE.MeshStandardMaterial({
    color: 0x66aa66
});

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
const floorMaterial = new THREE.MeshStandardMaterial({
    color: 0x8b6f47   
});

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
// Museum Walls
// ----------------------------------------------------

// Wall material
const wallMaterial = new THREE.MeshStandardMaterial({
    color: 0xe0e0e0
});

// Wall geometry
const wallGeo = new THREE.BoxGeometry(0.5, 6, 16);

// ----------------------------------------------------
// Hallway Walls
// ----------------------------------------------------

// Left hallway wall segments
const hallwayLeft1 = new THREE.Mesh(wallGeo, wallMaterial);
hallwayLeft1.position.set(-4, 3, -11);
hallwayLeft1.castShadow = true;
hallwayLeft1.receiveShadow = true;
scene.add(hallwayLeft1);

const hallwayLeft2 = new THREE.Mesh(wallGeo, wallMaterial);
hallwayLeft2.position.set(-4, 3, 11);
hallwayLeft2.castShadow = true;
hallwayLeft2.receiveShadow = true;
scene.add(hallwayLeft2);

// Right hallway wall segments
const hallwayRight1 = new THREE.Mesh(wallGeo, wallMaterial);
hallwayRight1.position.set(4, 3, -11);
hallwayRight1.castShadow = true;
hallwayRight1.receiveShadow = true;
scene.add(hallwayRight1);

const hallwayRight2 = new THREE.Mesh(wallGeo, wallMaterial);
hallwayRight2.position.set(4, 3, 11);
hallwayRight2.castShadow = true;
hallwayRight2.receiveShadow = true;
scene.add(hallwayRight2);

// ----------------------------------------------------
// Room 1
// ----------------------------------------------------

// Outer left wall
const room1Left = new THREE.Mesh(wallGeo, wallMaterial);
room1Left.position.set(-16, 3, 0);
room1Left.castShadow = true;
room1Left.receiveShadow = true;
scene.add(room1Left);

// Room 1 front wall
const room1FrontGeo = new THREE.BoxGeometry(12, 6, 0.5);
const room1Front = new THREE.Mesh(room1FrontGeo, wallMaterial);
room1Front.position.set(-10, 3, 8);
room1Front.castShadow = true;
room1Front.receiveShadow = true;
scene.add(room1Front);

// Room 1 back wall
const room1Back = new THREE.Mesh(room1FrontGeo, wallMaterial);
room1Back.position.set(-10, 3, -8);
room1Back.castShadow = true;
room1Back.receiveShadow = true;
scene.add(room1Back);

// ----------------------------------------------------
// Room 2
// ----------------------------------------------------

// Outer right wall
const room2Right = new THREE.Mesh(wallGeo, wallMaterial);
room2Right.position.set(16, 3, 0);
room2Right.castShadow = true;
room2Right.receiveShadow = true;
scene.add(room2Right);

// Room 2 front wall
const room2Front = new THREE.Mesh(room1FrontGeo, wallMaterial);
room2Front.position.set(10, 3, 8);
room2Front.castShadow = true;
room2Front.receiveShadow = true;
scene.add(room2Front);

// Room 2 back wall
const room2Back = new THREE.Mesh(room1FrontGeo, wallMaterial);
room2Back.position.set(10, 3, -8);
room2Back.castShadow = true;
room2Back.receiveShadow = true;
scene.add(room2Back);

// ----------------------------------------------------
// Room 3
// ----------------------------------------------------

// Left wall
const room3SideGeo = new THREE.BoxGeometry(0.5, 6, 12);

const room3Left = new THREE.Mesh(room3SideGeo, wallMaterial);
room3Left.position.set(-8, 3, -22);
room3Left.castShadow = true;
room3Left.receiveShadow = true;
scene.add(room3Left);

// Right wall
const room3Right = new THREE.Mesh(room3SideGeo, wallMaterial);
room3Right.position.set(8, 3, -22);
room3Right.castShadow = true;
room3Right.receiveShadow = true;
scene.add(room3Right);

// Back wall
const room3BackGeo = new THREE.BoxGeometry(16, 6, 0.5);

const room3Back = new THREE.Mesh(room3BackGeo, wallMaterial);
room3Back.position.set(0, 3, -28);
room3Back.castShadow = true;
room3Back.receiveShadow = true;
scene.add(room3Back);

// Front wall (connects to hallway)
const frontWallGeo = new THREE.BoxGeometry(4, 6, 0.5);

const room3FrontLeft = new THREE.Mesh(frontWallGeo, wallMaterial);
room3FrontLeft.position.set(-6, 3, -16);
room3FrontLeft.castShadow = true;
room3FrontLeft.receiveShadow = true;
scene.add(room3FrontLeft);

const room3FrontRight = new THREE.Mesh(frontWallGeo, wallMaterial);
room3FrontRight.position.set(6, 3, -16);
room3FrontRight.castShadow = true;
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
// Toggle Lights
// ----------------------------------------------------
let lightsOn = true;

document
    .getElementById("toggleButton")
    .addEventListener("click", () => {

        lightsOn = !lightsOn;

        ambientLight.visible = lightsOn;
        directionalLight.visible = lightsOn;
    });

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

    controls.update();

    renderer.render(scene, camera);
}

animate();