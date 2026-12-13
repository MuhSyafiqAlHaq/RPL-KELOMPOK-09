# Jalankan: python buat_gambar.py   (butuh: pip install pillow)
# Ganti foto: simpan foto1.jpg ... foto4.jpg di folder "foto", lalu jalankan lagi.
import os, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageOps

ANGGOTA = [
 ("Muhammad Akbar","240504103","@akbar-kaizo",(34,211,238),(30,27,40),"kacamata"),
 ("Muhammad Syafiq Al Haq","240504107","@MuhSyafiqAlHaq",(167,139,250),(70,42,30),"headset"),
 ("Riski Ananda","240504116","@username3",(52,211,153),(28,30,44),"cowok"),
 ("M. Qadafi Sahputra","250504141","@username4",(251,191,36),(120,45,30),"headset"),
]
BG, PUTIH, CYAN, UNGU = (10,13,34), (240,246,255), (34,211,238), (168,85,247)

def font(s):
    for p in ["/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf",
              "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
              "C:/Windows/Fonts/arialbd.ttf"]:
        if os.path.exists(p): return ImageFont.truetype(p, s)
    return ImageFont.load_default(s)

def teks(d, xy, t, s, warna=PUTIH, maks=None, anchor="mm"):
    while maks and s > 10 and d.textlength(t, font=font(s)) > maks: s -= 2
    d.text(xy, t, font=font(s), fill=warna, anchor=anchor)

