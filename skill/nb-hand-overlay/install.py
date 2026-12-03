"""Install this folder into a selected coding agent's project skill directory."""
import argparse
from pathlib import Path
import shutil
from tempfile import TemporaryDirectory

ROOT=Path(__file__).resolve().parent
NAME="nb-hand-overlay"
LOCATIONS={"antigravity":".agents","codex":".agents","claude-code":".claude"}


def identical(source,destination):
    for path in source.rglob("*"):
        rel=path.relative_to(source)
        if "__pycache__" in rel.parts or path.name==".DS_Store" or not path.is_file():
            continue
        copy=destination/rel
        if not copy.is_file() or path.read_bytes()!=copy.read_bytes():
            return False
    return True


def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--agent",required=True,choices=LOCATIONS)
    p.add_argument("--project",required=True,type=Path)
    args=p.parse_args()
    project=args.project.expanduser().resolve(strict=True)
    if not project.is_dir():
        p.error("The project path must point to an existing directory.")
    parent=project/LOCATIONS[args.agent]/"skills"
    target=parent/NAME
    if target.exists():
        if target.is_dir() and identical(ROOT,target):
            print("Already installed:",target)
            return
        p.error(f"A different copy exists at {target}. Choose how to update it before replacing it.")
    if ROOT in parent.resolve().parents or parent.resolve()==ROOT:
        p.error("Choose a project outside the unpacked distribution folder.")
    parent.mkdir(parents=True,exist_ok=True)
    with TemporaryDirectory(dir=parent) as temp:
        staged=Path(temp)/NAME
        shutil.copytree(ROOT,staged,ignore=shutil.ignore_patterns("__pycache__","*.pyc",".DS_Store",".git",".venv"))
        staged.rename(target)
    print("Installed:",target)


if __name__=="__main__":
    main()
