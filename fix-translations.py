#!/usr/bin/env python3
"""
Fix corrupted translation strings by identifying entries with replacement characters
and reporting them for manual review or AI-assisted re-translation.
"""
import json
from pathlib import Path
from collections import defaultdict

def find_corrupted_strings(obj, path=""):
    """
    Recursively find all strings containing the replacement character (�).
    Returns a list of tuples: (json_path, corrupted_value)
    """
    corrupted = []

    if isinstance(obj, dict):
        for key, value in obj.items():
            new_path = f"{path}.{key}" if path else key
            corrupted.extend(find_corrupted_strings(value, new_path))
    elif isinstance(obj, list):
        for i, item in enumerate(obj):
            new_path = f"{path}[{i}]"
            corrupted.extend(find_corrupted_strings(item, new_path))
    elif isinstance(obj, str):
        if '\ufffd' in obj or '�' in obj:
            corrupted.append((path, obj))

    return corrupted

def analyze_file(file_path):
    """Analyze a translation file for corrupted strings."""
    with open(file_path, 'r', encoding='utf-8') as f:
        data = json.load(f)

    corrupted = find_corrupted_strings(data)
    return data, corrupted

def main():
    """Analyze all translation files."""
    messages_dir = Path(__file__).parent / 'messages'
    results = {}

    print("Analyzing translation files for corrupted characters...\n")
    print("=" * 80)

    for json_file in sorted(messages_dir.glob('*.json')):
        if json_file.name == 'en.json':
            continue

        lang_code = json_file.stem
        data, corrupted = analyze_file(json_file)

        if corrupted:
            results[lang_code] = corrupted
            print(f"\n{json_file.name}: {len(corrupted)} corrupted string(s)")
            print("-" * 80)

            # Group by section
            by_section = defaultdict(list)
            for path, value in corrupted:
                section = path.split('.')[0] if '.' in path else path
                by_section[section].append((path, value))

            for section, items in sorted(by_section.items()):
                print(f"\n  [{section}] - {len(items)} item(s):")
                for path, value in items[:3]:  # Show first 3 as examples
                    preview = value[:80] + "..." if len(value) > 80 else value
                    print(f"    • {path}: {repr(preview)}")
                if len(items) > 3:
                    print(f"    ... and {len(items) - 3} more")

    print("\n" + "=" * 80)
    print(f"\nSummary:")
    total_corrupted = sum(len(v) for v in results.values())
    if results:
        print(f"  Found {total_corrupted} corrupted strings across {len(results)} file(s):")
        for lang, count in sorted(results.items(), key=lambda x: len(x[1]), reverse=True):
            print(f"    • {lang}: {len(count)} corrupted strings")
        print(f"\n⚠️  These files need re-translation for corrupted entries.")
        print(f"    Next step: Use AI to re-translate based on en.json reference.")
    else:
        print("  ✅ No corrupted strings found! All files are clean.")

if __name__ == '__main__':
    main()
