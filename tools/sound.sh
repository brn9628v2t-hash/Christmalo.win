set -eu
for f in "$1"/*.wav; do
 key=$(basename "$f" .wav)
 case "$key" in
 attacks|react|foley) ffmpeg -loglevel error -y -i "$f" -ac 1 -ar 44100 -af "dynaudnorm=f=100:g=3" -b:a 96k assets/audio/$key.mp3 ;;
 *) ffmpeg -loglevel error -y -i "$f" -filter_complex "[0:a]asplit=3[a][b][c];[a]atrim=start=0.65:end=23.35,asetpts=PTS-STARTPTS[m];[b]atrim=start=23.35,asetpts=PTS-STARTPTS[t];[c]atrim=end=0.65,asetpts=PTS-STARTPTS[h];[t][h]acrossfade=d=0.65:c1=tri:c2=tri[x];[m][x]concat=n=2:v=0:a=1,volume=-2dB[o]" -map "[o]" -ar 44100 -b:a 112k assets/audio/$key.mp3 ;;
 esac
done
