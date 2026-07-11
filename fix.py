with open('src/App.tsx', 'r') as f:
    content = f.read()

# Add Fragment opener right after the Pre-IPO condition opens
old_open = "{activeTab === 'Pre-IPO' && (\n      {/* Header */}"
new_open = "{activeTab === 'Pre-IPO' && (\n      <>\n      {/* Header */}"
assert old_open in content, "open marker not found"
content = content.replace(old_open, new_open, 1)

# Add Fragment closer right before the ")}" that closes Pre-IPO block
old_close = ")}\n\n      {activeTab === 'Perps' && ("
new_close = "</>\n      )}\n\n      {activeTab === 'Perps' && ("
assert old_close in content, "close marker not found"
content = content.replace(old_close, new_close, 1)

with open('src/App.tsx', 'w') as f:
    f.write(content)

print("Fragment wrap fixed.")
