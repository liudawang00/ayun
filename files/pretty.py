from pathlib import Path
import sys
if len(sys.argv)!=2: sys.exit('示例: python pretty.py data.json')
p=Path(sys.argv[1])
import json
data=json.loads(p.read_text(encoding="utf-8-sig"))
with open("pretty.json","x",encoding="utf-8") as out:
    json.dump(data,out,ensure_ascii=False,indent=2)
print("pretty.json")

