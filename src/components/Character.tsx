import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createStoneBumpTexture } from '@/utils/textureGenerator';

// Shader for the waving red waist sash
const SashWavingShader = {
  uniforms: {
    uTime: { value: 0 },
    uColor: { value: new THREE.Color('#b3151b') }, // Royal Crimson Red
  },
  vertexShader: `
    uniform float uTime;
    varying vec2 vUv;
    void main() {
      vUv = uv;
      vec3 pos = position;
      
      // Hanging waist sash waves freely at bottom (uv.y = 0.0), fixed at hips (uv.y = 1.0)
      float flowFactor = (1.0 - uv.y);
      
      // Multi-wave wind ripples
      float waveZ = sin(uv.y * 6.5 - uTime * 4.5) * 0.12 * flowFactor;
      float waveX = cos(uv.y * 4.2 - uTime * 3.2) * 0.07 * flowFactor;
      
      pos.z += waveZ + (flowFactor * 0.08); // Wind blow back
      pos.x += waveX - (flowFactor * 0.04);
      
      gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    }
  `,
  fragmentShader: `
    uniform vec3 uColor;
    varying vec2 vUv;
    void main() {
      float shadow = mix(0.35, 1.0, vUv.y);
      gl_FragColor = vec4(uColor * shadow, 1.0);
    }
  `
};

