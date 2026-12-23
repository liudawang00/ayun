"""阿云 · 旁白转 SRT。用法 python subtitles.py script.txt --speed 4"""
import argparse
import re
from pathlib import Path

def stamp(t):
    return f"{t//3600000:02}:{t//60000%60:02}:{t//1000%60:02},{t%1000:03}"

def subtitles(text,speed):
    t=0
    n=0
    for line in text.splitlines():
        line=line.split("|",2)[-1].strip() if line.count("|")==2 else line.strip()
        for part in re.findall(r".{1,16}?[，。？！：；]|.{1,16}",line):
            n+=1
            end=t+max(800,round(len(part)*1000/speed))
            yield f"{n}\n{stamp(t)} --> {stamp(end)}\n{part}\n\n"
            t=end+160

if __name__=="__main__":
    parser=argparse.ArgumentParser(description="按语速估算字幕时间，可输入纯旁白或 章节|标题|旁白 分镜。")
    parser.add_argument("file",type=Path)
    parser.add_argument("--speed",type=int,choices=range(1,11),default=4)
    args=parser.parse_args()
    result="".join(subtitles(args.file.read_text(encoding="utf-8-sig"),args.speed))
    if not result: parser.error("未找到旁白")
    dest=args.file.with_suffix(".srt")
    with dest.open("x",encoding="utf-8-sig") as out:
        out.write(result)
    print(dest)

