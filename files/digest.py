from pathlib import Path
import sys
if len(sys.argv)!=2: sys.exit('示例: python digest.py archive.zip')
p=Path(sys.argv[1])
import hashlib
h=hashlib.sha256()
with p.open("rb") as f:
    for block in iter(lambda:f.read(1048576),b""): h.update(block)
print(h.hexdigest())

