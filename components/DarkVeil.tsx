"use client"

import React, { useEffect, useRef } from 'react';

const DarkVeil: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>(0);

  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let time = 0;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    resize();
    window.addEventListener('resize', resize);

    const noise = (x: number, y: number) => {
      const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
      return n - Math.floor(n);
    };

    const smoothNoise = (x: number, y: number) => {
      const intX = Math.floor(x);
      const intY = Math.floor(y);
      const fracX = x - intX;
      const fracY = y - intY;

      const a = noise(intX, intY);
      const b = noise(intX + 1, intY);
      const c = noise(intX, intY + 1);
      const d = noise(intX + 1, intY + 1);

      const i1 = a + (b - a) * fracX;
      const i2 = c + (d - c) * fracX;

      return i1 + (i2 - i1) * fracY;
    };

    const fbm = (x: number, y: number) => {
      let value = 0;
      let amplitude = 0.5;
      let frequency = 1;

      for (let i = 0; i < 4; i++) {
        value += amplitude * smoothNoise(x * frequency, y * frequency);
        amplitude *= 0.5;
        frequency *= 2;
      }

      return value;
    };

    const animate = () => {
      time += 0.008;
      
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Create sophisticated gradient background
      const gradient = ctx.createRadialGradient(
        canvas.width * 0.3, canvas.height * 0.2, 0,
        canvas.width * 0.7, canvas.height * 0.8, Math.max(canvas.width, canvas.height) * 0.8
      );
      gradient.addColorStop(0, 'rgba(20, 15, 35, 0.95)');
      gradient.addColorStop(0.3, 'rgba(15, 10, 25, 0.97)');
      gradient.addColorStop(0.7, 'rgba(8, 5, 18, 0.98)');
      gradient.addColorStop(1, 'rgba(2, 1, 8, 1)');
      
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Add elegant flowing veil effect
      const imageData = ctx.createImageData(canvas.width, canvas.height);
      const data = imageData.data;

      for (let x = 0; x < canvas.width; x += 3) {
        for (let y = 0; y < canvas.height; y += 3) {
          const normalizedX = (x / canvas.width) * 2 - 1;
          const normalizedY = (y / canvas.height) * 2 - 1;
          
          const flowX = Math.sin(time * 0.7 + normalizedY * 1.5) * 0.2;
          const flowY = Math.cos(time * 0.5 + normalizedX * 1.2) * 0.2;
          
          const veil1 = fbm(normalizedX * 2.5 + flowX + time * 0.3, normalizedY * 2.5 + flowY + time * 0.3);
          const veil2 = fbm(normalizedX * 4 - flowX * 0.3 + time * 0.2, normalizedY * 4 - flowY * 0.3 + time * 0.2);
          
          const finalVeil = veil1 * 0.7 + veil2 * 0.3;
          const dist = Math.sqrt(normalizedX * normalizedX + normalizedY * normalizedY);
          const radialGradient = Math.max(0, 1 - dist / 1.2);
          
          const intensity = Math.max(0, Math.min(1, finalVeil * radialGradient * 0.8));
          
          // Elegant purple/blue color palette
          const r = Math.floor(25 + intensity * 35);
          const g = Math.floor(15 + intensity * 25);
          const b = Math.floor(45 + intensity * 55);
          const a = Math.floor(180 + intensity * 75);
          
          for (let dx = 0; dx < 3 && x + dx < canvas.width; dx++) {
            for (let dy = 0; dy < 3 && y + dy < canvas.height; dy++) {
              const index = ((y + dy) * canvas.width + (x + dx)) * 4;
              if (index < data.length) {
                data[index] = r;
                data[index + 1] = g;
                data[index + 2] = b;
                data[index + 3] = a;
              }
            }
          }
        }
      }

      ctx.putImageData(imageData, 0, 0);
      
      // Add subtle light rays
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = 0.1;
      
      const rayGradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      rayGradient.addColorStop(0, 'rgba(100, 80, 200, 0.1)');
      rayGradient.addColorStop(0.5, 'rgba(150, 120, 255, 0.05)');
      rayGradient.addColorStop(1, 'rgba(80, 60, 180, 0.1)');
      
      ctx.fillStyle = rayGradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      
      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', resize);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full -z-10 pointer-events-none"
      style={{
        background: 'linear-gradient(135deg, #0a0612 0%, #1a0f2e 50%, #0f0820 100%)',
      }}
    />
  );
};

export default DarkVeil;
