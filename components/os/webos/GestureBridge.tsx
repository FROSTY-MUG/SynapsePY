'use client';

import React, { useEffect, useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Hand, Wifi, WifiOff } from 'lucide-react';

interface GestureData {
  type: string;
  x: number;
  y: number;
  is_clicking: boolean;
  is_scrolling?: boolean;
}

export default function GestureBridge() {
  const [isConnected, setIsConnected] = useState(false);
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });
  const [isClicking, setIsClicking] = useState(false);
  const [isScrolling, setIsScrolling] = useState(false);
  const lastClickRef = useRef(false);
  const lastScrollYRef = useRef(0);

  useEffect(() => {
    let ws: WebSocket;
    let reconnectTimeout: any;

    const connect = () => {
      ws = new WebSocket('ws://localhost:8765');

      ws.onopen = () => {
        setIsConnected(true);
        console.log('Connected to Gesture Engine');
      };

      ws.onmessage = (event) => {
        try {
          const data: GestureData = JSON.parse(event.data);
          if (data.type === 'move') {
            const viewportX = data.x * window.innerWidth;
            const viewportY = data.y * window.innerHeight;
            setCursorPos({ x: viewportX, y: viewportY });
            
            // Trigger Mouse Move event to UI
            const mouseMoveEvent = new MouseEvent('mousemove', {
              bubbles: true,
              cancelable: true,
              view: window,
              clientX: viewportX,
              clientY: viewportY
            });
            
            // Dispatch to both the target element AND the window
            const target = document.elementFromPoint(viewportX, viewportY);
            if (target) target.dispatchEvent(mouseMoveEvent);

            // Handle Scrolling
            if (data.is_scrolling) {
              const dy = viewportY - lastScrollYRef.current;
              // Smooth scroll deadzone
              if (Math.abs(dy) > 1 && target) {
                const wheelEvent = new WheelEvent('wheel', {
                  bubbles: true,
                  cancelable: true,
                  view: window,
                  deltaY: dy * 3, // Scroll speed multiplier
                  clientX: viewportX,
                  clientY: viewportY
                });
                target.dispatchEvent(wheelEvent);
              }
              setIsScrolling(true);
            } else {
              setIsScrolling(false);
            }
            lastScrollYRef.current = viewportY;

            // Handle Clicks
            if (data.is_clicking && !lastClickRef.current) {
              // Mouse Down
              const mouseDownEvent = new MouseEvent('mousedown', {
                bubbles: true,
                cancelable: true,
                view: window,
                clientX: viewportX,
                clientY: viewportY,
                button: 0
              });
              const clickEvent = new MouseEvent('click', {
                bubbles: true,
                cancelable: true,
                view: window,
                clientX: viewportX,
                clientY: viewportY,
                button: 0
              });

              if (target) {
                target.dispatchEvent(mouseDownEvent);
                setTimeout(() => target.dispatchEvent(clickEvent), 10);
              }
              setIsClicking(true);
            } else if (!data.is_clicking && lastClickRef.current) {
              // Mouse Up
              const mouseUpEvent = new MouseEvent('mouseup', {
                bubbles: true,
                cancelable: true,
                view: window,
                clientX: viewportX,
                clientY: viewportY,
                button: 0
              });
              if (target) target.dispatchEvent(mouseUpEvent);
              setIsClicking(false);
            }
            lastClickRef.current = data.is_clicking;
          }
        } catch (e) {
          console.error('Gesture Parse Error:', e);
        }
      };

      ws.onclose = () => {
        setIsConnected(false);
        console.log('Gesture Engine Disconnected. Retrying in 3s...');
        reconnectTimeout = setTimeout(connect, 3000);
      };
    };

    connect();

    return () => {
      if (ws) ws.close();
      clearTimeout(reconnectTimeout);
    };
  }, []);

  return (
    <>
      {/* Hand Status in Top Bar */}
      <div className="fixed top-2 left-1/3 z-[301] pointer-events-none flex items-center gap-2 px-3 py-1 bg-black/40 backdrop-blur-xl border border-white/10 rounded-full">
        {isConnected ? (
          <Wifi className="text-emerald-500" size={12} />
        ) : (
          <WifiOff className="text-rose-500" size={12} />
        )}
        <span className="text-[10px] font-black tracking-tighter uppercase">Hand Engine</span>
        <Hand size={14} className={isConnected ? "text-blue-500 animate-pulse" : "text-zinc-600"} />
      </div>

      {/* Virtual Cursor Overlay */}
      <AnimatePresence>
        {isConnected && (
          <motion.div
            className="fixed top-0 left-0 w-8 h-8 pointer-events-none z-[9999]"
            animate={{ x: cursorPos.x - 16, y: cursorPos.y - 16 }}
            transition={{ type: 'spring', damping: 25, stiffness: 350 }}
          >
            {/* Outer Ring */}
            <div className={`absolute inset-0 rounded-full border-2 border-blue-500/50 backdrop-blur-md transition-transform ${isClicking ? 'scale-75 bg-blue-500/20' : isScrolling ? 'scale-y-150 scale-x-75 border-emerald-500/50' : 'scale-100'}`} />
            
            {/* Center Point */}
            <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full ${isClicking ? 'bg-white' : isScrolling ? 'bg-emerald-400' : 'bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.8)]'}`} />
            
            {/* Scroll Indication */}
            {isScrolling && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, y: [ -5, 5, -5 ] }}
                transition={{ duration: 1, repeat: Infinity }}
                className="absolute top-[120%] left-1/2 -translate-x-1/2 w-1 h-3 bg-emerald-500/50 rounded-full"
              />
            )}

            {/* Click Ripple */}
            {isClicking && (
              <motion.div 
                initial={{ scale: 0.5, opacity: 1 }}
                animate={{ scale: 2, opacity: 0 }}
                className="absolute inset-0 border-4 border-blue-400 rounded-full"
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
