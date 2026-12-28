# st.sh tag world place : only the new way, still and running, measured against the perfect pictures made before
export GPU="NVIDIA GeForce GTX 1060" W=640 H=360 NODE_PATH=$(npm root -g)
for k in s r; do (timeout 100 node steady.js ${2:-0} ${3:-camp} $1 $k 2>&1 | grep -v "loaded\|sizes" | cut -c1-200)& done; wait; python3 steady.py $1
