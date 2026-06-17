import * as THREE from 'three';

// Procedurally generates a detailed sandstone diffuse/color map
export const createSandstoneTexture = (): THREE.CanvasTexture => {
  if (typeof window === 'undefined') {
    return new THREE.CanvasTexture(document.createElement('canvas'));
  }
  
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  
  // Base color: Warm Persian Sandstone
  ctx.fillStyle = '#a68763';
  ctx.fillRect(0, 0, size, size);
  
  // Sand particles fine noise
  const imgData = ctx.getImageData(0, 0, size, size);
  const data = imgData.data;
  for (let i = 0; i < data.length; i += 4) {
    const grain = (Math.random() - 0.5) * 26;
    data[i] = Math.min(255, Math.max(0, data[i] + grain));
    data[i+1] = Math.min(255, Math.max(0, data[i+1] + grain - 4));
    data[i+2] = Math.min(255, Math.max(0, data[i+2] + grain - 12));
  }
  ctx.putImageData(imgData, 0, 0);
  
  // Draw soft cloud-like color shifts (weathering)
  for (let i = 0; i < 8; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 60 + Math.random() * 140;
    const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
    // Darker damp patches or lighter sun-bleached patches
    const opacity = 0.15 + Math.random() * 0.15;
    const color = Math.random() > 0.5 ? `rgba(90, 70, 50, ${opacity})` : `rgba(210, 190, 160, ${opacity})`;
    
    grad.addColorStop(0, color);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1.5, 1.5);
  return texture;
};

// Procedurally generates a gray bump map with noise and cracks
export const createStoneBumpTexture = (): THREE.CanvasTexture => {
  if (typeof window === 'undefined') {
    return new THREE.CanvasTexture(document.createElement('canvas'));
  }
  
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  
  // Middle gray: flat elevation
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);
  
  // Deep rough sandstone grain noise
  const imgData = ctx.getImageData(0, 0, size, size);
  const data = imgData.data;
  for (let i = 0; i < data.length; i += 4) {
    const grain = (Math.random() - 0.5) * 48;
    const grayVal = Math.min(255, Math.max(0, 128 + grain));
    data[i] = grayVal;
    data[i+1] = grayVal;
    data[i+2] = grayVal;
  }
  ctx.putImageData(imgData, 0, 0);
  
  // Draw deep structural cracks
  ctx.strokeStyle = '#202020'; // Black valleys
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  
  for (let c = 0; c < 6; c++) {
    ctx.beginPath();
    let x = Math.random() * size;
    let y = Math.random() * size;
    ctx.moveTo(x, y);
    const nodes = 8 + Math.random() * 8;
    for (let n = 0; n < nodes; n++) {
      x += (Math.random() - 0.5) * 50;
      y += (Math.random() - 0.5) * 50;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  
  // Draw finer hairline surface cracks
  ctx.strokeStyle = '#484848'; // Lighter micro-valleys
  ctx.lineWidth = 0.8;
  for (let c = 0; c < 12; c++) {
    ctx.beginPath();
    let x = Math.random() * size;
    let y = Math.random() * size;
    ctx.moveTo(x, y);
    const nodes = 5 + Math.random() * 7;
    for (let n = 0; n < nodes; n++) {
      x += (Math.random() - 0.5) * 30;
      y += (Math.random() - 0.5) * 30;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1.5, 1.5);
  return texture;
};
