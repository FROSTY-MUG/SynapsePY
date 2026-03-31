'use client';

import React from 'react';
import { motion } from 'motion/react';
import { Delete, CornerDownLeft, Space } from 'lucide-react';

export default function VirtualKeyboard() {
  const keys = [
    ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
    ['Z', 'X', 'C', 'V', 'B', 'N', 'M', 'BACKSPACE'],
    ['SPACE', 'ENTER']
  ];

  const handleKeyPress = (key: string) => {
    const activeElement = document.activeElement as HTMLInputElement | HTMLTextAreaElement;
    if (!activeElement || (activeElement.tagName !== 'INPUT' && activeElement.tagName !== 'TEXTAREA')) return;

    let currentValue = activeElement.value;
    let cursorPosition = activeElement.selectionStart || 0;

    if (key === 'BACKSPACE') {
      if (cursorPosition > 0) {
        activeElement.value = currentValue.slice(0, cursorPosition - 1) + currentValue.slice(cursorPosition);
        activeElement.setSelectionRange(cursorPosition - 1, cursorPosition - 1);
      }
    } else if (key === 'ENTER') {
      const event = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true });
      activeElement.dispatchEvent(event);
    } else if (key === 'SPACE') {
      activeElement.value = currentValue.slice(0, cursorPosition) + ' ' + currentValue.slice(cursorPosition);
      activeElement.setSelectionRange(cursorPosition + 1, cursorPosition + 1);
    } else {
      activeElement.value = currentValue.slice(0, cursorPosition) + key.toLowerCase() + currentValue.slice(cursorPosition);
      activeElement.setSelectionRange(cursorPosition + 1, cursorPosition + 1);
    }

    // Trigger input event for React to update state
    const inputEvent = new Event('input', { bubbles: true });
    activeElement.dispatchEvent(inputEvent);
  };

  return (
    <div className="p-8 bg-zinc-900/90 backdrop-blur-2xl h-full flex flex-col justify-center items-center gap-2 select-none">
      <div className="mb-8 text-center">
        <h2 className="text-xl font-black text-white/50 tracking-tighter uppercase">Virtual Input Engine</h2>
        <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Select an input field and tap keys</p>
      </div>

      {keys.map((row, i) => (
        <div key={i} className="flex gap-1.5 w-full max-w-2xl">
          {row.map((key) => (
            <motion.button
              key={key}
              whileHover={{ scale: 1.05, backgroundColor: 'rgba(255, 255, 255, 0.15)' }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleKeyPress(key)}
              className={`
                h-14 flex items-center justify-center rounded-xl font-black text-sm transition-all border border-white/5
                ${key === 'BACKSPACE' ? 'flex-1 bg-rose-500/10 text-rose-500' : 
                  key === 'SPACE' ? 'flex-[2] bg-white/10 text-white' : 
                  key === 'ENTER' ? 'flex-1 bg-blue-500/10 text-blue-500' : 'flex-1 bg-white/5 text-zinc-400'}
              `}
            >
              {key === 'BACKSPACE' ? <Delete size={18} /> : 
               key === 'ENTER' ? <CornerDownLeft size={18} /> : 
               key === 'SPACE' ? <Space size={18} /> : key}
            </motion.button>
          ))}
        </div>
      ))}
    </div>
  );
}
