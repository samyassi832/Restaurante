import subprocess
import os

print("Testing sqlite3 from Python subprocess...")
try:
    process = subprocess.Popen(
        "node test_sqlite.js",
        cwd="backend",
        shell=True,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True
    )
    stdout, stderr = process.communicate()
    print("STDOUT:", stdout)
    print("STDERR:", stderr)
    print("Return code:", process.returncode)
except Exception as e:
    print("Exception:", e)
