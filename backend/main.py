from fastapi import FastAPI, WebSocket, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
import sqlite3
import asyncio
import subprocess
import json
import csv
import io
from datetime import datetime
from typing import List, Optional
from contextlib import contextmanager

@contextmanager
def get_db():
    conn = sqlite3.connect('pulseone.db')
    try:
        yield conn
    finally:
        conn.close()

app = FastAPI(title="PulseOne API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Database setup
def init_db():
    conn = sqlite3.connect('pulseone.db')
    conn.execute('''
        CREATE TABLE IF NOT EXISTS devices (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            ip_hostname TEXT UNIQUE NOT NULL,
            description TEXT NOT NULL,
            device_type TEXT NOT NULL,
            person_in_charge TEXT DEFAULT '',
            comments TEXT DEFAULT '',
            status TEXT DEFAULT 'unknown',
            response_time REAL DEFAULT 0,
            last_checked TEXT
        )
    ''')
    
    # Add new columns if they don't exist
    try:
        conn.execute('ALTER TABLE devices ADD COLUMN person_in_charge TEXT DEFAULT ""')
        conn.execute('ALTER TABLE devices ADD COLUMN comments TEXT DEFAULT ""')
    except sqlite3.OperationalError:
        pass  # Columns already exist
    
    conn.commit()
    
    # Insert preloaded devices if table is empty
    count = conn.execute('SELECT COUNT(*) FROM devices').fetchone()[0]
    if count == 0:
        preloaded_devices = [
            ('103.30.116.249', 'Block HQ Chendipada', 'Router', '', ''),
            ('103.30.116.5', 'Block HQ Kaniha', 'Router', 'Chandrakant', ''),
            ('202.140.131.221', 'Block HQ Balangir', 'Router', 'Papali', ''),
            ('103.30.116.25', 'Block HQ Puintala', 'Router', 'Papali', ''),
            ('103.30.116.24', 'Block HQ Patnagarh', 'Router', 'Papali', ''),
            ('103.30.116.230', 'DM Office Balasore', 'Router', 'Ajit', ''),
            ('103.30.116.213', 'Block HQ Balasore', 'Router', 'Ajit', ''),
            ('103.30.116.233', 'Block HQ Basta', 'Router', 'Ajit', ''),
            ('103.30.116.6', 'Block HQ Jaleswar', 'Router', 'Ajit', ''),
            ('103.30.116.9', 'Block HQ Bahanaga', 'Router', 'Ajit', ''),
            ('202.140.131.136', 'Block HQ Soro', 'Router', 'Ajit', ''),
            ('103.30.116.10', 'Block HQ Simulia', 'Router', 'Ajit', ''),
            ('202.140.131.155', 'DM Office Bhadrak', 'Router', 'Ajit', ''),
            ('103.30.116.39', 'Block HQ Baramba', 'Router', 'Chandrakant', ''),
            ('103.30.116.40', 'Block HQ Narsinghpur', 'Router', 'Chandrakant', ''),
            ('103.30.116.42', 'Block HQ Banki', 'Router', 'Rajesh', ''),
            ('103.30.116.44', 'Block HQ Baranga', 'Router', 'Bibhu Bhai', ''),
            ('202.140.131.202', 'DM Office Deogarh', 'Router', 'Bibhu Bhai', ''),
            ('202.140.131.205', 'Block HQ R. Udayagiri', 'Router', 'Basant Bhai', ''),
            ('103.30.116.55', 'Block HQ Mohana', 'Router', 'Basant Bhai', ''),
            ('103.30.116.57', 'Block HQ Kasinagar', 'Router', 'Basant Bhai', ''),
            ('202.140.131.133', 'DM Office Ganjam', 'Router', 'Basant Bhai', ''),
            ('202.140.131.134', 'BHQ Chatrapur', 'Router', 'Basant Bhai', 'Router issue on BHQ end'),
            ('137.97.50.34', 'Block HQ Buguda', 'Router', 'Jio', ''),
            ('115.240.99.169', 'Block HQ Sorada (new site)', 'Router', 'Jio', ''),
            ('103.30.116.73', 'Block HQ Dharakote', 'Router', 'Basant Bhai', ''),
            ('103.30.116.109', 'Block HQ Ghasipura', 'Router', 'Bibhu Bhai', ''),
            ('103.30.116.116', 'Block HQ Saharapada (new site)', 'Router', 'Bibhu Bhai', ''),
            ('103.30.116.206', 'Block HQ Tangi', 'Router', 'Satya', 'LMC Issue'),
            ('202.140.131.204', 'BHQ Kaptipada', 'Router', 'Ajit', ''),
            ('103.30.116.240', 'Block HQ Bisoi', 'Router', 'Ajit', ''),
            ('103.30.116.214', 'Block HQ Betnoti', 'Router', 'Ajit', ''),
            ('103.30.116.146', 'Block HQ Udala', 'Router', 'Ajit', ''),
            ('139.167.177.193', 'Block HQ Gania (new site)', 'Router', 'Jio', ''),
            ('202.140.131.229', 'Block Astaranga', 'Router', 'Sachikant', ''),
            ('202.140.131.166', 'Block HQ Gurundia (new site)', 'Router', 'Sachikant', '')
        ]
        
        conn.executemany('''
            INSERT INTO devices (ip_hostname, description, device_type, person_in_charge, comments)
            VALUES (?, ?, ?, ?, ?)
        ''', preloaded_devices)
        conn.commit()
    
    conn.close()

class Device(BaseModel):
    ip_hostname: str
    description: str
    device_type: str
    person_in_charge: str = ""
    comments: str = ""

class DeviceStatus(BaseModel):
    id: int
    ip_hostname: str
    description: str
    device_type: str
    person_in_charge: str
    comments: str
    status: str
    response_time: float
    last_checked: str

# Ping utility
def ping_device(ip_hostname: str) -> tuple[str, float]:
    try:
        result = subprocess.run(['ping', '-c', '1', '-W', '2', ip_hostname], 
                              capture_output=True, text=True, timeout=3)
        if result.returncode == 0:
            # Extract response time from ping output
            output = result.stdout
            if 'time=' in output:
                time_str = output.split('time=')[1].split(' ')[0]
                response_time = float(time_str)
                return 'online', response_time
        return 'offline', 0
    except:
        return 'offline', 0

# Background monitoring
monitoring_active = True
connected_websockets = []

async def monitor_devices():
    while monitoring_active:
        conn = sqlite3.connect('pulseone.db')
        devices = conn.execute('SELECT id, ip_hostname FROM devices').fetchall()
        
        for device_id, ip_hostname in devices:
            status, response_time = ping_device(ip_hostname)
            timestamp = datetime.now().isoformat()
            
            conn.execute('''
                UPDATE devices 
                SET status = ?, response_time = ?, last_checked = ?
                WHERE id = ?
            ''', (status, response_time, timestamp, device_id))
        
        conn.commit()
        conn.close()
        
        # Notify WebSocket clients
        if connected_websockets:
            devices_data = await get_all_devices()
            for websocket in connected_websockets[:]:
                try:
                    await websocket.send_text(json.dumps(devices_data))
                except:
                    connected_websockets.remove(websocket)
        
        await asyncio.sleep(10)  # Check every 10 seconds

@app.on_event("startup")
async def startup():
    init_db()
    asyncio.create_task(monitor_devices())

@app.get("/devices", response_model=List[DeviceStatus])
async def get_devices():
    return await get_all_devices()

async def get_all_devices():
    with get_db() as conn:
        devices = conn.execute('''
            SELECT id, ip_hostname, description, device_type, person_in_charge, comments, status, response_time, last_checked
            FROM devices ORDER BY id
        ''').fetchall()
    
    return [DeviceStatus(
        id=d[0], ip_hostname=d[1], description=d[2], device_type=d[3],
        person_in_charge=d[4], comments=d[5], status=d[6], response_time=d[7], last_checked=d[8] or ""
    ) for d in devices]

@app.post("/devices")
async def add_device(device: Device):
    with get_db() as conn:
        try:
            conn.execute('''
                INSERT INTO devices (ip_hostname, description, device_type, person_in_charge, comments)
                VALUES (?, ?, ?, ?, ?)
            ''', (device.ip_hostname, device.description, device.device_type, device.person_in_charge, device.comments))
            conn.commit()
        except sqlite3.IntegrityError:
            raise HTTPException(status_code=400, detail="Device with this IP/hostname already exists")
    return {"message": "Device added successfully"}

@app.delete("/devices/{device_id}")
async def delete_device(device_id: int):
    with get_db() as conn:
        result = conn.execute('DELETE FROM devices WHERE id = ?', (device_id,))
        conn.commit()
        if result.rowcount == 0:
            raise HTTPException(status_code=404, detail="Device not found")
    return {"message": "Device deleted successfully"}

@app.post("/refresh")
async def refresh_devices():
    """Force refresh all device statuses"""
    with get_db() as conn:
        devices = conn.execute('SELECT id, ip_hostname FROM devices').fetchall()
        
        for device_id, ip_hostname in devices:
            status, response_time = ping_device(ip_hostname)
            timestamp = datetime.now().isoformat()
            
            conn.execute('''
                UPDATE devices 
                SET status = ?, response_time = ?, last_checked = ?
                WHERE id = ?
            ''', (status, response_time, timestamp, device_id))
        
        conn.commit()
    return {"message": "All devices refreshed successfully"}

@app.post("/refresh/{device_id}")
async def refresh_single_device(device_id: int):
    """Force refresh single device status"""
    with get_db() as conn:
        device = conn.execute('SELECT ip_hostname FROM devices WHERE id = ?', (device_id,)).fetchone()
        if not device:
            raise HTTPException(status_code=404, detail="Device not found")
        
        status, response_time = ping_device(device[0])
        timestamp = datetime.now().isoformat()
        
        conn.execute('''
            UPDATE devices 
            SET status = ?, response_time = ?, last_checked = ?
            WHERE id = ?
        ''', (status, response_time, timestamp, device_id))
        
        conn.commit()
    return {"message": "Device refreshed successfully"}

@app.get("/report")
async def download_report():
    """Download CSV report of all devices"""
    devices = await get_all_devices()
    
    output = io.StringIO()
    writer = csv.writer(output)
    
    # Write header
    writer.writerow(['Location/Block', 'IP Address', 'Status', 'Person-in-Charge', 'Comments', 'Response Time (ms)', 'Last Checked'])
    
    # Write data
    for device in devices:
        status_emoji = '✅ Online' if device.status == 'online' else '❌ Offline'
        response_time = f"{device.response_time:.1f}" if device.status == 'online' else '-'
        last_checked = datetime.fromisoformat(device.last_checked).strftime('%Y-%m-%d %H:%M:%S') if device.last_checked else '-'
        
        writer.writerow([
            device.description,
            device.ip_hostname,
            status_emoji,
            device.person_in_charge or '-',
            device.comments or '-',
            response_time,
            last_checked
        ])
    
    output.seek(0)
    
    return StreamingResponse(
        io.BytesIO(output.getvalue().encode('utf-8')),
        media_type='text/csv',
        headers={'Content-Disposition': f'attachment; filename=pulseone_report_{datetime.now().strftime("%Y%m%d_%H%M%S")}.csv'}
    )

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    connected_websockets.append(websocket)
    try:
        while True:
            await websocket.receive_text()
    except:
        if websocket in connected_websockets:
            connected_websockets.remove(websocket)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
