"""A frame-only public gateway. UE editor tools stay on loopback."""
import asyncio
import json
import math
import os
import time
from pathlib import Path
from urllib.parse import urlsplit, parse_qs
from websockets.asyncio.server import serve
from websockets.exceptions import ConnectionClosed

cache = Path(os.environ.get('LAUREL_CACHE', '/dev/shm'))
lock = asyncio.Lock()
origin = os.environ.get('LAUREL_ORIGIN', 'https://laurel-house-virtual-experience.vercel.app')
limits = [(0,54),(0,41.3),(-360,360),(-80,80),(48,120),(1.04,1.75),(1440,2880)]

async def render(pose):
    async with lock:
        key = str(time.monotonic_ns())
        ticket = cache / 'laurel-ticket'
        ticket.write_text(' '.join([key]+[str(round(p,4)) for p in pose]))
        ticket.replace(cache / 'laurel-camera')
        done = cache / 'laurel-seq'
        deadline = time.monotonic() + 3
        while not done.exists() or done.read_text()!=key:
            if time.monotonic()>deadline:
                raise TimeoutError
            await asyncio.sleep(.004)
        return (cache / 'laurel.jpg').read_bytes()

async def handle(ws):
    url = urlsplit(ws.request.path)
    if url.path!='/walk' or len(ws.server.connections)>16:
        await ws.close(1013)
        return
    # Probes and inspection clients do not draw a local model. Walking
    # clients pass the hash of the mesh that they actually have in memory.
    expected = parse_qs(url.query).get('mesh', [None])[0]
    def compatible():
        return expected is None or (cache / 'laurel-model').read_text().strip() == expected
    try:
        async for message in ws:
            if not compatible():
                await ws.close(4009, 'Tour updated')
                return
            pose = json.loads(message)
            if not isinstance(pose,list) or len(pose) not in (5,6,7):
                break
            if any(type(p) not in (float,int) or not math.isfinite(p) or p<a or p>b
                   for p,(a,b) in zip(pose,limits)):
                break
            image = await render(pose)
            if not compatible():
                await ws.close(4009, 'Tour updated')
                return
            await ws.send(image)
            await asyncio.sleep(.025)
    except (ValueError, ConnectionClosed, TimeoutError, OSError):
        return

async def main():
    async with serve(handle, '0.0.0.0', int(os.environ.get('LAUREL_PORT', 8888)), origins=[origin], compression=None,
                     max_size=180, max_queue=2, open_timeout=5) as server:
        await server.serve_forever()

asyncio.run(main())
