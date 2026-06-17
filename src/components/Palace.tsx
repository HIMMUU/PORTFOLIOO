import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createSandstoneTexture, createStoneBumpTexture } from '@/utils/textureGenerator';

// Custom shader for the swirling portal energy, masked mathematically by a scalloped curve
const PortalEnergyShader = {
  uniforms: {
    uTime: { value: 0 },
    uColorCore: { value: new THREE.Color('#ffffff') },
    uColorInner: { value: new THREE.Color('#00eaff') }, // Cyan
    uColorOuter: { value: new THREE.Color('#10223b') }, // Royal Deep Blue-Teal
  },
  vertexShader: `
    varying vec2 vUv;
    varying vec3 vPosition;
    void main() {
      vUv = uv;
      vPosition = position;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform float uTime;
    uniform vec3 uColorCore;
    uniform vec3 uColorInner;
    uniform vec3 uColorOuter;
    varying vec2 vUv;
    varying vec3 vPosition;

    vec2 rotate(vec2 uv, float angle) {
      float s = sin(angle);
      float c = cos(angle);
      return vec2(uv.x * c - uv.y * s, uv.x * s + uv.y * c);
    }

    void main() {
      vec2 pos = vPosition.xy;
      float r = length(pos);
      float theta = atan(pos.y, pos.x);

      // Scalloped floral boundary: 10 lobes
      float innerR = 3.65;
      float outerR = 4.55;
      float lobes = 5.0; 
      float portalLimit = innerR + (outerR - innerR) * pow(abs(sin(lobes * theta)), 2.5);

      if (r > portalLimit) {
        discard;
      }

      // Swirling portal vortex simulation
      float swirlAngle = theta + r * 1.8 - uTime * 2.5;
      float wave1 = sin(swirlAngle * 7.0) * 0.5 + 0.5;
      float wave2 = cos(r * 9.0 - uTime * 4.0) * 0.5 + 0.5;
      float energyFactor = mix(wave1, wave2, 0.45);

      // Celestial golden dust overlay
      vec2 rotatedPos = rotate(pos, uTime * 0.55);
      float dust = sin(rotatedPos.x * 8.0 + uTime) * cos(rotatedPos.y * 8.0 - uTime) * 0.5 + 0.5;

      float coreIntensity = smoothstep(3.0, 0.0, r);
      float borderFade = smoothstep(portalLimit, portalLimit - 0.25, r);

      // Base vortex coloring
      vec3 finalColor = mix(uColorOuter, uColorInner, energyFactor);
      
      // Mix golden energy streaks with the cyan vortex
      vec3 goldEnergy = vec3(0.95, 0.75, 0.3); // Sandstone gold
      finalColor = mix(finalColor, goldEnergy, dust * 0.25 * (1.0 - coreIntensity));

      // Overlap white hot core glow
      finalColor = mix(finalColor, uColorCore, coreIntensity * 0.85);
      
      // Edge highlights
      finalColor += vec3(0.35, 0.75, 1.0) * dust * 0.3 * (1.0 - (r / portalLimit));

      gl_FragColor = vec4(finalColor * 1.5, borderFade * (0.85 + 0.15 * energyFactor));
    }
  `
};

