import React, { useEffect, useRef } from 'react';

export default function Confetti({ active }) {
  const canvasRef = useRef(null);
  const animationFrameId = useRef(null);
  const particles = useRef([]);

  useEffect(() => {
    if (!active) {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
      particles.current = [];
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    
    // Set canvas dimensions
    const resizeCanvas = () => {
      canvas.width = canvas.parentElement.clientWidth;
      canvas.height = canvas.parentElement.clientHeight;
    };
    
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Confetti colors
    const colors = [
      '#ff6b6b', // Coral
      '#ffd43b', // Yellow
      '#4ecdbe', // Mint
      '#4dadf7', // Blue
      '#845ef7', // Purple
      '#ff922b'  // Orange
    ];

    // Create initial burst of particles
    const createParticle = (isBurst = false) => {
      const size = Math.random() * 8 + 6;
      return {
        x: Math.random() * canvas.width,
        y: isBurst ? Math.random() * (canvas.height * 0.4) + canvas.height * 0.1 : -20,
        size: size,
        color: colors[Math.floor(Math.random() * colors.length)],
        speedX: Math.random() * 6 - 3,
        speedY: isBurst ? Math.random() * -10 - 2 : Math.random() * 4 + 2,
        gravity: 0.18,
        wobble: Math.random() * 10,
        wobbleSpeed: Math.random() * 0.1 + 0.05,
        rotation: Math.random() * 360,
        rotationSpeed: Math.random() * 10 - 5
      };
    };

    // Instantiate particles
    particles.current = Array.from({ length: 80 }, () => createParticle(true));

    // Animation loop
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Add fresh falling particles slowly if we have fewer than 100
      if (particles.current.length < 100 && Math.random() < 0.25) {
        particles.current.push(createParticle(false));
      }

      particles.current.forEach((p, idx) => {
        // Update physics
        p.speedY += p.gravity;
        p.x += p.speedX;
        p.y += p.speedY;
        p.wobble += p.wobbleSpeed;
        p.rotation += p.rotationSpeed;

        // Apply slight air drag on x
        p.speedX *= 0.98;

        // Render particle
        ctx.save();
        ctx.translate(p.x + Math.sin(p.wobble) * 5, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.fillStyle = p.color;
        
        // Render rectangular paper slips
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.7);
        ctx.restore();

        // Recycle particles that fall off bottom or sides
        if (p.y > canvas.height + 20 || p.x < -20 || p.x > canvas.width + 20) {
          particles.current[idx] = createParticle(false);
        }
      });

      animationFrameId.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, [active]);

  return <canvas ref={canvasRef} className="confetti-canvas" />;
}
