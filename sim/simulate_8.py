#!/usr/bin/env python3
"""
Shortcut to run the balance simulation against the 8-unit expanded roster.

Usage:
    python3 sim/simulate_8.py
    python3 sim/simulate_8.py --matrix
    python3 sim/simulate_8.py --robustness
    python3 sim/simulate_8.py --trials 5000 --seed 7

All flags from simulate.py are supported. --units is pre-set to data/units_8.csv.
"""
import sys
import os
import runpy

sys.argv = [
    'simulate.py',
    '--units', 'data/units_8.csv',
] + sys.argv[1:]

runpy.run_path(
    os.path.join(os.path.dirname(__file__), 'simulate.py'),
    run_name='__main__'
)
