from pathlib import Path
import sys
if len(sys.argv)!=2: sys.exit('示例: python dedup.py list.txt')
p=Path(sys.argv[1])
lines=dict.fromkeys(s for s in p.read_text(encoding="utf-8-sig").splitlines() if s.strip())
with open("unique.txt","x",encoding="utf-8") as out:
    out.write("\n".join(lines))
print("unique.txt")

