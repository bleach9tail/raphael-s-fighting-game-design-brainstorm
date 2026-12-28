# sad.sh n n n : saddles of these creatures, two at a time
export GPU="NVIDIA GeForce GTX 1060" W=480 H=300 NODE_PATH=$(npm root -g)
printf '%s\n' "$@" | xargs -P 2 -I{} sh -c 'timeout 60 node saddle.js 0 {} sad 2>&1 | cut -c1-200'
