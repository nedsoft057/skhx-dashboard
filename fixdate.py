with open('src/components/MainChart.tsx', 'r') as f:
    content = f.read()

old = """function fmt(ts: number) {
  const d = new Date(ts * 1000)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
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

assert old in content, "fmt function not found — aborting, no changes made"
content = content.replace(old, new, 1)

with open('src/components/MainChart.tsx', 'w') as f:
    f.write(content)

print("fmt() patched successfully.")
