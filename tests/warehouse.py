"""Legacy command accepting a port number or a full deployment URL."""
from pathlib import Path
import runpy
import sys

if sys.argv[1].isdigit():
    sys.argv[1] = 'http://localhost:' + sys.argv[1]
runpy.run_path(str(Path(__file__).with_name('motion.py')), run_name='__main__')
