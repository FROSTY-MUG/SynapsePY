import cv2
import mediapipe as mp
import asyncio
import websockets
import json
import numpy as np
import urllib.request
import os
import time

model_path = 'hand_landmarker.task'
if not os.path.exists(model_path):
    print("Downloading hand_landmarker.task...")
    urllib.request.urlretrieve(
        "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
        model_path
    )

BaseOptions = mp.tasks.BaseOptions
HandLandmarker = mp.tasks.vision.HandLandmarker
HandLandmarkerOptions = mp.tasks.vision.HandLandmarkerOptions
VisionRunningMode = mp.tasks.vision.RunningMode

options = HandLandmarkerOptions(
    base_options=BaseOptions(model_asset_path=model_path),
    running_mode=VisionRunningMode.VIDEO,
    num_hands=1,
    min_hand_detection_confidence=0.7,
    min_hand_presence_confidence=0.5,
    min_tracking_confidence=0.5
)

SMOOTHING = 5
CONNECTED_CLIENTS = set()

async def connect_handler(websocket, path=None):
    print("New Client Connected!")
    CONNECTED_CLIENTS.add(websocket)
    try:
        async for msg in websocket:
            pass
    except websockets.ConnectionClosed:
        print("Client Disconnected")
    finally:
        CONNECTED_CLIENTS.remove(websocket)

async def frame_loop():
    print("Initializing Camera & OpenCV...")
    cap = cv2.VideoCapture(0)
    
    prev_x, prev_y = 0, 0
    curr_x, curr_y = 0, 0
    start_time = time.time()
    
    with HandLandmarker.create_from_options(options) as landmarker:
        try:
            while cap.isOpened():
                success, image = cap.read()
                if not success:
                    await asyncio.sleep(0.01)
                    continue

                image = cv2.flip(image, 1)
                mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=cv2.cvtColor(image, cv2.COLOR_BGR2RGB))
                timestamp_ms = int((time.time() - start_time) * 1000)

                results = landmarker.detect_for_video(mp_image, timestamp_ms)

                gesture_data = {
                    "type": "none",
                    "x": 0,
                    "y": 0,
                    "is_clicking": False
                }

                is_scrolling = False
                if results.hand_landmarks:
                    for hand_landmarks in results.hand_landmarks:
                        index_tip = hand_landmarks[8]
                        middle_tip = hand_landmarks[12]
                        thumb_tip = hand_landmarks[4]
                        
                        tx, ty = index_tip.x, index_tip.y
                        
                        h, w, _ = image.shape
                        cv2.circle(image, (int(tx*w), int(ty*h)), 10, (0, 0, 255), -1)
                        cv2.circle(image, (int(thumb_tip.x*w), int(thumb_tip.y*h)), 10, (0, 255, 0), -1)
                        cv2.circle(image, (int(middle_tip.x*w), int(middle_tip.y*h)), 10, (255, 0, 0), -1)

                        dist_click = np.sqrt((index_tip.x - thumb_tip.x)**2 + (index_tip.y - thumb_tip.y)**2)
                        dist_scroll = np.sqrt((index_tip.x - middle_tip.x)**2 + (index_tip.y - middle_tip.y)**2)
                        
                        is_clicking = dist_click < 0.04
                        is_scrolling = dist_scroll < 0.04 and dist_click > 0.08
                        
                        # Dynamic Smoothing: Jitter reduction when clicking or scrolling
                        if is_clicking:
                            smooth_factor = 10.0 # High damping so we don't slip off the target
                        elif is_scrolling:
                            smooth_factor = 5.0 # Medium damping for smooth scrolling
                        else:
                            smooth_factor = 3.0 # Faster response for normal tracking
                            
                        curr_x = prev_x + (tx - prev_x) / smooth_factor
                        curr_y = prev_y + (ty - prev_y) / smooth_factor
                        prev_x, prev_y = curr_x, curr_y
                        
                        gesture_data = {
                            "type": "move",
                            "x": curr_x,
                            "y": curr_y,
                            "is_clicking": bool(is_clicking),
                            "is_scrolling": bool(is_scrolling)
                        }

                if CONNECTED_CLIENTS:
                    message = json.dumps(gesture_data)
                    disconnected = set()
                    for ws in list(CONNECTED_CLIENTS):
                        try:
                            await ws.send(message)
                        except websockets.ConnectionClosed:
                            disconnected.add(ws)
                    
                    for ws in disconnected:
                        CONNECTED_CLIENTS.remove(ws)

                cv2.putText(image, f"Click: {bool(is_clicking)} | Scroll: {bool(is_scrolling)}", (10, 30), 
                            cv2.FONT_HERSHEY_SIMPLEX, 1, (0, 255, 0), 2)
                cv2.imshow('Synapse OS Gesture Engine', image)
                
                if cv2.waitKey(1) & 0xFF == ord('q'):
                    print("Quitting...")
                    break
                    
                await asyncio.sleep(0.01)
        finally:
            cap.release()
            cv2.destroyAllWindows()

async def main():
    print("Starting Gesture Server...")
    server = await websockets.serve(connect_handler, "localhost", 8765)
    print("WebSocket Server running on ws://localhost:8765")
    
    await frame_loop()
    server.close()
    await server.wait_closed()

if __name__ == "__main__":
    asyncio.run(main())
