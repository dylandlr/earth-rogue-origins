#!/usr/bin/env python3
"""Current browser regression entry point: build the offline package, then test it."""
from pathlib import Path
import subprocess, sys
ROOT=Path(__file__).resolve().parent
subprocess.run([sys.executable, str(ROOT/'build_offline.py')],check=True)
subprocess.run([sys.executable, str(ROOT/'test_offline.py')],check=True)
