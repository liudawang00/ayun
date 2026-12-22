from pathlib import Path
import sys
if len(sys.argv)!=2: sys.exit('示例: python inventory.py "D:/资料"')
p=Path(sys.argv[1])
import csv
if not p.is_dir(): sys.exit("请选择文件夹")
rows = [(str(x.relative_to(p)), x.stat().st_size) for x in sorted(p.rglob("*")) if x.is_file()]
with open("inventory.csv","x",encoding="utf-8-sig",newline="") as out:
    w=csv.writer(out)
    w.writerow(["相对路径","字节"])
    for name,size in rows:
        w.writerow(["'"+name if name.startswith(("=","+","-","@","\t","\r")) else name,size])
print("inventory.csv")

