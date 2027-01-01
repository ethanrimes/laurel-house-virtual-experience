// Sends the Let's Talk page's answers and thanks the writer on the same page.
const form = document.querySelector('form')
const button = form.querySelector('button')
const problem = form.querySelector('[role=alert]')
form.addEventListener('submit', async (event) => {
  event.preventDefault()
  button.disabled = true
  problem.hidden = true
  const sent = await fetch('/api/talk', { method: 'POST', body: new URLSearchParams(new FormData(form)) }).then(
    (r) => r.ok,
    () => false
  )
  button.disabled = false
  if (!sent) {
    problem.hidden = false
    return
  }
  document.getElementById('ask').hidden = true
  const thanks = document.getElementById('thanks')
  thanks.hidden = false
  scrollTo(0, 0)
  thanks.focus({ preventScroll: true })
})
