import React, { useEffect, useRef } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import { Palace } from './Palace';
import { Character } from './Character';
import { Particles } from './Particles';
import { GodRays } from './GodRays';
import gsap from 'gsap';

export const Scene: React.FC = () => {
  const { camera } = useThree();

  // Camera rig settings for the low-angle temple look (behind character, looking at portal)
  const rig = useRef({
    posZ: 9.8,          // Starts further back in the chamber
    posY: -1.7,         // Starts slightly elevated behind character shoulders
    lookY: -0.9,        // Aim target height (portal energy core center)
    swayIntensity: 1.0
  });

  useEffect(() => {
    // 1. Initial camera positioning
    camera.position.set(0, rig.current.posY, rig.current.posZ);
    camera.lookAt(0, rig.current.lookY, -12);

    // 2. Slow cinematic dolly-in camera crawl
    gsap.to(rig.current, {
      posZ: 7.7,        // Crawls closer to character's back
      posY: -2.3,       // Lowers to a dramatic waist-level heroic look-up perspective
      lookY: -0.6,      // Tilts slightly upwards to make the portal look gargantuan
      duration: 8.0,
      ease: 'power1.out',
      delay: 0.5,
    });
  }, [camera]);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();

    // 3. Cinematic handheld breathing camera sway (sine waves)
    const swayX = Math.sin(time * 0.38) * 0.045 * rig.current.swayIntensity;
    const swayY = Math.cos(time * 0.5) * 0.02 * rig.current.swayIntensity;
    const swayZ = Math.sin(time * 0.22) * 0.015 * rig.current.swayIntensity;

    camera.position.x = swayX;
    camera.position.y = rig.current.posY + swayY;
    camera.position.z = rig.current.posZ + swayZ;

    // Direct the camera focus towards the center of the scalloped portal
    camera.lookAt(swayX * 0.4, rig.current.lookY, -12);
  });

  return (
    <>
      {/* Dark charcoal chamber fog to blend the stone temple walls */}
      <fogExp2 attach="fog" args={["#05080c", 0.024]} />

      {/* Dark slate ambient fill representing stone room shadows */}
      <ambientLight intensity={0.18} color="#0c121c" />

      {/* Hemisphere light representing glow bouncing between the stone floor and dark ceiling */}
      <hemisphereLight 
        intensity={0.3} 
        color="#223a54" // Slate-blue ceiling bounce
        groundColor="#0a0808" // Deep dark floor shadow
      />

      {/* ================================================================= */}
      {/* MAGICAL PORTAL LIGHTING                                           */}
      {/* ================================================================= */}
      {/* Strong cyan PointLight positioned directly inside the portal gate. */}
      {/* This casts dynamic cyan rim highlights on the character's shoulders and back */}
      <pointLight 
        position={[0, 1.2, -11.5]} 
        intensity={7.5} 
        distance={22} 
        color="#00f0ff" // Glowing cyan
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0004}
      />

      {/* Soft warm golden sun ray leaking from high cracks in the temple ceiling */}
      <directionalLight
        position={[12, 18, -10]}
        intensity={1.2}
        color="#e5b858" // Sandstone gold bounce
        castShadow
        shadow-mapSize-width={512}
        shadow-mapSize-height={512}
        shadow-bias={-0.001}
      />

      {/* 3D Scene Components */}
      <GodRays />
      <Palace />
      <Character />
      
      {/* Floating golden/teal magic sand particles */}
      <Particles count={380} />

      {/* ================================================================= */}
      {/* POST-PROCESSING STACK (AAA Cinematic bloom & vignette)           */}
      {/* ================================================================= */}
      <EffectComposer>
        <Bloom 
          intensity={1.6} 
          luminanceThreshold={0.9} 
          luminanceSmoothing={0.1}
          mipmapBlur
        />
        <Vignette 
          offset={0.25} 
          darkness={0.7} 
          eskil={false}
        />
      </EffectComposer>
    </>
  );
};
