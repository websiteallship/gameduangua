#!/usr/bin/env python3
"""
Generate avatars.json from image files in public/avatars/ folder.
Run this script after adding/removing avatar images.

Usage:
    python generate_avatars.py
"""

import json
import os
from pathlib import Path

# Supported image extensions
IMAGE_EXTENSIONS = {'.jpg', '.jpeg', '.png', '.gif', '.webp'}

def main():
    # Get script directory (should be in public/avatars/)
    script_dir = Path(__file__).parent
    
    # Find all image files
    avatars = []
    for file in script_dir.iterdir():
        if file.is_file() and file.suffix.lower() in IMAGE_EXTENSIONS:
            avatars.append(file.name)
    
    # Sort alphabetically
    avatars.sort()
    
    # Write to avatars.json
    output_path = script_dir / 'avatars.json'
    with open(output_path, 'w', encoding='utf-8') as f:
        json.dump(avatars, f, ensure_ascii=False, indent=2)
    
    print(f"✅ Generated avatars.json with {len(avatars)} avatars:")
    for avatar in avatars:
        print(f"   - {avatar}")

if __name__ == '__main__':
    main()
