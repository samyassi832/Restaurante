import subprocess
import os
import sys
import time
import io

# Fix encoding for Windows terminals
if sys.stdout.encoding != 'utf-8':
    try:
        sys.stdout.reconfigure(encoding='utf-8')
    except AttributeError:
        # Fallback for older python
        import codecs
        sys.stdout = codecs.getwriter('utf-8')(sys.stdout.buffer, 'strict')
        sys.stderr = codecs.getwriter('utf-8')(sys.stderr.buffer, 'strict')

def kill_port(port):
    """Procura e finaliza qualquer processo na porta especificada."""
    try:
        # Encontra o PID usando netstat
        cmd = f'netstat -ano | findstr :{port}'
        output = subprocess.check_output(cmd, shell=True).decode()
        for line in output.splitlines():
            if "LISTENING" in line and f":{port}" in line:
                pid = line.strip().split()[-1]
                print(f"🧹 Limpando porta {port} (PID {pid})...")
                subprocess.run(f'taskkill /F /PID {pid}', shell=True, capture_output=True)
                time.sleep(1) # Espera o encerramento
    except Exception:
        pass

def start_services():
    services = [
        {"name": "Backend", "cwd": "backend", "command": "node index.js", "port": 5000},
        {"name": "Admin App", "cwd": "Admin", "command": "npm run dev", "port": 5174},
        {"name": "Tablet App", "cwd": "TabletApp", "command": "npm run dev", "port": 5173},
    ]

    print("🚀 Iniciando o Sistema de Feedback do Restaurante...")
    
    # Limpa as portas antes de começar
    for service in services:
        kill_port(service['port'])

    processes = []
    
    for service in services:
        print(f"📦 Iniciando {service['name']} em ./{service['cwd']}...")
        # Inherit parent stdout/stderr to avoid pipe buffering issues and see errors
        process = subprocess.Popen(
            service['command'],
            cwd=service['cwd'],
            shell=True,
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            text=True,
            encoding='utf-8',
            errors='replace'
        )
        processes.append((service['name'], process))
        time.sleep(2)

    print("\n✅ Todos os serviços foram iniciados!")
    print("---------------------------------------")
    print("Backend:    http://localhost:5000")
    print("Admin:      Verifique o terminal (geralmente :5173 ou :5174)")
    print("Tablet App: Verifique o terminal (geralmente :5173 ou :5174)")
    print("---------------------------------------")
    print("Pressione Ctrl+C para encerrar todos os processos.\n")

    try:
        # Keep the script running and monitor processes
        while True:
            for name, process in processes:
                if process.poll() is not None:
                    print(f"\n⚠️ {name} parou com código {process.returncode}!")
                    # Check if we can read the output to help debugging
                    try:
                        out = process.stdout.read()
                        if out:
                            print(f"--- {name} Output ---")
                            print(out)
                            print("----------------------")
                    except:
                        pass
            time.sleep(5)
    except KeyboardInterrupt:
        print("\n🛑 Encerrando todos os serviços...")
        for _, process in processes:
            process.terminate()
        print("👋 Até logo!")

if __name__ == "__main__":
    start_services()
