with open('src/App.tsx', 'r') as f:
    content = f.read()

old = """function fmt(ts: number) {
  return new Date(ts * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}"""

new = """function fmt(ts: number | string) {
  let d: Date
  if (typeof ts === 'string') {
    d = new Date(ts)
  } else if (ts > 1e12) {
    d = new Date(ts)
  } else {
    d = new Date(ts * 1000)
  }
  if (isNaN(d.getTime())) return ''
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}"""

assert old in content, "fmt function not found in App.tsx — aborting"
content = content.replace(old, new, 1)

with open('src/App.tsx', 'w') as f:
    f.write(content)

print("App.tsx fmt() patched.")
