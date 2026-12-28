# spots.sh world tag 'x,h,z,tx,th,tz' ... : close-up pictures, each in its own run, two at a time
export GPU="${GPU:-NVIDIA GeForce GTX 1060}" W=${W:-800} H=${H:-450} NODE_PATH=$(npm root -g); w=$1 t=$2; shift 2; i=0
for s in "$@"; do echo "$i $s"; i=$((i+1)); done | xargs -P 2 -L 1 sh -c 'timeout 170 node look.js '$w' "$1" '$t'$0 2>&1 | cut -c1-240'
