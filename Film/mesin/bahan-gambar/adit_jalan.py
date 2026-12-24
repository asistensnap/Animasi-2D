# Adit berjalan ke kanan (scene 4, take 48). Sumber: Film/bahan/gerak/adit-jalan-asli.mp4, video 4 detik 1080p dari Google Flow (Frames: gambar awal dan akhir dari rakitan film di latar hijau).
# Jalankan berurutan dari folder kerja yang kosong di .runtime/kerja:
#   python adit_jalan.py ambil    pecah videonya jadi gambar
#   python adit_jalan.py lacak    ukur telapak yang menapak di tiap bingkai (kotak telapaknya ditulis di bawah, dari melihat gambarnya)
#   python adit_jalan.py kunci    buang satu putaran langkah, lalu geser tiap bingkai supaya telapak yang menapak diam di lantai
#   python adit_jalan.py halus    haluskan ke 240 bingkai per detik (sekitar 4 menit, enam bagian bersamaan)
#   python adit_jalan.py hijau    atur kecepatan, buang hijaunya, simpan Film/bahan/gerak/adit-jalan/NNN.webp dan data.json (60 bingkai per detik)
# data.json: skala = titik video tiap satuan layar film; vx, vy di video = x0, y0 di film; tiap bingkai [x, y, tengah telapak, lebar telapak].
# Tokoh atau video lain: salin folder jalan/, ganti angka kotak telapak, bingkai sambungan, dan JENDELA (saat kaki berpapasan). Cara lengkapnya di Film/CARA-KERJA.md bagian Berjalan.
import os,subprocess,sys
SINI=os.path.dirname(os.path.abspath(__file__));VIDEO=os.path.abspath(os.path.join(SINI,'..','..'))+'/bahan/gerak/adit-jalan-asli.mp4';langkah=sys.argv[1] if len(sys.argv)>1 else ''
if langkah=='ambil':os.makedirs('b3',exist_ok=True);sys.exit(subprocess.call(['ffmpeg','-v','error','-y','-i',VIDEO,'-start_number','0','b3/%03d.png']))
if langkah not in ('lacak','kunci','halus','hijau'):sys.exit('Pilih: ambil, lacak, kunci, halus, atau hijau')
sys.exit(subprocess.call([sys.executable,os.path.join(SINI,'jalan',langkah+'.py'),*sys.argv[2:]]))