export const Character: React.FC = () => {
  const characterRef = useRef<THREE.Group>(null);
  const sashMatRef = useRef<THREE.ShaderMaterial>(null);
  const hairLockGroupRef = useRef<THREE.Group>(null);

  // Load shared bump texture for surface micro-detail
  const bumpTex = useMemo(() => createStoneBumpTexture(), []);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    
    // 1. Hero breathing idle animation
    if (characterRef.current) {
      characterRef.current.position.y = -2.7 + Math.sin(time * 1.5) * 0.007;
      characterRef.current.rotation.y = Math.PI + Math.sin(time * 0.25) * 0.012;
    }
    
    // 2. Animate sash wind cycles
    if (sashMatRef.current) {
      sashMatRef.current.uniforms.uTime.value = time;
    }

    // 3. Hair locks wind sway animation (subtle rotation waves)
    if (hairLockGroupRef.current) {
      const locks = hairLockGroupRef.current.children as THREE.Mesh[];
      locks.forEach((lock, idx) => {
        lock.rotation.z = Math.sin(time * 3.0 + idx * 1.5) * 0.06;
        lock.rotation.x = Math.cos(time * 2.2 + idx * 0.8) * 0.04;
      });
    }
  });

  // Material settings: AAA specularity and roughness
  const skinColor = '#0f0c0b';        // Shadowed skin silhouette
  const leatherColor = '#52341f';     // Dark leather brown scale armor
  const bandageColor = '#ccbdab';     // Tan wrapped bandages
  const ironColor = '#2b2a29';        // High-reflection steel armor plates
  const glowingCyan = '#00f6ff';      // Glowing magical blade

  // Extrude curved scimitar blade geometry
  const scimitarGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.quadraticCurveTo(0.03, 0.25, 0.08, 0.55); // Outer curve
    shape.quadraticCurveTo(0.15, 0.85, 0.25, 1.12); // Hook curve
    shape.lineTo(0.21, 1.14);                       // Pointy tip
    shape.quadraticCurveTo(0.1, 0.88, 0.03, 0.56);  // Inner curve
    shape.quadraticCurveTo(-0.01, 0.25, 0.0, 0);    // Return to base

    const extrudeSettings = {
      steps: 1,
      depth: 0.025,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.01,
      bevelSegments: 2
    };

    return new THREE.ExtrudeGeometry(shape, extrudeSettings);
  }, []);

  return (
    <group ref={characterRef} position={[0, -2.7, 5.8]} scale={[1.16, 1.16, 1.16]}>
      {/* ================================================================= */}
      {/* 1. LOWER BODY & LEGS                                              */}
      {/* ================================================================= */}
      <mesh position={[-0.18, 0.4, 0]} rotation={[0, 0, -0.05]} castShadow>
        <cylinderGeometry args={[0.085, 0.075, 0.8, 8]} />
        <meshStandardMaterial color={skinColor} roughness={0.9} />
      </mesh>
      <mesh position={[0.18, 0.4, 0]} rotation={[0, 0, 0.05]} castShadow>
        <cylinderGeometry args={[0.085, 0.075, 0.8, 8]} />
        <meshStandardMaterial color={skinColor} roughness={0.9} />
      </mesh>

      {/* ================================================================= */}
      {/* 2. SCALE-BUMPED LEATHER TORSO PLATES                              */}
      {/* ================================================================= */}
      <group position={[0, 1.15, 0]}>
        {/* Scale Plate 1 */}
        <mesh position={[0, -0.22, 0]} castShadow>
          <cylinderGeometry args={[0.22, 0.25, 0.12, 10]} />
          <meshStandardMaterial 
            color={leatherColor} 
            bumpMap={bumpTex} 
            bumpScale={0.06}
            roughness={0.78} 
            metalness={0.1} 
          />
        </mesh>

        {/* Scale Plate 2 */}
        <mesh position={[0, -0.1, 0]} castShadow>
          <cylinderGeometry args={[0.23, 0.24, 0.12, 10]} />
          <meshStandardMaterial 
            color={leatherColor} 
            bumpMap={bumpTex} 
            bumpScale={0.06}
            roughness={0.78} 
            metalness={0.1} 
          />
        </mesh>

        {/* Scale Plate 3 */}
        <mesh position={[0, 0.02, 0]} castShadow>
          <cylinderGeometry args={[0.25, 0.23, 0.12, 10]} />
          <meshStandardMaterial 
            color={leatherColor} 
            bumpMap={bumpTex} 
            bumpScale={0.06}
            roughness={0.78} 
            metalness={0.1} 
          />
        </mesh>

        {/* Scale Plate 4 */}
        <mesh position={[0, 0.14, 0]} castShadow>
          <cylinderGeometry args={[0.265, 0.245, 0.12, 10]} />
          <meshStandardMaterial 
            color={leatherColor} 
            bumpMap={bumpTex} 
            bumpScale={0.06}
            roughness={0.78} 
            metalness={0.1} 
          />
        </mesh>

        {/* ================================================================= */}
        {/* 3. METALLIC STEEL SHOULDER GUARDS (PAULDRONS - Specular reflections) */}
        {/* ================================================================= */}
        <mesh position={[-0.26, 0.18, 0]} rotation={[0, 0, 0.38]} castShadow>
          <sphereGeometry args={[0.115, 10, 10, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
          <meshStandardMaterial 
            color={ironColor} 
            bumpMap={bumpTex}
            bumpScale={0.04}
            roughness={0.24} // Shiny steel!
            metalness={0.88} // Intense metallic reflections
          />
        </mesh>
        <mesh position={[0.26, 0.18, 0]} rotation={[0, 0, -0.38]} castShadow>
          <sphereGeometry args={[0.115, 10, 10, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
          <meshStandardMaterial 
            color={ironColor} 
            bumpMap={bumpTex}
            bumpScale={0.04}
            roughness={0.24} 
            metalness={0.88} 
          />
        </mesh>

        {/* Head and hair group */}
        <group position={[0, 0.44, 0]}>
          {/* Face */}
          <mesh castShadow>
            <sphereGeometry args={[0.135, 12, 12]} />
            <meshStandardMaterial color={skinColor} roughness={0.85} />
          </mesh>
          
          {/* Main Shaggy Hair Cap */}
          <mesh position={[0, 0.03, -0.015]} castShadow>
            <sphereGeometry args={[0.15, 12, 12, 0, Math.PI * 2, 0, Math.PI * 0.75]} />
            <meshStandardMaterial color={'#1c120a'} roughness={0.9} />
          </mesh>

          {/* 4. WIND SWAYED HAIR LOCKS */}
          <group ref={hairLockGroupRef} position={[0, -0.04, -0.05]}>
            {/* Left Lock */}
            <mesh position={[-0.07, -0.08, -0.02]} rotation={[0.1, 0.05, -0.15]} castShadow>
              <cylinderGeometry args={[0.015, 0.03, 0.22, 5]} />
              <meshStandardMaterial color={'#1c120a'} roughness={0.9} />
            </mesh>
            {/* Right Lock */}
            <mesh position={[0.07, -0.08, -0.02]} rotation={[0.1, -0.05, 0.15]} castShadow>
              <cylinderGeometry args={[0.015, 0.03, 0.22, 5]} />
              <meshStandardMaterial color={'#1c120a'} roughness={0.9} />
            </mesh>
            {/* Center Main Lock */}
            <mesh position={[0.0, -0.11, -0.05]} rotation={[0.2, 0.0, 0.0]} castShadow>
              <cylinderGeometry args={[0.022, 0.04, 0.28, 5]} />
              <meshStandardMaterial color={'#1c120a'} roughness={0.9} />
            </mesh>
          </group>
        </group>
      </group>

      {/* ================================================================= */}
      {/* 5. BANDAGE WRAPPED FOREARMS                                       */}
      {/* ================================================================= */}
      {/* Left Upper Arm */}
      <mesh position={[-0.31, 1.25, 0]} rotation={[0, 0, 0.2]} castShadow>
        <cylinderGeometry args={[0.065, 0.065, 0.3, 6]} />
        <meshStandardMaterial color={skinColor} roughness={0.9} />
      </mesh>
      {/* Left Forearm wraps */}
      <mesh position={[-0.36, 1.0, 0]} rotation={[0, 0, 0.08]} castShadow>
        <cylinderGeometry args={[0.06, 0.046, 0.34, 8]} />
        <meshStandardMaterial 
          color={bandageColor} 
          bumpMap={bumpTex}
          bumpScale={0.05} // bump mapping texture wraps!
          roughness={0.92} 
        />
      </mesh>

      {/* Right Upper Arm */}
      <mesh position={[0.31, 1.25, 0]} rotation={[0, 0, -0.2]} castShadow>
        <cylinderGeometry args={[0.065, 0.065, 0.3, 6]} />
        <meshStandardMaterial color={skinColor} roughness={0.9} />
      </mesh>
      {/* Right Forearm wraps */}
      <mesh position={[0.36, 1.0, 0]} rotation={[0, 0, -0.08]} castShadow>
        <cylinderGeometry args={[0.06, 0.046, 0.34, 8]} />
        <meshStandardMaterial 
          color={bandageColor} 
          bumpMap={bumpTex}
          bumpScale={0.05}
          roughness={0.92} 
        />
      </mesh>

      {/* ================================================================= */}
      {/* 6. RED WAIST SASH & CLOTH TAILS                                    */}
      {/* ================================================================= */}
      <mesh position={[0, 0.85, 0]} castShadow>
        <cylinderGeometry args={[0.26, 0.24, 0.15, 10]} />
        <meshStandardMaterial color={'#ab1218'} roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.9, 0.02]} castShadow>
        <cylinderGeometry args={[0.262, 0.252, 0.04, 10]} />
        <meshStandardMaterial color={ironColor} roughness={0.3} metalness={0.7} />
      </mesh>
      <mesh position={[-0.04, 0.32, -0.16]}>
        <planeGeometry args={[0.22, 0.95, 8, 12]} />
        <shaderMaterial
          ref={sashMatRef}
          vertexShader={SashWavingShader.vertexShader}
          fragmentShader={SashWavingShader.fragmentShader}
          uniforms={SashWavingShader.uniforms}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* ================================================================= */}
      {/* 7. MAGICAL CURVED SPECULAR SCIMITAR (GLOWING BLUE BLADE)           */}
      {/* ================================================================= */}
      <group position={[-0.06, 1.26, -0.24]} rotation={[0, 0, -0.66]}>
        {/* Steel Hilt Grip */}
        <mesh position={[0, -0.18, 0]} castShadow>
          <cylinderGeometry args={[0.024, 0.024, 0.28, 6]} />
          <meshStandardMaterial color={ironColor} roughness={0.4} metalness={0.7} />
        </mesh>
        
        {/* Crossguard */}
        <mesh position={[0, -0.04, 0]} rotation={[0.3, 0, 0]} castShadow>
          <boxGeometry args={[0.16, 0.035, 0.045]} />
          <meshStandardMaterial color={ironColor} roughness={0.3} metalness={0.8} />
        </mesh>

        <mesh position={[0, -0.32, 0]}>
          <sphereGeometry args={[0.032, 6, 6]} />
          <meshStandardMaterial color={ironColor} roughness={0.4} metalness={0.8} />
        </mesh>

        {/* Glowing Scimitar Blade */}
        <mesh geometry={scimitarGeometry} position={[-0.02, -0.02, 0]} castShadow>
          {/* Intense emissive cyan glowing core */}
          <meshBasicMaterial 
            color={glowingCyan} 
            toneMapped={false}
          />
        </mesh>

        {/* Emissive glow halo mask for enhanced bloom spill */}
        <mesh geometry={scimitarGeometry} position={[-0.02, -0.02, 0.008]} scale={[1.18, 1.03, 1.0]}>
          <meshBasicMaterial 
            color={glowingCyan} 
            transparent 
            opacity={0.32} 
            blending={THREE.AdditiveBlending}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
};
