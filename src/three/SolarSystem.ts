import * as THREE from 'three';
import type { Planet } from '@/data/planets';
import { createPlanetTexture, createSunTexture, createRingTexture, createCloudTexture, createGalaxyTexture } from './textures';

export interface SolarSystemCallbacks {
  onPlanetClick?: (id: string) => void;
  onArrival?: (id: string) => void;
}

const MAX_RADIUS = 320;
const OVERVIEW_RADIUS = 115;

export type CameraMode = 'orbit' | 'firstperson';

export class SolarSystem {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  container: HTMLElement;

  private raycaster = new THREE.Raycaster();
  private pointer = new THREE.Vector2();
  private pointerDownAt = { x: 0, y: 0 };
  private dragged = false;
  private activePointers = new Map<number, { x: number; y: number }>();
  private pinchStartDist = 0;

  private meshById = new Map<string, THREE.Mesh>();
  private groupById = new Map<string, THREE.Group>();
  private labelById = new Map<string, THREE.Sprite>();
  private orbitAngles = new Map<string, number>();
  private cloudsById = new Map<string, THREE.Mesh>();
  private atmoById = new Map<string, THREE.Mesh>();
  private orbitLines: THREE.Line[] = [];

  paused = false;
  speed = 1;
  autoRotate = true;
  mode: CameraMode = 'orbit';

  private clock = new THREE.Clock();
  private frameId = 0;
  private disposed = false;
  private planets: Planet[];
  private callbacks: SolarSystemCallbacks;

  // Orbit-mode camera
  private spherical = { theta: Math.PI / 4, phi: Math.PI / 2.4, radius: OVERVIEW_RADIUS };
  private target = new THREE.Vector3();
  private targetRadius = OVERVIEW_RADIUS;
  private focusId: string | null = null;
  private velTheta = 0;
  private velPhi = 0;

  // First-person fly camera
  private flyVelocity = new THREE.Vector3();
  private flyLook = new THREE.Euler(0, -Math.PI / 2, 0, 'YXZ');
  private keys = new Set<string>();
  private flySpeed = 14;
  private flyInput = new THREE.Vector3();
  private flyVert = 0;
  private panDrag = false;
  private panOffset = new THREE.Vector3();
  private baseTarget = new THREE.Vector3();

  /** Mobile joystick input: x = strafe, z = forward */
  setFlyInput(x: number, z: number) {
    this.flyInput.set(x, 0, z);
  }

  /** Mobile vertical thrust: -1 down .. 1 up */
  setFlyVertical(v: number) {
    this.flyVert = v;
  }

  /** Look delta shared by mouse drag, arrow keys and mobile pad */
  applyLook(dx: number, dy: number) {
    if (this.mode === 'orbit') {
      this.velTheta = -dx * 0.0035;
      this.velPhi = -dy * 0.0025;
    } else {
      this.flyLook.y -= dx * 0.0028;
      this.flyLook.x = THREE.MathUtils.clamp(this.flyLook.x - dy * 0.0022, -Math.PI / 2 + 0.05, Math.PI / 2 - 0.05);
    }
  }

  private panBy(dx: number, dy: number) {
    if (this.mode === 'orbit') {
      const right = new THREE.Vector3().setFromMatrixColumn(this.camera.matrix, 0);
      const up = new THREE.Vector3().setFromMatrixColumn(this.camera.matrix, 1);
      const scale = this.spherical.radius * 0.0016;
      this.panOffset.addScaledVector(right, -dx * scale);
      this.panOffset.addScaledVector(up, dy * scale);
    } else {
      const right = new THREE.Vector3(1, 0, 0).applyEuler(this.flyLook);
      this.camera.position.addScaledVector(right, -dx * 0.02);
      this.camera.position.addScaledVector(new THREE.Vector3(0, 1, 0), dy * 0.02);
    }
  }

  // Cinematic travel
  private travelActive = false;
  private travelFromPos = new THREE.Vector3();
  private travelFromLook = new THREE.Vector3();
  private travelTime = 0;
  private travelDuration = 2.6;
  private travelDestPos = new THREE.Vector3();
  private travelDestId: string | null = null;

