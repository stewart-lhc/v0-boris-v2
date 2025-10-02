#!/usr/bin/env python3
"""Fix character encoding issues in translation JSON files."""
import json
import os
from pathlib import Path

# Character mapping for common mojibake patterns
# These are UTF-8 bytes incorrectly decoded as Windows-1252/Latin-1
FIXES = {
    # Spanish characters
    'á': 'á',
    'é': 'é',
    'í': 'í',
    'ó': 'ó',
    'ú': 'ú',
    'ñ': 'ñ',
    '¿': '¿',
    '¡': '¡',
    'Á': 'Á',
    'É': 'É',
    'Í': 'Í',
    'Ó': 'Ó',
    'Ú': 'Ú',
    'Ñ': 'Ñ',

    # German characters
    'ä': 'ä',
    'ö': 'ö',
    'ü': 'ü',
    'Ä': 'Ä',
    'Ö': 'Ö',
    'Ü': 'Ü',
    'ß': 'ß',

    # French characters
    'à': 'à',
    'â': 'â',
    'ç': 'ç',
    'è': 'è',
    'ê': 'ê',
    'ë': 'ë',
    'î': 'î',
    'ï': 'ï',
    'ô': 'ô',
    'ù': 'ù',
    'û': 'û',
    'ü': 'ü',
    'ÿ': 'ÿ',
    'À': 'À',
    'Â': 'Â',
    'Ç': 'Ç',
    'È': 'È',
    'Ê': 'Ê',
    'Ë': 'Ë',
    'Î': 'Î',
    'Ï': 'Ï',
    'Ô': 'Ô',
    'Ù': 'Ù',
    'Û': 'Û',
    'Ü': 'Ü',

    # Italian characters
    'à': 'à',
    'è': 'è',
    'é': 'é',
    'ì': 'ì',
    'ò': 'ò',
    'ù': 'ù',

    # Polish characters
    'ą': 'ą',
    'ć': 'ć',
    'ę': 'ę',
    'ł': 'ł',
    'ń': 'ń',
    'ó': 'ó',
    'ś': 'ś',
    'ź': 'ź',
    'ż': 'ż',
    'Ą': 'Ą',
    'Ć': 'Ć',
    'Ę': 'Ę',
    'Ł': 'Ł',
    'Ń': 'Ń',
    'Ó': 'Ó',
    'Ś': 'Ś',
    'Ź': 'Ź',
    'Ż': 'Ż',

    # Portuguese characters
    'ã': 'ã',
    'õ': 'õ',
    'â': 'â',
    'ê': 'ê',
    'ô': 'ô',
    'Ã': 'Ã',
    'Õ': 'Õ',
    'Â': 'Â',
    'Ê': 'Ê',
    'Ô': 'Ô',

    # Russian - Cyrillic
    # Common patterns for Cyrillic mojibake
    'А': 'А', 'Б': 'Б', 'В': 'В', 'Г': 'Г', 'Д': 'Д', 'Е': 'Е', 'Ё': 'Ё',
    'Ж': 'Ж', 'З': 'З', 'И': 'И', 'Й': 'Й', 'К': 'К', 'Л': 'Л', 'М': 'М',
    'Н': 'Н', 'О': 'О', 'П': 'П', 'Р': 'Р', 'С': 'С', 'Т': 'Т', 'У': 'У',
    'Ф': 'Ф', 'Х': 'Х', 'Ц': 'Ц', 'Ч': 'Ч', 'Ш': 'Ш', 'Щ': 'Щ', 'Ъ': 'Ъ',
    'Ы': 'Ы', 'Ь': 'Ь', 'Э': 'Э', 'Ю': 'Ю', 'Я': 'Я',
    'а': 'а', 'б': 'б', 'в': 'в', 'г': 'г', 'д': 'д', 'е': 'е', 'ё': 'ё',
    'ж': 'ж', 'з': 'з', 'и': 'и', 'й': 'й', 'к': 'к', 'л': 'л', 'м': 'м',
    'н': 'н', 'о': 'о', 'п': 'п', 'р': 'р', 'с': 'с', 'т': 'т', 'у': 'у',
    'ф': 'ф', 'х': 'х', 'ц': 'ц', 'ч': 'ч', 'ш': 'ш', 'щ': 'щ', 'ъ': 'ъ',
    'ы': 'ы', 'ь': 'ь', 'э': 'э', 'ю': 'ю', 'я': 'я',

    # Special symbols
    '•': '•',
    '→': '→',
    '×': '×',
    '·': '·',
    '—': '—',
    '–': '–',
    '"': '"',
    '"': '"',
    ''': ''',
    ''': ''',
    '…': '…',
    '€': '€',
    '©': '©',
    '®': '®',
    '™': '™',
}

def fix_text(text):
    """Fix mojibake in text by replacing corrupted patterns."""
    if not isinstance(text, str):
        return text

    # Replace known mojibake patterns
    for bad, good in FIXES.items():
        text = text.replace(bad, good)

    # Replace generic replacement character (�)
    # This is a last resort - we can't know what it should be
    # But we'll leave it for manual review

    return text

def fix_json_recursive(obj):
    """Recursively fix all strings in a JSON structure."""
    if isinstance(obj, dict):
        return {k: fix_json_recursive(v) for k, v in obj.items()}
    elif isinstance(obj, list):
        return [fix_json_recursive(item) for item in obj]
    elif isinstance(obj, str):
        return fix_text(obj)
    else:
        return obj

def fix_file(file_path):
    """Fix encoding in a single JSON file."""
    print(f"Processing: {file_path.name}")

    # Read file with UTF-8 encoding (forcing it to read the bytes correctly)
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            data = json.load(f)
    except UnicodeDecodeError:
        # If UTF-8 fails, try with Latin-1 which can read anything
        with open(file_path, 'r', encoding='latin-1') as f:
            data = json.load(f)

    # Fix all text
    fixed_data = fix_json_recursive(data)

    # Write back with proper UTF-8 encoding
    with open(file_path, 'w', encoding='utf-8', newline='\n') as f:
        json.dump(fixed_data, f, ensure_ascii=False, indent=2)

    print(f"✓ Fixed: {file_path.name}")

def main():
    """Fix all translation files."""
    messages_dir = Path(__file__).parent / 'messages'

    # Process all JSON files except en.json (it's the source)
    json_files = sorted(messages_dir.glob('*.json'))

    for file_path in json_files:
        if file_path.name == 'en.json':
            print(f"Skipping: {file_path.name} (English source)")
            continue

        fix_file(file_path)

    print("\n✅ All files processed!")

if __name__ == '__main__':
    main()
