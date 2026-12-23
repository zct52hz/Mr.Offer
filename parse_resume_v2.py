"""Compatibility entry point; all callers use the same maintained parser."""
import json
import sys
from parse_resume import extract

if __name__ == '__main__':
    try:
        print(json.dumps(extract(json.load(sys.stdin)), ensure_ascii=False))
    except Exception as exc:
        message = str(exc) if isinstance(exc, ValueError) else '文件损坏、格式不支持或解析依赖缺失'
        print(json.dumps({'error': message}, ensure_ascii=False))
        sys.exit(1)
