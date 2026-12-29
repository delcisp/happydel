#!/bin/sh
# Instala o Firefox e o WebKitGTK na máquina da nuvem (Ubuntu), para `npm run homologacao:navegadores`.
set -eu
apt-get update -qq
DEBIAN_FRONTEND=noninteractive apt-get install -y -qq webkit2gtk-driver xvfb gstreamer1.0-plugins-good gstreamer1.0-libav
pasta=$(mktemp -d)
curl -fsSL https://github.com/mamba-org/micromamba-releases/releases/latest/download/micromamba-linux-64 -o "$pasta/micromamba"
chmod +x "$pasta/micromamba"
"$pasta/micromamba" create -y -q -p /opt/firefox-hml -c conda-forge --override-channels firefox geckodriver
