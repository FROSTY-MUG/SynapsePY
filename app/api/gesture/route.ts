import { spawn } from 'child_process';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { action } = await req.json();

    if (action === 'start') {
      // Spawn the gesture engine python script
      const child = spawn('python', ['gesture_engine.py'], {
        detached: true,
        stdio: 'ignore'
      });
      
      // Allow the parent to exit independently of the child
      child.unref();

      return NextResponse.json({ success: true, message: 'Gesture engine started in background' });
    }

    return NextResponse.json({ success: false, message: 'Invalid action' });
  } catch (error) {
    console.error('Error with gesture engine:', error);
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
  }
}
