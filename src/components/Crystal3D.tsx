import React, { useRef, useEffect } from 'react';

interface Crystal3DProps {
  size?: number;
  interactive?: boolean;
}

export function Crystal3D({ size = 180, interactive = true }: Crystal3DProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Refs to track rotation state and physics without triggering React re-renders
  const rotation = useRef({ x: 0, y: 0, z: 0 });
  const velocity = useRef({ x: 0.5, y: 0.8 }); // Initial spinning velocity (deg per frame)
  const targetVelocity = useRef({ x: 0.5, y: 0.8 });
  const mouse = useRef({ x: 0, y: 0, isHovering: false });

  // 12 Vertices of a regular icosahedron scaled by golden ratio
  const phi = (1 + Math.sqrt(5)) / 2;
  const vertices = [
    { x: -1, y: phi, z: 0 },
    { x: 1, y: phi, z: 0 },
    { x: -1, y: -phi, z: 0 },
    { x: 1, y: -phi, z: 0 },

    { x: 0, y: -1, z: phi },
    { x: 0, y: 1, z: phi },
    { x: 0, y: -1, z: -phi },
    { x: 0, y: 1, z: -phi },

    { x: phi, y: 0, z: -1 },
    { x: phi, y: 0, z: 1 },
    { x: -phi, y: 0, z: -1 },
    { x: -phi, y: 0, z: 1 }
  ];

  // Dynamically calculate the 30 edges of the icosahedron (where distance between vertices is exactly 2)
  const edges: [number, number][] = [];
  for (let i = 0; i < vertices.length; i++) {
    for (let j = i + 1; j < vertices.length; j++) {
      const dx = vertices[i].x - vertices[j].x;
      const dy = vertices[i].y - vertices[j].y;
      const dz = vertices[i].z - vertices[j].z;
      const distSq = dx * dx + dy * dy + dz * dz;
      // regular edge length is 2, so distance squared is 4
      if (Math.abs(distSq - 4) < 0.1) {
        edges.push([i, j]);
      }
    }
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set high-DPI resolution
    const dpr = window.devicePixelRatio || 1;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;
    ctx.scale(dpr, dpr);

    let animationId: number;
    let isDestroyed = false;

    // Rendering loop
    const render = () => {
      if (isDestroyed) return;

      // Clear with transparent background
      ctx.clearRect(0, 0, size, size);

      // Dampen velocity towards targets (lerp)
      if (mouse.current.isHovering && interactive) {
        // Influence velocity based on mouse offset from center
        const maxOffset = size / 2;
        const targetX = (mouse.current.y - size / 2) / maxOffset * 1.5;
        const targetY = (mouse.current.x - size / 2) / maxOffset * 1.5;
        velocity.current.x += (targetX - velocity.current.x) * 0.1;
        velocity.current.y += (targetY - velocity.current.y) * 0.1;
      } else {
        // Return to normal cruising velocity
        velocity.current.x += (targetVelocity.current.x - velocity.current.x) * 0.05;
        velocity.current.y += (targetVelocity.current.y - velocity.current.y) * 0.05;
      }

      // Update rotation angles
      rotation.current.x += velocity.current.x * (Math.PI / 180);
      rotation.current.y += velocity.current.y * (Math.PI / 180);
      rotation.current.z += 0.002; // Very slow Z rotation

      const radX = rotation.current.x;
      const radY = rotation.current.y;
      const radZ = rotation.current.z;

      // Projection parameters
      const cameraDistance = 3.5;
      const scaleFactor = size * 0.28;

      // Project vertices from 3D space to 2D screen
      const projected = vertices.map(v => {
        // 1. Z-axis rotation
        let x1 = v.x * Math.cos(radZ) - v.y * Math.sin(radZ);
        let y1 = v.x * Math.sin(radZ) + v.y * Math.cos(radZ);

        // 2. Y-axis rotation
        let x2 = x1 * Math.cos(radY) - v.z * Math.sin(radY);
        let z2 = x1 * Math.sin(radY) + v.z * Math.cos(radY);

        // 3. X-axis rotation
        let y3 = y1 * Math.cos(radX) - z2 * Math.sin(radX);
        let z3 = y1 * Math.sin(radX) + z2 * Math.cos(radX);

        // Perspective division
        const scale = cameraDistance / (cameraDistance + z3);
        const px = size / 2 + x2 * scale * scaleFactor;
        const py = size / 2 + y3 * scale * scaleFactor;

        return { x: px, y: py, z: z3 };
      });

      // Draw Edges (with depth-based styling)
      edges.forEach(([idxA, idxB]) => {
        const ptA = projected[idxA];
        const ptB = projected[idxB];

        // Average Z-depth for lighting calculations (ranges roughly from -phi to +phi)
        const avgZ = (ptA.z + ptB.z) / 2;
        // Map depth to opacity (0.15 for far away, 0.85 for close)
        const opacity = 0.5 - (avgZ / (2 * phi)) * 0.45;

        // Draw edge line
        ctx.beginPath();
        ctx.moveTo(ptA.x, ptA.y);
        ctx.lineTo(ptB.x, ptB.y);
        
        // Use soft glowing gold threads
        ctx.strokeStyle = `rgba(212, 175, 55, ${opacity})`; 
        ctx.lineWidth = avgZ < 0 ? 1.2 : 0.8; // Thicker lines in front
        ctx.stroke();
      });

      // Draw Vertices (nodes)
      projected.forEach(pt => {
        // Map depth to opacity and radius
        const opacity = 0.6 - (pt.z / (2 * phi)) * 0.5;
        const radius = avgRadius(pt.z);
        
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, radius, 0, 2 * Math.PI);
        
        // Draw double layer glow for nodes
        ctx.fillStyle = `rgba(212, 175, 55, ${opacity + 0.15})`;
        ctx.fill();
        
        if (pt.z < 0) {
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, radius * 2.5, 0, 2 * Math.PI);
          ctx.fillStyle = `rgba(212, 175, 55, ${opacity * 0.2})`;
          ctx.fill();
        }
      });

      animationId = requestAnimationFrame(render);
    };

    const avgRadius = (z: number) => {
      // z is negative in front, positive behind
      return Math.max(1, 2.5 - (z / phi) * 1.2);
    };

    // Start rendering loop
    render();

    // Mouse event handlers
    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.current.x = e.clientX - rect.left;
      mouse.current.y = e.clientY - rect.top;
    };

    const handleMouseEnter = () => {
      mouse.current.isHovering = true;
    };

    const handleMouseLeave = () => {
      mouse.current.isHovering = false;
    };

    if (interactive) {
      canvas.addEventListener('mousemove', handleMouseMove);
      canvas.addEventListener('mouseenter', handleMouseEnter);
      canvas.addEventListener('mouseleave', handleMouseLeave);
    }

    return () => {
      isDestroyed = true;
      cancelAnimationFrame(animationId);
      if (interactive) {
        canvas.removeEventListener('mousemove', handleMouseMove);
        canvas.removeEventListener('mouseenter', handleMouseEnter);
        canvas.removeEventListener('mouseleave', handleMouseLeave);
      }
    };
  }, [size, interactive]);

  return (
    <div className="flex items-center justify-center select-none" style={{ width: size, height: size }}>
      <canvas 
        ref={canvasRef}
        className="block drop-shadow-[0_0_8px_rgba(212,175,55,0.15)]"
      />
    </div>
  );
}
