# shots.sh tag world:place ... : one picture per run, two at a time (GPU="..." for another level)
export GPU="${GPU:-NVIDIA GeForce GTX 1060}" W=${W:-800} H=${H:-450} NODE_PATH=$(npm root -g); t=$1; shift
printf '%s\n' "$@" | xargs -P 2 -I{} sh -c 'w=$(echo {} | cut -d: -f1); p=$(echo {} | cut -d: -f2); timeout 130 node scene.js $w $p '$t'$w 2>&1 | grep -v draw | sed "s/^/{} /" | cut -c1-240'
