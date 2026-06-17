'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, VolumeX, Compass, Sparkles } from 'lucide-react';
import { ThreeCanvas } from './ThreeCanvas';
import { windAudio } from '@/utils/WindAudio';

export const HeroSection: React.FC = () => {
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [showAudioModal, setShowAudioModal] = useState(false);
  const [audioStarted, setAudioStarted] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [journeyBegun, setJourneyBegun] = useState(false);

  // 1. Procedural Loading Bar Animation
  useEffect(() => {
    const interval = setInterval(() => {
      setLoadingProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setIsLoaded(true);
            setShowAudioModal(true); // Prompt for audio access once loaded
          }, 600);
          return 100;
        }
        // Increment faster initially, slower towards the end to feel organic
        const step = prev < 50 ? 8 : prev < 85 ? 4 : 2;
        return prev + step;
      });
    }, 45);
    return () => clearInterval(interval);
  }, []);

  // 2. Start the wind audio synthesis
  const handleStartJourney = async () => {
    setShowAudioModal(false);
    setJourneyBegun(true);
    await windAudio.start();
    setAudioStarted(true);
    setIsMuted(false);
  };

  // 3. Toggle Mute
  const handleToggleMute = () => {
    if (!audioStarted) return;
    if (isMuted) {
      windAudio.setVolume(1.0);
      setIsMuted(false);
    } else {
      windAudio.setVolume(0.0);
      setIsMuted(true);
    }
  };

  return (
    <div className="app-container">
      {/* 1. Loading Panel */}
      <AnimatePresence>
        {!isLoaded && (
          <motion.div 
            className="loading-panel"
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, ease: [0.25, 1, 0.5, 1] }}
          >
            <div className="loading-logo">PERSIA</div>
            <div className="loading-bar-bg">
              <div 
                className="loading-bar-fill" 
                style={{ width: `${loadingProgress}%` }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. Audio Permission Modal */}
      <AnimatePresence>
        {isLoaded && showAudioModal && (
          <motion.div 
            className="audio-auth-modal"
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <h3 className="audio-auth-title">Unlock Soundscape</h3>
            <p className="audio-auth-desc">
              This cinematic exploration is accompanied by procedurally synthesized desert wind audio. We recommend headphones.
            </p>
            <button className="audio-auth-btn" onClick={handleStartJourney}>
              Begin The Journey
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3. 3D WebGL Canvas in Background */}
      {journeyBegun && <ThreeCanvas />}

      {/* 4. Cinematic Frame Decoration */}
      {journeyBegun && (
        <div className="ancient-frame">
          <div className="ancient-corner corner-tl" />
          <div className="ancient-corner corner-tr" />
          <div className="ancient-corner corner-bl" />
          <div className="ancient-corner corner-br" />
        </div>
      )}

      {/* 5. Fade-from-black overlay (fades out over 2.5 seconds on start) */}
      <div className={`cinematic-fade-overlay ${journeyBegun ? 'loaded' : ''}`} />

      {/* 6. HTML User Interface Overlay */}
      {journeyBegun && (
        <div className="ui-overlay">
          {/* Header & Inscription Navigation */}
          <motion.header 
            className="header"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 1.0 }}
          >
            <div className="logo-container">
              <Compass className="logo-icon" />
              <span className="logo-text">HIMESH</span>
            </div>
            
            <nav>
              <ul className="nav-links">
                <li className="nav-item">
                  <a href="#about">About</a>
                </li>
                <li className="nav-item">
                  <a href="#projects">Projects</a>
                </li>
                <li className="nav-item">
                  <a href="#experience">Experience</a>
                </li>
                <li className="nav-item">
                  <a href="#contact">Contact</a>
                </li>
              </ul>
            </nav>
          </motion.header>

          {/* Main Cinematic Text & Action Area */}
          <main className="hero-content">
            {/* Owner Name Badge */}
            <motion.div 
              className="name-badge"
              initial={{ opacity: 0, x: -15 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 2.2, duration: 1.0 }}
            >
              Himesh
            </motion.div>

            {/* Cinematic Headline */}
            <motion.h1 
              className="headline"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 3.0, duration: 1.2, ease: [0.25, 1, 0.5, 1] }}
            >
              Every Legend Begins With A Journey
            </motion.h1>

            {/* Cinematic Subheading */}
            <motion.p 
              className="subheading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.8 }}
              transition={{ delay: 3.8, duration: 1.2 }}
            >
              I build immersive digital experiences, scalable applications, and unforgettable products.
            </motion.p>

            {/* Call To Actions */}
            <motion.div 
              className="cta-group"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 4.6, duration: 1.0 }}
            >
              {/* Primary button emits sand sparkles / golden glow on hover */}
              <motion.button 
                className="btn-primary"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.98 }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Sparkles size={16} />
                  Begin The Journey
                </span>
              </motion.button>
              
              <motion.button 
                className="btn-secondary"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.98 }}
              >
                Explore Projects
              </motion.button>
            </motion.div>
          </main>

          {/* Footer & Audio controls */}
          <motion.footer 
            className="footer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 5.5, duration: 1.0 }}
          >
            <div className="legend-text">
              © 2026. The Sands of Destiny.
            </div>

            <div className="controls-group">
              {/* Audio controller */}
              <button 
                className="control-btn" 
                onClick={handleToggleMute}
                title={isMuted ? "Unmute soundscape" : "Mute soundscape"}
              >
                {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
              </button>
            </div>
          </motion.footer>
        </div>
      )}
    </div>
  );
};
