// The browser only needs the public frame gateway. SSH and MCP stay on the pod.
export default function handler(request, response) {
  response.setHeader('Cache-Control', 'no-store')
  response.status(200).json({ url: process.env.LAUREL_STREAM || null })
}
