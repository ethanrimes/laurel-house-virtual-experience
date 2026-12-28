// Find out whether a GPU is there to sharpen the still view. The tour never waits for it.
// An HTTP 200 from Vercel or an open gateway socket alone does not mean that it is rendering.
export const findRenderer = (room) => checkRenderer(room).catch(() => null)
async function checkRenderer(room) {
  const response = await fetch('/api/render', { cache: 'no-store', signal: AbortSignal.timeout(5000) })
  if (!response.ok) throw new Error('Frame service unavailable')
  const { url } = await response.json()
  if (!url) throw new Error('Frame service missing')
  await new Promise((resolve, reject) => {
    const socket = new WebSocket(url)
    const fail = () => finish(new Error('No image from Unreal'))
    const timer = setTimeout(fail, 8000)
    function finish(error) {
      clearTimeout(timer)
      socket.onopen = socket.onmessage = socket.onclose = socket.onerror = null
      socket.close()
      if (error) reject(error)
      else resolve()
    }
    socket.onerror = socket.onclose = fail
    socket.onopen = () => socket.send(JSON.stringify([room.px, room.py, room.yaw, -6, 84, 1.58]))
    socket.onmessage = async ({ data }) => {
      try {
        const frame = await createImageBitmap(data)
        frame.close()
        finish()
      } catch {
        fail()
      }
    }
  })
  return url
}
