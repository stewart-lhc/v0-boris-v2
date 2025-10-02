# Fix Corrupted Translations Script

This script automatically fixes UTF-8 replacement characters (�) in translation JSON files by re-translating corrupted strings from the English source using AI.

## Problem

Four translation files contain corrupted UTF-8 characters:
- `messages/de.json` - 94 corrupted strings (German)
- `messages/es.json` - 129 corrupted strings (Spanish)
- `messages/it.json` - 38 corrupted strings (Italian)
- `messages/pt.json` - 119 corrupted strings (Portuguese)

**Total: 380 corrupted strings**

Example corruption:
- German: `"F�higkeiten"` should be `"Fähigkeiten"`
- Spanish: `"Tambi�n"` should be `"También"`

## Solution

The `fix-all-translations.mjs` script:
1. Scans each translation file for replacement characters (�)
2. Finds the corresponding English text
3. Uses AI (Groq API) to generate proper translations
4. Replaces corrupted text with correct translations
5. Saves files with proper UTF-8 encoding

## Prerequisites

### 1. Get a Free Groq API Key

1. Visit https://console.groq.com/
2. Sign up for a free account (no credit card required)
3. Navigate to API Keys section
4. Generate a new API key
5. Copy the key (you'll only see it once)

**Free Tier Limits:**
- 30 requests per minute
- 14,400 requests per day
- More than enough for this script

### 2. Set Environment Variable

**Windows (Command Prompt):**
```cmd
set GROQ_API_KEY=gsk_your_api_key_here
```

**Windows (PowerShell):**
```powershell
$env:GROQ_API_KEY="gsk_your_api_key_here"
```

**Linux/Mac:**
```bash
export GROQ_API_KEY=gsk_your_api_key_here
```

## Usage

### Run the Script

```bash
node fix-all-translations.mjs
```

### What to Expect

```
╔════════════════════════════════════════════════════════════╗
║     Fix Corrupted Translation Strings                      ║
╚════════════════════════════════════════════════════════════╝

============================================================
Processing German (de)
============================================================
Reading files...
Scanning for corrupted strings...
  Found 94 corrupted strings
Translating corrupted strings...
  Processing batch 1/19...
  Completed 5/94 translations
  ...
  ✓ Fixed: gpuTest.pageDescription
    Old: ...der die Fähigkeiten Ihrer Grafikkarte...
    New: ...der die Fähigkeiten Ihrer Grafikkarte...
Saving fixed file...
✅ Fixed 94 strings in German

[Repeats for Spanish, Italian, Portuguese]

============================================================
SUMMARY
============================================================
German (de): ✅ 94 fixed, 0 errors
Spanish (es): ✅ 129 fixed, 0 errors
Italian (it): ✅ 38 fixed, 0 errors
Portuguese (pt): ✅ 119 fixed, 0 errors
============================================================
Total Fixed: 380
Total Errors: 0
Duration: 12.45 minutes
============================================================

🎉 All corrupted translations have been fixed successfully!
```

## Features

### Smart Translation
- Uses Llama 3.3 70B model via Groq (fast and accurate)
- Maintains technical terminology consistency
- Preserves placeholders: `{value}`, `{api}`, `{format}`, etc.
- Handles special characters correctly (ä,ö,ü,ß,á,é,í,ó,ú,ñ,etc.)
- Natural and idiomatic translations

### Safe Processing
- Only fixes strings containing replacement character (�)
- Preserves JSON structure exactly
- Proper UTF-8 encoding
- Rate-limited to respect API limits (2.1s between requests)
- Batch processing (5 translations in parallel)

### Progress Tracking
- Shows real-time progress for each language
- Displays each fix with before/after
- Summary report at the end
- Error handling and reporting

## Technical Details

### Rate Limiting
- **Delay**: 2.1 seconds between requests
- **Batch Size**: 5 translations in parallel
- **Total Time**: ~12-15 minutes for all 380 strings

### File Structure
The script recursively scans JSON objects to find:
- Direct string values with �
- String values in arrays with �
- Nested object strings with �

### Translation Quality
Each language has specialized prompts:
- **German**: Proper umlauts (ä,ö,ü,ß) and formal tone
- **Spanish**: Proper accents (á,é,í,ó,ú,ñ) and inverted punctuation (¿,¡)
- **Italian**: Proper accents (à,è,é,ì,ò,ù)
- **Portuguese**: Brazilian Portuguese with cedilla (ç) and proper accents

## Verification

After running the script, verify the fixes:

```bash
# Check for remaining replacement characters
grep -r "�" messages/de.json messages/es.json messages/it.json messages/pt.json

# If no output, all corruptions are fixed! ✅
```

## Troubleshooting

### "GROQ_API_KEY environment variable not set"
- Make sure you set the environment variable in the **same terminal session**
- Check the key is correct (starts with `gsk_`)

### "Groq API error: 429"
- Rate limit exceeded
- Wait a few seconds and run the script again
- The script will continue from where it left off

### "No translation returned from API"
- Network issue or API timeout
- Check your internet connection
- Run the script again

### Some Strings Still Corrupted
- Check the summary for errors
- Manually review and fix remaining strings
- The script logs failed translations

## Manual Fixes

If any translations fail, you can manually fix them:

1. Find the corrupted string in the target file
2. Find the corresponding English text in `messages/en.json`
3. Use Google Translate or DeepL for the translation
4. Update the JSON file with proper UTF-8 encoding

## Example Fixes

### Before:
```json
{
  "pageDescription": "...der die F�higkeiten Ihrer Grafikkarte..."
}
```

### After:
```json
{
  "pageDescription": "...der die Fähigkeiten Ihrer Grafikkarte..."
}
```

## Notes

- The script does **not** modify `messages/en.json` (reference file)
- Original files are overwritten (make backups if needed)
- All files are saved with UTF-8 encoding
- JSON formatting is preserved (2-space indentation)

## Support

If you encounter issues:
1. Check the error message in the terminal
2. Verify your API key is correct
3. Check your internet connection
4. Review the troubleshooting section above

## License

This script is part of the Volume Shader BM project.
