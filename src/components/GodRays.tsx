import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// Shader for volumetric god ray shafts
const GodRayShader = {
  uniforms: {
    uTime: { value: 0 },
    uColor: { value: new THREE.Color('#00f0ff') }, // Default cyan
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform float uTime;
    uniform vec3 uColor;
    varying vec2 vUv;
    void main() {
      // Linear length fade (strongest near origin, fades out along beam length)
      float lengthFade = (1.0 - vUv.y);
      
      // Edge radial falloff
      float edgeFade = sin(vUv.x * 3.14159);
      
      // Shimmering dust simulation
      float shimmer = sin(vUv.y * 10.0 - uTime * 1.8) * cos(vUv.x * 6.0 + uTime * 1.2) * 0.12 + 0.88;
      
      float alpha = lengthFade * edgeFade * shimmer * 0.22;
      
      // Core glow
      vec3 finalColor = mix(uColor, vec3(1.0, 1.0, 1.0), lengthFade * 0.3);
      
      gl_FragColor = vec4(finalColor, alpha);
    }
  `
};

// Shader for dark temple chamber backdrop gradient (fades to dark shadow)
const TempleBackdropShader = {
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    varying vec2 vUv;
    void main() {
      // Dark Slate to deep charcoal
      vec3 bottomColor = vec3(0.04, 0.08, 0.14); // Very soft dark blue-slate bounce
      vec3 topColor = vec3(0.01, 0.01, 0.015);  // Deep pitch black
      
      vec3 color = mix(bottomColor, topColor, smoothstep(0.0, 0.8, vUv.y));
      gl_FragColor = vec4(color, 1.0);
    }
  `
};

export const GodRays: React.FC = () => {
  const rayMatRef1 = useRef<THREE.ShaderMaterial>(null);
  const rayMatRef2 = useRef<THREE.ShaderMaterial>(null);
  const rayMatRef3 = useRef<THREE.ShaderMaterial>(null);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    if (rayMatRef1.current) rayMatRef1.current.uniforms.uTime.value = time;
    if (rayMatRef2.current) rayMatRef2.current.uniforms.uTime.value = time + 1.5;
    if (rayMatRef3.current) rayMatRef3.current.uniforms.uTime.value = time + 3.0;
  });

  return (
    <group>
      {/* ================================================================= */}
      {/* 1. DARK BACKDROP GRADIENT                                         */}
      {/* ================================================================= */}
      <mesh position={[0, 10, -30]}>
        <planeGeometry args={[100, 60]} />
        <shaderMaterial
          vertexShader={TempleBackdropShader.vertexShader}
          fragmentShader={TempleBackdropShader.fragmentShader}
          depthWrite={false}
        />
      </mesh>

      {/* ================================================================= */}
      {/* 2. VOLUMETRIC CHAMBER LIGHT BEAMS                                  */}
      {/* ================================================================= */}
      {/* Beam 1: Cyan portal blast ray, pointing forward-left towards camera */}
      <mesh 
        position={[-1, -0.5, -6]} 
        rotation={[0.3, 0.2, -0.2]} 
        scale={[1, 1, 1]}
      >
        <planeGeometry args={[3.5, 15, 1, 1]} />
        <shaderMaterial
          ref={rayMatRef1}
          vertexShader={GodRayShader.vertexShader}
          fragmentShader={GodRayShader.fragmentShader}
          uniforms={{
            uTime: { value: 0 },
            uColor: { value: new THREE.Color('#00d8ff') }
          }}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Beam 2: Golden dust shaft filtering from ceiling cracks */}
      <mesh 
        position={[4, 3, -8]} 
        rotation={[-0.4, -0.3, 0.4]} 
      >
        <planeGeometry args={[2.5, 18, 1, 1]} />
        <shaderMaterial
          ref={rayMatRef2}
          vertexShader={GodRayShader.vertexShader}
          fragmentShader={GodRayShader.fragmentShader}
          uniforms={{
            uTime: { value: 0 },
            uColor: { value: new THREE.Color('#dfa85e') } // Sandstone gold ray
          }}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Beam 3: Soft ambient cyan glow ray extending right */}
      <mesh 
        position={[2, -0.8, -7]} 
        rotation={[0.25, -0.1, 0.1]} 
      >
        <planeGeometry args={[4.0, 14, 1, 1]} />
        <shaderMaterial
          ref={rayMatRef3}
          vertexShader={GodRayShader.vertexShader}
          fragmentShader={GodRayShader.fragmentShader}
          uniforms={{
            uTime: { value: 0 },
            uColor: { value: new THREE.Color('#00bfff') }
          }}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
};
