from pathlib import Path
import sys
if len(sys.argv)!=2: sys.exit('示例: python pack.py "D:/照片"')
p=Path(sys.argv[1])
import zipfile
if not p.is_dir(): sys.exit("请选择文件夹")
files=[x for x in p.rglob("*") if not x.is_symlink()]
with zipfile.ZipFile("archive.zip","x",zipfile.ZIP_DEFLATED) as out:
    for x in files:
        if x.is_file() or x.is_dir(): out.write(x,x.relative_to(p))
print("archive.zip")