def latar(w, h):
    im = Image.new("RGB", (w,h), BG)
    g = Image.new("RGB", (w,h), BG); d = ImageDraw.Draw(g)
    d.ellipse((-w*.2,-h*.6,w*.4,h*.9), fill=(75,30,125))
    d.ellipse((w*.6,h*.1,w*1.2,h*1.6), fill=(10,80,125))
    im = Image.blend(im, g.filter(ImageFilter.GaussianBlur(min(w,h)*.18)), .85)
    d = ImageDraw.Draw(im); random.seed(9)
    for x in range(0,w,48): d.line((x,0,x,h), fill=(28,34,70))
    for y in range(0,h,48): d.line((0,y,w,y), fill=(28,34,70))
    for _ in range(w//12):
        x,y = random.randrange(w), random.randrange(h)
        d.ellipse((x,y,x+3,y+3), fill=(110,140,200))
    return im

def neon(im, box, r, warna, tebal=4):
    g = Image.new("RGBA", im.size, (0,0,0,0))
    ImageDraw.Draw(g).rounded_rectangle(box, r, outline=warna+(255,), width=tebal*3)
    g = g.filter(ImageFilter.GaussianBlur(12))
    im.paste(g, (0,0), g)
    ImageDraw.Draw(im).rounded_rectangle(box, r, outline=warna, width=tebal)

def banner():
    im = latar(1600,520); neon(im,(30,30,1570,490),36,UNGU); d = ImageDraw.Draw(im)
    # gedung kampus
    d.polygon([(105,215),(260,125),(415,215)], outline=CYAN, width=7)
    d.rectangle((125,215,395,385), outline=CYAN, width=6)
    for x in (155,215,275,335):
        d.rounded_rectangle((x,245,x+30,355), 6, fill=(30,64,120), outline=CYAN, width=3)
    d.rectangle((95,385,425,405), fill=CYAN)
    # tanda peringatan + kunci status
    d.polygon([(1340,130),(1475,365),(1205,365)], outline=(251,191,36), width=9)
    d.rounded_rectangle((1330,210,1350,295), 9, fill=(251,191,36))
    d.ellipse((1329,315,1351,337), fill=(251,191,36))
    d.ellipse((1425,325,1515,415), fill=(16,185,129))
    d.line((1447,370,1465,388,1495,352), fill=PUTIH, width=10, joint="curve")
    teks(d,(800,195),"LaporKampus",126,maks=700)
    teks(d,(800,310),"Sistem Informasi Pengaduan Fasilitas Kampus",38,CYAN,760)
    d.line((520,362,1080,362), fill=UNGU, width=4)
    teks(d,(800,415),"Lapor cepat, kampus hebat",32,(196,181,253))
    im.save("assets/banner.jpg", quality=92)

def header(nama, judul):
    im = latar(1200,170); neon(im,(110,30,1090,140),24,CYAN); d = ImageDraw.Draw(im)
    for i in range(3):
        for x,w in ((25+i*24,UNGU),(1115+i*24,CYAN)):
            d.polygon([(x+16,55),(x+30,55),(x+14,115),(x,115)], fill=w)
    teks(d,(600,85),judul,58,maks=900)
    im.save(f"assets/{nama}.jpg", quality=92)

def avatar(warna, rambut, gaya):
    S=3; im = Image.new("RGB",(360*S,360*S),(12,10,30))
    P=lambda pts:[(x*S,y*S) for x,y in pts]
    B=lambda *v:tuple(i*S for i in v)
    gelap=tuple(c//4 for c in warna)
    g=Image.new("RGB",im.size,(12,10,30)); ImageDraw.Draw(g).ellipse(B(40,20,320,300),fill=tuple(c*2//3 for c in warna))
    im=Image.blend(im,g.filter(ImageFilter.GaussianBlur(40*S)),.9)
    d=ImageDraw.Draw(im); poly=lambda p,c:d.polygon(P(p),fill=c); garis=lambda p,c,w:d.line(P(p),fill=c,width=w*S,joint="curve")
    for x in range(-200,360,44): garis([(x,360),(x+200,0)],gelap,2)
    kulit,bayang,hitam=(232,184,150),(190,135,115),(14,12,24)
    terang=tuple(min(255,c+55) for c in rambut)
    if gaya=="topi": poly([(75,300),(72,130),(115,55),(180,30),(245,55),(288,130),(285,300)],(28,26,48))
    elif gaya=="cowok": poly([(108,170),(104,100),(140,66),(195,56),(245,76),(256,120),(252,170)],rambut)
    else: poly([(100,215),(82,120),(120,62),(185,40),(250,65),(280,125),(260,220)],rambut)
    # badan & jaket
    poly([(30,360),(52,292),(135,255),(225,255),(308,292),(330,360)],(26,24,44))
    poly([(155,225),(205,225),(208,275),(180,295),(152,275)],bayang)
    for s in (-1,1):
        m=lambda x:180+s*x
        poly([(m(26),245),(m(62),235),(m(58),300),(m(6),335)],(45,42,72))
        garis([(m(62),235),(m(58),300),(m(6),335)],warna,4)
        garis([(m(100),290),(m(120),360)],warna,5)
    garis([(180,335),(180,360)],warna,4)
    # wajah
    poly([(114,108),(246,108),(244,180),(227,218),(196,246),(180,251),(164,246),(133,218),(116,180)],kulit)
    poly([(246,108),(244,180),(227,218),(196,246),(222,200),(232,150)],bayang)
    # mata tajam
    for s in (-1,1):
        m=lambda x:180+s*x
        poly([(m(12),168),(m(30),157),(m(56),153),(m(47),170),(m(22),174)],(245,248,255))
        d.ellipse(B(m(32)-8,156,m(32)+8,173),fill=warna)
        d.ellipse(B(m(32)-3,161,m(32)+3,169),fill=hitam)
        d.ellipse(B(m(32)-6,159,m(32)-2,163),fill=(255,255,255))
        garis([(m(10),168),(m(30),155),(m(60),149)],hitam,5)
        poly([(m(8),154),(m(12),145),(m(62),132),(m(58),141)],hitam)
    garis([(182,178),(188,198),(180,202)],bayang,3)
    garis([(164,220),(182,222),(200,213)],(120,55,60),4)
    if gaya=="cowok":
        poly([(112,184),(116,215),(140,238),(164,253),(196,253),(220,238),(244,215),(248,184),(230,218),(198,236),(162,236),(130,218)],kulit)
        garis([(116,205),(134,230),(164,252),(196,252),(226,230),(244,205)],bayang,3)
        poly([(108,145),(104,100),(128,70),(150,78),(158,52),(178,68),(202,44),(212,66),(244,62),(240,82),(262,100),(252,145),(240,112),(205,104),(170,116),(140,108),(120,118)],rambut)
        poly([(158,58),(178,70),(200,50),(190,88),(150,95)],terang)
        for s in (-1,1): poly([(180+s*8,152),(180+s*10,141),(180+s*63,135),(180+s*60,147)],hitam)
        garis([(226,188),(240,204)],(150,80,70),3)
    else:
        # rambut depan runcing
        poly([(106,165),(96,105),(70,92),(112,80),(104,45),(145,62),(165,22),(188,55),(232,28),(232,66),(282,62),(258,95),(280,118),(256,122),(252,170),(236,118),(216,148),(214,106),(172,152),(170,108),(132,140),(134,108),(116,125)],rambut)
        for p in ([(145,62),(165,30),(182,60),(150,95)],[(208,58),(230,36),(227,70),(190,108)],[(112,82),(150,70),(122,112)]): poly(p,terang)
    if gaya=="kacamata":  # visor neon
        poly([(108,148),(252,148),(244,180),(198,184),(180,170),(162,184),(116,180)],hitam)
        garis([(108,148),(252,148),(244,180),(198,184),(180,170),(162,184),(116,180),(108,148)],warna,4)
        garis([(125,158),(165,158)],warna,5); garis([(196,158),(216,158)],(255,255,255),3)
    if gaya=="headset":
        d.arc(B(88,28,272,250),185,355,fill=(40,38,66),width=18*S)
        d.arc(B(88,28,272,250),215,325,fill=warna,width=5*S)
        for x in (78,240):
            d.rounded_rectangle(B(x,132,x+42,212),18*S,fill=(40,38,66),outline=warna,width=5*S)
            d.ellipse(B(x+12,158,x+30,186),fill=warna)
    if gaya=="topi":  # tudung + masker
        for s in (-1,1):
            m=lambda x:180+s*x
            poly([(m(0),32),(m(68),57),(m(108),135),(m(100),285),(m(66),245),(m(78),135),(m(48),82),(m(0),66)],(52,48,86))
            garis([(m(0),66),(m(48),82),(m(78),135),(m(66),245)],warna,4)
        poly([(117,188),(155,196),(180,186),(205,196),(243,188),(227,222),(196,248),(164,248),(133,222)],hitam)
        garis([(135,212),(160,222),(200,222),(225,212)],warna,3)
    return im.resize((360,360),Image.LANCZOS)

def kartu(i, nama, nim, user, warna, rambut, gaya):
    im = latar(440,640); neon(im,(20,20,420,620),30,warna); d = ImageDraw.Draw(im)
    foto = f"foto/foto{i}.jpg"
    a = (ImageOps.fit(ImageOps.exif_transpose(Image.open(foto)).convert("RGB"),(360,360))
         if os.path.exists(foto) else avatar(warna,rambut,gaya))
    m = Image.new("L",(360,360),0); ImageDraw.Draw(m).rounded_rectangle((0,0,359,359),24,fill=255)
    im.paste(a,(40,40),m)
    k = nama.split()
    baris = [nama] if len(nama)<=16 else [" ".join(k[:2])," ".join(k[2:]) or k[-1]]
    if len(k)==2: baris=[nama]
    for n,b in enumerate(baris): teks(d,(220,450-(len(baris)-1)*19+n*38),b,34,maks=370)
    teks(d,(220,515),nim,28,warna)
    teks(d,(220,553),user,22,(170,180,215),360)
    d.rounded_rectangle((135,576,305,610),17,fill=warna)
    teks(d,(220,593),f"Anggota {i}",20,BG)
    im.save(f"assets/anggota{i}.jpg", quality=92)

banner()
header("header-proyek","Tentang Proyek"); header("header-fitur","Fitur Utama")
header("header-alur","Alur Pengaduan"); header("header-folder","Navigasi Proyek")
header("header-tim","Kenalan Dengan Tim")
for i,a in enumerate(ANGGOTA,1): kartu(i,*a)

# garis neon pemisah dan penutup
g = latar(1600,24); d = ImageDraw.Draw(g)
for x in range(1600):
    t = x/1599
    d.line((x,9,x,15), fill=tuple(int(a+(b-a)*t) for a,b in zip(UNGU,CYAN)))
g.save("assets/garis.jpg", quality=92)
f = latar(1600,260); neon(f,(40,30,1560,230),32,UNGU); d = ImageDraw.Draw(f)
teks(d,(800,105),"Terima Kasih Sudah Berkunjung!",60,maks=1400)
teks(d,(800,180),"LaporKampus  ✦  Kelompok 9  ✦  RPL 04",30,CYAN,1400)
f.save("assets/footer.jpg", quality=92)
