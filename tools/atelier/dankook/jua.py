"""꾸익섬's own typeface for words modelled in 3D. Blender reads the web font as it is."""
from pathlib import Path
import bpy


def face(): return bpy.data.fonts.load(str(Path(__file__).resolve().parents[3] / 'web/Jua-Regular.woff2'), check_existing=True)
