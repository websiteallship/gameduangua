#!/usr/bin/env python3
"""
Install AI Skills for Horse Race Lucky Draw Project

This script automatically clones and installs required skills from
https://github.com/sickn33/antigravity-awesome-skills

Usage:
    python scripts/install_skills.py
"""

import os
import shutil
import subprocess
from pathlib import Path

# Configuration
SKILLS_REPO = "https://github.com/sickn33/antigravity-awesome-skills.git"
TEMP_DIR = "temp_skills_repo"
TARGET_DIR = ".agent/skills"

# Skills to install with their target numbers
# Format: (source_name, target_number, description)
REQUIRED_SKILLS = [
    ("2d-games", 1, "2D game development principles"),
    ("canvas-design", 2, "Canvas rendering"),
    ("typescript-expert", 3, "TypeScript patterns"),
    ("javascript-mastery", 4, "JS fundamentals"),
    ("tailwind-patterns", 5, "CSS styling"),
    ("algorithmic-art", 6, "Visual effects"),
    ("architecture", 7, "System design"),
    ("ui-ux-pro-max", 8, "UI/UX design"),
    ("web-performance-optimization", 9, "Performance"),
    ("systematic-debugging", 10, "Debug methodology"),
    ("tailwind-design-system", 11, "Design system"),
    ("javascript-testing-patterns", 12, "Testing"),
    ("test-driven-development", 13, "TDD"),
    ("debugging-strategies", 14, "Debug strategies"),
    ("frontend-design", 15, "Frontend UI"),
    ("ui-ux-designer", 16, "UI/UX basics"),
    ("mobile-design", 17, "Mobile responsive"),
    ("architecture-patterns", 18, "Clean architecture"),
    ("clean-code", 19, "Code quality"),
    ("code-review-excellence", 20, "Code review"),
    ("javascript-pro", 21, "JS advanced"),
    ("typescript-pro", 22, "TS advanced"),
    ("frontend-patterns", 23, "Frontend patterns"),
    ("coding-standards", 24, "Standards"),
    ("scroll-experience", 25, "Animations"),
    ("file-organizer", 26, "File structure"),
    ("performance-optimization", 27, "App performance"),
    # Documentation skills
    ("code-documentation-code-explain", 34, "Code explanation"),
    ("code-documentation-doc-generate", 35, "Doc generation"),
    ("doc-coauthoring", 36, "Doc coauthoring"),
    ("docs-architect", 37, "Docs architecture"),
    ("documentation-generation-doc-generate", 38, "Documentation generation"),
    ("documentation-templates", 39, "Doc templates"),
]


def print_header(text: str) -> None:
    """Print a formatted header."""
    print(f"\n{'='*60}")
    print(f"  {text}")
    print(f"{'='*60}\n")


def print_step(step: int, text: str) -> None:
    """Print a step indicator."""
    print(f"[{step}] {text}")


def clone_repo() -> bool:
    """Clone the skills repository."""
    if os.path.exists(TEMP_DIR):
        print(f"    Removing existing temp directory...")
        shutil.rmtree(TEMP_DIR)
    
    print(f"    Cloning {SKILLS_REPO}...")
    try:
        result = subprocess.run(
            ["git", "clone", "--depth", "1", SKILLS_REPO, TEMP_DIR],
            capture_output=True,
            text=True
        )
        if result.returncode != 0:
            print(f"    Error: {result.stderr}")
            return False
        return True
    except FileNotFoundError:
        print("    Error: Git is not installed!")
        return False


def ensure_target_dir() -> None:
    """Ensure target directory exists."""
    Path(TARGET_DIR).mkdir(parents=True, exist_ok=True)


def copy_skill(source_name: str, target_num: int, description: str) -> bool:
    """Copy a single skill to the target directory."""
    source_path = Path(TEMP_DIR) / "skills" / source_name
    target_name = f"{target_num:02d}_{source_name}"
    target_path = Path(TARGET_DIR) / target_name
    
    if not source_path.exists():
        print(f"    ⚠️  Skill not found: {source_name}")
        return False
    
    if target_path.exists():
        print(f"    ⏭️  Already exists: {target_name}")
        return True
    
    try:
        shutil.copytree(source_path, target_path)
        print(f"    ✅ Installed: {target_name} ({description})")
        return True
    except Exception as e:
        print(f"    ❌ Error copying {source_name}: {e}")
        return False


def cleanup() -> None:
    """Remove temporary directory."""
    if os.path.exists(TEMP_DIR):
        shutil.rmtree(TEMP_DIR)
        print("    Cleaned up temp directory")


def main() -> None:
    """Main installation function."""
    print_header("🧠 Installing AI Skills for Horse Race Lucky Draw")
    
    # Step 1: Clone repository
    print_step(1, "Cloning skills repository...")
    if not clone_repo():
        print("\n❌ Failed to clone repository. Please check your internet connection.")
        return
    
    # Step 2: Ensure target directory
    print_step(2, "Preparing target directory...")
    ensure_target_dir()
    print(f"    Target: {TARGET_DIR}")
    
    # Step 3: Copy skills
    print_step(3, "Installing skills...")
    installed = 0
    failed = 0
    skipped = 0
    
    for source_name, target_num, description in REQUIRED_SKILLS:
        result = copy_skill(source_name, target_num, description)
        if result:
            installed += 1
        else:
            failed += 1
    
    # Step 4: Cleanup
    print_step(4, "Cleaning up...")
    cleanup()
    
    # Summary
    print_header("📊 Installation Summary")
    print(f"    ✅ Installed: {installed}")
    print(f"    ❌ Failed: {failed}")
    print(f"    📁 Location: {TARGET_DIR}")
    
    if failed > 0:
        print("\n⚠️  Some skills failed to install. Check the errors above.")
    else:
        print("\n🎉 All skills installed successfully!")


if __name__ == "__main__":
    main()
