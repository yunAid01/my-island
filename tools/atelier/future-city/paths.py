"""Shares the tested toolkit of ../dankook: this folder first, then that one. Textures go to our own output folder."""
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
OUT = HERE.parents[2] / '.local-only/future-city'
OUT.mkdir(parents=True, exist_ok=True)
if str(HERE) not in sys.path: sys.path.insert(0, str(HERE))
sys.path.insert(1, str(HERE.parent / 'dankook'))