// Component for a glowing ancient Persian rune symbol
const GlowingRune: React.FC<{ position: [number, number, number]; rotation: [number, number, number]; scale?: number }> = ({ position, rotation, scale = 1 }) => {
  const groupRef = useRef<THREE.Group>(null);

  // Pulse the rune's glow organically in the chamber wind
  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    if (groupRef.current) {
      const pulse = 0.75 + Math.sin(time * 2.0 + position[0] * 3.0) * 0.25;
      // Animate material opacities by adjusting scale/glow multiplier
      const meshArr = groupRef.current.children as THREE.Mesh[];
      meshArr.forEach((mesh) => {
        if (mesh.material && 'opacity' in mesh.material) {
          (mesh.material as any).opacity = pulse;
        }
      });
    }
  });

  // Unique procedural shapes for runic lettering using combined thin boxes
  return (
    <group ref={groupRef} position={position} rotation={rotation} scale={[scale * 0.45, scale * 0.45, scale * 0.45]}>
      {/* Vertical stem */}
      <mesh>
        <boxGeometry args={[0.07, 0.8, 0.04]} />
        <meshBasicMaterial color="#00ffff" transparent opacity={0.8} toneMapped={false} />
      </mesh>
      {/* Diagonal branch 1 */}
      <mesh position={[0.12, 0.15, 0.01]} rotation={[0, 0, -0.65]}>
        <boxGeometry args={[0.06, 0.4, 0.04]} />
        <meshBasicMaterial color="#00ffff" transparent opacity={0.8} toneMapped={false} />
      </mesh>
      {/* Diagonal branch 2 */}
      <mesh position={[-0.12, -0.15, 0.01]} rotation={[0, 0, -0.65]}>
        <boxGeometry args={[0.06, 0.4, 0.04]} />
        <meshBasicMaterial color="#00ffff" transparent opacity={0.8} toneMapped={false} />
      </mesh>
    </group>
  );
};

