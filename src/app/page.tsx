"use client";

import { useState, useRef, useEffect } from 'react';

export default function CanvasPage() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [brushColor, setBrushColor] = useState('#000000');
  const [brushSize, setBrushSize] = useState(5);
  const [isDrawing, setIsDrawing] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const contextRef = useRef<CanvasRenderingContext2D | null>(null);

  // Initialize canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Set canvas size based on container
    const updateCanvasSize = () => {
      const container = canvas.parentElement;
      if (container) {
        canvas.width = container.clientWidth - 40; // Account for padding
        canvas.height = container.clientHeight - 40; // Account for padding
      }

      // Get 2D context
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = brushColor;
        ctx.lineWidth = brushSize;
        contextRef.current = ctx;
        
        // Fill canvas with white background
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
    };

    // Initial setup
    updateCanvasSize();

    // Update canvas size on window resize
    window.addEventListener('resize', updateCanvasSize);

    return () => {
      window.removeEventListener('resize', updateCanvasSize);
    };
  }, [brushColor, brushSize]);

  // Handle mouse/touch events for drawing
  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    const ctx = contextRef.current;
    if (!ctx) return;

    setIsDrawing(true);
    
    let clientX, clientY;
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.nativeEvent.offsetX;
      clientY = e.nativeEvent.offsetY;
    }
    
    ctx.beginPath();
    ctx.moveTo(clientX, clientY);
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    
    const ctx = contextRef.current;
    if (!ctx) return;
    
    let clientX, clientY;
    if ('touches' in e) {
      // For touch events, we need to calculate relative to canvas
      const canvas = canvasRef.current;
      if (!canvas) return;
      
      const rect = canvas.getBoundingClientRect();
      clientX = e.touches[0].clientX - rect.left;
      clientY = e.touches[0].clientY - rect.top;
    } else {
      clientX = e.nativeEvent.offsetX;
      clientY = e.nativeEvent.offsetY;
    }
    
    ctx.lineTo(clientX, clientY);
    ctx.stroke();
  };

  const stopDrawing = () => {
    const ctx = contextRef.current;
    if (ctx) {
      ctx.closePath();
    }
    setIsDrawing(false);
  };

  // Clear canvas
  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = contextRef.current;
    if (!ctx) return;
    
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  // Export canvas as image
  const exportCanvas = (format: string) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const link = document.createElement('a');
    let mimeType = 'image/png';
    
    switch (format) {
      case 'jpeg':
        mimeType = 'image/jpeg';
        break;
      case 'webp':
        mimeType = 'image/webp';
        break;
      default:
        mimeType = 'image/png';
    }
    
    link.download = `canvas.${format}`;
    link.href = canvas.toDataURL(mimeType);
    link.click();
  };

  // Toggle mobile menu
  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  return (
    <div className="layout-container">
      {/* Top menu bar (visible on mobile only) */}
      <div className="top-menu">
        <h1>AI Canvas</h1>
        <button className="mobile-menu-button" onClick={toggleMobileMenu}>
          {isMobileMenuOpen ? 'Close Menu' : 'Menu'}
        </button>
      </div>

      {/* Mobile menu overlay */}
      <div className={`mobile-menu ${isMobileMenuOpen ? 'visible' : ''}`}>
        <h2>Tools</h2>
        <div className="color-picker">
          <label>Color:</label>
          <input 
            type="color" 
            value={brushColor} 
            onChange={(e) => setBrushColor(e.target.value)} 
          />
        </div>
        
        <div>
          <label>Brush Size: {brushSize}px</label>
          <input 
            type="range" 
            min="1" 
            max="50" 
            value={brushSize} 
            onChange={(e) => setBrushSize(parseInt(e.target.value))}
          />
        </div>
        
        <div className="button-group">
          <button onClick={() => setBrushSize(5)}>Small</button>
          <button onClick={() => setBrushSize(15)}>Medium</button>
          <button onClick={() => setBrushSize(30)}>Large</button>
        </div>
        
        <div className="button-group">
          <button onClick={clearCanvas}>Clear Canvas</button>
          <button onClick={() => exportCanvas('png')}>Export PNG</button>
          <button onClick={() => exportCanvas('jpeg')}>Export JPEG</button>
          <button onClick={() => exportCanvas('webp')}>Export WebP</button>
        </div>
      </div>

      {/* Sidebar (visible on desktop only) */}
      <div className="sidebar">
        <h1>AI Canvas</h1>
        <h2>Tools</h2>
        
        <div className="color-picker">
          <label>Color:</label>
          <input 
            type="color" 
            value={brushColor} 
            onChange={(e) => setBrushColor(e.target.value)} 
          />
        </div>
        
        <div>
          <label>Brush Size: {brushSize}px</label>
          <input 
            type="range" 
            min="1" 
            max="50" 
            value={brushSize} 
            onChange={(e) => setBrushSize(parseInt(e.target.value))}
          />
        </div>
        
        <div className="button-group">
          <button onClick={() => setBrushSize(5)}>Small</button>
          <button onClick={() => setBrushSize(15)}>Medium</button>
          <button onClick={() => setBrushSize(30)}>Large</button>
        </div>
        
        <div className="button-group">
          <button onClick={clearCanvas}>Clear Canvas</button>
          <button onClick={() => exportCanvas('png')}>Export PNG</button>
          <button onClick={() => exportCanvas('jpeg')}>Export JPEG</button>
          <button onClick={() => exportCanvas('webp')}>Export WebP</button>
        </div>
      </div>

      {/* Main canvas area */}
      <div className="main-content">
        <div className="canvas-container">
          <canvas
            ref={canvasRef}
            onMouseDown={startDrawing}
            onMouseMove={draw}
            onMouseUp={stopDrawing}
            onMouseLeave={stopDrawing}
            onTouchStart={startDrawing}
            onTouchMove={draw}
            onTouchEnd={stopDrawing}
            style={{ touchAction: 'none' }} // Prevent scrolling on touch devices
          />
        </div>
      </div>
    </div>
  );
}
