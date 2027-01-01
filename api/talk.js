// Passes the Let's Talk page's answers to the Google Form that keeps them, and says whether they arrived.
const form = 'https://docs.google.com/forms/d/e/1FAIpQLSdqCJvb9xJPe58uY_0hb_Xoc8CBHJR3f76fxcQ2rd-XeqXwnw/formResponse'
const fields = [558561406, 1370015691, 1545331502, 1226852685, 660486109, 177906199, 1661446236]
export default async function handler(request, response) {
  response.setHeader('Cache-Control', 'no-store')
  if (request.method !== 'POST') return response.status(405).json({ sent: false })
  const given = request.body || {}
  // Only a robot fills in the field that people cannot see.
  if (given.website) return response.status(200).json({ sent: true })
  const answers = new URLSearchParams()
  for (const id of fields) {
    const answer = given['entry.' + id]
    if (typeof answer === 'string' && answer.trim()) answers.set('entry.' + id, answer.trim().slice(0, 3000))
  }
  const sent = await fetch(form, { method: 'POST', body: answers, signal: AbortSignal.timeout(9000) }).then(
    (r) => r.ok,
    () => false
  )
  response.status(sent ? 200 : 502).json({ sent })
}
