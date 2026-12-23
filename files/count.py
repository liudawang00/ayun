from pathlib import Path
import sys
if len(sys.argv)!=2: sys.exit('示例: python count.py article.txt')
p=Path(sys.argv[1])
import re
s=p.read_text(encoding="utf-8-sig")
print("汉字",len(re.findall(r"[一-鿿]",s)),"英文字词",len(re.findall("[A-Za-z]+",s)),"非空白字符",len("".join(s.split())))

