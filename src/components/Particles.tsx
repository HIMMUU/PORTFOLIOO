import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const SandParticleShader = {
  uniforms: {
    uTime: { value: 0 },
    uSize: { value: 1.5 },
    uColor: { value: new THREE.Color('#e5c158') }, // desert gold
  },
  vertexShader: `
    uniform float uTime;
    uniform float uSize;
    attribute float aRandoms;
    attribute float aSpeed;
    attribute vec3 aDirection;
    varying float vAlpha;

    void main() {
      vec3 pos = position;

      // Animate position on GPU
      // Wind blowing: X pushes right, Y drifts upward, Z sways in a wave
      float timeOffset = uTime * aSpeed;
      pos.x += timeOffset * 3.5 + sin(pos.y * 0.2 + timeOffset) * 2.0;
      pos.y += timeOffset * 1.2 + cos(pos.x * 0.1 + timeOffset) * 1.5;
      pos.z += sin(pos.y * 0.3 + timeOffset) * 2.0;

      // Modulo wrap around a custom bounding area:
      // X width: 60 (-30 to 30), Y height: 25 (-10 to 15), Z depth: 40 (-30 to 10)
      pos.x = mod(pos.x + 30.0, 60.0) - 30.0;
      pos.y = mod(pos.y + 10.0, 25.0) - 10.0;
      pos.z = mod(pos.z + 30.0, 40.0) - 30.0;

      vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
      gl_Position = projectionMatrix * mvPosition;

      // Size attenuation (gets smaller as it moves further from camera)
      gl_PointSize = uSize * aRandoms * (350.0 / -mvPosition.z);

      // Fade out particles that are far away or very close to edge of view
      float edgeFadeX = smoothstep(30.0, 20.0, abs(pos.x));
      float edgeFadeY = smoothstep(15.0, 5.0, abs(pos.y));
      vAlpha = edgeFadeX * edgeFadeY * (0.3 + aRandoms * 0.7);
    }
  `,
  fragmentShader: `
    uniform vec3 uColor;
    varying float vAlpha;

    void main() {
      // Circular particle shape
      float dist = length(gl_PointCoord - vec2(0.5));
      if (dist > 0.5) discard;

      // Soft feather edge glow
      float intensity = 1.0 - (dist * 2.0);
      
      // Warm glow color mix
      vec3 coreColor = mix(vec3(1.0, 0.95, 0.8), uColor, dist);
      
      gl_FragColor = vec4(coreColor, intensity * vAlpha * 0.85);
    }
  `
};

interface ParticlesProps {
  count?: number;
}

export const Particles: React.FC<ParticlesProps> = ({ count = 450 }) => {
  const pointsRef = useRef<THREE.Points>(null);
  const shaderMatRef = useRef<THREE.ShaderMaterial>(null);

  // Generate buffer arrays for performance
  const [positions, randoms, speeds] = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const randoms = new Float32Array(count);
    const speeds = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      // Spread particles around the bridge and palace vista
      positions[i * 3 + 0] = (Math.random() - 0.5) * 60; // X
      positions[i * 3 + 1] = (Math.random() - 0.5) * 25 + 5; // Y (tilted upwards)
      positions[i * 3 + 2] = (Math.random() - 0.5) * 40 - 10; // Z

      randoms[i] = Math.random();
      speeds[i] = 0.2 + Math.random() * 0.8;
    }

    return [positions, randoms, speeds];
  }, [count]);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    if (shaderMatRef.current) {
      shaderMatRef.current.uniforms.uTime.value = time;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
        <bufferAttribute
          attach="attributes-aRandoms"
          args={[randoms, 1]}
        />
        <bufferAttribute
          attach="attributes-aSpeed"
          args={[speeds, 1]}
        />
      </bufferGeometry>
      <shaderMaterial
        ref={shaderMatRef}
        vertexShader={SandParticleShader.vertexShader}
        fragmentShader={SandParticleShader.fragmentShader}
        uniforms={SandParticleShader.uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};