export const Palace: React.FC = () => {
  const energyShaderRef = useRef<THREE.ShaderMaterial>(null);

  // Generate textures once and share them
  const [diffuseTex, bumpTex] = useMemo(() => {
    const d = createSandstoneTexture();
    const b = createStoneBumpTexture();
    return [d, b];
  }, []);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    if (energyShaderRef.current) {
      energyShaderRef.current.uniforms.uTime.value = time;
    }
  });

  // Calculate coordinates for the 10 runic inscription points along the frame
  const runeCoords = useMemo(() => {
    const runes = [];
    const count = 10;
    const radius = 4.45;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + 0.3; // offset slightly
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      // Rotation to align rune flush with the radial frame surface
      const rotZ = angle + Math.PI / 2;
      runes.push({ x, y, rotZ });
    }
    return runes;
  }, []);

  // Sandstone stone material properties
  const stoneColor = '#a89076';
  const stoneRubbleColor = '#8c765c';
  const portalRimColor = '#b59d82';

  // 1. Procedural Extrusion of the Scalloped Lotus Archway Frame
  const frameGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    // Outer frame box
    shape.moveTo(-8.5, -8.5);
    shape.lineTo(8.5, -8.5);
    shape.lineTo(8.5, 8.5);
    shape.lineTo(-8.5, 8.5);
    shape.lineTo(-8.5, -8.5);

    // Inner scalloped hole (10 lobes, drawn counter-clockwise)
    const holePath = new THREE.Path();
    const lobes = 5.0; 
    const innerR = 3.65;
    const outerR = 4.55;
    const pointsCount = 180;
    
    for (let i = pointsCount; i >= 0; i--) {
      const theta = (i / pointsCount) * Math.PI * 2;
      const r = innerR + (outerR - innerR) * Math.pow(Math.abs(Math.sin(lobes * theta)), 2.5);
      const x = Math.cos(theta) * r;
      const y = Math.sin(theta) * r;
      if (i === pointsCount) {
        holePath.moveTo(x, y);
      } else {
        holePath.lineTo(x, y);
      }
    }
    shape.holes.push(holePath);

    const extrudeSettings = {
      steps: 1,
      depth: 1.6,
      bevelEnabled: true,
      bevelThickness: 0.18,
      bevelSize: 0.12,
      bevelOffset: 0,
      bevelSegments: 4
    };

    return new THREE.ExtrudeGeometry(shape, extrudeSettings);
  }, []);

  // 2. Procedural Extrusion of the Scalloped Rim Border (for 3D detail depth)
  const rimGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    const lobes = 5.0;
    const innerR = 3.65;
    const outerR = 4.55;
    const pointsCount = 180;

    for (let i = 0; i <= pointsCount; i++) {
      const theta = (i / pointsCount) * Math.PI * 2;
      const r = innerR + (outerR - innerR) * Math.pow(Math.abs(Math.sin(lobes * theta)), 2.5) + 0.15;
      const x = Math.cos(theta) * r;
      const y = Math.sin(theta) * r;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }

    const holePath = new THREE.Path();
    for (let i = pointsCount; i >= 0; i--) {
      const theta = (i / pointsCount) * Math.PI * 2;
      const r = innerR + (outerR - innerR) * Math.pow(Math.abs(Math.sin(lobes * theta)), 2.5) - 0.1;
      const x = Math.cos(theta) * r;
      const y = Math.sin(theta) * r;
      if (i === pointsCount) holePath.moveTo(x, y);
      else holePath.lineTo(x, y);
    }
    shape.holes.push(holePath);

    const extrudeSettings = {
      steps: 1,
      depth: 0.45,
      bevelEnabled: true,
      bevelThickness: 0.12,
      bevelSize: 0.06,
      bevelSegments: 3
    };

    return new THREE.ExtrudeGeometry(shape, extrudeSettings);
  }, []);

  return (
    <group>
      {/* ================================================================= */}
      {/* 1. BACKGROUND SCALLOPED PORTAL TEMPLE WALL                         */}
      {/* ================================================================= */}
      <group position={[0, 1.2, -12]}>
        {/* Main Stone Portal Frame with procedural sandstone mapping */}
        <mesh geometry={frameGeometry} castShadow receiveShadow>
          <meshStandardMaterial 
            color={stoneColor} 
            map={diffuseTex}
            bumpMap={bumpTex}
            bumpScale={0.16}
            roughness={0.9} 
            metalness={0.06} 
          />
        </mesh>

        {/* Highlighted Portal Rim */}
        <mesh geometry={rimGeometry} position={[0, 0, 1.6]} castShadow>
          <meshStandardMaterial 
            color={portalRimColor} 
            map={diffuseTex}
            bumpMap={bumpTex}
            bumpScale={0.12}
            roughness={0.8} 
            metalness={0.1} 
          />
        </mesh>

        {/* Swirling Golden-Cyan Portal Energy Disk */}
        <mesh position={[0, 0, 0.48]}>
          <planeGeometry args={[11, 11, 1, 1]} />
          <shaderMaterial
            ref={energyShaderRef}
            vertexShader={PortalEnergyShader.vertexShader}
            fragmentShader={PortalEnergyShader.fragmentShader}
            uniforms={PortalEnergyShader.uniforms}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Glowing Persian Inscriptions / Runes on the portal frame surface */}
        {runeCoords.map((rune, idx) => (
          <GlowingRune 
            key={idx}
            position={[rune.x, rune.y, 2.1]} 
            rotation={[0, 0, rune.rotZ]} 
          />
        ))}

        {/* Backing panel inside portal */}
        <mesh position={[0, 0, -0.2]}>
          <planeGeometry args={[13, 13]} />
          <meshBasicMaterial color="#020406" />
        </mesh>
      </group>

      {/* ================================================================= */}
      {/* 2. CHAMBER FLANKING WALLS & PILLARS                                */}
      {/* ================================================================= */}
      {/* Left Wall Panel */}
      <mesh position={[-9.8, 2, -11.5]} rotation={[0, 0.35, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.5, 10, 2.5]} />
        <meshStandardMaterial 
          color={stoneColor} 
          map={diffuseTex}
          bumpMap={bumpTex}
          bumpScale={0.18}
          roughness={0.9} 
        />
      </mesh>
      
      {/* Right Wall Panel */}
      <mesh position={[9.8, 2, -11.5]} rotation={[0, -0.35, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.5, 10, 2.5]} />
        <meshStandardMaterial 
          color={stoneColor} 
          map={diffuseTex}
          bumpMap={bumpTex}
          bumpScale={0.18}
          roughness={0.9} 
        />
      </mesh>

      {/* Left Chamber Column */}
      <group position={[-5.8, 1, -8.5]}>
        <mesh position={[0, 0, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.55, 0.65, 8.2, 14]} />
          <meshStandardMaterial 
            color={stoneColor} 
            map={diffuseTex}
            bumpMap={bumpTex}
            bumpScale={0.14}
            roughness={0.88} 
          />
        </mesh>
        <mesh position={[0, 4.1, 0]} castShadow>
          <boxGeometry args={[1.5, 0.6, 1.5]} />
          <meshStandardMaterial color={portalRimColor} map={diffuseTex} roughness={0.8} />
        </mesh>
        <mesh position={[0, -4.1, 0]} castShadow>
          <boxGeometry args={[1.5, 0.6, 1.5]} />
          <meshStandardMaterial color={portalRimColor} map={diffuseTex} roughness={0.8} />
        </mesh>
      </group>

      {/* Right Chamber Column */}
      <group position={[5.8, 1, -8.5]}>
        <mesh position={[0, 0, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.55, 0.65, 8.2, 14]} />
          <meshStandardMaterial 
            color={stoneColor} 
            map={diffuseTex}
            bumpMap={bumpTex}
            bumpScale={0.14}
            roughness={0.88} 
          />
        </mesh>
        <mesh position={[0, 4.1, 0]} castShadow>
          <boxGeometry args={[1.5, 0.6, 1.5]} />
          <meshStandardMaterial color={portalRimColor} map={diffuseTex} roughness={0.8} />
        </mesh>
        <mesh position={[0, -4.1, 0]} castShadow>
          <boxGeometry args={[1.5, 0.6, 1.5]} />
          <meshStandardMaterial color={portalRimColor} map={diffuseTex} roughness={0.8} />
        </mesh>
      </group>

      {/* ================================================================= */}
      {/* 3. CHAMBER GROUND & RUIN DEBRIS (WALKWAY)                          */}
      {/* ================================================================= */}
      {/* Slabs Floor */}
      <mesh position={[0, -3.1, 0]} receiveShadow>
        <boxGeometry args={[16, 0.4, 26]} />
        <meshStandardMaterial 
          color={stoneColor} 
          map={diffuseTex}
          bumpMap={bumpTex}
          bumpScale={0.2}
          roughness={0.95} 
        />
      </mesh>

      {/* Ruined Slabs/Walkway Blocks (foreground debris) */}
      <group position={[0, -3.0, 4.0]}>
        {/* Center Slab under character */}
        <mesh position={[0, 0.1, 0.5]} castShadow receiveShadow>
          <boxGeometry args={[3.3, 0.35, 4.6]} />
          <meshStandardMaterial 
            color={stoneColor} 
            map={diffuseTex}
            bumpMap={bumpTex}
            bumpScale={0.15}
            roughness={0.9} 
          />
        </mesh>
        
        {/* Left broken block */}
        <mesh position={[-2.4, 0.25, 1]} rotation={[0.08, 0.15, -0.1]} castShadow receiveShadow>
          <boxGeometry args={[1.8, 0.6, 2.1]} />
          <meshStandardMaterial 
            color={stoneRubbleColor} 
            map={diffuseTex}
            bumpMap={bumpTex}
            bumpScale={0.18}
            roughness={0.95} 
          />
        </mesh>

        {/* Right broken block */}
        <mesh position={[2.5, 0.2, 0.5]} rotation={[-0.04, -0.25, 0.12]} castShadow receiveShadow>
          <boxGeometry args={[1.6, 0.65, 2.6]} />
          <meshStandardMaterial 
            color={stoneRubbleColor} 
            map={diffuseTex}
            bumpMap={bumpTex}
            bumpScale={0.18}
            roughness={0.95} 
          />
        </mesh>

        {/* Scattered Rubble Slabs */}
        <mesh position={[-4.6, 0.4, -2]} rotation={[0.3, 0.4, 0.7]} castShadow>
          <boxGeometry args={[1.3, 0.85, 1.5]} />
          <meshStandardMaterial color={stoneRubbleColor} map={diffuseTex} bumpMap={bumpTex} roughness={0.95} />
        </mesh>
        <mesh position={[4.4, 0.35, -3]} rotation={[-0.45, 0.2, -0.25]} castShadow>
          <boxGeometry args={[1.6, 0.75, 1.2]} />
          <meshStandardMaterial color={stoneRubbleColor} map={diffuseTex} bumpMap={bumpTex} roughness={0.95} />
        </mesh>
      </group>
    </group>
  );
};
