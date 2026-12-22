---
title: 文件路径里有空格，为什么脚本找不到文件？
---
终端默认用空格分隔参数。比如 D:/My Files/照片 会被拆成两段，程序就收不到完整路径了。

## 给路径加上双引号

下载「文件清单生成器」，在脚本目录打开终端，试着把下面的路径换成你自己的文件夹。

```
python inventory.py "D:/My Files/照片"
```

生成的 inventory.csv 在当前终端所在目录。可以用 PowerShell 的 `Get-Location` 查看当前位置。
