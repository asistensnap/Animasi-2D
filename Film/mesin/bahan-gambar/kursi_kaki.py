# Kursi berikut badan bawah yang duduk (rok atau celana sampai sepatu), satu gambar menyatu. Dari lembar kursi-kaki.jpg.
import numpy as np
from PIL import Image
from badan_utuh import potongan
from potong import AKAR
for (w,al),n in zip(potongan('kursi-kaki',2),('BuYati','Joko')):
    Image.fromarray(np.dstack([w,al*255]).clip(0,255).round().astype(np.uint8)).save(AKAR+f'/../bahan/properti/kursi-{n}.png');print(n,al.shape)
