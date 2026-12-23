# Letak sendi tiap tokoh, dibaca dari gambar pose dan lembar bagian. Satuan: titik gambar pose.
# lengan: letak gambar lengan pada pose (x,y) dan baris bahu, siku, pergelangan pada gambar lengan.
# jauh: bahu yang jauh dari kamera. kaki: gambar yang dipakai, baris pangkal paha, lutut, mata kaki, telapak.
# dekatP, jauhP: pangkal paha di pose. dekatT, jauhT: mata kaki x dan lantai y di pose. pinggang: titik lipat badan.
RANGKA={
'Raka':     dict(cm=172,s=1.0, badan=(60,232),lengan=(16,320),L=(70,272,458),jauh=(368,385),kaki='kaki-2',K=(110,390,655,748),dekatP=(165,790),jauhP=(300,790),dekatT=(135,1440),jauhT=(330,1425),pinggang=(222,740),lehery=292,bawah=(106,624),selangkang=182),
'Nara':     dict(cm=163,s=.98, badan=(64,284),lengan=(20,312),L=(65,285,470),jauh=(322,372),kaki='kaki-2',K=(110,400,705,795),dekatP=(155,770),jauhP=(290,770),dekatT=(130,1450),jauhT=(310,1430),pinggang=(218,655),lehery=310,bawah=(72,600),selangkang=240),
'BuYati':   dict(cm=152,s=.99, badan=(72,272),lengan=(20,320),L=(80,265,445),jauh=(420,400),kaki='kaki-2',K=(70,190,305,385),dekatP=(195,870),jauhP=(345,870),dekatT=(190,1345),jauhT=(352,1322),pinggang=(280,600),lehery=315,bawah=(68,660),rok=True),
'BangUsman':dict(cm=170,s=.99, badan=(84,192),lengan=(20,276),L=(85,290,485),jauh=(478,375),kaki='kaki-2',K=(80,305,505,590),dekatP=(225,860),jauhP=(410,860),dekatT=(205,1400),jauhT=(395,1370),pinggang=(320,770),lehery=285,bawah=(116,700),selangkang=230),
'BuMaya':   dict(cm=160,s=.98, badan=(56,228),lengan=(20,304),L=(65,255,450),jauh=(290,372),kaki='kaki-2',K=(65,200,335,410),dekatP=(150,800),jauhP=(245,800),dekatT=(150,1435),jauhT=(235,1405),pinggang=(195,640),lehery=290,bawah=(72,592),rok=True),
'Joko':     dict(cm=170,s=1.0, badan=(20,272),lengan=(20,300),L=(70,275,460),jauh=(340,378),kaki='kaki-2',K=(90,330,580,655),dekatP=(160,815),jauhP=(290,815),dekatT=(130,1430),jauhT=(265,1395),pinggang=(220,740),lehery=300,bawah=(72,664),selangkang=225),
'Joni':     dict(cm=178,s=1.0, badan=(60,296),lengan=(16,376),L=(65,275,448),jauh=(335,440),kaki='kaki-2',K=(80,350,610,700),dekatP=(180,820),jauhP=(285,820),dekatT=(135,1470),jauhT=(270,1440),pinggang=(215,740),lehery=350,bawah=(104,668),selangkang=190),
'MpokOneng':dict(cm=155,s=.99, badan=(32,296),lengan=(20,352),L=(75,255,435),jauh=(398,432),kaki='kaki-2',K=(110,370,590,680),dekatP=(190,800),jauhP=(350,800),dekatT=(180,1390),jauhT=(330,1360),pinggang=(240,650),lehery=345,bawah=(69,635),selangkang=240),
'PakDarmo': dict(cm=163,s=1.0, badan=(20,256),lengan=(20,312),L=(75,285,482),jauh=(365,385),kaki='kaki-2',K=(75,205,335,415),dekatP=(155,840),jauhP=(300,840),dekatT=(155,1415),jauhT=(310,1370),pinggang=(230,660),lehery=305,bawah=(64,624),rok=True),
'Samsul':   dict(cm=172,s=.99, badan=(88,200),lengan=(20,292),L=(90,290,498),jauh=(470,372),kaki='kaki-2',K=(100,340,575,660),dekatP=(225,845),jauhP=(410,845),dekatT=(205,1435),jauhT=(390,1400),pinggang=(330,770),lehery=300,bawah=(136,690),selangkang=200),
'Romi':     dict(cm=176,s=.99, badan=(80,208),lengan=(342,290),L=(65,270,455),jauh=(100,372),kaki='kaki-1',K=(110,390,655,770),dekatP=(296,785),jauhP=(186,785),dekatT=(385,1440),jauhT=(185,1405),pinggang=(225,700),lehery=265,bawah=(88,636),selangkang=190,balik=True),
'Alin':     dict(kepala=(.59,30,0),cm=165,s=.86, badan=(94,287),lengan=(36,322),L=(60,265,468),jauh=(322,372),kaki='kaki-1',K=(95,395,690,770),dekatP=(185,800),jauhP=(295,800),dekatT=(180,1400),jauhT=(265,1370),pinggang=(240,700),lehery=300,rambutDepan=True,bawah=(112,642),selangkang=195,skalaBadan=.917,skalaLengan=.90,skalaKaki=.82,skalaBawah=.82),
'Sutradara':dict(cm=170,s=.98,badan=(80,192),lengan=(32,280),L=(70,252,418),jauh=(386,356),bahuDepan=[(8,84),(60,60),(104,84),(98,150),(84,196),(66,240),(50,280),(40,274),(50,245),(55,200),(54,150),(38,108),(16,98)],kaki='kaki-2',K=(80,340,600,690),dekatP=(185,800),jauhP=(322,800),dekatT=(125,1415),jauhT=(305,1385),pinggang=(245,720),lehery=290,bawah=(114,632),selangkang=180,skalaBawah=.92),
}
# Baju lain memakai sendi yang sama, hanya letak badan dan panggul yang bergeser (lihat potongan/kurir/geser.json).
RANGKA['Joko:kurir']={**RANGKA['Joko'],'badan':(57,245),'bawah':(88,664)}