  constructor(container: HTMLElement, planets: Planet[], callbacks: SolarSystemCallbacks = {}) {
    this.container = container;
    this.planets = planets;
    this.callbacks = callbacks;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(58, container.clientWidth / container.clientHeight, 0.05, 5000);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.2;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);

    this.buildScene();
    this.bindEvents();
    this.animate();
  }

  private buildScene() {
    // Sun with self-lit texture
    const sunMesh = new THREE.Mesh(
      new THREE.SphereGeometry(3.6, 64, 64),
      new THREE.MeshBasicMaterial({ map: createSunTexture() })
    );
    this.scene.add(sunMesh);
    sunMesh.userData.planetId = 'sun';
    this.meshById.set('sun', sunMesh);
    this.groupById.set('sun', new THREE.Group()); // static anchor

    const sunGlow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: makeGlowTexture('#ffb347'),
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        transparent: true,
      })
    );
    sunGlow.scale.set(24, 24, 1);
    this.scene.add(sunGlow);
    const sunCorona = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: makeGlowTexture('#fff3d6'),
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        transparent: true,
        opacity: 0.55,
      })
    );
    sunCorona.scale.set(44, 44, 1);
    this.scene.add(sunCorona);

    const sunLight = new THREE.PointLight(0xfff1d8, 3.4, 0, 0.35);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(1024, 1024);
    this.scene.add(sunLight);
    this.scene.add(new THREE.AmbientLight(0x8fa8d8, 0.5));
    const fill = new THREE.DirectionalLight(0x6a88c8, 0.22);
    fill.position.set(-1, 0.8, -1);
    this.scene.add(fill);

    // Planets
    for (const planet of this.planets) {
      const group = new THREE.Group();
      const tex = createPlanetTexture(planet);
      const mat = new THREE.MeshStandardMaterial({
        map: tex,
        roughness: planet.type.includes('Terrestrial') ? 0.85 : 0.5,
        metalness: 0.06,
        emissive: new THREE.Color(planet.color).multiplyScalar(0.16),
        emissiveMap: tex,
      });
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(planet.visual.radius, 64, 64), mat);
      mesh.userData.planetId = planet.id;
      mesh.rotation.z = (planet.visual.tiltDeg * Math.PI) / 180;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
      this.meshById.set(planet.id, mesh);
      this.groupById.set(planet.id, group);
      this.orbitAngles.set(planet.id, Math.random() * Math.PI * 2);

      if (planet.id === 'earth') {
        const clouds = new THREE.Mesh(
          new THREE.SphereGeometry(planet.visual.radius * 1.03, 48, 48),
          new THREE.MeshStandardMaterial({
            map: createCloudTexture(),
            transparent: true,
            opacity: 0.85,
            roughness: 1,
            depthWrite: false,
          })
        );
        group.add(clouds);
        this.cloudsById.set('earth', clouds);
      }
      if (planet.id === 'venus') {
        const haze = new THREE.Mesh(
          new THREE.SphereGeometry(planet.visual.radius * 1.06, 48, 48),
          new THREE.MeshStandardMaterial({
            map: createCloudTexture(),
            transparent: true,
            opacity: 0.5,
            color: 0xf0d8a8,
            roughness: 1,
            depthWrite: false,
          })
        );
        group.add(haze);
        this.cloudsById.set('venus', haze);
      }

      // Atmospheric glow shell — additive rim light, tinted per planet
      const atmoColor = new THREE.Color(planet.color).lerp(new THREE.Color('#8fd8ff'), 0.45);
      const atmo = new THREE.Mesh(
        new THREE.SphereGeometry(planet.visual.radius * 1.16, 48, 48),
        new THREE.ShaderMaterial({
          transparent: true,
          side: THREE.BackSide,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          uniforms: { uColor: { value: atmoColor } },
          vertexShader: `
            varying vec3 vNormal;
            varying vec3 vView;
            void main() {
              vNormal = normalize(normalMatrix * normal);
              vec4 mv = modelViewMatrix * vec4(position, 1.0);
              vView = normalize(-mv.xyz);
              gl_Position = projectionMatrix * mv;
            }`,
          fragmentShader: `
            uniform vec3 uColor;
            varying vec3 vNormal;
            varying vec3 vView;
            void main() {
              float rim = 1.0 - abs(dot(vNormal, vView));
              float intensity = pow(rim, 2.6) * 0.9;
              gl_FragColor = vec4(uColor * intensity, intensity);
            }`,
        })
      );
      group.add(atmo);
      this.atmoById.set(planet.id, atmo);

      if (planet.id === 'saturn' && planet.ringInner && planet.ringOuter) {
        const ringGeo = new THREE.RingGeometry(
          planet.visual.radius * planet.ringInner,
          planet.visual.radius * planet.ringOuter,
          128
        );
        const pos = ringGeo.attributes.position as THREE.BufferAttribute;
        const uv = ringGeo.attributes.uv as THREE.BufferAttribute;
        const v3 = new THREE.Vector3();
        for (let i = 0; i < pos.count; i++) {
          v3.fromBufferAttribute(pos, i);
          const r = v3.length();
          const t = (r - planet.visual.radius * planet.ringInner) /
            (planet.visual.radius * planet.ringOuter - planet.visual.radius * planet.ringInner);
          uv.setXY(i, t, 0.5);
        }
        const ring = new THREE.Mesh(
          ringGeo,
          new THREE.MeshBasicMaterial({
            map: createRingTexture(),
            side: THREE.DoubleSide,
            transparent: true,
            depthWrite: false,
          })
        );
        ring.rotation.x = Math.PI / 2;
        ring.rotation.y = (planet.visual.tiltDeg * Math.PI) / 180;
        group.add(ring);
      }

      const label = makeTextSprite(planet.name);
      label.position.set(0, planet.visual.radius + 0.9, 0);
      group.add(label);
      this.labelById.set(planet.id, label);

      this.scene.add(group);

      const pts: THREE.Vector3[] = [];
      const segs = 180;
      for (let s = 0; s <= segs; s++) {
        const a = (s / segs) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * planet.visual.orbitRadius, 0, Math.sin(a) * planet.visual.orbitRadius));
      }
      const line = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(pts),
        new THREE.LineBasicMaterial({ color: 0x3ee6ff, transparent: true, opacity: 0.16 })
      );
      this.orbitLines.push(line);
      this.scene.add(line);
    }

    // Deep-space layered starfields (3 shells => travel parallax)
    for (const [count, radius, size] of [[2600, 500, 1.1], [1800, 800, 1.7], [900, 1200, 2.6]] as const) {
      const positions = new Float32Array(count * 3);
      const colors = new Float32Array(count * 3);
      const c = new THREE.Color();
      for (let i = 0; i < count; i++) {
        const r = radius + (Math.random() - 0.5) * radius * 0.08;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = r * Math.cos(phi);
        positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
        const pick = Math.random();
        c.set(pick < 0.62 ? '#dfeeff' : pick < 0.8 ? '#ffe3b8' : pick < 0.92 ? '#ffb0a6' : '#c4d6ff');
        c.multiplyScalar(0.55 + Math.random() * 0.45);
        colors[i * 3] = c.r;
        colors[i * 3 + 1] = c.g;
        colors[i * 3 + 2] = c.b;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      const stars = new THREE.Points(
        geo,
        new THREE.PointsMaterial({ size, vertexColors: true, sizeAttenuation: true, transparent: true, opacity: 0.95, depthWrite: false })
      );
      this.scene.add(stars);
    }

    // Distant spiral galaxies
    const galaxySpecs: [string, string, number][] = [
      ['#ffe9c8', '#b8cfff', 0], ['#ffd8e8', '#d8c8ff', 1], ['#fff6d8', '#a8e0ff', 2],
    ];
    for (const [core, arm, idx] of galaxySpecs) {
      const spr = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: createGalaxyTexture(core, arm),
          transparent: true,
          depthWrite: false,
          opacity: 0.8,
        })
      );
      const angles = [0.5, 2.4, 4.4];
      const r = 900 + idx * 120;
      spr.position.set(
        Math.cos(angles[idx]) * r,
        (idx - 1) * 140 + 60,
        Math.sin(angles[idx]) * r
      );
      const s = 340 + idx * 130;
      spr.scale.set(s, s, 1);
      this.scene.add(spr);
    }

    // Nebula clouds
    const nebulaColors = ['#7c5cf1', '#3ee6ff', '#e05fa8', '#4c33aa'];
    for (let i = 0; i < 20; i++) {
      const spr = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: makeGlowTexture(nebulaColors[i % nebulaColors.length]),
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          transparent: true,
          opacity: 0.05 + Math.random() * 0.08,
        })
      );
      const r = 620 + Math.random() * 380;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      spr.position.set(r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph) * 0.4, r * Math.sin(ph) * Math.sin(th));
      const s = 300 + Math.random() * 520;
      spr.scale.set(s, s, 1);
      this.scene.add(spr);
    }
  }

  private bindEvents() {
    const el = this.renderer.domElement;
    el.style.touchAction = 'none';
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    el.addEventListener('pointerdown', this.onPointerDown);
    el.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('pointercancel', this.onPointerCancel);
    el.addEventListener('wheel', this.onWheel, { passive: false });
    window.addEventListener('resize', this.onResize);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
  }

  private onKeyDown = (e: KeyboardEvent) => {
    if (this.mode === 'firstperson' && (e.code.startsWith('Arrow') || e.code === 'Space')) e.preventDefault();
    this.keys.add(e.code);
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.code);
  };

  private onPointerDown = (e: PointerEvent) => {
    this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    this.pointerDownAt = { x: e.clientX, y: e.clientY };
    this.dragged = false;
    this.panDrag = e.button === 2;
    if (this.activePointers.size === 2) {
      const [a, b] = [...this.activePointers.values()];
      this.pinchStartDist = Math.hypot(a.x - b.x, a.y - b.y);
    }
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
  };

  private onPointerMove = (e: PointerEvent) => {
    const prev = this.activePointers.get(e.pointerId);
    if (prev) this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (this.activePointers.size === 2 && this.pinchStartDist > 0 && !this.travelActive) {
      const [a, b] = [...this.activePointers.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      if (dist > 0) {
        if (this.mode === 'orbit') {
          this.targetRadius = THREE.MathUtils.clamp(this.targetRadius * (this.pinchStartDist / dist), this.minRadius(), MAX_RADIUS);
        } else {
          this.flySpeed = THREE.MathUtils.clamp(this.flySpeed * (dist / this.pinchStartDist), 1, 60);
        }
        this.pinchStartDist = dist;
        this.dragged = true;
      }
      return;
    }

    if ((e.buttons !== 1 && e.buttons !== 2) || this.travelActive) return;
    const dx = e.clientX - this.pointerDownAt.x;
    const dy = e.clientY - this.pointerDownAt.y;
    if (Math.abs(dx) + Math.abs(dy) > 6) this.dragged = true;
    if (this.dragged) {
      if (e.buttons === 2 || this.panDrag) {
        this.panBy(dx, dy);
      } else {
        this.applyLook(dx, dy);
      }
      this.pointerDownAt = { x: e.clientX, y: e.clientY };
    }
  };

  private onPointerCancel = (e: PointerEvent) => {
    this.activePointers.delete(e.pointerId);
    this.pinchStartDist = 0;
  };

  private onPointerUp = (e: PointerEvent) => {
    this.activePointers.delete(e.pointerId);
    this.pinchStartDist = 0;
    if (!this.dragged && !this.travelActive) {
      const rect = this.renderer.domElement.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointer, this.camera);
      const hits = this.raycaster.intersectObjects([...this.meshById.values()], false);
      if (hits.length > 0) {
        const id = (hits[0].object.userData.planetId as string) ?? 'sun';
        this.callbacks.onPlanetClick?.(id);
      }
    }
  };

  private onWheel = (e: WheelEvent) => {
    e.preventDefault();
    if (this.travelActive) return;
    if (this.mode === 'orbit') {
      this.targetRadius = THREE.MathUtils.clamp(this.targetRadius * (1 + Math.sign(e.deltaY) * 0.12), this.minRadius(), MAX_RADIUS);
    } else {
      this.flySpeed = THREE.MathUtils.clamp(this.flySpeed * (1 - Math.sign(e.deltaY) * 0.12), 1, 60);
    }
  };

  private onResize = () => {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    if (w === 0 || h === 0) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  private minRadius(): number {
    if (this.focusId && this.focusId !== 'sun') {
      const p = this.planets.find((pl) => pl.id === this.focusId);
      if (p) return Math.max(1.2, p.visual.radius * 1.7);
    }
    if (this.focusId === 'sun') return 7;
    return 26;
  }

  /** Cinematic flight to a planet; planet fills much of the screen on arrival. */
  travelTo(planetId: string) {
    const mesh = this.meshById.get(planetId);
    if (!mesh) return;
    const dest = new THREE.Vector3();
    mesh.getWorldPosition(dest);
    const isSun = planetId === 'sun';
    const p = this.planets.find((pl) => pl.id === planetId);
    const closeDist = isSun ? 11 : Math.max(2.4, (p?.visual.radius ?? 1) * 3.1);
    const dir = new THREE.Vector3(0.55, 0.28, 0.79).normalize();
    this.travelDestPos.copy(dest).addScaledVector(dir, closeDist);
    this.travelDestId = planetId;
    this.travelFromPos.copy(this.camera.position);
    this.travelFromLook.copy(this.target);
    this.travelTime = 0;
    this.travelActive = true;
    this.focusId = planetId;
    this.mode = 'orbit';
    this.targetRadius = closeDist;
    if (this.onArrivalTravel) this.onArrivalTravel(planetId);
  }

  private onArrivalTravel?: (id: string) => void;
  setOnArrival(fn: (id: string) => void) {
    this.onArrivalTravel = fn;
  }

  /** Legacy/focus API used by selection sync — triggers cinematic travel. */
  focusOn(planetId: string | null) {
    if (planetId === null) {
      this.returnToSpace();
      return;
    }
    this.travelTo(planetId);
  }

  /** Smooth cinematic return to the wide overview. */
  returnToSpace() {
    this.focusId = null;
    this.travelDestId = null;
    this.travelFromPos.copy(this.camera.position);
    this.travelFromLook.copy(this.target);
    this.travelDestPos.set(0, 0, 0);
    this.travelTime = 0;
    this.travelDuration = 2.2;
    this.travelActive = true;
    this.mode = 'orbit';
    this.targetRadius = OVERVIEW_RADIUS;
    this.travelDuration = 2.6;
  }

  setMode(mode: CameraMode) {
    if (mode === this.mode) return;
    if (mode === 'firstperson') {
      // enter first-person from current camera pose
      const dir = new THREE.Vector3();
      this.camera.getWorldDirection(dir);
      this.flyLook.set(
        Math.asin(THREE.MathUtils.clamp(dir.y, -1, 1)),
        Math.atan2(-dir.x, -dir.z),
        0,
        'YXZ'
      );
      this.flyVelocity.set(0, 0, 0);
    } else {
      // return to orbit mode framing the current focus
      if (this.focusId) {
        this.travelTo(this.focusId);
      } else {
        this.returnToSpace();
      }
    }
    this.mode = mode;
  }

  zoomBy(factor: number) {
    if (this.mode === 'orbit') {
      this.targetRadius = THREE.MathUtils.clamp(this.targetRadius * factor, this.minRadius(), MAX_RADIUS);
    } else {
      this.flySpeed = THREE.MathUtils.clamp(this.flySpeed / factor, 1, 60);
    }
  }

  resetView() {
    this.panOffset.set(0, 0, 0);
    this.baseTarget.set(0, 0, 0);
    this.returnToSpace();
  }

  private updateFirstPerson(dt: number) {
    const forward = new THREE.Vector3(0, 0, -1).applyEuler(this.flyLook);
    const right = new THREE.Vector3(1, 0, 0).applyEuler(this.flyLook);
    const up = new THREE.Vector3(0, 1, 0);
    const accel = new THREE.Vector3();
    if (this.keys.has('KeyW')) accel.add(forward);
    if (this.keys.has('KeyS')) accel.sub(forward);
    if (this.keys.has('KeyA')) accel.sub(right);
    if (this.keys.has('KeyD')) accel.add(right);
    if (this.keys.has('KeyE') || this.keys.has('Space')) accel.add(up);
    if (this.keys.has('KeyQ') || this.keys.has('ShiftLeft')) accel.sub(up);
    // arrow keys look around (not move)
    const lookStep = 12;
    if (this.keys.has('ArrowLeft')) this.applyLook(-lookStep, 0);
    if (this.keys.has('ArrowRight')) this.applyLook(lookStep, 0);
    if (this.keys.has('ArrowUp')) this.applyLook(0, -lookStep);
    if (this.keys.has('ArrowDown')) this.applyLook(0, lookStep);
    // mobile joystick + vertical buttons
    accel.addScaledVector(forward, this.flyInput.z);
    accel.addScaledVector(right, this.flyInput.x);
    accel.addScaledVector(up, this.flyVert);
    if (accel.lengthSq() > 0) accel.normalize().multiplyScalar(this.flySpeed * 3.2);
    this.flyVelocity.addScaledVector(accel, dt);
    this.flyVelocity.multiplyScalar(Math.pow(0.12, dt)); // inertial damping
    if (this.flyVelocity.length() > this.flySpeed * 1.6) this.flyVelocity.setLength(this.flySpeed * 1.6);
    this.camera.position.addScaledVector(this.flyVelocity, dt);
    this.camera.quaternion.setFromEuler(this.flyLook);
  }

  private animate = () => {
    if (this.disposed) return;
    this.frameId = requestAnimationFrame(this.animate);
    const dt = Math.min(this.clock.getDelta(), 0.1);

    if (!this.paused) {
      for (const planet of this.planets) {
        const cur = this.orbitAngles.get(planet.id)!;
        const next = cur + ((dt * this.speed) / planet.visual.orbitPeriodDays) * Math.PI * 2;
        this.orbitAngles.set(planet.id, next % (Math.PI * 2));
        const group = this.groupById.get(planet.id)!;
        group.position.set(Math.cos(next) * planet.visual.orbitRadius, 0, Math.sin(next) * planet.visual.orbitRadius);
        const mesh = this.meshById.get(planet.id)!;
        mesh.rotation.y += ((dt * this.speed * 24) / planet.visual.rotationPeriodHours) * Math.PI * 2 * 0.05;
        const clouds = this.cloudsById.get(planet.id);
        if (clouds) clouds.rotation.y += dt * 0.02;
      }
    }

    if (this.mode === 'firstperson' && !this.travelActive) {
      this.updateFirstPerson(dt);
    } else if (this.travelActive) {
      // cinematic eased flight
      this.travelTime += dt;
      const t = Math.min(this.travelTime / this.travelDuration, 1);
      const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; // easeInOutQuad
      // retarget moving planet during flight
      if (this.travelDestId && this.travelDestId !== 'sun') {
        const mesh = this.meshById.get(this.travelDestId);
        if (mesh) {
          const wp = new THREE.Vector3();
          mesh.getWorldPosition(wp);
          const isSun = this.travelDestId === 'sun';
          const p = this.planets.find((pl) => pl.id === this.travelDestId);
          const closeDist = isSun ? 11 : Math.max(2.4, (p?.visual.radius ?? 1) * 3.1);
          const dir = new THREE.Vector3(0.55, 0.28, 0.79).normalize();
          this.travelDestPos.copy(wp).addScaledVector(dir, closeDist);
        }
      }
      this.camera.position.lerpVectors(this.travelFromPos, this.travelDestPos, ease);
      const lookAt = new THREE.Vector3();
      if (this.travelDestId && this.travelDestId !== 'sun') {
        const mesh = this.meshById.get(this.travelDestId);
        if (mesh) mesh.getWorldPosition(lookAt);
      }
      // blend the look target from old view center to the destination
      lookAt.lerpVectors(this.travelFromLook, lookAt.lengthSq() > 0 ? lookAt : this.travelDestPos, Math.min(1, ease * 1.15));
      this.target.copy(lookAt);
      this.camera.lookAt(this.target);
      if (t >= 1) {
        this.travelActive = false;
        this.travelDuration = 2.6;
        this.baseTarget.copy(this.target);
        this.panOffset.set(0, 0, 0);
        this.spherical.radius = this.camera.position.distanceTo(this.target);
        this.spherical.theta = Math.atan2(
          this.camera.position.z - this.target.z,
          this.camera.position.x - this.target.x
        );
        this.spherical.phi = Math.acos(
          THREE.MathUtils.clamp(
            (this.camera.position.y - this.target.y) / Math.max(0.001, this.camera.position.distanceTo(this.target)),
            -1, 1
          )
        );
        if (this.travelDestId) this.onArrivalTravel?.(this.travelDestId);
      }
    } else {
      // orbit mode
      if (this.focusId && this.focusId !== 'sun') {
        const mesh = this.meshById.get(this.focusId);
        if (mesh) {
          const wp = new THREE.Vector3();
          mesh.getWorldPosition(wp);
          this.baseTarget.lerp(wp, 0.12);
        }
      } else if (!this.focusId) {
        this.baseTarget.lerp(new THREE.Vector3(0, 0, 0), 0.08);
      }
      this.target.copy(this.baseTarget).add(this.panOffset);
      if (this.autoRotate && !this.dragged && !this.focusId) this.velTheta += 0.00035;
      this.spherical.theta += this.velTheta;
      this.spherical.phi = THREE.MathUtils.clamp(this.spherical.phi + this.velPhi, 0.15, Math.PI - 0.15);
      this.velTheta *= 0.9;
      this.velPhi *= 0.85;
      this.spherical.radius += (this.targetRadius - this.spherical.radius) * 0.07;
      this.spherical.radius = THREE.MathUtils.clamp(this.spherical.radius, this.minRadius(), MAX_RADIUS);
      this.camera.position.set(
        this.target.x + this.spherical.radius * Math.sin(this.spherical.phi) * Math.cos(this.spherical.theta),
        this.target.y + this.spherical.radius * Math.cos(this.spherical.phi),
        this.target.z + this.spherical.radius * Math.sin(this.spherical.phi) * Math.sin(this.spherical.theta)
      );
      this.camera.lookAt(this.target);
    }

    // label visibility: fade labels when very close (planet fills the screen)
    for (const [id, label] of this.labelById) {
      const mesh = this.meshById.get(id)!;
      const wp = new THREE.Vector3();
      mesh.getWorldPosition(wp);
      const dist = this.camera.position.distanceTo(wp);
      const p = this.planets.find((pl) => pl.id === id);
      const near = p ? p.visual.radius * 6 : 12;
      const mat = label.material;
      mat.opacity = THREE.MathUtils.clamp((dist - near * 0.6) / (near * 0.6), 0, 1) * 0.95;
    }

    this.renderer.render(this.scene, this.camera);
  };

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('pointercancel', this.onPointerCancel);
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    this.renderer.domElement.remove();
    this.renderer.dispose();
  }
}

function makeGlowTexture(color: string): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, color);
  g.addColorStop(0.25, color + 'cc');
  g.addColorStop(0.6, color + '33');
  g.addColorStop(1, 'transparent');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

function makeTextSprite(text: string): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  ctx.font = '600 34px Outfit, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0,0,0,0.9)';
  ctx.shadowBlur = 8;
  ctx.fillStyle = '#e8faff';
  ctx.fillText(text.toUpperCase(), 128, 34);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false })
  );
  sprite.scale.set(3.4, 0.85, 1);
  return sprite;
}
