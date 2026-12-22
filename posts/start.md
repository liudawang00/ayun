---
title: 第一次运行 Python 脚本，从打开终端开始
---
先安装 Python 3.10 或更高版本。在 Windows 上打开下载目录，点击地址栏，输入 `powershell` 并回车。输入 `python --version` 确认版本。如果提示找不到命令，可以试试 `py --version`。

## 用一份小文件试跑

下载「文本去重助手」，在同一个文件夹里新建 UTF-8 编码的 list.txt，分三行写下苹果、香蕉、苹果。执行以下命令。

```
python dedup.py list.txt
```

打开新生成的 unique.txt，应该只剩下苹果和香蕉两行。脚本会保留原文件。如果再次运行提示 FileExistsError，先把上次的输出改名再试。
