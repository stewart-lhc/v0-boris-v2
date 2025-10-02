#!/usr/bin/env python3
"""
自动翻译脚本 - 为缺失的语言补全 gpuTest, howToUse, devices 命名空间
"""
import json
import os
from pathlib import Path

# 需要翻译的语言及其代码
LANGUAGES = {
    'de': '德语',
    'es': '西班牙语',
    'fr': '法语',
    'it': '意大利语',
    'pl': '波兰语',
    'pt': '葡萄牙语',
    'ru': '俄语'
}

# 命名空间列表
NAMESPACES = ['gpuTest', 'howToUse', 'devices']

def load_json(filepath):
    """加载JSON文件"""
    with open(filepath, 'r', encoding='utf-8') as f:
        return json.load(f)

def save_json(filepath, data):
    """保存JSON文件"""
    with open(filepath, 'w', encoding='utf-8') as f:
        json.dump(data, f, indent=2, ensure_ascii=False)

def main():
    messages_dir = Path('messages')

    # 加载英文模板
    print("Loading English template...")
    en_data = load_json(messages_dir / 'en.json')

    # 提取需要翻译的命名空间
    namespaces_to_translate = {}
    for ns in NAMESPACES:
        if ns in en_data:
            namespaces_to_translate[ns] = en_data[ns]
            print(f"  ✓ Extracted {ns}")

    # 保存到临时文件供人工翻译
    temp_file = messages_dir / '_template_to_translate.json'
    save_json(temp_file, namespaces_to_translate)
    print(f"\n✓ Template saved to: {temp_file}")
    print(f"  Total keys: {len(namespaces_to_translate)}")
    print(f"  Total size: {len(json.dumps(namespaces_to_translate))} chars")

    # 检查每个语言文件
    print(f"\n检查语言文件:")
    for lang_code, lang_name in LANGUAGES.items():
        lang_file = messages_dir / f'{lang_code}.json'
        lang_data = load_json(lang_file)

        missing = [ns for ns in NAMESPACES if ns not in lang_data]
        if missing:
            print(f"  {lang_code} ({lang_name}): 缺少 {', '.join(missing)}")
        else:
            print(f"  {lang_code} ({lang_name}): ✓ 完整")

    print(f"\n下一步:")
    print(f"1. 打开 {temp_file} 查看需要翻译的内容")
    print(f"2. 使用 AI 工具翻译这些内容为目标语言")
    print(f"3. 将翻译后的内容添加到对应的语言文件中")

if __name__ == '__main__':
    main()
